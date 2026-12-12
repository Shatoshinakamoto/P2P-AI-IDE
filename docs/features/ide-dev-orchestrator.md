# IDE Dev-Orchestrator: sidecar, slot board, sandbox setup pages (PRC-F-23, ADR-039 M7)

Status 2026-12-12: **core built and tested in the cloud** (`core/src/dev_orch.rs`, 6 tests); opt-in, off by default. Not
built: Tauri commands and the Dev-Orchestrator view; no live run against the real Go gateway (section 6). Gateway side:
P2P-AI `docs/features/dev-orchestrator.md`.

## 1. Overview

A person with several computers can make the IDE the owner of a private Dev-Orchestrator: the P2P-AI Go gateway in
`GATEWAY_ROLE=dev-orchestrator`, started by the IDE as a loopback-only child ("sidecar"). Nodes fill model and tools slots.
The IDE shows the slot board, "My sandboxes" (which node offers which sandbox OS), release/unblock actions, and prints the
`deploy/volunteer/setup.sh` command lines for the other computers. The Routing pages ([ide-routing-pages.md](ide-routing-pages.md)) talk to the same sidecar.

## 2. How it works

```mermaid
flowchart LR
  UI[Dev-Orchestrator view] --> C[core dev_orch]
  C -->|verify path + SHA-256, cleared env, own process group| G[Go gateway sidecar 127.0.0.1]
  C -->|loopback client, per-launch admin key| G
  G --> B[GET /v1/admin/orchestrator/slots] --> C
  N[nodes: own machines, helpers with a slot invitation] --> G
```

* `Settings` (`dev-orchestrator.json`): `enabled` (false), `program_path` + `program_sha256`, `port` (18080), `node_port` (18090), `slots` (lowered caps by pool key).
* `sidecar_env` sets the lock-down the gateway demands (`FEDERATION=off`, `FEDERATION_HUB=off`, `MASTER=off`, no hub URL,
  no client access, `NODE_OPEN_ENROLLMENT=false`, advertising off), loopback listen addresses, the routing file and block list.
* `parse_slot_board` reads the board; `my_sandboxes` makes one row per node and sandbox OS; `peer_body` builds release/unblock bodies.
* `setup_steps` returns three command lines (host, helper with slot invitation, own sandbox with `--node-role tools`). The IDE only displays them.

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| A planted or swapped gateway program | Pinned absolute path and SHA-256, re-checked at each start; not on PATH, not in the open folder, not group/other-writable | CWE-494, CWE-426 |
| The hub becomes a public gateway | Lock-down env always set; loopback only; the gateway also refuses to start otherwise | NIST AC-6, SC-7, CWE-1188 |
| Raised slot caps | Caps only lowered, unknown pools refused, tools-per-OS not above tools | NIST AC-6, CWE-20 |
| Admin key theft | 256-bit CSPRNG key per launch, memory only, never written or logged; child gets a cleared environment and null stdio | CWE-330, CWE-312, CWE-532 |
| Hostile node names / numbers on the board | Cleaned, capped, ids must be 40 hex, numbers clamped, labelled "claimed" | CWE-117, CWE-79, CWE-190, CWE-400 |
| Command injection through setup pages | Host and pool names allow-listed; output is a word list the IDE never runs | CWE-78, CWE-88 |

Accepted: the admin key is in the child's environment (same-user readable). The gateway program's own CVE status is P2P-AI's.

## 4. How to use it

Core API: `dev_orch::save(dir, &Settings{enabled:true, program_path, program_sha256, ..})`, `Sidecar::start(dir, Some(root))`,
`sidecar.wait_ready(20)`, `dev_orch::read_board(&sidecar.client()?)`, `setup_steps("orch.example.org", &slots)`.

## 5. Dependencies

No new crates (serde, getrandom, libc, sha2 already locked). No live CVE lookup (no new dependency).

## 6. Limitations and known risks

* **PC/HW:** start the real Go gateway as sidecar, attach a real node, watch the board; "Run and test on My Dev-Orchestrator" end to end.
* **BUILD:** Tauri commands and the view (needs a Tauri build machine; this container has no GTK/WebKit), Windows sidecar launch
  (the sidecar runner is Unix-only here), listing the Dev-Orchestrator publicly (advert), attaching helpers from other computers (needs the gateway's TLS or relay setup).
* The slot board shape is read from the gateway's Go source of 2026-12-07; a changed shape shows an empty board, never a crash.

## 7. Troubleshooting

| Message | Fix |
|---|---|
| the Dev-Orchestrator is off | enable it in settings |
| the helper file does not match its SHA-256 (program) | re-pin after an update |
| a slot cap can only be lowered | use a number at or below the default |
| the Dev-Orchestrator program could not be started | wrong file or port in use |

## 8. Test evidence

`cargo test dev_orch` in `core/`: 6 tests (off by default, caps only down, locked-down env, pinned start with cleared env and stop, defensive board parsing, loopback calls with the admin key against a stand-in server, allow-listed peers and setup lines). Run: [core, 2026-12-12](../../HistoryTest/runs/2026-12-12_144507Z_core_82ce609/RUN.md), 235 passed in total.
