#!/usr/bin/env bash
# Asks CARTO for one map image the way the website and the app do, and reports whether the key is accepted.
# Never prints the key. Only warns: a problem with the CARTO style must not stop a release.
set -uo pipefail
KEY="$(printf '%s' "${CARTO_API_KEY:-}" | tr -d '[:space:]')"
[ -n "$KEY" ] || { echo "check-carto-key: no key"; exit 0; }
TILE='https://basemaps.cartocdn.com/rastertiles/voyager/6/31/20'
D="$(mktemp -d)"
get() { # name, Referer, address; the address goes in on stdin so that it is not in the process list
  printf 'url = "%s"\n' "$3" | curl -s -m 30 -K - -e "$2" -o "$D/$1" -w '%{http_code} %{content_type}'
}
none="$(get none https://newbroman.github.io/ "$TILE.png")"
echo "without a key: $none"
for host in newbroman.github.io appassets.androidplatform.net; do
  for size in "" "@2x"; do
    got="$(get tile "https://$host/" "$TILE$size.png?key=$KEY")"
    echo "$host$size: $got, $(wc -c < "$D/tile" 2>/dev/null || echo 0) bytes"
    if [[ "$got" != "200 image/"* ]] || { [ -f "$D/none" ] && cmp -s "$D/none" "$D/tile"; }; then
      echo "::warning::CARTO did not accept the map key for $host"
    fi
  done
done
echo "another website: $(get other https://example.com/ "$TILE.png?key=$KEY")"
