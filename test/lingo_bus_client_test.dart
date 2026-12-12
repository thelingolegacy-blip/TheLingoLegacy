import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:lingo_legacy/services/lingo_bus_client.dart';

void main() {
  group('LingoBusEvent', () {
    test('accepts a supported TV rotation event', () {
      final event = LingoBusEvent.decode(jsonEncode({
        'type': 'tv.rotation.updated',
        'payload': {'channel_id': 'featured'},
        'timestamp': '2026-12-12T12:00:00Z',
      }));

      expect(event.type, 'tv.rotation.updated');
      expect(event.payload['channel_id'], 'featured');
      expect(event.timestamp, isNotNull);
    });

    test('accepts a supported community feed event', () {
      final event = LingoBusEvent.decode(jsonEncode({
        'type': 'hub.feed.updated',
        'payload': {},
      }));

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
