// Mirrors ios/Podfile strip_unsupported_g_flag without changing the committed Podfile.
// Ruby stays the source of truth for the CocoaPods post_install hook.

export function stripUnsupportedGFlag(value) {
  if (value == null) return value;
  const flags = Array.isArray(value) ? value.slice() : String(value).split(/\s+/).filter(Boolean);
  const kept = flags.filter((flag) => flag !== '-G' && flag !== '-GCC_WARN_INHIBIT_ALL_WARNINGS');
  return Array.isArray(value) ? kept : kept.join(' ');
}

export function flagListHasUnsupportedG(value) {
  if (value == null) return false;
  const flags = Array.isArray(value) ? value : String(value).split(/\s+/).filter(Boolean);
  return flags.includes('-G') || flags.includes('-GCC_WARN_INHIBIT_ALL_WARNINGS');
}

export function podfileHasBoringSslWorkaround(podfile) {
  return podfile.includes("target.name == 'BoringSSL-GRPC'")
    && podfile.includes('strip_unsupported_g_flag')
    && podfile.includes("flag == '-G'")
    && podfile.includes("flag == '-GCC_WARN_INHIBIT_ALL_WARNINGS'")
    && podfile.includes("OTHER_CFLAGS")
    && podfile.includes("OTHER_CXXFLAGS")
    && podfile.includes("COMPILER_FLAGS");
}
