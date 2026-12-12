import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:http/http.dart' as http;

import '../models/lingo_tv_models.dart';

typedef AccessTokenProvider = Future<String?> Function();

const _maxApiResponseBytes = 2 * 1024 * 1024;

class LingoApiException implements Exception {
  const LingoApiException(this.message, {this.statusCode});
  final String message;
  final int? statusCode;

  @override
  String toString() => message;
}

/// Authenticated client for the TV and Community Hub API contract.
///
/// The API origin is configurable at build time. No endpoint is assumed live:
/// requests fail visibly until the corresponding staging API is implemented.
class LingoApiClient {
  LingoApiClient({
    Uri? baseUri,
    AccessTokenProvider? tokenProvider,
    http.Client? client,
    Duration requestTimeout = const Duration(seconds: 15),
  })  : baseUri = baseUri ??
            (const String.fromEnvironment('LINGO_API_BASE_URL').isEmpty
                ? Uri()
                : Uri.parse(const String.fromEnvironment('LINGO_API_BASE_URL'))),
        tokenProvider = tokenProvider ?? (() async => null),
        _client = client ?? http.Client(),
        _requestTimeout = requestTimeout;

  final Uri baseUri;
  final AccessTokenProvider tokenProvider;
  final http.Client _client;
  final Duration _requestTimeout;

  Future<TvSegment> fetchNextSegment({required String channelId}) async {
    final response = await _send(
      'GET',
      '/api/tv/next-segment',
      query: {'channel_id': channelId},
    );
    final body = _decodeObject(response.body);
    final segment = body['segment'];
    if (segment is! Map<String, dynamic>) {
      throw const LingoApiException('TV response did not contain a segment.');
    }
    return TvSegment.fromJson(segment);
  }

  Future<HubFeed> fetchCommunityFeed() async {
    final response = await _send('GET', '/api/hub/feed');
    return HubFeed.fromJson(_decodeObject(response.body));
  }

