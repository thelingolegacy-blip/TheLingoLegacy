import 'dart:async';
import 'dart:convert';

import 'package:web_socket_channel/web_socket_channel.dart';

import 'lingo_api_client.dart';

class LingoBusEvent {
  const LingoBusEvent({
    required this.type,
    required this.payload,
    this.timestamp,
  });

  static const maxMessageBytes = 64 * 1024;
  static const supportedTypes = <String>{
    'tv.rotation.updated',
    'hub.feed.updated',
  };

  final String type;
  final Map<String, dynamic> payload;
  final DateTime? timestamp;

  factory LingoBusEvent.fromJson(Map<String, dynamic> json) {
    final type = json['type'];
    final payload = json['payload'];
    final rawTimestamp = json['timestamp'];
    if (type is! String || !supportedTypes.contains(type)) {
      throw const FormatException('Unsupported LingoBus event type.');
    }
    if (payload is! Map<String, dynamic>) {
      throw const FormatException('LingoBus event payload must be an object.');
    }
    DateTime? timestamp;
    if (rawTimestamp != null) {
      if (rawTimestamp is! String) {
        throw const FormatException('LingoBus timestamp must be text.');
      }
      timestamp = DateTime.tryParse(rawTimestamp);
      if (timestamp == null) {
        throw const FormatException('LingoBus timestamp is invalid.');
      }
    }
    return LingoBusEvent(
      type: type,
      payload: payload,
      timestamp: timestamp,
    );
  }

  static LingoBusEvent decode(String message) {
    if (utf8.encode(message).length > maxMessageBytes) {
      throw const FormatException('LingoBus message exceeds the size limit.');
    }
    final decoded = jsonDecode(message);
    if (decoded is! Map<String, dynamic>) {
      throw const FormatException('LingoBus message must be a JSON object.');
    }
    return LingoBusEvent.fromJson(decoded);
  }

  static LingoBusEvent decodeFrame(Object frame) {
    if (frame is! String) {
      throw const FormatException('LingoBus message must be text JSON.');
    }
    return decode(frame);
  }
}

/// Authenticated WebSocket client. It obtains a short-lived ticket over HTTPS;
/// long-lived Firebase tokens are never placed in a WebSocket URL.
class LingoBusClient {
  LingoBusClient({
    required LingoApiClient api,
    required Uri websocketBaseUri,
  })  : _api = api,
        _websocketBaseUri = websocketBaseUri {
    _validateWebSocketOrigin();
  }

  final LingoApiClient _api;
  final Uri _websocketBaseUri;
  WebSocketChannel? _channel;
  StreamSubscription<dynamic>? _subscription;
  Timer? _retryTimer;
  Timer? _stableConnectionTimer;
  final _events = StreamController<LingoBusEvent>.broadcast();
  bool _closed = false;
  bool _connecting = false;
  int _retryAttempt = 0;

  Stream<LingoBusEvent> get events => _events.stream;
  bool get isConnected => _channel != null;

  Future<void> connect() async {
    _closed = false;
    _retryTimer?.cancel();
    _retryTimer = null;
    await _open();
  }

  void _validateWebSocketOrigin() {
    final apiUri = _api.baseUri;
    if (apiUri.scheme != 'https' ||
        !apiUri.hasAuthority ||
        apiUri.host.isEmpty ||
        (apiUri.path.isNotEmpty && apiUri.path != '/') ||
        apiUri.userInfo.isNotEmpty ||
        apiUri.hasQuery ||
        apiUri.hasFragment ||
        _websocketBaseUri.scheme != 'wss' ||
        !_websocketBaseUri.hasAuthority ||
        _websocketBaseUri.host.isEmpty ||
        _websocketBaseUri.userInfo.isNotEmpty ||
        _websocketBaseUri.hasQuery ||
        _websocketBaseUri.hasFragment ||
        _websocketBaseUri.path != '/bus' ||
        _websocketBaseUri.host.toLowerCase() != apiUri.host.toLowerCase() ||
        _websocketBaseUri.port != apiUri.port) {
      throw const LingoApiException(
        'The LingoBus endpoint must use WSS on the configured HTTPS API origin.',
      );
    }
  }

  Uri _ticketedUri(String ticket) {
    _validateWebSocketOrigin();
    if (_websocketBaseUri.scheme != 'wss' ||
        !_websocketBaseUri.hasAuthority ||
        _websocketBaseUri.userInfo.isNotEmpty ||
        _websocketBaseUri.hasQuery ||
        _websocketBaseUri.hasFragment) {
      throw const LingoApiException(
        'A valid secure LingoBus WebSocket origin is required.',
      );
    }
    if (ticket.length < 16 ||
        ticket.length > 4096 ||
        ticket.contains(RegExp(r'[\s\x00-\x1f]'))) {
      throw const LingoApiException('The LingoBus ticket is invalid.');
    }
    return _websocketBaseUri.replace(
      queryParameters: {'ticket': ticket},
    );
  }

  Future<void> _open() async {
    if (_closed || _events.isClosed || _connecting || _channel != null) return;
    _connecting = true;
    try {
      final ticket = await _api.requestRealtimeTicket();
      if (_closed) return;
      final uri = _ticketedUri(ticket);
      final channel = WebSocketChannel.connect(uri);
      await channel.ready;
      if (_closed) {
        await channel.sink.close();
        return;
      }
      _channel = channel;
      _stableConnectionTimer?.cancel();
      _stableConnectionTimer = Timer(const Duration(seconds: 60), () {
        _retryAttempt = 0;
      });
      _subscription = channel.stream.listen(
        (message) {
          try {
            _events.add(LingoBusEvent.decodeFrame(message));
          } catch (error, stackTrace) {
            _events.addError(error, stackTrace);
          }
        },
        onError: (Object error, StackTrace stackTrace) {
          _events.addError(error, stackTrace);
          _stableConnectionTimer?.cancel();
          _stableConnectionTimer = null;
          _channel = null;
          _scheduleReconnect();
        },
        onDone: () {
          _stableConnectionTimer?.cancel();
          _stableConnectionTimer = null;
          _channel = null;
          _scheduleReconnect();
        },
        cancelOnError: true,
      );
    } catch (error, stackTrace) {
      _events.addError(error, stackTrace);
      _stableConnectionTimer?.cancel();
      _stableConnectionTimer = null;
      _channel = null;
      _scheduleReconnect();
    } finally {
      _connecting = false;
    }
  }

  void _scheduleReconnect() {
    if (_closed || _events.isClosed || _retryTimer?.isActive == true) return;
    final seconds = _retryAttempt >= 5 ? 30 : 1 << _retryAttempt;
    _retryAttempt += 1;
    _retryTimer = Timer(Duration(seconds: seconds), _open);
  }

  Future<void> disconnect() async {
    _closed = true;
    _retryTimer?.cancel();
    _retryTimer = null;
    _stableConnectionTimer?.cancel();
    _stableConnectionTimer = null;
    await _subscription?.cancel();
    _subscription = null;
    final channel = _channel;
    _channel = null;
    await channel?.sink.close();
  }

  Future<void> dispose() async {
    await disconnect();
    await _events.close();
  }
}
