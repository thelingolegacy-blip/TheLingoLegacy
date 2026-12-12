import 'package:flutter_test/flutter_test.dart';
import 'package:lingo_legacy/features/lingo_tv/lingo_bus_service.dart';

void main() {
  test('rejects insecure or unticketed WebSocket URLs before connecting',
      () async {
    var connectorCalled = false;
    final service = LingoBusService(
      ticketProvider: () async => Uri.parse('ws://remote.example.test/bus'),
      connector: (_) {
        connectorCalled = true;
        throw StateError('must not connect');
      },
    );

    await expectLater(
      service.connect(),
      throwsA(isA<LingoBusException>()),
    );
    expect(connectorCalled, isFalse);
    await service.dispose();
  });

  test('requires a one-time ticket even when the transport uses wss', () async {
    var connectorCalled = false;
    final service = LingoBusService(
      ticketProvider: () async => Uri.parse('wss://bus.example.test/bus'),
      connector: (_) {
        connectorCalled = true;
        throw StateError('must not connect');
      },
    );

    await expectLater(
      service.connect(),
      throwsA(isA<LingoBusException>()),
    );
    expect(connectorCalled, isFalse);
    await service.dispose();
  });
}
