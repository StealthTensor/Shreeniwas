#!/usr/bin/env bash
# Integration sweep: every static route in English (light only, like the portal), then Hindi + Tamil.
# Usage: scripts/dev/sweep.sh <outdir>
set -u
OUT=${1:-shots-sweep}
ROUTES=(
  /app/home /app/notifications
  /app/team /app/team/tree /app/team/join /app/team/generation /app/rank
  /app/commission /app/upgrade
  /app/commission/ledger /app/commission/tds /app/commission/offers /app/commission/matching /app/commission/funds /app/commission/carry-forward
  /app/shop /app/cart /app/checkout /app/orders /app/invoices
  /app/account /app/account/profile /app/account/id-card /app/account/kyc /app/account/password /app/account/bank /app/account/nominee
  /app/account/language /app/account/support /app/account/support/new /app/account/news
)
fail=0
node scripts/shot.mjs --out "$OUT" --theme light --full "${ROUTES[@]}" || fail=1
node scripts/shot.mjs --out "$OUT" --lang hi --full "${ROUTES[@]}" || fail=1
node scripts/shot.mjs --out "$OUT" --lang ta --full "${ROUTES[@]}" || fail=1
exit $fail
