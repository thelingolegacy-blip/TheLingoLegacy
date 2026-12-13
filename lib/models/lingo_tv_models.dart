class TvChannel {
  const TvChannel({required this.id, required this.name, this.description = '', this.logoUrl});

  final String id;
  final String name;
  final String description;
  final Uri? logoUrl;

  factory TvChannel.fromJson(Map<String, dynamic> json) => TvChannel(
        id: _requiredString(json, 'id'),
        name: _requiredString(json, 'name'),
        description: json['description'] as String? ?? '',
        logoUrl: _optionalUri(json['logo_url']),
      );
}

class TvSegment {
  const TvSegment({
    required this.id,
    required this.title,
    required this.channelId,
    this.description = '',
    this.playbackUrl,
    this.creatorName,
    this.startsAt,
  });

  final String id;
  final String title;
  final String channelId;
  final String description;
  final Uri? playbackUrl;
  final String? creatorName;
  final DateTime? startsAt;

  factory TvSegment.fromJson(Map<String, dynamic> json) => TvSegment(
        id: _requiredString(json, 'id'),
        title: _requiredString(json, 'title'),
        channelId: _requiredString(json, 'channel_id'),
        description: json['description'] as String? ?? '',
        playbackUrl: _optionalUri(json['playback_url']),
        creatorName: json['creator_name'] as String?,
        startsAt: DateTime.tryParse(json['starts_at'] as String? ?? ''),
      );
}

class CreatorSubmission {
  const CreatorSubmission({
    required this.id,
    required this.creatorName,
    required this.title,
    this.description = '',
    this.thumbnailUrl,
    this.rotationWeight = 0,
    this.voteCount = 0,
    this.status = 'PENDING',
  });

  final String id;
  final String creatorName;
  final String title;
  final String description;
  final Uri? thumbnailUrl;
  final int rotationWeight;
  final int voteCount;
  final String status;

  factory CreatorSubmission.fromJson(Map<String, dynamic> json) => CreatorSubmission(
        id: _requiredString(json, 'id'),
        creatorName: _requiredString(json, 'creator_name'),
        title: _requiredString(json, 'title'),
        description: json['description'] as String? ?? '',
        thumbnailUrl: _optionalUri(json['thumbnail_url']),
        rotationWeight: _integer(json['rotation_weight']),
        voteCount: _integer(json['vote_count']),
        status: json['status'] as String? ?? 'PENDING',
      );
}

class HubFeed {
  const HubFeed({required this.submissions, this.generatedAt});

  final List<CreatorSubmission> submissions;
  final DateTime? generatedAt;

  factory HubFeed.fromJson(Map<String, dynamic> json) => HubFeed(
        submissions: (json['submissions'] as List<dynamic>? ?? const [])
            .whereType<Map<String, dynamic>>()
            .map(CreatorSubmission.fromJson)
            .toList(growable: false),
        generatedAt: DateTime.tryParse(json['generated_at'] as String? ?? ''),
      );
}

String _requiredString(Map<String, dynamic> json, String key) {
  final value = json[key];
  if (value is! String || value.trim().isEmpty) {
    throw FormatException('Missing or invalid "$key" field.');
  }
  return value;
}

Uri? _optionalUri(dynamic value) {
  if (value is! String || value.isEmpty) return null;
  final uri = Uri.tryParse(value);
  return uri != null && uri.scheme == 'https' && uri.host.isNotEmpty && uri.userInfo.isEmpty
      ? uri
      : null;
}

int _integer(dynamic value) => value is int ? value : int.tryParse('$value') ?? 0;
