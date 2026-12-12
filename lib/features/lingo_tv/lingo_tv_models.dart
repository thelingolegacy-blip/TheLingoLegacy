class LingoTvChannel {
  const LingoTvChannel({
    required this.id,
    required this.slug,
    required this.title,
    required this.genre,
    required this.lifecycleStatus,
  });

  final String id;
  final String slug;
  final String title;
  final String genre;
  final String lifecycleStatus;

  factory LingoTvChannel.fromJson(Map<String, dynamic> json) {
    return LingoTvChannel(
      id: _requiredString(json, 'channel_id'),
      slug: _requiredString(json, 'slug'),
      title: _requiredString(json, 'title'),
      genre: _optionalString(json, 'genre'),
      lifecycleStatus: _optionalString(json, 'lifecycle_status', fallback: 'PLANNED'),
    );
  }
}

class LingoHubPost {
  const LingoHubPost({
    required this.id,
    required this.title,
    required this.channelId,
    required this.mediaType,
    required this.assetId,
    required this.upvotes,
    required this.featuredRank,
  });

  final String id;
  final String title;
  final String channelId;
  final String mediaType;
  final String assetId;
  final int upvotes;
  final int featuredRank;

  factory LingoHubPost.fromJson(Map<String, dynamic> json) {
    return LingoHubPost(
      id: _requiredString(json, 'post_id'),
      title: _requiredString(json, 'title'),
      channelId: _requiredString(json, 'channel_id'),
      mediaType: _optionalString(json, 'media_type'),
      assetId: _requiredString(json, 'asset_id'),
      upvotes: _intValue(json['upvotes']),
      featuredRank: _intValue(json['featured_rank']),
    );
  }
}

String _requiredString(Map<String, dynamic> json, String key) {
  final value = json[key];
  if (value is! String || value.trim().isEmpty) {
    throw FormatException('Missing or invalid $key.');
  }
  return value;
}

String _optionalString(
  Map<String, dynamic> json,
  String key, {
  String fallback = '',
}) {
  final value = json[key];
  return value is String ? value : fallback;
}

int _intValue(dynamic value) => value is num ? value.toInt() : 0;
