#!/usr/bin/env bash
# A kész játékelemek letöltése az assets kiadásból. Kiadás híján a CC0 elemek közvetlenül a forrásukból jönnek.
set -euo pipefail
ki="${1:-public/assets}"; mkdir -p "$ki"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
if command -v gh >/dev/null && gh release download assets --dir "$tmp" 2>/dev/null; then
  for f in "$tmp"/*.tar.gz; do [ -e "$f" ] && tar -xzf "$f" -C "$ki"; done
  if [ -f "$tmp/private-assets.tar.gpg" ] && [ -n "${SPOILER_KEY:-}" ]; then
    gpg --batch --yes --pinentry-mode loopback --passphrase-fd 3 --decrypt "$tmp/private-assets.tar.gpg" 3<<<"$SPOILER_KEY" | tar -xzf - -C .
  fi
fi
[ -d "$ki/ph" ] || node tools/assets/polyhaven.mjs
[ -f "$ki/kez.glb" ] || node tools/assets/kez.mjs
[ -d "$ki/festmeny" ] || python3 tools/assets/festmenyek.py
[ -d "$ki/zaj" ] || [ -z "${ELEVENLABS_API_KEY:-}" ] || node tools/hang/zajok.mjs
[ -d "$ki/jarmu" ] || node tools/assets/jarmuvek.mjs
# A szereplők licence tiltja a továbbadást, ezért mindenki a forrásból tölti le őket.
[ -d "$ki/alak" ] || node tools/assets/alakok.mjs
[ -f "$ki/szereplo/mozgas.glb" ] || node tools/assets/szereplok.mjs
