#!/usr/bin/env bash
# A kész elemek csomagolása a kiadáshoz. A késői felvételek és a jegyzékük csak titkosítva kerülnek ki, ahogy a generált tárgyak modelljei is. A szereplők semmilyen csomagba nem kerülnek: a licencük tiltja a továbbadást, a letöltőszkript a forrásukból hozza le őket.
set -euo pipefail
: "${SPOILER_KEY:?Hianyzik a SPOILER_KEY}"
ki="${1:-packed}"; mkdir -p "$ki"
tar -czf "$ki/ph.tar.gz" -C public/assets $(cd public/assets && ls -d ph foto festmeny zene zaj cim kep jarmu kez.glb 2>/dev/null)
if [ -d public/assets/hang ]; then
  tar -czf - public/assets/hang $(ls -d public/assets/targy public/assets/szereplo/arcok.webp 2>/dev/null) private/content/hangok.js assets/audio/CREDITS.csv | gpg --batch --yes --pinentry-mode loopback --passphrase-fd 3 --symmetric --cipher-algo AES256 -o "$ki/private-assets.tar.gpg" 3<<<"$SPOILER_KEY"
fi
