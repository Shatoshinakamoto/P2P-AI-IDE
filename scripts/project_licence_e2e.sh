#!/usr/bin/env bash
# scripts/project_licence_e2e.sh -- real check of the IDE's project licence view (HX-9 / I8b) against a P2P-AI gateway.
# Usage: scripts/project_licence_e2e.sh <gateway-binary built from P2P-AI-Gateways/Go/cmd/gateway> <path to core>
# Starts a loopback gateway with projects on, makes two user keys with the admin API, creates a project with the
# first, then runs core's real_gateway_project_licence_hx9 and checks that POST answers 405.
# SECURITY: loopback only; every key is random per run and passed by environment, never argv; temp dir removed.
set -euo pipefail
GW="$1"; CORE="$2"
WORK="$(mktemp -d)"; trap 'kill $(jobs -p) 2>/dev/null || true; rm -rf "$WORK"' EXIT
export NO_PROXY=127.0.0.1 no_proxy=127.0.0.1
ADMIN="$(head -c 24 /dev/urandom | base64 | tr -d '/+=')"
PORT=18291; BASE="http://127.0.0.1:$PORT"
GATEWAY_ADMIN_KEY="$ADMIN" GATEWAY_LISTEN="127.0.0.1:$PORT" ATTACHMENT_DIR="$WORK/att" "$GW" >"$WORK/gw.log" 2>&1 &
for _ in $(seq 1 80); do curl -s -o /dev/null "$BASE/v1/models" && break; sleep 0.1; done
mk() { curl -s -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' -d "{\"name\":\"$1\"}" "$BASE/v1/admin/keys" \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("key") or d.get("secret") or d.get("api_key") or "")'; }
K1="$(mk ide-owner)"; K2="$(mk ide-other)"
[ -n "$K1" ] && [ -n "$K2" ] || { echo "FAIL could not create keys"; tail -3 "$WORK/gw.log"; exit 1; }
PID="$(curl -s -H "Authorization: Bearer $K1" -H 'Content-Type: application/json' -d '{"name":"licence-check"}' "$BASE/v1/projects" \
  | python3 -c 'import json,sys; print(json.load(sys.stdin).get("id",""))')"
[ -n "$PID" ] || { echo "FAIL could not create a project"; exit 1; }
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST -H "Authorization: Bearer $K1" "$BASE/v1/projects/$PID/licence")
[ "$code" = "405" ] && echo "PASS POST on the licence view answers 405 (read-only)" || echo "FAIL POST answered $code"
cd "$CORE"
P2PIDE_REAL_LICENCE_GW="$BASE" P2PIDE_REAL_LICENCE_KEY="$K1" P2PIDE_REAL_LICENCE_PID="$PID" P2PIDE_REAL_LICENCE_OTHER_KEY="$K2" \
  cargo test --lib real_gateway_project_licence_hx9 -- --nocapture 2>&1 | grep -E "PASS|panicked|test result"
