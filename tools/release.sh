#!/bin/bash
# 게임을 고친 뒤 실행: 버전 번호를 올리고 파일 목록을 새로 만든다. main에 올리면 모든 앱에 반영된다.
set -e; cd "$(dirname "$0")/../game"
for f in *.js; do node --check "$f"; done
b=$(sed -n '1s/build \([0-9]*\).*/\1/p' manifest.txt 2>/dev/null || true); m=$(sed -n '1s/.*minApp \([0-9]*\)/\1/p' manifest.txt 2>/dev/null || true)
{ echo "build $(( ${b:-0} + 1 )) minApp ${MIN_APP:-${m:-1}}"; find . -type f ! -name manifest.txt ! -name '.*' | sed 's#^\./##' | LC_ALL=C sort | while read -r f; do echo "$(sha256sum "$f" | cut -d' ' -f1) $(stat -c %s "$f") $f"; done; } > manifest.tmp
grep -v manifest.tmp manifest.tmp > manifest.txt; rm manifest.tmp; head -1 manifest.txt
