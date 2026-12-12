import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'lingo_tv_models.dart';

typedef LingoAccessTokenProvider = Future<String?> Function();

class LingoTvApiException implements Exception {
  const LingoTvApiException(this.message, {this.statusCode, this.code});

  final String message;
  final int? statusCode;
  final String? code;

  @override
  String toString() => message;
}

/// Read-only directory/feed client plus explicitly authenticated queue claims.
///
/// The client does not invent playback URLs. A queue claim is a reservation,
/// not proof that an HLS stream or media-delivery adapter is available.
class LingoTvApiClient {
  LingoTvApiClient({
    required this.baseUrl,
    this.tokenProvider,
    http.Client? httpClient,
    this.timeout = const Duration(seconds: 12),
  }) : _http = httpClient ?? http.Client();

  final String baseUrl;
  final LingoAccessTokenProvider? tokenProvider;
  final Duration timeout;
  final http.Client _http;

  Future<List<LingoTvChannel>> fetchChannels() async {
    final body = await _request('/api/tv/channels');
    final values = body['channels'];
    if (values is! List) {
      throw const LingoTvApiException('The channel response was invalid.');
    }
    return values
        .whereType<Map>()
        .map((item) => LingoTvChannel.fromJson(Map<String, dynamic>.from(item)))
        .toList(growable: false);
  }

  Future<List<LingoHubPost>> fetchApprovedFeed() async {
    final body = await _request('/api/hub/feed');
    final values = body['trending'];
    if (values is! List) {
      throw const LingoTvApiException(
        'The Community Hub response was invalid.',
      );
    }
    return values
        .whereType<Map>()
        .map((item) => LingoHubPost.fromJson(Map<String, dynamic>.from(item)))
        .toList(growable: false);
  }

  Future<LingoBroadcastClaim> claimNextSegment({
    required String channelId,
  }) async {
    final body = await _request(
      '/api/tv/next-segment',
      method: 'POST',
      body: jsonEncode({'channel_id': channelId}),
      requireAuthentication: true,
    );
    return LingoBroadcastClaim.fromJson(body);
  }

  Future<Map<String, dynamic>> _request(
    String path, {
    String method = 'GET',
    String? body,
    bool requireAuthentication = false,
  }) async {
    final normalizedBase = baseUrl.trim();
    final base = Uri.tryParse(normalizedBase);
    if (base == null ||
        !base.hasAuthority ||
        (base.scheme != 'https' && base.scheme != 'http')) {
      throw const LingoTvApiException(
        'The LINGO TV staging API is not configured. This screen remains in preview mode.',
      );
    }
    if (base.scheme != 'https' && !base.host.contains('localhost')) {
      throw const LingoTvApiException('The LINGO TV API must use HTTPS.');
    }

    final token = await tokenProvider?.call();
    if (requireAuthentication && (token == null || token.isEmpty)) {
      throw const LingoTvApiException(
        'Sign in with an approved LINGO ID account before requesting a broadcast reservation.',
        statusCode: 401,
        code: 'AUTH_REQUIRED',
      );
    }
    final headers = <String, String>{
      'accept': 'application/json',
      if (body != null) 'content-type': 'application/json',
      if (token != null && token.isNotEmpty) 'authorization': 'Bearer $token',
    };

    try {
      final uri = base.resolve(path);
      final response = method == 'POST'
          ? await _http
              .post(uri, headers: headers, body: body)
              .timeout(timeout)
          : await _http.get(uri, headers: headers).timeout(timeout);
      Map<String, dynamic> decoded;
      try {
        final value = jsonDecode(response.body);
        if (value is! Map) {
          throw const FormatException('Expected a JSON object.');
        }
        decoded = Map<String, dynamic>.from(value);
      } on FormatException {
        throw const LingoTvApiException(
          'The LINGO TV API returned invalid data.',
        );
      }

      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw LingoTvApiException(
          _safeMessage(decoded['message']) ??
              _safeMessage(decoded['error']) ??
              'The LINGO TV service is temporarily unavailable.',
          statusCode: response.statusCode,
          code: decoded['code'] is String ? decoded['code'] as String : null,
        );
      }
      if (decoded['ok'] == false) {
        throw LingoTvApiException(
          _safeMessage(decoded['message']) ??
              _safeMessage(decoded['error']) ??
              'The request was not accepted.',
          statusCode: response.statusCode,
          code: decoded['code'] is String ? decoded['code'] as String : null,
        );
      }
      return decoded;
    } on TimeoutException {
      throw const LingoTvApiException(
        'The LINGO TV service timed out. Try again.',
      );
    } on http.ClientException {
      throw const LingoTvApiException(
        'Could not reach the LINGO TV service.',
      );
    }
  }

  String? _safeMessage(dynamic value) {
    if (value is! String || value.trim().isEmpty) return null;
    return value.length > 180 ? value.substring(0, 180) : value;
  }

  void close() => _http.close();
}
