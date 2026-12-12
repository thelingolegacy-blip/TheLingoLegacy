import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lingo_legacy/features/lingo_tv/lingo_tv_api_client.dart';
import 'package:lingo_legacy/features/lingo_tv/lingo_tv_hub.dart';

LingoTvApiClient _client() {
  return LingoTvApiClient(
    baseUrl: 'https://staging.example.test',
    httpClient: MockClient((request) async {
      if (request.url.path == '/api/tv/channels') {
        return http.Response(jsonEncode({
          'ok': true,
          'channels': [
            {
              'channel_id': 'ch-ai-cinema',
              'slug': 'ai-cinema',
              'title': 'AI Cinema & Drama',
              'genre': 'AI Cinema',
              'lifecycle_status': 'PLANNED',
            },
            {
              'channel_id': 'ch-sci-fi',
              'slug': 'sci-fi',
              'title': 'Sci-Fi & Fantasy Worlds',
              'genre': 'Sci-Fi',
              'lifecycle_status': 'PLANNED',
            },
          ],
        }), 200);
      }
      if (request.url.path == '/api/hub/feed') {
        return http.Response(jsonEncode({'ok': true, 'trending': []}), 200);
      }
      return http.Response(jsonEncode({'ok': false, 'message': 'Not found'}), 404);
    }),
  );
}

void main() {
  testWidgets('shows API-backed planned channels without claiming live playback',
      (tester) async {
    await tester.pumpWidget(MaterialApp(home: LingoTvHub(apiClient: _client())));
    await tester.pumpAndSettle();

    expect(find.text('LINGO TV + AITV'), findsOneWidget);
    expect(find.text('AI Cinema & Drama'), findsOneWidget);
    expect(find.text('Sci-Fi & Fantasy Worlds'), findsOneWidget);
    expect(find.text('PLANNED'), findsNWidgets(2));
    expect(find.text('Playback adapter not yet accepted'), findsOneWidget);
  });

  testWidgets('Community Hub displays the approval-gated empty state',
      (tester) async {
    await tester.pumpWidget(MaterialApp(home: LingoTvHub(apiClient: _client())));
    await tester.tap(find.text('Community Hub'));
    await tester.pumpAndSettle();

    expect(find.text('AITV COMMUNITY HUB'), findsOneWidget);
    expect(find.text('No approved creator posts yet'), findsOneWidget);
    expect(find.text('Creator actions are approval-gated'), findsOneWidget);
    expect(find.textContaining('No paid airtime'), findsOneWidget);
  });

  testWidgets('shows a retryable error when the API is unavailable',
      (tester) async {
    final api = LingoTvApiClient(
      baseUrl: 'https://staging.example.test',
      httpClient: MockClient((_) async =>
          http.Response(jsonEncode({'ok': false, 'message': 'Service offline'}), 503)),
    );
    await tester.pumpWidget(MaterialApp(home: LingoTvHub(apiClient: api)));
    await tester.pumpAndSettle();

    expect(find.text('Service temporarily unavailable'), findsOneWidget);
    expect(find.text('Try again'), findsOneWidget);
  });
}
