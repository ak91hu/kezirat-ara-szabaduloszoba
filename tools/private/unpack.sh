#!/usr/bin/env bash
set -euo pipefail
: "${SPOILER_KEY:?Hianyzik a SPOILER_KEY}"
gpg --batch --yes --pinentry-mode loopback --passphrase-fd 3 \
  --decrypt private.tar.gpg 3<<<"$SPOILER_KEY" | tar -xzf -