  Future<void> voteForSubmission(
    String submissionId, {
    required String idempotencyKey,
  }) async {
    if (!RegExp(r'^[a-f0-9]{32}
    await _send(
      'POST',
      '/api/hub/votes',
      body: {'submission_id': submissionId, 'vote': 'UP'},
      additionalHeaders: {'Idempotency-Key': idempotencyKey},
      expectJson: false,
    );
  }

  Future<String> requestRealtimeTicket() async {
    final response = await _send('POST', '/api/realtime/ticket', body: const {});
    final ticket = _decodeObject(response.body)['ticket'];
    if (ticket is! String || ticket.isEmpty) {
      throw const LingoApiException('Realtime ticket was not returned.');
    }
    return ticket;
  }

  Future<http.Response> _send(
    String method,
    String path, {
    Map<String, String>? query,
    Map<String, dynamic>? body,
    bool expectJson = true,
    Map<String, String>? additionalHeaders,
  }) async {
    if (!baseUri.hasAuthority ||
        baseUri.scheme != 'https' ||
        baseUri.userInfo.isNotEmpty ||
        baseUri.hasQuery ||
        baseUri.hasFragment) {
      throw const LingoApiException(
        'A valid HTTPS LINGO staging API origin is required for this build.',
      );
    }
    final token = await tokenProvider();
    if (token == null || token.isEmpty) {
      throw const LingoApiException(
        'Sign in is required to use LINGO TV and the Community Hub.',
      );
    }
    final uri = baseUri.replace(
      path: '${baseUri.path.replaceFirst(RegExp(r'/$'), '')}$path',
      queryParameters: query,
    );
    final headers = <String, String>{
      'Accept': 'application/json',
      'Authorization': 'Bearer $token',
    };
    final encodedBody = body == null ? null : jsonEncode(body);
    if (encodedBody != null) headers['Content-Type'] = 'application/json';
    if (additionalHeaders != null) headers.addAll(additionalHeaders);

    final request = http.Request(method, uri)
      ..headers.addAll(headers)
      ..followRedirects = false
      ..maxRedirects = 0;
    if (encodedBody != null) request.body = encodedBody;

    late final http.Response response;
    try {
      final streamed = await _client
          .send(request)
          .timeout(_requestTimeout);
      response = await _readBoundedResponse(streamed)
          .timeout(_requestTimeout);
    } on TimeoutException {
      throw const LingoApiException(
        'The LINGO service request timed out. Please try again.',
      );
    } catch (_) {
      throw const LingoApiException(
        'The LINGO service could not be reached. Check your connection and try again.',
      );
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw LingoApiException(
        'LINGO service request failed (HTTP ${response.statusCode}).',
        statusCode: response.statusCode,
      );
    }

    if (expectJson) {
      final contentType = (response.headers['content-type'] ?? '')
          .split(';')
          .first
          .trim()
          .toLowerCase();
      if (contentType != 'application/json') {
        throw const LingoApiException(
          'LINGO service returned an unexpected content type.',
        );
      }
    }
    return response;
  }

  Future<http.Response> _readBoundedResponse(
    http.StreamedResponse streamed,
  ) async {
    final declaredLength = streamed.contentLength;
    if (declaredLength != null && declaredLength > _maxApiResponseBytes) {
      throw const LingoApiException(
        'LINGO service response exceeded the allowed size.',
      );
    }

    final bytes = BytesBuilder(copy: false);
    var totalBytes = 0;
    await for (final chunk in streamed.stream) {
      totalBytes += chunk.length;
      if (totalBytes > _maxApiResponseBytes) {
        throw const LingoApiException(
          'LINGO service response exceeded the allowed size.',
        );
      }
      bytes.add(chunk);
    }

    return http.Response.bytes(
      bytes.takeBytes(),
      streamed.statusCode,
      request: streamed.request,
      headers: streamed.headers,
      isRedirect: streamed.isRedirect,
      persistentConnection: streamed.persistentConnection,
      reasonPhrase: streamed.reasonPhrase,
    );
  }

  Map<String, dynamic> _decodeObject(String value) {
    try {
      final decoded = jsonDecode(value);
      if (decoded is Map<String, dynamic>) return decoded;
    } on FormatException {
      // Converted to a stable, user-safe API error below.
    }
    throw const LingoApiException(
      'LINGO service returned an invalid response.',
    );
  }

  void close() => _client.close();
}
).hasMatch(idempotencyKey)) {
      throw const LingoApiException('A valid vote idempotency key is required.');
    }
    await _send(
      'POST',
      '/api/hub/votes',
      body: {'submission_id': submissionId, 'vote': 'UP'},
      expectJson: false,
    );
  }

  Future<String> requestRealtimeTicket() async {
    final response = await _send('POST', '/api/realtime/ticket', body: const {});
    final ticket = _decodeObject(response.body)['ticket'];
    if (ticket is! String || ticket.isEmpty) {
      throw const LingoApiException('Realtime ticket was not returned.');
    }
    return ticket;
  }

  Future<http.Response> _send(
    String method,
    String path, {
    Map<String, String>? query,
    Map<String, dynamic>? body,
    bool expectJson = true,
  }) async {
    if (!baseUri.hasAuthority ||
        baseUri.scheme != 'https' ||
        baseUri.userInfo.isNotEmpty ||
        baseUri.hasQuery ||
        baseUri.hasFragment) {
      throw const LingoApiException(
        'A valid HTTPS LINGO staging API origin is required for this build.',
      );
    }
    final token = await tokenProvider();
    if (token == null || token.isEmpty) {
      throw const LingoApiException(
        'Sign in is required to use LINGO TV and the Community Hub.',
      );
    }
    final uri = baseUri.replace(
      path: '${baseUri.path.replaceFirst(RegExp(r'/$'), '')}$path',
      queryParameters: query,
    );
    final headers = <String, String>{
      'Accept': 'application/json',
      'Authorization': 'Bearer $token',
    };
    final encodedBody = body == null ? null : jsonEncode(body);
    if (encodedBody != null) headers['Content-Type'] = 'application/json';

    final request = http.Request(method, uri)
      ..headers.addAll(headers)
      ..followRedirects = false
      ..maxRedirects = 0;
    if (encodedBody != null) request.body = encodedBody;

    late final http.Response response;
    try {
      final streamed = await _client
          .send(request)
          .timeout(_requestTimeout);
      response = await _readBoundedResponse(streamed)
          .timeout(_requestTimeout);
    } on TimeoutException {
      throw const LingoApiException(
        'The LINGO service request timed out. Please try again.',
      );
    } catch (_) {
      throw const LingoApiException(
        'The LINGO service could not be reached. Check your connection and try again.',
      );
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw LingoApiException(
        'LINGO service request failed (HTTP ${response.statusCode}).',
        statusCode: response.statusCode,
      );
    }

    if (expectJson) {
      final contentType = (response.headers['content-type'] ?? '')
          .split(';')
          .first
          .trim()
          .toLowerCase();
      if (contentType != 'application/json') {
        throw const LingoApiException(
          'LINGO service returned an unexpected content type.',
        );
      }
    }
    return response;
  }

  Future<http.Response> _readBoundedResponse(
    http.StreamedResponse streamed,
  ) async {
    final declaredLength = streamed.contentLength;
    if (declaredLength != null && declaredLength > _maxApiResponseBytes) {
      throw const LingoApiException(
        'LINGO service response exceeded the allowed size.',
      );
    }

    final bytes = BytesBuilder(copy: false);
    var totalBytes = 0;
    await for (final chunk in streamed.stream) {
      totalBytes += chunk.length;
      if (totalBytes > _maxApiResponseBytes) {
        throw const LingoApiException(
          'LINGO service response exceeded the allowed size.',
        );
      }
      bytes.add(chunk);
    }

    return http.Response.bytes(
      bytes.takeBytes(),
      streamed.statusCode,
      request: streamed.request,
      headers: streamed.headers,
      isRedirect: streamed.isRedirect,
      persistentConnection: streamed.persistentConnection,
      reasonPhrase: streamed.reasonPhrase,
    );
  }

  Map<String, dynamic> _decodeObject(String value) {
    try {
      final decoded = jsonDecode(value);
      if (decoded is Map<String, dynamic>) return decoded;
    } on FormatException {
      // Converted to a stable, user-safe API error below.
    }
    throw const LingoApiException(
      'LINGO service returned an invalid response.',
    );
  }

  void close() => _client.close();
}
