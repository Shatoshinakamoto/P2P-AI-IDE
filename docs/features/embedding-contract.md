# Embedding contract: the IDE inside the NEXUS desktop's IDE/ADE tab (roadmap I8h)

## 1. Overview

The maintainer plans a reserved **IDE/ADE tab** in the NEXUS Engine desktop app (goal G-22, 2026-12-05), where this
IDE drops in later. Nothing is built in nexus-engine for it yet. This page fixes what the IDE promises so that the
drop-in needs no rewrite and keeps every security control. Until then the IDE stays its own app.

## 2. How it works: two supported ways

| Way | What the NEXUS desktop does | What the IDE provides |
|---|---|---|
| **A. Side-by-side process (first)** | Starts or focuses the installed P2P-AI IDE and shows it beside / in place of the tab | Nothing new: the app runs as today with its own window, data folder (`org.p2p-ai.ide`) and keychain entries |
| **B. In-process embedding (later)** | Hosts the IDE's web bundle (`app/dist`) in a webview of its own Tauri app and registers the IDE's commands | The Rust crate `p2p-ide-core` (all logic, no Tauri dependency) plus the command layer in `app/src-tauri/src/*.rs` |

Way B contract:

1. **One command surface.** The webview talks only through `app/src/ipc.ts`, which calls Tauri `invoke` with the 83
   commands registered in `app/src-tauri/src/main.rs`. A host must register the same names with the same argument and
   result shapes; it must not add commands that take a raw URL, path or shell string from the webview.
2. **Logic stays in the core.** Every check (paths, gateways, keys, routing, runs) is in `p2p-ide-core`. The host's
   command layer only adapts types; it may not skip a core call.
3. **Data folder and secrets.** The host passes its own app-data folder; the IDE's files (`gateways.json`,
   `routing.json`, chat history, ...) live in an `ide/` subfolder of it. Keys stay in the OS keychain under the IDE's
   service name; the host never reads them.
4. **CSP.** The host webview for the IDE uses the IDE's CSP from `app/src-tauri/tauri.conf.json` (no remote script,
   `object-src 'none'`, `frame-ancestors 'self'`), not a looser one of the host.
5. **Workspace.** The IDE opens one folder at a time through a folder handle (link-swap safe); the host may pass the
   NEXUS project folder as the initial folder, never a path the webview chose.
6. **Agent loop.** There is one agent loop (the IDE's, roadmap I8e); the host shows its runs, it does not run a second
   copy. Run and artifact ids are shared by id only.
7. **Versioning.** The contract version is the IDE's `core/Cargo.toml` version; a host pins it and the bundle hash.

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| A host widens what the webview may do | Same command names and shapes only; no new raw URL/path/shell commands | NIST AC-6, CWE-918, CWE-22, CWE-78 |
| Script injection through a looser host CSP | The IDE's CSP is part of the contract | OWASP A03, CWE-79 |
| The host reads gateway keys | Keys stay in the keychain under the IDE's service; only the core reads them | CWE-522, NIST IA-5 |
| Two agent loops act on one folder | One loop; the host shows runs by id | CWE-362 |

## 4. How to use it

Today: way A. A NEXUS desktop tab button can start the IDE (`P2P-AI IDE` installed app). Way B waits for the
NEXUS desktop's tab and an owner decision.

## 5. Dependencies

None added. Way B would reuse the IDE's pinned crates and npm lockfile.

## 6. Limitations and known risks

- Way B is a plan, not code; no host implements it yet.
- The command list changes as the IDE grows; a host must re-check the list against `main.rs` for each pinned version.

## 7. Troubleshooting

Not applicable until a host exists.

## 8. Test evidence

None yet (documentation only).
