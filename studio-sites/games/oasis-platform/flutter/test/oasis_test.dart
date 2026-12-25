import 'package:doughboys_oasis/main.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('catalog has unique ids and positive demo prices', () {
    expect(catalog.map((item) => item.id).toSet().length, catalog.length);
    expect(catalog.every((item) => item.price > 0), isTrue);
  });
  testWidgets('starts with 120 virtual DOUGH and a local-only disclosure', (
    tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(400, 720));
    addTearDown(() => tester.binding.setSurfaceSize(null));
    await tester.pumpWidget(const OasisApp());
    expect(find.text('120 DOUGH'), findsOneWidget);
    expect(find.textContaining('no real payments'), findsOneWidget);
    expect(find.textContaining('Offline demo mode'), findsOneWidget);
  });
  testWidgets('first purchase debits demo balance and cannot buy twice', (
    tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(400, 720));
    addTearDown(() => tester.binding.setSurfaceSize(null));
    await tester.pumpWidget(const OasisApp());
    final buy = find.byKey(const ValueKey('buy-tee-legacy'));
    await tester.ensureVisible(buy);
    await tester.tap(buy);
    await tester.pump();
    expect(find.text('Owned'), findsOneWidget);
    final ownedButton = tester.widget<FilledButton>(
      find.widgetWithText(FilledButton, 'Owned'),
    );
    expect(ownedButton.onPressed, isNull);
    await tester.drag(find.byType(ListView), const Offset(0, 900));
    await tester.pumpAndSettle();
    expect(find.text('85 DOUGH'), findsOneWidget);
  });
}
