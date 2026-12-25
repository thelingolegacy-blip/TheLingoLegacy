import 'dart:async';
import 'dart:math';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:material_ui/material_ui.dart';
import 'package:video_player/video_player.dart';

import '../models/lingo_tv_models.dart';
import '../services/lingo_api_client.dart';
import '../services/lingo_bus_client.dart';

const _ink = Color(0xFF08090E);
const _panel = Color(0xFF141824);
const _gold = Color(0xFFE6BD58);
const _crimson = Color(0xFFC41E3A);
const _muted = Color(0xFFAAB3C7);

class LingoTvHubScreen extends StatefulWidget {
  const LingoTvHubScreen({super.key, this.api});

  final LingoApiClient? api;

  @override
  State<LingoTvHubScreen> createState() => _LingoTvHubScreenState();
}

class _LingoTvHubScreenState extends State<LingoTvHubScreen>
    with SingleTickerProviderStateMixin {
  late final LingoApiClient _api;
  late final TabController _tabs;
  TvSegment? _segment;
  HubFeed? _feed;
  VideoPlayerController? _player;
  LingoBusClient? _bus;
  StreamSubscription<LingoBusEvent>? _busSubscription;
  bool _loadingTv = false;
  bool _loadingHub = false;
  String? _tvError;
  String? _hubError;
  String _channelId = 'featured';
  final Set<String> _votingSubmissionIds = <String>{};
  final Map<String, String> _voteIdempotencyKeys = <String, String>{};
  int _tvRequestGeneration = 0;
  int _hubRequestGeneration = 0;

  @override
  void initState() {
    super.initState();
    _api = widget.api ??
        LingoApiClient(
          tokenProvider: () async => FirebaseAuth.instance.currentUser?.getIdToken(),
        );
    _tabs = TabController(length: 2, vsync: this);
    _loadTv();
    _loadHub();
    _connectBus();
  }

  @override
  void dispose() {
    _tabs.dispose();
    _player?.dispose();
    _busSubscription?.cancel();
    unawaited(_bus?.dispose());
    if (widget.api == null) _api.close();
    super.dispose();
  }

  Future<void> _connectBus() async {
    final apiOrigin = _api.baseUri;
    if (apiOrigin.scheme != 'https' ||
        !apiOrigin.hasAuthority ||
        apiOrigin.host.isEmpty ||
        (apiOrigin.path.isNotEmpty && apiOrigin.path != '/') ||
        apiOrigin.userInfo.isNotEmpty ||
        apiOrigin.hasQuery ||
        apiOrigin.hasFragment) {
      return;
    }

    try {
      final websocketUri = apiOrigin.replace(
        scheme: 'wss',
        path: '/bus',
        queryParameters: null,
        fragment: '',
        userInfo: '',
      );
      final bus = LingoBusClient(api: _api, websocketBaseUri: websocketUri);
      _bus = bus;
      _busSubscription = bus.events.listen(
        (event) {
          if (event.type == 'tv.rotation.updated') _loadTv();
          if (event.type == 'hub.feed.updated') _loadHub();
        },
        onError: (_) {
          if (mounted) {
            _notice('Live updates are reconnecting. Manual refresh remains available.');
          }
        },
      );
      await bus.connect();
    } catch (_) {
      if (mounted) {
        _notice('Live updates are unavailable; reconnect will be retried.');
      }
    }
  }

  Future<void> _loadTv() async {
    if (!mounted) return;
    final generation = ++_tvRequestGeneration;
    VideoPlayerController? nextPlayer;
    setState(() {
      _loadingTv = true;
      _tvError = null;
    });
    // Stop the previous channel while a replacement segment is being resolved.
    // Keep its controller alive until the new segment is ready so a failed fetch
    // does not destroy the last usable player instance.
    try { await _player?.pause(); } catch (_) {}
    if (!mounted || generation != _tvRequestGeneration) return;
    try {
      final segment = await _api.fetchNextSegment(channelId: _channelId);
      if (segment.playbackUrl != null) {
        nextPlayer = VideoPlayerController.networkUrl(segment.playbackUrl!);
        await nextPlayer.initialize().timeout(const Duration(seconds: 20));
      }
      if (!mounted || generation != _tvRequestGeneration) {
        await nextPlayer?.dispose();
        return;
      }
      final oldPlayer = _player;
      setState(() {
        _segment = segment;
        _player = nextPlayer;
        _loadingTv = false;
      });
      await oldPlayer?.dispose();
    } catch (error) {
      await nextPlayer?.dispose();
      if (mounted && generation == _tvRequestGeneration) {
        setState(() {
          _loadingTv = false;
          _tvError = error.toString();
        });
      }
    }
  }

  Future<void> _loadHub() async {
    if (!mounted) return;
    final generation = ++_hubRequestGeneration;
    setState(() {
      _loadingHub = true;
      _hubError = null;
    });
    try {
      final feed = await _api.fetchCommunityFeed();
      if (!mounted || generation != _hubRequestGeneration) return;
      setState(() {
        _feed = feed;
        _loadingHub = false;
      });
    } catch (error) {
      if (mounted && generation == _hubRequestGeneration) {
        setState(() {
          _loadingHub = false;
          _hubError = error.toString();
        });
      }
    }
  }

  String _newVoteIdempotencyKey() {
    final random = Random.secure();
    return List<int>.generate(16, (_) => random.nextInt(256))
        .map((byte) => byte.toRadixString(16).padLeft(2, '0'))
        .join();
  }

  Future<void> _vote(CreatorSubmission submission) async {
    if (_votingSubmissionIds.contains(submission.id) ||
        submission.status != 'APPROVED') {
      return;
    }
    final idempotencyKey = _voteIdempotencyKeys.putIfAbsent(
      submission.id,
      _newVoteIdempotencyKey,
    );
    setState(() => _votingSubmissionIds.add(submission.id));
    try {
      await _api.voteForSubmission(
        submission.id,
        idempotencyKey: idempotencyKey,
      );
      _voteIdempotencyKeys.remove(submission.id);
      await _loadHub();
      if (mounted) _notice('Your vote was recorded.');
    } catch (error) {
      // Retain the key so a retry after an ambiguous network result is safe.
      if (mounted) _notice(error.toString());
    } finally {
      if (mounted) {
        setState(() {
          _votingSubmissionIds.remove(submission.id);
        });
      }
    }
  }

  void _notice(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), behavior: SnackBarBehavior.floating),
    );
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 900;
    return Scaffold(
      backgroundColor: _ink,
      appBar: AppBar(
        backgroundColor: _ink,
        title: const Text('LINGO TV + COMMUNITY HUB',
            style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: .5)),
        bottom: wide ? null : TabBar(
          controller: _tabs,
          indicatorColor: _gold,
          labelColor: _gold,
          unselectedLabelColor: _muted,
          tabs: const [
            Tab(icon: Icon(Icons.live_tv), text: 'LIVE TV'),
            Tab(icon: Icon(Icons.groups_outlined), text: 'COMMUNITY'),
          ],
        ),
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1440),
          child: wide
              ? Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Expanded(child: _tvPanel()),
                    const VerticalDivider(width: 1, color: Color(0xFF30384B)),
                    Expanded(child: _hubPanel()),
                  ],
                )
              : TabBarView(
                  controller: _tabs,
                  children: [_tvPanel(), _hubPanel()],
                ),
        ),
      ),
    );
  }

  Widget _tvPanel() => RefreshIndicator(
        onRefresh: _loadTv,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            _eyebrow('THE LINGO LEGACY BROADCAST NETWORK'),
            const SizedBox(height: 12),
            _channelSelector(),
            const SizedBox(height: 16),
            AspectRatio(
              aspectRatio: 16 / 9,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(18),
                child: Container(
                  color: Colors.black,
                  child: _loadingTv
                      ? const Center(child: CircularProgressIndicator())
                      : _player != null && _player!.value.isInitialized
                          ? Stack(
                              alignment: Alignment.bottomCenter,
                              children: [
                                VideoPlayer(_player!),
                                VideoProgressIndicator(_player!,
                                    allowScrubbing: true,
                                    colors: const VideoProgressColors(
                                      playedColor: _crimson,
                                      bufferedColor: _muted,
                                      backgroundColor: Colors.white24,
                                    )),
                              ],
                            )
                          : const Center(
                              child: Column(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(Icons.live_tv,
                                      color: _gold, size: 48),
                                  SizedBox(height: 10),
                                  Text('Broadcast player',
                                      style: TextStyle(
                                          color: Colors.white,
                                          fontWeight: FontWeight.bold)),
                                  Text('A verified stream is required.',
                                      style: TextStyle(color: _muted)),
                                ],
                              ),
                            ),
                ),
              ),
            ),
            if (_player != null) _playbackControls(),
            const SizedBox(height: 18),
            if (_tvError != null) _errorPanel(_tvError!, _loadTv),
            if (_segment != null) ...[
              Text(_segment!.title,
                  style: const TextStyle(
                      color: Colors.white,
                      fontSize: 22,
                      fontWeight: FontWeight.w900)),
              const SizedBox(height: 6),
              Text(_segment!.description,
                  style: const TextStyle(color: _muted, height: 1.45)),
              if (_segment!.creatorName != null)
                Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child: Text('CREATOR  ·  ${_segment!.creatorName}',
                      style: const TextStyle(color: _gold, fontSize: 12)),
                ),
            ],
            const SizedBox(height: 18),
            _infoPanel(
              'CHANNEL GUIDE',
              'Channel schedules and XMLTV listings appear when the broadcast guide service is connected.',
              Icons.calendar_month_outlined,
            ),
          ],
        ),
      );

  Widget _hubPanel() => RefreshIndicator(
        onRefresh: _loadHub,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            _eyebrow('AITV COMMUNITY HUB'),
            const SizedBox(height: 8),
            const Text('Discover creators. Support original work.',
                style: TextStyle(
                    color: Colors.white,
                    fontSize: 22,
                    fontWeight: FontWeight.w900)),
            const SizedBox(height: 6),
            const Text(
              'Explore submissions and community engagement. Voting is authenticated and server-authoritative.',
              style: TextStyle(color: _muted, height: 1.45),
            ),
            const SizedBox(height: 16),
            if (_loadingHub)
              const Center(child: CircularProgressIndicator())
            else if (_hubError != null)
              _errorPanel(_hubError!, _loadHub)
            else if (_feed == null || _feed!.submissions.isEmpty)
              _infoPanel('CREATOR FEED',
                  'No creator submissions are available yet.', Icons.movie_outlined)
            else
              ..._feed!.submissions.map(_submissionCard),
          ],
        ),
      );

  Widget _channelSelector() {
    const channels = [
      ('featured', 'Featured'),
      ('cinema', 'AI Cinema'),
      ('music', 'AI Music'),
      ('indie', 'Indie Creators'),
      ('kids', 'Kids AI'),
      ('business', 'Small Business'),
    ];
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: channels
          .map((channel) => ChoiceChip(
                label: Text(channel.$2),
                selected: _channelId == channel.$1,
                onSelected: (selected) {
                  if (!selected || _channelId == channel.$1) return;
                  setState(() => _channelId = channel.$1);
                  _loadTv();
                },
              ))
          .toList(),
    );
  }

  Widget _playbackControls() => ValueListenableBuilder<VideoPlayerValue>(
        valueListenable: _player!,
        builder: (context, value, _) => Row(
          children: [
            IconButton(
              tooltip: value.isPlaying ? 'Pause' : 'Play',
              onPressed: () async {
                if (value.isPlaying) {
                  await _player!.pause();
                } else {
                  await _player!.play();
                }
              },
              icon: Icon(value.isPlaying ? Icons.pause : Icons.play_arrow,
                  color: _gold),
            ),
            IconButton(
              tooltip: 'Restart',
              onPressed: () => _player!.seekTo(Duration.zero),
              icon: const Icon(Icons.replay, color: _muted),
            ),
            const Spacer(),
            Text(
              value.isPlaying ? 'PLAYING' : 'PAUSED',
              style: const TextStyle(
                  color: _gold, fontSize: 11, fontWeight: FontWeight.w900),
            ),
          ],
        ),
      );

  Widget _submissionCard(CreatorSubmission item) => Card(
        color: _panel,
        margin: const EdgeInsets.only(bottom: 12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(children: [
                const Icon(Icons.person_outline, color: _gold),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(item.creatorName,
                      style: const TextStyle(
                          color: _gold, fontWeight: FontWeight.bold)),
                ),
                Text(item.status,
                    style: const TextStyle(color: _muted, fontSize: 10)),
              ]),
              const SizedBox(height: 10),
              Text(item.title,
                  style: const TextStyle(
                      color: Colors.white,
                      fontSize: 17,
                      fontWeight: FontWeight.w800)),
              if (item.description.isNotEmpty) ...[
                const SizedBox(height: 6),
                Text(item.description,
                    style: const TextStyle(color: _muted, height: 1.4)),
              ],
              const SizedBox(height: 12),
              Row(children: [
                Text('${item.voteCount} votes',
                    style: const TextStyle(color: _muted, fontSize: 12)),
                const SizedBox(width: 12),
                Text('Rotation weight ${item.rotationWeight}',
                    style: const TextStyle(color: _muted, fontSize: 12)),
                const Spacer(),
                OutlinedButton.icon(
                  onPressed: _votingSubmissionIds.contains(item.id) || item.status != 'APPROVED'
                      ? null
                      : () => _vote(item),
                  icon: const Icon(Icons.thumb_up_alt_outlined, size: 16),
                  label: const Text('Vote'),
                ),
              ]),
            ],
          ),
        ),
      );

  Widget _eyebrow(String value) => Text(
        value,
        style: const TextStyle(
            color: _gold,
            fontSize: 10,
            fontWeight: FontWeight.w900,
            letterSpacing: 1.4),
      );

  Widget _errorPanel(String message, Future<void> Function() retry) => Card(
        color: const Color(0xFF2B1720),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('SERVICE UNAVAILABLE',
                  style: TextStyle(
                      color: Color(0xFFFFA7B7),
                      fontWeight: FontWeight.w900)),
              const SizedBox(height: 6),
              Text(message,
                  style: const TextStyle(color: Colors.white70, fontSize: 12)),
              Align(
                alignment: Alignment.centerRight,
                child: TextButton.icon(
                  onPressed: retry,
                  icon: const Icon(Icons.refresh),
                  label: const Text('Retry'),
                ),
              ),
            ],
          ),
        ),
      );

  Widget _infoPanel(String title, String message, IconData icon) => Card(
        color: _panel,
        child: ListTile(
          leading: Icon(icon, color: _gold),
          title: Text(title,
              style: const TextStyle(
                  color: Colors.white, fontWeight: FontWeight.w900)),
          subtitle: Text(message,
              style: const TextStyle(color: _muted, height: 1.4)),
        ),
      );
}
