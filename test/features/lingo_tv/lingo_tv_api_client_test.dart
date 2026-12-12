import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lingo_legacy/features/lingo_tv/lingo_tv_api_client.dart';

void main() {
  test('parses typed channel and approved-feed responses', () async {
    final client = LingoTvApiClient(
      baseUrl: 'https://staging.example.test',
      httpClient: MockClient((request) async {
        if (request.url.path == '/api/tv/channels') {
          return http.Response(jsonEncode({
            'ok': true,
            'channels': [{
              'channel_id': 'ch-indie',
              'slug': 'indie',
              'title': 'Indie Creator Rotation',
              'genre': 'Indie',
              'lifecycle_status': 'PLANNED',
            }],
          }), 200);
        }
        return http.Response(jsonEncode({
          'ok': true,
          'trending': [{
            'post_id': 'post-1',
            'title': 'Creator premiere',
            'channel_id': 'ch-indie',
            'media_type': 'video/mp4',
            'asset_id': 'asset-1',
            'upvotes': 7,
            'featured_rank': 1,
          }],
        }), 200);
      }),
    );

    final channels = await client.fetchChannels();
    final feed = await client.fetchApprovedFeed();

    expect(channels.single.title, 'Indie Creator Rotation');
    expect(channels.single.lifecycleStatus, 'PLANNED');
    expect(feed.single.title, 'Creator premiere');
    expect(feed.single.upvotes, 7);
    client.close();
  });

  test('rejects non-HTTPS remote API configuration before making a request',
      () async {
    var requested = false;
    final client = LingoTvApiClient(
      baseUrl: 'http://api.example.test',
      httpClient: MockClient((_) async {
        requested = true;
        return http.Response('{}', 200);
      }),
    );

    await expectLater(
      client.fetchChannels(),
      throwsA(isA<LingoTvApiException>()),
    );
    expect(requested, isFalse);
    client.close();
  });

  test('maps service errors to a typed safe exception', () async {
    final client = LingoTvApiClient(
      baseUrl: 'https://staging.example.test',
      httpClient: MockClient((_) async => http.Response(
        jsonEncode({'ok': false, 'code': 'TV_NETWORK_LOCKED', 'message': 'Locked'}),
        423,
      )),
    );

    await expectLater(
      client.fetchChannels(),
      throwsA(
        isA<LingoTvApiException>()
            .having((error) => error.statusCode, 'statusCode', 423)
            .having((error) => error.code, 'code', 'TV_NETWORK_LOCKED'),
      ),
    );
    client.close();
  });
}

  test('broadcast claim uses authenticated POST and preserves no-playback state',
      () async {
    var requestMethod = '';
    var authorization = '';
    var requestBody = '';
    final client = LingoTvApiClient(
      baseUrl: 'https://staging.example.test',
      tokenProvider: () async => 'firebase-id-token',
      httpClient: MockClient((request) async {
        requestMethod = request.method;
        authorization = request.headers['authorization'] ?? '';
        requestBody = request.body;
        return http.Response(jsonEncode({
          'ok': true,
          'claim_id': 'claim-1',
          'channel_id': 'ch-indie',
          'asset_id': 'asset-1',
          'title': 'Approved creator segment',
          'media_type': 'video/mp4',
          'playback_url': null,
          'playback_status': 'MEDIA_DELIVERY_ADAPTER_REQUIRED',
          'expires_at': '2026-12-12T12:00:00.000Z',
        }), 200);
      }),
    );

    final claim = await client.claimNextSegment(channelId: 'ch-indie');

    expect(requestMethod, 'POST');
    expect(authorization, 'Bearer firebase-id-token');
    expect(jsonDecode(requestBody), {'channel_id': 'ch-indie'});
    expect(claim.claimId, 'claim-1');
    expect(claim.playbackUrl, isNull);
    expect(claim.playbackStatus, 'MEDIA_DELIVERY_ADAPTER_REQUIRED');
    client.close();
  });

  test('broadcast claim refuses to mutate without an identity token', () async {
    var requested = false;
    final client = LingoTvApiClient(
      baseUrl: 'https://staging.example.test',
      httpClient: MockClient((_) async {
        requested = true;
        return http.Response('{}', 200);
      }),
    );

    await expectLater(
      client.claimNextSegment(channelId: 'ch-indie'),
      throwsA(
        isA<LingoTvApiException>()
            .having((error) => error.code, 'code', 'AUTH_REQUIRED'),
      ),
    );
    expect(requested, isFalse);
    client.close();
  });
