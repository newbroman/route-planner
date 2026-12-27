#!/usr/bin/env bash
# Puts the CARTO map key into a built copy of index.html, in place of __CARTO_KEY__.
#   CARTO_API_KEY=... tools/add-carto-key.sh path/to/copy/of/index.html
# The key comes from the GitHub secret CARTO_API_KEY. It must never be committed, so this refuses to touch the
# index.html in the repo root. Without a key the copy is left alone, and the page then hides the CARTO map style.
set -euo pipefail
FILE="${1:?usage: add-carto-key.sh path/to/index.html}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [ "$(realpath "$FILE")" = "$ROOT/index.html" ]; then
  echo "add-carto-key: refusing to write the key into the source page" >&2
  exit 1
fi
if [ "$(grep -o '__CARTO_KEY__' "$FILE" | wc -l)" != "1" ]; then
  echo "add-carto-key: expected one __CARTO_KEY__ in $FILE" >&2
  exit 1
fi
# spaces or a line end picked up when the key was pasted
KEY="$(printf '%s' "${CARTO_API_KEY:-}" | tr -d '[:space:]')"
if [ -z "$KEY" ]; then
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::warning::No CARTO_API_KEY secret: the CARTO map style is left out"; fi
  echo "add-carto-key: no key, the CARTO map style is left out"
  exit 0
fi
if ! [[ "$KEY" =~ ^[A-Za-z0-9._~-]+$ ]]; then
  echo "add-carto-key: CARTO_API_KEY has characters a map key does not have; save the secret again" >&2
  exit 1
fi
sed -i "s/__CARTO_KEY__/$KEY/" "$FILE"
echo "add-carto-key: key added"
