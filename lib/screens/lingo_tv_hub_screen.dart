import 'package:flutter/widgets.dart';

import '../features/lingo_tv/lingo_tv_hub.dart';

export '../features/lingo_tv/lingo_tv_hub.dart' show LingoTvHub;

/// Stable screen entrypoint for app routers and downstream Flutter modules.
class LingoTvHubScreen extends LingoTvHub {
  const LingoTvHubScreen({super.key, super.apiClient});
}
