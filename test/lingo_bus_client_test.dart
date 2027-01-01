import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:lingo_legacy/services/lingo_api_client.dart';
import 'package:lingo_legacy/services/lingo_bus_client.dart';

void main() {
  group('LingoBusClient origin binding', () {
    test(
      'rejects a WebSocket endpoint on a different host from the API origin',
      () {
        final api = LingoApiClient(
          baseUri: Uri.parse('https://api.staging.example.test'),
          tokenProvider: () async => 'firebase-id-token',
        );

        expect(
          () => LingoBusClient(
            api: api,
            websocketBaseUri: Uri.parse('wss://attacker.example/bus'),
          ),
          throwsA(isA<LingoApiException>()),
        );
        api.close();
      },
    );

    test('rejects an API base URL containing a path prefix', () {
      final api = LingoApiClient(
        baseUri: Uri.parse('https://api.staging.example.test/untrusted'),
        tokenProvider: () async => 'firebase-id-token',
      );

      expect(
        () => LingoBusClient(
          api: api,
          websocketBaseUri: Uri.parse('wss://api.staging.example.test/bus'),
        ),
        throwsA(isA<LingoApiException>()),
      );
      api.close();
    });

    test('requires the exact /bus path on the same HTTPS API origin', () {
      final api = LingoApiClient(
        baseUri: Uri.parse('https://api.staging.example.test'),
        tokenProvider: () async => 'firebase-id-token',
      );

      expect(
        () => LingoBusClient(
          api: api,
          websocketBaseUri: Uri.parse('wss://api.staging.example.test/other'),
        ),
        throwsA(isA<LingoApiException>()),
      );
      api.close();
    });
  });

  group('LingoBusEvent', () {
    test('accepts a supported TV rotation event', () {
      final event = LingoBusEvent.decode(
        jsonEncode({
          'type': 'tv.rotation.updated',
          'payload': {'channel_id': 'featured'},
          'timestamp': '2026-12-12T12:00:00Z',
        }),
      );

      expect(event.type, 'tv.rotation.updated');
      expect(event.payload['channel_id'], 'featured');
      expect(event.timestamp, isNotNull);
    });

    test('accepts a supported community feed event', () {
      final event = LingoBusEvent.decode(
        jsonEncode({'type': 'hub.feed.updated', 'payload': {}}),
      );

      expect(event.type, 'hub.feed.updated');
    });

    test('rejects unsupported event types', () {
      expect(
        () => LingoBusEvent.decode('{"type":"admin.rotate","payload":{}}'),
        throwsFormatException,
      );
    });

    test('rejects non-object payloads', () {
      expect(
        () => LingoBusEvent.decode('{"type":"hub.feed.updated","payload":[]}'),
        throwsFormatException,
      );
    });

    test('rejects invalid timestamps', () {
      expect(
        () => LingoBusEvent.decode(
          '{"type":"hub.feed.updated","payload":{},"timestamp":"yesterday"}',
        ),
        throwsFormatException,
      );
    });

    test('rejects oversized messages before JSON parsing', () {
      final message = ' ' * (LingoBusEvent.maxMessageBytes + 1);
      expect(() => LingoBusEvent.decode(message), throwsFormatException);
    });

    test('rejects binary WebSocket frames', () {
      expect(() => LingoBusEvent.decodeFrame([1, 2, 3]), throwsFormatException);
    });

    test('rejects malformed JSON text', () {
      expect(() => LingoBusEvent.decodeFrame('{'), throwsFormatException);
    });
  });
}
