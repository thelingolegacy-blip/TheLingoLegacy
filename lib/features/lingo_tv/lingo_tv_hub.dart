import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

import 'lingo_tv_api_client.dart';
import 'lingo_tv_models.dart';

const _ink = Color(0xFF08090E);
const _panel = Color(0xFF121725);
const _crimson = Color(0xFFC41E3A);
const _gold = Color(0xFFE6BD58);
const _muted = Color(0xFFAAB3C7);

const _apiBaseUrl = String.fromEnvironment('LINGO_TV_API_BASE_URL');

class LingoTvHub extends StatefulWidget {
  const LingoTvHub({super.key, this.apiClient});

  /// Injection point for tests and approved environment-specific composition.
  final LingoTvApiClient? apiClient;

  @override
  State<LingoTvHub> createState() => _LingoTvHubState();
}

class _LingoTvHubState extends State<LingoTvHub> {
  late final LingoTvApiClient _api;
  bool _ownsApi = false;
  bool _loading = false;
  String? _loadError;
  List<LingoTvChannel> _channels = const [];
  List<LingoHubPost> _posts = const [];

  @override
  void initState() {
    super.initState();
    _api = widget.apiClient ?? _createApiClient();
    _ownsApi = widget.apiClient == null;
    _refresh();
  }

  LingoTvApiClient _createApiClient() {
    return LingoTvApiClient(
      baseUrl: _apiBaseUrl,
      tokenProvider: () async {
        if (Firebase.apps.isEmpty) return null;
        final user = FirebaseAuth.instance.currentUser;
        if (user == null || !user.emailVerified) return null;
        return user.getIdToken();
      },
    );
  }

  @override
  void dispose() {
    if (_ownsApi) _api.close();
    super.dispose();
  }

  Future<void> _refresh() async {
    if (_loading) return;
    setState(() {
      _loading = true;
      _loadError = null;
    });
    try {
      final results = await Future.wait([
        _api.fetchChannels(),
        _api.fetchApprovedFeed(),
      ]);
      if (!mounted) return;
      setState(() {
        _channels = results[0] as List<LingoTvChannel>;
        _posts = results[1] as List<LingoHubPost>;
      });
    } on LingoTvApiException catch (error) {
      if (mounted) setState(() => _loadError = error.message);
    } catch (_) {
      if (mounted) {
        setState(() => _loadError =
            'The broadcast directory could not be loaded. Please try again.');
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2,
      child: Scaffold(
        backgroundColor: _ink,
        appBar: AppBar(
          title: const Text('LINGO TV + AITV'),
          backgroundColor: _ink,
          actions: [
            IconButton(
              tooltip: 'Refresh channels and creator feed',
              onPressed: _loading ? null : _refresh,
              icon: const Icon(Icons.refresh),
            ),
          ],
          bottom: const TabBar(
            tabs: [
              Tab(icon: Icon(Icons.live_tv_outlined), text: 'LINGO TV Live'),
              Tab(icon: Icon(Icons.groups_outlined), text: 'Community Hub'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            _TvChannelsView(
              channels: _channels,
              loading: _loading,
              error: _loadError,
              onRetry: _refresh,
            ),
            _CommunityView(
              posts: _posts,
              loading: _loading,
              error: _loadError,
              onRetry: _refresh,
            ),
          ],
        ),
      ),
    );
  }
}

class _TvChannelsView extends StatelessWidget {
  const _TvChannelsView({
    required this.channels,
    required this.loading,
    required this.error,
    required this.onRetry,
  });

  final List<LingoTvChannel> channels;
  final bool loading;
  final String? error;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: () async => onRetry(),
      child: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: _crimson.withValues(alpha: .65)),
              gradient: const LinearGradient(
                colors: [Color(0xFF32131F), _panel, _ink],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('ONE NETWORK. MANY WORLDS.',
                    style: TextStyle(
                        color: _gold,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 1.2)),
                SizedBox(height: 12),
                Text('Stories, creators, and culture — on your schedule.',
                    style: TextStyle(fontSize: 23, fontWeight: FontWeight.w800)),
                SizedBox(height: 10),
                Text(
                  'Explore the channel directory and discover approved creator programming. Live playback remains unavailable until the media-delivery and HLS adapters pass staging verification.',
                  style: TextStyle(color: _muted, height: 1.45),
                ),
              ],
            ),
          ),
          const SizedBox(height: 22),
          const Text('CHANNEL DIRECTORY',
              style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1)),
          const SizedBox(height: 10),
          if (loading && channels.isEmpty)
            const Center(
              child: Padding(
                padding: EdgeInsets.all(24),
                child: CircularProgressIndicator(color: _gold),
              ),
            )
          else if (error != null && channels.isEmpty)
            _RetryNotice(message: error!, onRetry: onRetry)
          else if (channels.isEmpty)
            const _StatusNotice(
              title: 'No staging channels returned',
              body: 'The staging API has not returned a channel directory yet. No channel or stream availability is being assumed.',
            )
          else
            for (final channel in channels)
              Card(
                color: _panel,
                child: ListTile(
                  leading: const CircleAvatar(
                    backgroundColor: Color(0xFF32131F),
                    child: Icon(Icons.play_circle_outline, color: _gold),
                  ),
                  title: Text(channel.title),
                  subtitle: Text(
                    '${channel.genre.isEmpty ? channel.slug : channel.genre} · ${channel.lifecycleStatus}',
                  ),
                  trailing: Chip(
                    label: Text(channel.lifecycleStatus),
                    visualDensity: VisualDensity.compact,
                  ),
                ),
              ),
          const SizedBox(height: 14),
          const _StatusNotice(
            title: 'Playback adapter not yet accepted',
            body: 'The current next-segment endpoint performs a reservation through GET. It must be converted to a protected state-changing POST before client playback can safely request segments. HLS ingest, transcoding, signed delivery, and 24/7 continuity remain separate acceptance items.',
          ),
        ],
      ),
    );
  }
}

