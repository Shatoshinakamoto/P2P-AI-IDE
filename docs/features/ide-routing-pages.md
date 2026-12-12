# IDE Routing pages: combos, picker, decision model, dry run (PRC-F-24, ADR-039 M9/M10 IDE side)

Status 2026-12-12: **core, Tauri commands and the page built and tested in the cloud** (`core/src/routing_pages.rs`, 6 tests + the loopback call test in
`dev_orch`; `routing_pages_*` in `app/src-tauri/src/devorch.rs`; `app/src/components/RoutingPagesView.tsx`). Opt-in: the page works
only while the Dev-Orchestrator is on and started. A live save and dry run is a PC/HW item (section 6). Gateway side: P2P-AI `docs/features/gateway-routing-setup.md`.

## 1. Overview

The Go gateway has two routing setups (`ollama` combos with fallback, tiers and RTK; `nexus` with the injection relay), a
`combo:auto` picker (rules, nexus-first, local decision model) and a dry run. Until now they were a JSON file. The IDE gets the
file as typed data with **the gateway's own validation**, three presets, and parsers for the saved setup, the check and the dry run.
It never routes anything itself (roadmap I8a): the decision stays on the gateway.

## 2. How it works

`Setup::validate()` mirrors `routing_setup.go` (names, models, tiers, budgets, RTK limits, picker modes, rules, decider URL loopback).
`preset("ollama-fallback" | "nexus-first" | "smart-decision")` gives valid starting points. `read_saved`, `check_remote`,
`save_remote` (validates first), `dry_run` call `/v1/admin/routing/setup`, `/setup/check`, `/dry-run` on the loopback sidecar
([ide-dev-orchestrator.md](ide-dev-orchestrator.md)) with its admin key. `parse_dry_run` returns the chain (combo, pool, tiers, RTK saved,
budget, per-model planned/eligible and first node and tier) and the gateway's "why" lines.

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| Malformed or oversized setup | Closed shapes (`deny_unknown_fields`), 64 KiB, allow-listed names | CWE-20, CWE-400 |
| Decision-model prompts leave the computer | URL must be a literal loopback host, no path, no user info (tests include `127.0.0.1.evil.example`, `@`) | CWE-200, CWE-918 |
| Error text echoes setup content | Fixed sentences only | CWE-209, CWE-117 |
| Hostile gateway answer | Field-by-field parse, caps, control characters stripped, tiers allow-listed | CWE-79, CWE-400 |
| Dry-run prompt kept or leaked | Sent only to the loopback sidecar, not stored; 8192 chars, no control characters | CWE-532, CWE-200 |
| A combo widens access | Combos only narrow routing; enforced by the gateway after its trust, licence and model filters | NIST AC-4 |

## 4. How to use it

`let mut s = routing_pages::preset("ollama-fallback").unwrap(); s.ollama.combos[0].models = vec!["my-model:7b".into()];`
`routing_pages::check_remote(&client, &s)?; routing_pages::save_remote(&client, &mut s)?;`
`routing_pages::dry_run(&client, "combo:auto", "write a test", true, "public")?`

## 5. Dependencies

No new crates. No live CVE lookup (no new dependency).

## 6. Limitations and known risks

* **Done 2026-12-12:** the page (activity bar "Routing pages (opt-in)"): presets, add/remove combos, default combo, Check, Save, dry run;
  commands `routing_pages_presets/preset/get/check/save/dry_run`. The setup from the webview is re-parsed through the core's closed type
  (unknown fields refused, 64 KiB cap) before any call (CWE-20); the test prompt goes to the loopback sidecar only.
* **BUILD:** editing pickers, deciders and per-combo budgets in a form (today: combos and the default; use a preset or the JSON file for the rest).
* **PC/HW:** a save and dry run against the real Go gateway sidecar.
* The decider's model licence check stays the owner's (P2P-AI plan, choice O8).
* The IDE's checks follow the gateway source of 2026-12-07; if the gateway adds rules, its answer to `/setup/check` is authoritative.

## 7. Troubleshooting

| Message | Fix |
|---|---|
| a model name is not valid (combos cannot name combos) | use plain model names |
| the decider url must be http(s) on a loopback address | point it at your own local Ollama |
| the gateway's answer could not be read | the gateway is a different version; update both |

## 8. Test evidence

`cargo test routing_pages` and `cargo test dev_orch::tests::board` in `core/`. Run: [core, 2026-12-12](../../HistoryTest/runs/2026-12-12_144507Z_core_82ce609/RUN.md), 235 passed in total.
