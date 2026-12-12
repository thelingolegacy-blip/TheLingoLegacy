import 'package:flutter/material.dart';

const _ink = Color(0xFF08090E);
const _panel = Color(0xFF121725);
const _crimson = Color(0xFFC41E3A);
const _gold = Color(0xFFE6BD58);
const _muted = Color(0xFFAAB3C7);

class LingoTvHub extends StatelessWidget {
  const LingoTvHub({super.key});

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2,
      child: Scaffold(
        backgroundColor: _ink,
        appBar: AppBar(
          title: const Text('LINGO TV + AITV'),
          backgroundColor: _ink,
          bottom: const TabBar(
            tabs: [
              Tab(icon: Icon(Icons.live_tv_outlined), text: 'LINGO TV Live'),
              Tab(icon: Icon(Icons.groups_outlined), text: 'Community Hub'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [_TvChannelsView(), _CommunityView()],
        ),
      ),
    );
  }
}

class _TvChannelsView extends StatelessWidget {
  const _TvChannelsView();

  static const channels = [
    ('AI Cinema & Drama', 'AI Cinema'),
    ('Sci-Fi & Fantasy Worlds', 'Sci-Fi'),
    ('Indie Creator Rotation', 'Indie Rotation'),
    ('AI Music & Audiovisuals', 'Music'),
  ];

  @override
  Widget build(BuildContext context) {
    return ListView(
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
                  style: TextStyle(color: _gold, fontWeight: FontWeight.w900, letterSpacing: 1.2)),
              SizedBox(height: 12),
              Text('Stories, creators, and culture — on your schedule.',
                  style: TextStyle(fontSize: 23, fontWeight: FontWeight.w800)),
              SizedBox(height: 10),
              Text(
                'Day-Zero preview. Channel infrastructure is being prepared; no live HLS stream is represented as available.',
                style: TextStyle(color: _muted, height: 1.45),
              ),
            ],
          ),
        ),
        const SizedBox(height: 22),
        const Text('CHANNEL DIRECTORY',
            style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1)),
        const SizedBox(height: 10),
        for (final channel in channels)
          Card(
            color: _panel,
            child: ListTile(
              leading: const CircleAvatar(
                backgroundColor: Color(0xFF32131F),
                child: Icon(Icons.play_circle_outline, color: _gold),
              ),
              title: Text(channel.$1),
              subtitle: Text('${channel.$2} · Planned'),
              trailing: const Chip(label: Text('STAGING'), visualDensity: VisualDensity.compact),
            ),
          ),
        const SizedBox(height: 14),
        const _StatusNotice(
          title: 'Broadcast not yet connected',
          body: 'HLS ingest, transcoding, media delivery, and 24/7 playback continuity require separate staging verification.',
        ),
      ],
    );
  }
}

class _CommunityView extends StatelessWidget {
  const _CommunityView();

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        const Text('AITV COMMUNITY HUB',
            style: TextStyle(color: _gold, fontWeight: FontWeight.w900, letterSpacing: 1.2)),
        const SizedBox(height: 10),
        const Text('Discover the next creator worth watching.',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
        const SizedBox(height: 10),
        const Text(
          'Creator uploads enter private quarantine and require identity, rights, and moderation review before appearing in public discovery or broadcast rotation.',
          style: TextStyle(color: _muted, height: 1.5),
        ),
        const SizedBox(height: 20),
        const _StatusNotice(
          title: 'Community feed is approval-gated',
          body: 'Approved creator posts will appear here when the staging API and verified identity service are connected.',
        ),
        const SizedBox(height: 18),
        OutlinedButton.icon(
          onPressed: null,
          icon: const Icon(Icons.upload_file_outlined),
          label: const Text('Submit creation — awaiting LINGO ID integration'),
        ),
        const SizedBox(height: 10),
        OutlinedButton.icon(
          onPressed: null,
          icon: const Icon(Icons.trending_up),
          label: const Text('Creator boosts — virtual-credit ledger pending'),
        ),
        const SizedBox(height: 18),
        const Text(
          'No paid airtime, sponsored advertising, or cash-value boosts are enabled in this preview.',
          style: TextStyle(color: _muted, fontSize: 12),
        ),
      ],
    );
  }
}

class _StatusNotice extends StatelessWidget {
  const _StatusNotice({required this.title, required this.body});
  final String title;
  final String body;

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
            Expanded(child: Text(title, style: const TextStyle(fontWeight: FontWeight.w800))),
          ]),
          const SizedBox(height: 8),
          Text(body, style: const TextStyle(color: _muted, height: 1.45)),
        ],
      ),
    );
  }
}
