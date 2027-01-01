import 'package:flutter_test/flutter_test.dart';
import 'package:lingo_legacy/models/lingo_tv_models.dart';

void main() {
  group('LINGO TV models', () {
    test('parses a channel', () {
      final channel = TvChannel.fromJson({
        'id': 'cinema',
        'name': 'AI Cinema & Drama',
        'description': 'Original creator stories',
        'logo_url': 'https://cdn.example.test/cinema.webp',
      });
      expect(channel.id, 'cinema');
      expect(channel.name, 'AI Cinema & Drama');
      expect(channel.logoUrl?.scheme, 'https');
    });

    test('rejects malformed required channel fields', () {
      expect(
        () => TvChannel.fromJson({'id': '', 'name': 'Cinema'}),
        throwsFormatException,
      );
    });

    test('parses creator submissions and engagement metrics', () {
      final item = CreatorSubmission.fromJson({
        'id': 'submission-1',
        'creator_name': 'Creator One',
        'title': 'A New Story',
        'vote_count': 12,
        'rotation_weight': 24,
        'status': 'APPROVED',
      });
      expect(item.voteCount, 12);
      expect(item.rotationWeight, 24);
      expect(item.status, 'APPROVED');
    });

    test('rejects non-http media URLs', () {
      final segment = TvSegment.fromJson({
        'id': 'segment-1',
        'title': 'Episode One',
        'channel_id': 'cinema',
        'playback_url': 'javascript:alert(1)',
      });
      expect(segment.playbackUrl, isNull);
    });

    test('rejects plaintext HTTP media URLs', () {
      final segment = TvSegment.fromJson({
        'id': 'segment-2',
        'title': 'Episode Two',
        'channel_id': 'cinema',
        'playback_url': 'http://media.example.test/stream.m3u8',
      });
      expect(segment.playbackUrl, isNull);
    });

    test('parses empty community feed safely', () {
      final feed = HubFeed.fromJson({'submissions': []});
      expect(feed.submissions, isEmpty);
    });
  });
}
