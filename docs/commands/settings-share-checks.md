# Gateway, runtime and proxy check scripts (HX-16, HX-9, HX-13, HX-17)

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

## `scripts/project_licence_e2e.sh`

- **Purpose:** real check of the project licence view (HX-9 / I8b) against a P2P-AI gateway (58df9f76 or newer).
- **Synopsis:** `scripts/project_licence_e2e.sh <gateway-binary> <path-to-core>` (no flags).
- **What it does:** starts a gateway on `127.0.0.1:18291` with `ATTACHMENT_DIR` in a temp folder and a random admin key,
  creates two user keys (`POST /v1/admin/keys`) and a project with the first, checks `POST .../licence` answers 405,
  then runs `cargo test --lib real_gateway_project_licence_hx9` with `P2PIDE_REAL_LICENCE_GW`, `_KEY`, `_PID`,
  `_OTHER_KEY` (owner reads the view; the other key is refused).
- **Security:** loopback only; keys random per run, passed by environment only (never argv or output); `mktemp` folder
  removed on exit; sets `NO_PROXY=127.0.0.1`.
- **Exit codes / output:** `PASS`/`FAIL` lines; non-zero when keys or the project cannot be created.

## `scripts/nexus_fit_e2e.sh`

- **Purpose:** real check of the fit verdict (HX-13) against nexus-runtime (nexus-engine cfc4d35e or newer).
- **Synopsis:** `scripts/nexus_fit_e2e.sh <nexus-runtime-binary> <models-folder> <path-to-core>` (no flags).
- **What it does:** starts `nexus-runtime serve --models-dir <folder> --port 18436` with `NEXUS_FIT_ROUTE=1`, takes the
  first model `/v1/models` lists, runs `cargo test --lib real_nexus_fit_hx13` (`P2PIDE_REAL_FIT_URL`,
  `P2PIDE_REAL_FIT_MODEL`), restarts with the route off and checks 404.
- **Security:** loopback only, no keys, `mktemp` folder removed; reads model headers only (no GPU work).
- **Output / exit codes:** `PASS`/`FAIL` lines; non-zero when the runtime does not start.

## `scripts/mcp_tools_e2e.sh`

- **Purpose:** real check of the MCP tools list (HX-17) against nexus-proxy (nexus-engine e79c9bb3 or newer).
- **Synopsis:** `scripts/mcp_tools_e2e.sh <nexus-proxy-binary> <path-to-core>` (no flags). Build the proxy with
  `cargo build -p nexus-proxy --bin nexus-proxy` in nexus-engine.
- **What it does:** starts the proxy on `127.0.0.1:18435` with a temp `--db-path` so it creates its schema, adds three
  test tool cards with a parameterized SQLite insert, then runs `cargo test --lib real_proxy_listing_hx17`
  (`P2PIDE_REAL_MCP_URL`, `P2PIDE_REAL_MCP_EXPECT`) with `NEXUS_MCP_NX=1` (list), without it (off) and with a random
  throwaway `NEXUS_MANAGEMENT_TOKEN` (needs NEXUS Desktop). Then, with a fresh database holding a read-only
  `virtual:memory.recall` card, a read-only `fs:read_file` card and a destructive card, runs
  `real_proxy_execute_hx17` (`P2PIDE_REAL_MCP_EXEC=1`): only read-only tools are offered, the virtual tool runs
  through `/nexus/tools/execute`, and the gateway tool is refused (no MCP gateway configured).
- **Security:** loopback only; the token is made with `secrets.token_hex` and never printed; `mktemp` folder removed;
  no upstream model is contacted; no GPU work.
- **Output / exit codes:** `PASS`/`FAIL` per case; exit 1 when any case fails or the proxy does not start.
