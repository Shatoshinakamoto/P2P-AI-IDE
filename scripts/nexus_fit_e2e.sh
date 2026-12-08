#!/usr/bin/env bash
# scripts/nexus_fit_e2e.sh -- real check of the IDE's NEXUS fit display (HX-13) against nexus-runtime.
# Usage: scripts/nexus_fit_e2e.sh <nexus-runtime binary (nexus-engine cfc4d35e+)> <models folder with one .gguf> <path to core>
# Starts the runtime on 127.0.0.1:18436 with NEXUS_FIT_ROUTE=1, takes the first model /v1/models lists, and runs
# core's real_nexus_fit_hx13; then restarts it WITHOUT the route and checks /v1/nexus/fit answers 404.
# SECURITY: loopback only; no keys; temp folder removed; no GPU work (the fit route reads headers only).
set -euo pipefail
RT="$1"; MODELS="$2"; CORE="$3"
WORK="$(mktemp -d)"; trap 'kill $(jobs -p) 2>/dev/null || true; rm -rf "$WORK"' EXIT
export NO_PROXY=127.0.0.1 no_proxy=127.0.0.1
BASE=http://127.0.0.1:18436
start() { env "$@" "$RT" serve --models-dir "$MODELS" --port 18436 >"$WORK/rt.log" 2>&1 &
  for _ in $(seq 1 100); do curl -s -o /dev/null "$BASE/health" && return 0; sleep 0.2; done; echo "runtime did not start"; tail -5 "$WORK/rt.log"; exit 1; }
start NEXUS_FIT_ROUTE=1
MODEL="$(curl -s "$BASE/v1/models" | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"][0]["id"])')"
echo "model listed: $MODEL"
(cd "$CORE" && P2PIDE_REAL_FIT_URL="$BASE" P2PIDE_REAL_FIT_MODEL="$MODEL" cargo test --lib real_nexus_fit_hx13 -- --nocapture 2>&1 | grep -E "PASS|panicked|test result")
kill $(jobs -p); wait 2>/dev/null || true
start NEXUS_FIT_ROUTE=0
code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/v1/nexus/fit?model=$MODEL")
[ "$code" = "404" ] && echo "PASS route off by default answers 404 (IDE shows no verdict)" || echo "FAIL route off answered $code"
