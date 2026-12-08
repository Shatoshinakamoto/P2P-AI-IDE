#!/usr/bin/env bash
# Usage: scripts/settings_share_relay_e2e.sh <gateway-binary built from P2P-AI-Gateways/Go/cmd/gateway> <path to P2P-AI-IDE/core>
# Real relay e2e for the IDE share codes (HX-16): starts a loopback P2P-AI gateway with GATEWAY_SETTINGS_SHARES=open,
# runs core's real_relay_round_trip_hx16 against it, and checks the off mode answers "not offered".
# SECURITY: loopback only; admin key random per run, passed by environment only.
set -euo pipefail
GW="$1"; CORE="$2"
WORK="$(mktemp -d)"; trap 'kill $(jobs -p) 2>/dev/null || true; rm -rf "$WORK"' EXIT
ADMIN="$(head -c 24 /dev/urandom | base64 | tr -d '/+=')"
start() { GATEWAY_ADMIN_KEY="$ADMIN" GATEWAY_LISTEN="127.0.0.1:$1" GATEWAY_SETTINGS_SHARES="$2" "$GW" >"$WORK/gw-$1.log" 2>&1 &
  for _ in $(seq 1 80); do curl -s -o /dev/null "http://127.0.0.1:$1/v1/settings-shares/x" && return 0; sleep 0.1; done; echo "gateway $1 did not start"; cat "$WORK/gw-$1.log" | tail -5; exit 1; }
start 18191 open
start 18192 off
cd "$CORE"
P2PIDE_REAL_RELAY=http://127.0.0.1:18191 cargo test --lib real_relay_round_trip_hx16 -- --nocapture 2>&1 | grep -E "PASS|panicked|test result"
code=$(curl -s -o /dev/null -w '%{http_code}' -X PUT "http://127.0.0.1:18192/v1/settings-shares/00112233445566778899aabbccddeeff")
[ "$code" = "404" ] && echo "PASS off mode answers 404 (IDE shows 'does not keep settings shares')" || echo "FAIL off mode answered $code"
