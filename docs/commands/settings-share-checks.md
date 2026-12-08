# Share-code check scripts (HX-16)

Development tests, not shipped. Both run as a normal user (no privileges needed); loopback only.

## `scripts/settings_share_relay_e2e.sh`

- **Purpose:** end-to-end check of IDE share codes against a real P2P-AI gateway relay.
- **Synopsis:** `scripts/settings_share_relay_e2e.sh <gateway-binary> <path-to-core>`
- **Arguments:** `gateway-binary`: built with `cd P2P-AI/P2P-AI-Gateways/Go && go build -o /tmp/p2pgw ./cmd/gateway`;
  `path-to-core`: this repo's `core/` folder. No flags.
- **What it does:** starts two gateways on `127.0.0.1:18191` (`GATEWAY_SETTINGS_SHARES=open`) and `:18192` (`off`)
  with a random admin key passed by environment only, runs `cargo test --lib real_relay_round_trip_hx16` with
  `P2PIDE_REAL_RELAY` set, then checks that the off gateway answers 404. Cleans up its temp folder and processes.
- **Environment read:** none required; set `NO_PROXY=127.0.0.1` when an HTTP proxy is configured.
- **Output / exit codes:** `PASS`/`FAIL` lines; exits non-zero if a gateway does not start (`set -euo pipefail`).
- **Security:** binds loopback only; the admin key never appears in argv; uses `mktemp`.
- **Examples:** basic: `scripts/settings_share_relay_e2e.sh /tmp/p2pgw core`; recorded:
  `python3 scripts/history_test.py run --area settings-share-relay -- bash scripts/settings_share_relay_e2e.sh /tmp/p2pgw core`.

## `scripts/check_settings_envelope.py`

- **Purpose:** independent check that the Rust envelope matches the documented layout (Python `cryptography`).
- **Synopsis:** `cd core && cargo test --lib print_envelope_for_cross_check -- --ignored --nocapture | python3 -I ../scripts/check_settings_envelope.py`
- **Input:** one `ENVELOPE <lookup_id> <hex>` line on stdin; the code is the fixed public test value `3f9a1c0277bed410`.
- **Output / exit codes:** three `PASS`/`FAIL` lines and a count; exit 0 only when all pass.
- **Dependencies:** `cryptography` (tested with 50.0.1). Run with `-I` (isolated mode).
