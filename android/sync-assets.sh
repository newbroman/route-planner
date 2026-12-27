#!/usr/bin/env bash
# Copies the web app from the repo root into the Android assets folder and
# points it at the copy of Leaflet beside it.
set -euo pipefail
cd "$(dirname "$0")"
OUT=app/src/main/assets
LIB='android/vendor/leaflet/'
rm -rf "$OUT"
mkdir -p "$OUT/leaflet"
cp -r ../icons "$OUT/icons"
cp -r vendor/leaflet/. "$OUT/leaflet/"
n=$(grep -c "$LIB" ../index.html || true)
if [ "$n" != "2" ]; then
  echo "sync-assets: expected 2 Leaflet links in index.html, found $n" >&2
  exit 1
fi
sed -e "s#${LIB}#leaflet/#" \
    -e '/rel="manifest"/d' ../index.html > "$OUT/index.html"
if grep -q "$LIB" "$OUT/index.html"; then
  echo "sync-assets: a website link survived the rewrite" >&2
  exit 1
fi
../tools/add-carto-key.sh "$OUT/index.html"   # CARTO_API_KEY, set in build.yml
echo "sync-assets: copied web app into $OUT"
