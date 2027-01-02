#!/usr/bin/env bash
# Egyszeri beallitas. Tobbszor is futtathato, a meglevo ertekeket megtartja.
set -euo pipefail
umask 077
REPO="ak91hu/kezirat-ara-szabaduloszoba"
PROJECT="${PAGES_PROJECT:-kezirat-ara}"
API="https://api.cloudflare.com/client/v4"
ENV_FILE=".env.local"

fail() { echo "HIBA: $1" >&2; exit 1; }
for c in gh npx openssl curl jq git; do command -v "$c" >/dev/null || fail "hianyzik: $c"; done
git check-ignore -q "$ENV_FILE" || fail "$ENV_FILE nincs a .gitignore-ban"
git check-ignore -q private/SPEC.md || fail "a private/ nincs a .gitignore-ban"
gh auth status >/dev/null 2>&1 || fail "nincs GitHub-bejelentkezes (gh auth login)"

touch "$ENV_FILE"; chmod 600 "$ENV_FILE"
set -a; . "./$ENV_FILE"; set +a
[ -n "${CLOUDFLARE_API_TOKEN:-}" ] || fail "nincs CLOUDFLARE_API_TOKEN a $ENV_FILE fajlban"

cf() { curl -fsS -H @- "$API$1" <<<"Authorization: Bearer $CLOUDFLARE_API_TOKEN"; }
keep() { # nev ertek: csak akkor irja be, ha meg nincs
  grep -q "^$1=" "$ENV_FILE" || printf '%s=%s\n' "$1" "$2" >>"$ENV_FILE"
}

if [ -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  CLOUDFLARE_ACCOUNT_ID="$(cf /accounts | jq -r 'if (.result|length)==1 then .result[0].id else empty end')" || true
  [ -n "$CLOUDFLARE_ACCOUNT_ID" ] || fail "a fiokazonosito nem olvashato ki, ird be: CLOUDFLARE_ACCOUNT_ID"
  keep CLOUDFLARE_ACCOUNT_ID "$CLOUDFLARE_ACCOUNT_ID"
fi
[ -n "${SPOILER_KEY:-}" ] || { SPOILER_KEY="$(openssl rand -hex 32)"; keep SPOILER_KEY "$SPOILER_KEY"; }
[ -n "${STATE_SIGNING_KEY:-}" ] || { STATE_SIGNING_KEY="$(openssl rand -hex 32)"; keep STATE_SIGNING_KEY "$STATE_SIGNING_KEY"; }
[ -n "${UZEMELTETO_KULCS:-}" ] || { UZEMELTETO_KULCS="$(openssl rand -hex 18)"; keep UZEMELTETO_KULCS "$UZEMELTETO_KULCS"; }
export CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID

if ! cf "/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/$PROJECT" >/dev/null 2>&1; then
  npx --yes wrangler pages project create "$PROJECT" --production-branch=main
fi

# A jatekosok statisztikaja: D1 adattar, amelyet az oldal ADATTAR neven er el. A tokenhez D1 Edit jog is kell.
cfj() { curl -fsS -X "$1" -H @- -H 'content-type: application/json' --data "$3" "$API$2" <<<"Authorization: Bearer $CLOUDFLARE_API_TOKEN"; }
DB="$PROJECT-statisztika"
db_id="$(cf "/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database?name=$DB" | jq -r --arg n "$DB" '.result[] | select(.name==$n) | .uuid' | head -1)" || fail "a D1 nem erheto el; a CLOUDFLARE_API_TOKEN-hez D1 Edit jog kell"
[ -n "$db_id" ] || db_id="$(cfj POST "/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database" "$(jq -n --arg n "$DB" '{name:$n}')" | jq -r '.result.uuid')"
cfj PATCH "/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/$PROJECT" "$(jq -n --arg i "$db_id" '{deployment_configs:{production:{d1_databases:{ADATTAR:{id:$i}}}}}')" >/dev/null

for n in CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID SPOILER_KEY; do
  printf '%s' "${!n}" | gh secret set "$n" --repo "$REPO"
done

# A felvetelekhez nem kotelezo; ha megvan, az Actions is tud hangot kesziteni.
[ -z "${ELEVENLABS_API_KEY:-}" ] || printf '%s' "$ELEVENLABS_API_KEY" | gh secret set ELEVENLABS_API_KEY --repo "$REPO"

tmp="$(mktemp)"; trap 'rm -f "$tmp"' EXIT
jq -n --arg k "$STATE_SIGNING_KEY" --arg u "$UZEMELTETO_KULCS" '{STATE_SIGNING_KEY:$k,UZEMELTETO_KULCS:$u}' >"$tmp"
npx --yes wrangler pages secret bulk "$tmp" --project-name "$PROJECT"

host="$(cf "/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/$PROJECT" | jq -r '.result.subdomain')"
echo "KESZ. A jatek cime: https://$host"
echo "A jatekosok statisztikaja: https://$host/uzemelteto (a kulcs: UZEMELTETO_KULCS a $ENV_FILE fajlban)"
