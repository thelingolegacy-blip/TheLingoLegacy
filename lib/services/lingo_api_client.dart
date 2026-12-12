import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/lingo_tv_models.dart';

typedef AccessTokenProvider = Future<String?> Function();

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
  })  : baseUri = baseUri ??
            (const String.fromEnvironment('LINGO_API_BASE_URL').isEmpty
                ? Uri()
                : Uri.parse(const String.fromEnvironment('LINGO_API_BASE_URL'))),
        tokenProvider = tokenProvider ?? (() async => null),
        _client = client ?? http.Client();

  final Uri baseUri;
  final AccessTokenProvider tokenProvider;
  final http.Client _client;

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

  Future<void> voteForSubmission(String submissionId) async {
    await _send(
      'POST',
      '/api/hub/votes',
      body: {'submission_id': submissionId, 'vote': 'UP'},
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
  }) async {
    if (!baseUri.hasAuthority || !['https', 'http'].contains(baseUri.scheme)) {
      throw const LingoApiException('LINGO staging API is not configured for this build.');
    }
    if (!baseUri.hasAuthority || !['https', 'http'].contains(baseUri.scheme)) {
      throw const LingoApiException('LINGO staging API is not configured for this build.');
    }
    final token = await tokenProvider();
    if (token == null || token.isEmpty) {
      throw const LingoApiException('Sign in is required to use LINGO TV and the Community Hub.');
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

    late final http.Response response;
    try {
      if (method == 'POST') {
        response = await _client.post(uri, headers: headers, body: encodedBody);
      } else {
        response = await _client.get(uri, headers: headers);
      }
    } catch (_) {
      throw const LingoApiException('The LINGO service could not be reached. Check your connection and try again.');
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw LingoApiException(
        'LINGO service request failed (HTTP ${response.statusCode}).',
        statusCode: response.statusCode,
      );
    }
    return response;
  }

  Map<String, dynamic> _decodeObject(String value) {
    try {
      final decoded = jsonDecode(value);
      if (decoded is Map<String, dynamic>) return decoded;
    } on FormatException {
      // Converted to a stable, user-safe API error below.
    }
    throw const LingoApiException('LINGO service returned an invalid response.');
  }

  void close() => _client.close();
}
