#!/usr/bin/env bash
# Egyszeri beallitas. Tobbszor is futtathato, a meglevo ertekeket megtartja. Elotte: npx wrangler login es gh auth login.
set -euo pipefail
umask 077
REPO="ak91hu/kezirat-ara-szabaduloszoba"; PROJECT="kezirat-ara"; ENV_FILE=".env.local"; export WRANGLER_HIDE_BANNER=true
wr() { npx --yes wrangler@4 "$@"; }
fail() { echo "HIBA: $1" >&2; exit 1; }
for c in gh npx openssl git; do command -v "$c" >/dev/null || fail "hianyzik: $c"; done
git check-ignore -q "$ENV_FILE" || fail "$ENV_FILE nincs a .gitignore-ban"
gh auth status >/dev/null 2>&1 || fail "nincs GitHub-bejelentkezes (gh auth login)"
touch "$ENV_FILE"; set -a; . "./$ENV_FILE"; set +a
kulcs() { # nev hossz: csak akkor keszit ujat, ha meg nincs
  [ -n "${!1:-}" ] || { printf -v "$1" '%s' "$(openssl rand -hex "$2")"; printf '%s=%s\n' "$1" "${!1}" >>"$ENV_FILE"; }
}
kulcs SPOILER_KEY 32; kulcs STATE_SIGNING_KEY 32 # az üzemeltetői jelszót a telepítés az ADMIN_LOGIN titokból állítja be
wr pages project list 2>/dev/null | grep " $PROJECT " >/dev/null || wr pages project create "$PROJECT" --production-branch=main
for k in production preview; do for n in STATE_SIGNING_KEY; do
  printf '%s' "${!n}" | wr pages secret put "$n" --project-name "$PROJECT" --env "$k"
done; done
ID="${CLOUDFLARE_ACCOUNT_ID:-$(wr whoami 2>/dev/null | grep -oE '[0-9a-f]{32}' | sed -n 1p)}"; [ -n "$ID" ] || fail "nincs Cloudflare-bejelentkezes (npx wrangler login)"
printf '%s' "$ID" | gh secret set CLOUDFLARE_ACCOUNT_ID --repo "$REPO"
printf '%s' "$SPOILER_KEY" | gh secret set SPOILER_KEY --repo "$REPO"
[ -z "${CLOUDFLARE_API_TOKEN:-}" ] || printf '%s' "$CLOUDFLARE_API_TOKEN" | gh secret set CLOUDFLARE_API_TOKEN --repo "$REPO"
gh secret list --repo "$REPO" | grep -q '^CLOUDFLARE_API_TOKEN' || echo "HIANYZIK: CLOUDFLARE_API_TOKEN a GitHub-titkok kozul (jog: Cloudflare Pages Edit). Enelkul nincs automatikus telepites."
echo "KESZ. https://$PROJECT.pages.dev"
