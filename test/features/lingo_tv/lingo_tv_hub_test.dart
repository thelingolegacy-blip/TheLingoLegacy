import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lingo_legacy/features/lingo_tv/lingo_tv_hub.dart';

void main() {
  testWidgets(
    'shows planned channels and staging status without claiming live playback',
    (tester) async {
      await tester.pumpWidget(const MaterialApp(home: LingoTvHub()));
      await tester.pumpAndSettle();

      expect(find.text('LINGO TV + AITV'), findsOneWidget);
      expect(find.text('AI Cinema & Drama'), findsOneWidget);
      expect(find.text('Sci-Fi & Fantasy Worlds'), findsOneWidget);
      final broadcastStatus = find.text('Broadcast not yet connected');
      for (var attempt = 0;
          attempt < 6 && broadcastStatus.evaluate().isEmpty;
          attempt++) {
        await tester.drag(find.byType(ListView).first, const Offset(0, -300));
        await tester.pumpAndSettle();
      }
      expect(broadcastStatus, findsOneWidget);
      expect(find.text('STAGING'), findsWidgets);
    },
  );

  testWidgets(
    'community upload and boost remain disabled until integrations exist',
    (tester) async {
      await tester.pumpWidget(const MaterialApp(home: LingoTvHub()));
      await tester.tap(find.text('Community Hub'));
      await tester.pumpAndSettle();

      final upload = tester.widget<OutlinedButton>(
        find.ancestor(
          of: find.text('Submit creation — awaiting LINGO ID integration'),
          matching: find.byType(OutlinedButton),
        ),
      );
      final boost = tester.widget<OutlinedButton>(
        find.ancestor(
          of: find.text('Creator boosts — virtual-credit ledger pending'),
          matching: find.byType(OutlinedButton),
        ),
      );

      expect(upload.onPressed, isNull);
      expect(boost.onPressed, isNull);
    },
  );
}