class _CommunityView extends StatelessWidget {
  const _CommunityView({
    required this.posts,
    required this.loading,
    required this.error,
    required this.onRetry,
  });

  final List<LingoHubPost> posts;
  final bool loading;
  final String? error;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: () async => onRetry(),
      child: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          const Text('AITV COMMUNITY HUB',
              style: TextStyle(
                  color: _gold,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 1.2)),
          const SizedBox(height: 10),
          const Text('Discover the next creator worth watching.',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
          const SizedBox(height: 10),
          const Text(
            'Only posts approved by the moderation and rights-review workflow are eligible for this discovery feed.',
            style: TextStyle(color: _muted, height: 1.5),
          ),
          const SizedBox(height: 20),
          if (loading && posts.isEmpty)
            const Center(
              child: Padding(
                padding: EdgeInsets.all(24),
                child: CircularProgressIndicator(color: _gold),
              ),
            )
          else if (error != null && posts.isEmpty)
            _RetryNotice(message: error!, onRetry: onRetry)
          else if (posts.isEmpty)
            const _StatusNotice(
              title: 'No approved creator posts yet',
              body: 'The feed will display content only after creator identity, media safety, moderation, and rights checks are complete.',
            )
          else
            for (final post in posts)
              Card(
                color: _panel,
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const Icon(Icons.verified_outlined, color: _gold),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(post.title,
                                style: const TextStyle(
                                    fontWeight: FontWeight.w800,
                                    fontSize: 17)),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Text(
                        '${post.channelId} · ${post.mediaType}',
                        style: const TextStyle(color: _muted),
                      ),
                      const SizedBox(height: 8),
                      Semantics(
                        label: '${post.upvotes} community upvotes',
                        child: Row(
                          children: [
                            const Icon(Icons.thumb_up_alt_outlined,
                                size: 17, color: _gold),
                            const SizedBox(width: 6),
                            Text('${post.upvotes}'),
                            const Spacer(),
                            if (post.featuredRank > 0)
                              Text('Featured #${post.featuredRank}',
                                  style: const TextStyle(color: _gold)),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
          const SizedBox(height: 18),
          const _StatusNotice(
            title: 'Creator actions are approval-gated',
            body: 'Uploads, voting, boosts, and moderation decisions remain disabled until LINGO ID scopes, the media-review workflow, and the authoritative virtual-credit ledger are connected and independently tested.',
          ),
          const SizedBox(height: 12),
          const Text(
            'No paid airtime, sponsored advertising, or cash-value boosts are enabled in this preview.',
            style: TextStyle(color: _muted, fontSize: 12),
          ),
        ],
      ),
    );
  }
}

class _RetryNotice extends StatelessWidget {
  const _RetryNotice({required this.message, required this.onRetry});

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      liveRegion: true,
      child: _StatusNotice(
        title: 'Service temporarily unavailable',
        body: message,
        action: TextButton.icon(
          onPressed: onRetry,
          icon: const Icon(Icons.refresh),
          label: const Text('Try again'),
        ),
      ),
    );
  }
}

class _StatusNotice extends StatelessWidget {
  const _StatusNotice({
    required this.title,
    required this.body,
    this.action,
  });

  final String title;
  final String body;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: _panel,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFF39445A)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            const Icon(Icons.shield_outlined, color: _gold),
            const SizedBox(width: 8),
            Expanded(
              child: Text(title,
                  style: const TextStyle(fontWeight: FontWeight.w800)),
            ),
          ]),
          const SizedBox(height: 8),
          Text(body, style: const TextStyle(color: _muted, height: 1.45)),
          if (action != null) ...[
            const SizedBox(height: 8),
            action!,
          ],
        ],
      ),
    );
  }
}
