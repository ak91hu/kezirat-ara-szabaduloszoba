#!/usr/bin/env bash
# Kibontja a titkos/ mappa csomagjait a helyükre. A meglévő fájlokat felülírja. Használat: SPOILER_KEY=... bash tools/private/unpack.sh [csomag...]
set -euo pipefail
[ -n "${SPOILER_KEY:-}" ] || [ ! -f .env.local ] || SPOILER_KEY="$(sed -n 's/^SPOILER_KEY=//p' .env.local)"
: "${SPOILER_KEY:?Hianyzik a SPOILER_KEY}"
[ $# -gt 0 ] || set -- private szereplok alakok hang targyak eszkozok
for n in "$@"; do
  gpg --batch --yes --pinentry-mode loopback --passphrase-fd 3 --decrypt "titkos/$n.tar.gpg" 3<<<"$SPOILER_KEY" 2>/dev/null | tar -xzf -
done
