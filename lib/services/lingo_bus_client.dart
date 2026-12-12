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
  final _events = StreamController<LingoBusEvent>.broadcast();

  Stream<LingoBusEvent> get events => _events.stream;
  bool get isConnected => _channel != null;

  Future<void> connect() async {
    await disconnect();
    final ticket = await _api.requestRealtimeTicket();
    final uri = _websocketBaseUri.replace(
      scheme: _websocketBaseUri.scheme == 'https' ? 'wss' : 'ws',
      queryParameters: {'ticket': ticket},
    );
    final channel = WebSocketChannel.connect(uri);
    _channel = channel;
    await channel.ready;
    _subscription = channel.stream.listen(
      (message) {
        try {
          final decoded = jsonDecode(message as String);
          if (decoded is Map<String, dynamic>) {
            _events.add(LingoBusEvent.fromJson(decoded));
          }
        } catch (_) {
          _events.addError(const FormatException('Invalid LingoBus message.'));
        }
      },
      onError: _events.addError,
      onDone: () {
        _channel = null;
      },
    );
  }

  Future<void> disconnect() async {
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
