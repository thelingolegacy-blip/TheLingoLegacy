import 'dart:async';
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:lingo_legacy/services/lingo_api_client.dart';

void main() {
  group('LingoApiClient', () {
    test(
      'refuses to run without an explicitly configured API origin',
      () async {
        final api = LingoApiClient(tokenProvider: () async => 'test-token');
        await expectLater(
          api.fetchCommunityFeed(),
          throwsA(isA<LingoApiException>()),
        );
        api.close();
      },
    );

    test(
      'rejects plaintext HTTP API origins before sending credentials',
      () async {
        var tokenRequested = false;
        var requestCount = 0;
        final api = LingoApiClient(
          baseUri: Uri.parse('http://staging-api.example.test'),
          tokenProvider: () async {
            tokenRequested = true;
            return 'test-token';
          },
          client: MockClient((request) async {
            requestCount += 1;
            return http.Response('{"submissions":[]}', 200);
          }),
        );

        await expectLater(
          api.fetchCommunityFeed(),
          throwsA(isA<LingoApiException>()),
        );
        expect(tokenRequested, isFalse);
        expect(requestCount, 0);
        api.close();
      },
    );

    test(
      'rejects an API URL containing a path prefix before requesting a token',
      () async {
        var tokenRequested = false;
        var requestCount = 0;
        final api = LingoApiClient(
          baseUri: Uri.parse(
            'https://staging-api.example.test/untrusted-prefix',
          ),
          tokenProvider: () async {
            tokenRequested = true;
            return 'firebase-id-token';
          },
          client: MockClient((request) async {
            requestCount += 1;
            return http.Response(
              '{"submissions":[]}',
              200,
              headers: {'content-type': 'application/json'},
            );
          }),
        );

        await expectLater(
          api.fetchCommunityFeed(),
          throwsA(isA<LingoApiException>()),
        );
        expect(tokenRequested, isFalse);
        expect(requestCount, 0);
        api.close();
      },
    );

    test('requires an authenticated token before making a request', () async {
      var requestCount = 0;
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => null,
        client: MockClient((request) async {
          requestCount += 1;
          return http.Response('{"submissions":[]}', 200);
        }),
      );

      await expectLater(
        api.fetchCommunityFeed(),
        throwsA(isA<LingoApiException>()),
      );
      expect(requestCount, 0);
      api.close();
    });

    test('does not follow redirects with authenticated requests', () async {
      var followRedirects = true;
      var maxRedirects = -1;
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        client: MockClient((request) async {
          followRedirects = request.followRedirects;
          maxRedirects = request.maxRedirects;
          return http.Response(
            '',
            302,
            headers: {'location': 'https://other-origin.example.test/collect'},
          );
        }),
      );

      await expectLater(
        api.fetchCommunityFeed(),
        throwsA(
          isA<LingoApiException>().having(
            (error) => error.statusCode,
            'statusCode',
            302,
          ),
        ),
      );
      expect(followRedirects, isFalse);
      expect(maxRedirects, 0);
      api.close();
    });

    test('rejects successful responses with a non-JSON content type', () async {
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        client: MockClient((request) async {
          return http.Response(
            '{"submissions":[]}',
            200,
            headers: {'content-type': 'text/plain'},
          );
        }),
      );

      await expectLater(
        api.fetchCommunityFeed(),
        throwsA(isA<LingoApiException>()),
      );
      api.close();
    });

    test('rejects malformed JSON responses', () async {
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        client: MockClient((request) async {
          return http.Response(
            'not-json',
            200,
            headers: {'content-type': 'application/json'},
          );
        }),
      );

      await expectLater(
        api.fetchCommunityFeed(),
        throwsA(isA<LingoApiException>()),
      );
      api.close();
    });

    test('preserves non-success HTTP status codes', () async {
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        client: MockClient((request) async {
          return http.Response(
            '{"error":"forbidden"}',
            403,
            headers: {'content-type': 'application/json'},
          );
        }),
      );

      await expectLater(
        api.fetchCommunityFeed(),
        throwsA(
          isA<LingoApiException>().having(
            (error) => error.statusCode,
            'statusCode',
            403,
          ),
        ),
      );
      api.close();
    });

    test('rejects response bodies larger than the client limit', () async {
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        client: MockClient((request) async {
          return http.Response(
            'x' * (2 * 1024 * 1024 + 1),
            200,
            headers: {'content-type': 'application/json'},
          );
        }),
      );

      await expectLater(
        api.fetchCommunityFeed(),
        throwsA(isA<LingoApiException>()),
      );
      api.close();
    });

    test('times out a stalled request within the configured bound', () async {
      final pending = Completer<http.Response>();
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        requestTimeout: const Duration(milliseconds: 10),
        client: MockClient((request) => pending.future),
      );

      await expectLater(
        api.fetchCommunityFeed(),
        throwsA(isA<LingoApiException>()),
      );
      api.close();
    });

    test('sends a validated idempotency key with vote requests', () async {
      var idempotencyHeader = '';
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        client: MockClient((request) async {
          idempotencyHeader = request.headers['idempotency-key'] ?? '';
          return http.Response('', 204);
        }),
      );

      await api.voteForSubmission(
        'submission-1',
        idempotencyKey: '0123456789abcdef0123456789abcdef',
      );
      expect(idempotencyHeader, '0123456789abcdef0123456789abcdef');
      api.close();
    });

    test('rejects malformed vote idempotency keys before sending', () async {
      var requestCount = 0;
      final api = LingoApiClient(
        baseUri: Uri.parse('https://staging-api.example.test'),
        tokenProvider: () async => 'firebase-id-token',
        client: MockClient((request) async {
          requestCount += 1;
          return http.Response('', 204);
        }),
      );

      await expectLater(
        api.voteForSubmission('submission-1', idempotencyKey: 'not-a-key'),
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
          return http.Response(
            jsonEncode({'submissions': []}),
            200,
            headers: {'content-type': 'application/json'},
          );
        }),
      );

      final feed = await api.fetchCommunityFeed();
      expect(authorization, 'Bearer firebase-id-token');
      expect(feed.submissions, isEmpty);
      api.close();
    });
  });
}
