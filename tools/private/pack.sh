#!/usr/bin/env bash
set -euo pipefail
: "${SPOILER_KEY:?Hianyzik a SPOILER_KEY}"
tar -czf - private ./*.pdf | gpg --batch --yes --pinentry-mode loopback \
  --passphrase-fd 3 --symmetric --cipher-algo AES256 \
  -o private.tar.gpg 3<<<"$SPOILER_KEY"
