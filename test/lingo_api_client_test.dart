import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/testing.dart';
import 'package:lingo_legacy/services/lingo_api_client.dart';

void main() {
  group('LingoApiClient', () {
    test('refuses to run without an explicitly configured API origin', () async {
      final api = LingoApiClient(tokenProvider: () async => 'test-token');
      expect(
        () => api.fetchCommunityFeed(),
        throwsA(isA<LingoApiException>()),
      );
      api.close();
    });

    test('requires an authenticated token before making a request', () async {
      var requestCount = 0;
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => null,
        client: MockClient((request) async {
          requestCount += 1;
          return httpResponse(200, {'submissions': []});
        }),
      );

      await expectLater(
        api.fetchCommunityFeed(),
        throwsA(isA<LingoApiException>()),
      );
      expect(requestCount, 0);
      api.close();
    });

    test('sends Firebase token in the Authorization header', () async {
      var authorization = '';
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        client: MockClient((request) async {
          authorization = request.headers['authorization'] ?? '';
          return httpResponse(200, {'submissions': []});
        }),
      );

      final feed = await api.fetchCommunityFeed();
      expect(authorization, 'Bearer firebase-id-token');
      expect(feed.submissions, isEmpty);
      api.close();
    });
  });
}

dynamic httpResponse(int status, Map<String, dynamic> body) {
  return _response(status, body);
}

dynamic _response(int status, Map<String, dynamic> body) {
  return _TestResponse(status, jsonEncode(body));
}

class _TestResponse {
  _TestResponse(this.statusCode, this.body);
  final int statusCode;
  final String body;
}
