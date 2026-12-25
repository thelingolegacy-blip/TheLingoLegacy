#!/usr/bin/env bash
set -euo pipefail
[[ $(uname -s) == Linux && $(uname -m) == x86_64 ]] || exit 1
hostname
cat /etc/os-release
free -h
df -h
printf 'Inspection only; no packages installed.\n'

