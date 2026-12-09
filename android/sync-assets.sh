#!/usr/bin/env bash
# Copies the web app from the repo root into the Android assets folder and
# points it at the bundled copy of Leaflet instead of the CDN.
set -euo pipefail
cd "$(dirname "$0")"
OUT=app/src/main/assets
CDN='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/'
rm -rf "$OUT"
mkdir -p "$OUT/leaflet"
cp -r ../icons "$OUT/icons"
cp -r vendor/leaflet/. "$OUT/leaflet/"
n=$(grep -c "$CDN" ../index.html || true)
if [ "$n" != "2" ]; then
  echo "sync-assets: expected 2 Leaflet CDN links in index.html, found $n" >&2
  exit 1
fi
sed -e "s#${CDN}leaflet.min.css#leaflet/leaflet.css#" \
    -e "s#${CDN}leaflet.min.js#leaflet/leaflet.js#" \
    -e '/rel="manifest"/d' ../index.html > "$OUT/index.html"
if grep -q "cdnjs.cloudflare.com" "$OUT/index.html"; then
  echo "sync-assets: a CDN link survived the rewrite" >&2
  exit 1
fi
echo "sync-assets: copied web app into $OUT"
