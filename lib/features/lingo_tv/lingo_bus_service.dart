import 'dart:async';
import 'dart:convert';

import 'package:web_socket_channel/web_socket_channel.dart';

typedef LingoBusTicketProvider = Future<Uri> Function();

class LingoBusException implements Exception {
  const LingoBusException(this.message);
  final String message;
  @override
  String toString() => message;
}

/// Authenticated WebSocket client.
///
/// The provider must obtain a short-lived, single-use connection URL from an
/// authenticated HTTPS ticket endpoint. Long-lived Firebase tokens must never
/// be placed in a WebSocket URL. The current staging Worker has not implemented
/// that ticket endpoint or /bus admission, so the app must not instantiate this
/// service in production or imply that real-time messaging is active.
class LingoBusService {
  LingoBusService({
    required this.ticketProvider,
    WebSocketChannel Function(Uri uri)? connector,
    this.readyTimeout = const Duration(seconds: 8),
  }) : _connector = connector ?? _defaultConnector;

  final LingoBusTicketProvider ticketProvider;
  final WebSocketChannel Function(Uri uri) _connector;
  final Duration readyTimeout;
  final StreamController<Map<String, dynamic>> _messages =
      StreamController<Map<String, dynamic>>.broadcast();

  WebSocketChannel? _channel;
  StreamSubscription<dynamic>? _subscription;

  Stream<Map<String, dynamic>> get messages => _messages.stream;
  bool get isConnected => _channel != null;

  static WebSocketChannel _defaultConnector(Uri uri) =>
      WebSocketChannel.connect(uri);

  Future<void> connect() async {
    if (_channel != null) return;
    final uri = await ticketProvider();
    final secure = uri.scheme == 'wss';
    final localDevelopment =
        uri.scheme == 'ws' && (uri.host == 'localhost' || uri.host == '127.0.0.1');
    if ((!secure && !localDevelopment) ||
        uri.queryParameters['ticket'] == null ||
        uri.queryParameters['ticket']!.isEmpty) {
      throw const LingoBusException(
        'A secure, short-lived LingoBus connection ticket is required.',
      );
    }

    final channel = _connector(uri);
    try {
      await channel.ready.timeout(readyTimeout);
    } on Object {
      await channel.sink.close();
      rethrow;
    }
    _channel = channel;
    _subscription = channel.stream.listen(
      (event) {
        try {
          final decoded = jsonDecode(event as String);
          if (decoded is! Map) throw const FormatException();
          _messages.add(Map<String, dynamic>.from(decoded));
        } on Object {
          _messages.addError(
            const LingoBusException('LingoBus sent an invalid message.'),
          );
        }
      },
      onError: (Object error, StackTrace stack) {
        _messages.addError(
          const LingoBusException('The LingoBus connection was interrupted.'),
          stack,
        );
      },
      onDone: () {
        _channel = null;
        _subscription = null;
      },
      cancelOnError: false,
    );
  }

  Future<void> disconnect() async {
    final subscription = _subscription;
    final channel = _channel;
    _subscription = null;
    _channel = null;
    await subscription?.cancel();
    await channel?.sink.close(1000, 'client disconnect');
  }

  Future<void> dispose() async {
    await disconnect();
    await _messages.close();
  }
}
