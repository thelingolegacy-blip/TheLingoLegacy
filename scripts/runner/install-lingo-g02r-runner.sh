#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

# Run only on a freshly provisioned Ubuntu 22.04/24.04 nonproduction VM as root.
# Required inputs are short-lived and must be supplied through the process environment.
: "${RUNNER_TOKEN:?Set RUNNER_TOKEN to a short-lived repository runner registration token}"
: "${RUNNER_TARBALL_URL:?Set RUNNER_TARBALL_URL to the official GitHub runner release tarball URL}"
: "${RUNNER_TARBALL_SHA256:?Set RUNNER_TARBALL_SHA256 to the published SHA-256 checksum}"
: "${RUNNER_NAME:?Set RUNNER_NAME to a unique G02-R name, e.g. lingo-legacy-g02-r-01}"

RUNNER_LABELS="${RUNNER_LABELS:-lingo-g02-r}"
RUNNER_USER="actions-g02r"
RUNNER_DIR="/opt/actions-runner-g02r"
REPOSITORY_URL="https://github.com/thelingolegacy-blip/TheLingoLegacy"

if [[ $EUID -ne 0 ]]; then
  echo "Run this installer as root (sudo)." >&2
  exit 1
fi

if [[ ! "$RUNNER_NAME" =~ ^lingo-legacy-g02-r-[0-9]{2}$ ]]; then
  echo "Refusing non-canonical G02-R runner name: $RUNNER_NAME" >&2
  exit 3
fi
if [[ "$RUNNER_LABELS" != "lingo-g02-r" ]]; then
  echo "G02-R must use the dedicated lingo-g02-r label only." >&2
  exit 3
fi
if [[ "$RUNNER_TARBALL_URL" != https://github.com/actions/runner/releases/download/* ]]; then
  echo "Runner tarball must come from the official github.com/actions/runner release." >&2
  exit 1
fi
if id "$RUNNER_USER" >/dev/null 2>&1 || [[ -e "$RUNNER_DIR" ]]; then
  echo "Runner user or install directory already exists; inspect the host before continuing." >&2
  exit 1
fi

for tool in node npm git; do
  command -v "$tool" >/dev/null 2>&1 || {
    echo "Missing required host tool: $tool. Provision Node.js 22+ (with npm) and Git before runner registration." >&2
    exit 1
  }
done
NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
if (( NODE_MAJOR < 22 )); then
  echo "Node.js 22+ is required; found $(node --version)." >&2
  exit 1
fi
node --version
npm --version
git --version

apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y ca-certificates curl tar gzip
useradd --system --create-home --home-dir "/home/$RUNNER_USER" --shell /usr/sbin/nologin "$RUNNER_USER"
install -d -o "$RUNNER_USER" -g "$RUNNER_USER" -m 0750 "$RUNNER_DIR"

tmp="$(mktemp)"
cleanup() {
  rm -f "$tmp"
  unset RUNNER_TOKEN
}
trap cleanup EXIT

curl --fail --location --proto '=https' --tlsv1.2 "$RUNNER_TARBALL_URL" -o "$tmp"
printf '%s  %s\n' "$RUNNER_TARBALL_SHA256" "$tmp" | sha256sum --check --status || {
  echo "Runner archive checksum mismatch." >&2
  exit 1
}
tar -xzf "$tmp" -C "$RUNNER_DIR"
chown -R "$RUNNER_USER:$RUNNER_USER" "$RUNNER_DIR"
"$RUNNER_DIR/bin/installdependencies.sh"

# Ephemeral mode guarantees one job per registration. The host must be archived
# and recycled by the host operator after the job; do not re-register this host.
runuser -u "$RUNNER_USER" -- env \
  RUNNER_TOKEN="$RUNNER_TOKEN" \
  RUNNER_NAME="$RUNNER_NAME" \
  RUNNER_LABELS="$RUNNER_LABELS" \
  bash -c '
    set -euo pipefail
    cd /opt/actions-runner-g02r
    ./config.sh --unattended \
      --url "https://github.com/thelingolegacy-blip/TheLingoLegacy" \
      --token "$RUNNER_TOKEN" \
      --name "$RUNNER_NAME" \
      --labels "$RUNNER_LABELS" \
      --work "_work" \
      --ephemeral
  '

unset RUNNER_TOKEN
rm -f "$tmp"
trap - EXIT

cd "$RUNNER_DIR"
./svc.sh install "$RUNNER_USER"
./svc.sh start

echo "G02-R ephemeral runner service started."
echo "After its single job, archive sanitized _diag logs externally, destroy/re-image the host, and do not reuse the registration."
echo "Never add production secrets or production deployment permissions to this runner."
