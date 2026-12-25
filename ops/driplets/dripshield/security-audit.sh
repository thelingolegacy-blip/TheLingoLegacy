#!/usr/bin/env bash
set -euo pipefail
uname -a
ss -lntup
printf 'Inspect provider firewall independently; this output is not acceptance.\n'

