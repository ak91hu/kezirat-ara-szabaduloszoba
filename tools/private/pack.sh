#!/usr/bin/env bash
# Titkosítva teszi a titkos/ mappába mindazt, ami nyilvánosan nem jelenhet meg: a megoldásokat, a beszédet, és a modelleket, amelyeket továbbadni tilos.
# Csak azt a csomagot készíti újra, amelyiknek a tartalma változott. Használat: bash tools/private/pack.sh  (a kulcs: SPOILER_KEY, vagy a .env.local fájlból)
set -euo pipefail
[ -n "${SPOILER_KEY:-}" ] || [ ! -f .env.local ] || SPOILER_KEY="$(sed -n 's/^SPOILER_KEY=//p' .env.local)"
: "${SPOILER_KEY:?Hianyzik a SPOILER_KEY}"
mkdir -p titkos
csomag() { # nev utvonal...
  local nev="$1" van=() x uj; shift; for x in "$@"; do [ ! -e "$x" ] || van+=("$x"); done; [ ${#van[@]} -gt 0 ] || return 0
  uj="$( { printf '%s' "$SPOILER_KEY"; find "${van[@]}" -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | tr -d '*\\'; } | sha256sum | cut -d' ' -f1)"
  if [ -f "titkos/$nev.tar.gpg" ] && [ "$(cat "titkos/$nev.jel" 2>/dev/null)" = "$uj" ]; then echo "$nev: változatlan"; return 0; fi
  tar -czf - "${van[@]}" | gpg --batch --yes --pinentry-mode loopback --passphrase-fd 3 --symmetric --cipher-algo AES256 -o "titkos/$nev.tar.gpg" 3<<<"$SPOILER_KEY"
  echo "$uj" >"titkos/$nev.jel"; echo "$nev: $(du -h "titkos/$nev.tar.gpg" | cut -f1)"
}
csomag private private ./*.pdf
csomag szereplok public/assets/szereplo
csomag alakok public/assets/alak
csomag hang public/assets/hang
csomag targyak public/assets/targy
csomag eszkozok .agents .claude/skills/aos-localize-hu .claude/skills/interpreting-hungarian .claude/skills/tripo-studio-mcp .adatok/hang-regi
