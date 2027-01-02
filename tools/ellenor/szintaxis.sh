#!/usr/bin/env bash
# Pillanatok alatt kiderül, ha egy modul nem fordul.
set -e; for f in $(find src functions content tools -name '*.js' -o -name '*.mjs'); do node --check "$f"; done; npx vite build --logLevel error
