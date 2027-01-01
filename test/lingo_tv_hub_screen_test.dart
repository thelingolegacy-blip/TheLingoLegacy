import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lingo_legacy/screens/lingo_tv_hub_screen.dart';
import 'package:lingo_legacy/services/lingo_api_client.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('wide layouts show TV and community panels side by side', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(1280, 800);
    tester.view.devicePixelRatio = 1;
    final api = LingoApiClient(tokenProvider: () async => null);

    await tester.pumpWidget(MaterialApp(home: LingoTvHubScreen(api: api)));
    await tester.pumpAndSettle();

    expect(find.text('THE LINGO LEGACY BROADCAST NETWORK'), findsOneWidget);
    expect(find.text('AITV COMMUNITY HUB'), findsOneWidget);
    expect(find.byType(TabBar), findsNothing);

    await tester.pumpWidget(const SizedBox.shrink());
    api.close();
    tester.view.resetPhysicalSize();
    tester.view.resetDevicePixelRatio();
  });

  testWidgets('screen disposes cleanly without a configured API origin', (
    tester,
  ) async {
    final api = LingoApiClient(tokenProvider: () async => 'test-token');
    await tester.pumpWidget(MaterialApp(home: LingoTvHubScreen(api: api)));
    await tester.pump();
    await tester.pumpWidget(const SizedBox.shrink());
    await tester.pump();

    expect(tester.takeException(), isNull);
    api.close();
  });

  testWidgets('narrow layouts provide separate TV and community tabs', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    final api = LingoApiClient(tokenProvider: () async => null);

    await tester.pumpWidget(MaterialApp(home: LingoTvHubScreen(api: api)));
    await tester.pumpAndSettle();

    expect(find.byType(TabBar), findsOneWidget);
    expect(find.text('LIVE TV'), findsOneWidget);
    expect(find.text('COMMUNITY'), findsOneWidget);

    await tester.tap(find.text('COMMUNITY').first);
    await tester.pumpAndSettle();
    expect(
      find.text('Discover creators. Support original work.'),
      findsOneWidget,
    );

    await tester.pumpWidget(const SizedBox.shrink());
    api.close();
    tester.view.resetPhysicalSize();
    tester.view.resetDevicePixelRatio();
  });
}
