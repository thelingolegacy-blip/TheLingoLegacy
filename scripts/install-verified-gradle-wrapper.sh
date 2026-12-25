#!/usr/bin/env bash
set -euo pipefail
# Only ephemeral build workspaces. No distribution or wrapper is executed here.
test "$#" = 1
android="$1"
props="$android/gradle/wrapper/gradle-wrapper.properties"
test -f "$props"
grep -Fxq 'distributionUrl=https\://services.gradle.org/distributions/gradle-9.5.0-all.zip' "$props"
expected_dist=a3c4ba4aca8f0075688b9c5b18939fd28e8cb4357c227da5c1d9f38343791439
if grep -q '^distributionSha256Sum=' "$props"; then
  grep -Fxq "distributionSha256Sum=$expected_dist" "$props"
else
  printf '\ndistributionSha256Sum=%s\n' "$expected_dist" >> "$props"
fi
tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT
curl -fLsS --retry 2 --max-time 30 https://raw.githubusercontent.com/gradle/gradle/v9.5.0/gradle/wrapper/gradle-wrapper.jar -o "$tmp"
printf '%s  %s\n' 497c8c2a7e5031f6aa847f88104aa80a93532ec32ee17bdb8d1d2f67a194a9c7 "$tmp" | sha256sum -c
install -m 0644 "$tmp" "$android/gradle/wrapper/gradle-wrapper.jar"
