import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;

import 'package:web_socket_channel/web_socket_channel.dart';

import 'lingo_api_client.dart';

class LingoBusEvent {
  const LingoBusEvent({
    required this.type,
    required this.payload,
    this.timestamp,
  });

  final String type;
  final Map<String, dynamic> payload;
  final DateTime? timestamp;

  factory LingoBusEvent.fromJson(Map<String, dynamic> json) => LingoBusEvent(
        type: json['type'] as String? ?? 'UNKNOWN',
        payload: json['payload'] is Map<String, dynamic>
            ? json['payload'] as Map<String, dynamic>
            : const {},
        timestamp: DateTime.tryParse(json['timestamp'] as String? ?? ''),
      );
}

/// Authenticated WebSocket client. It obtains a short-lived ticket over HTTPS;
/// long-lived Firebase tokens are never placed in a WebSocket URL.
class LingoBusClient {
  LingoBusClient({
    required LingoApiClient api,
    required Uri websocketBaseUri,
  })  : _api = api,
        _websocketBaseUri = websocketBaseUri;

  final LingoApiClient _api;
  final Uri _websocketBaseUri;
  WebSocketChannel? _channel;
  StreamSubscription<dynamic>? _subscription;
  Timer? _retryTimer;
  final _events = StreamController<LingoBusEvent>.broadcast();
  bool _closed = false;
  int _retryAttempt = 0;

  Stream<LingoBusEvent> get events => _events.stream;
  bool get isConnected => _channel != null;

  Future<void> connect() async {
    _closed = false;
    _retryTimer?.cancel();
    await _open();
  }

  Future<void> _open() async {
    if (_closed || _events.isClosed) return;
    try {
      final ticket = await _api.requestRealtimeTicket();
      if (_closed) return;
      final uri = _websocketBaseUri.replace(
        scheme: _websocketBaseUri.scheme == 'https' ? 'wss' : 'ws',
        queryParameters: {'ticket': ticket},
      );
      final channel = WebSocketChannel.connect(uri);
      _channel = channel;
      await channel.ready;
      _retryAttempt = 0;
      _subscription = channel.stream.listen(
        (message) {
          try {
            if (message is! String) {
              throw const FormatException('LingoBus message must be text JSON.');
            }
            final decoded = jsonDecode(message);
            if (decoded is! Map<String, dynamic>) {
              throw const FormatException('LingoBus message must be a JSON object.');
            }
            _events.add(LingoBusEvent.fromJson(decoded));
          } catch (error, stackTrace) {
            _events.addError(error, stackTrace);
          }
        },
        onError: (Object error, StackTrace stackTrace) {
          _events.addError(error, stackTrace);
          _channel = null;
          _scheduleReconnect();
        },
        onDone: () {
          _channel = null;
          _scheduleReconnect();
        },
        cancelOnError: true,
      );
    } catch (error, stackTrace) {
      _events.addError(error, stackTrace);
      _channel = null;
      _scheduleReconnect();
    }
  }

  void _scheduleReconnect() {
    if (_closed || _events.isClosed || _retryTimer?.isActive == true) return;
    final seconds = math.min(30, 1 << math.min(_retryAttempt, 5));
    _retryAttempt += 1;
    _retryTimer = Timer(Duration(seconds: seconds), _open);
  }

  Future<void> disconnect() async {
    _closed = true;
    _retryTimer?.cancel();
    _retryTimer = null;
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
