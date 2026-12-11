import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lingo_legacy/main.dart';

void main() {
  testWidgets('Create opens Creator Studio, not Loyalty Lane',
      (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: UniverseHome()),
    );

    await tester.tap(find.text('Create'));
    await tester.pumpAndSettle();

    expect(find.text('Creator Studio'), findsWidgets);
    expect(find.text('Loyalty Lane'), findsNothing);
    expect(find.text('Back to the Universe Hub'), findsOneWidget);
  });

  testWidgets('Community opens Community, not Music & Media',
      (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: UniverseHome()),
    );

    await tester.tap(find.descendant(
      of: find.byType(NavigationBar), matching: find.text('Community')));
    await tester.pumpAndSettle();

    expect(find.text('Community'), findsWidgets);
    expect(find.text('Music & Media'), findsNothing);
    expect(find.text('Back to the Universe Hub'), findsOneWidget);
  });

  testWidgets('Play and Stories retain their intended destinations',
      (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: UniverseHome()),
    );

    await tester.tap(find.text('Play'));
    await tester.pumpAndSettle();
    expect(find.text('Games & Play'), findsWidgets);

    await tester.tap(find.text('Back to the Universe Hub'));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Stories'));
    await tester.pumpAndSettle();
    expect(find.text('Stories & Books'), findsWidgets);
  });
}
