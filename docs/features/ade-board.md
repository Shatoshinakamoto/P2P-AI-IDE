# ADE board and extension detail (hybrid IDE + ADE, batch 1)

* **Status:** HX-1 and HX-5 built 2026-12-08 (opt-in, not yet wired to the app window; wiring is HX-3/HX-6).
  Requested by Pheonix 2026-12-08. Plan: [roadmap/HYBRID-IDE-ADE-PLAN.md](../roadmap/HYBRID-IDE-ADE-PLAN.md).
* **Code:** `core/src/ade.rs` (board), `core/src/ext_detail.rs` (Open VSX detail record). Both are separate files; remove
  the two `pub mod` lines in `core/src/lib.rs` to remove the features.

## 1. Overview
**ADE board.** A per-workspace board of goals, plans, todos and notes with validation checks, so agents' work is
planned and verified next to the code. A model may add and move items but cannot finish work without evidence or
approve anything. Schema `ade/v1` is a subset of NEXUS Develop's board so ids can be shared later (I8e).
**Extension detail.** One public extension's licence, categories, rating, publisher, links, dependencies and
proposed-API flag from Open VSX, as plain text, before the person installs it.

## 2. How it works
```mermaid
flowchart LR
  P[Person] -->|actor=person| A[ade::apply]
  M[Model reply / tool] -->|actor=model| A
  A -->|validate caps, enums, ids| S[(store: ade/ID.json, atomic, 0600)]
  A --> L[activity log]
  C[checkRecord by person] --> E{every linked check passed with the approved digest?}
  E -- yes --> D[done]
  E -- no --> R[review]
```
Actions: `itemAdd`, `itemMove`, `itemLinkCheck`, `itemRemove` (person), `noteAdd`, `checkAdd`, `checkApprove`
(person), `checkRecord` (person), `instructionsSet` (person). Each action bumps `rev` and appends to a 200-entry log.

## 3. How it is secure
| Threat | Control | Standard |
|---|---|---|
| A model marks unverified work done | `done` needs every linked check to have passed with the digest the person approved; else `review` | NIST SA-11 |
| A model swaps an approved command | Approval and result are bound to SHA-256 of argv (length-prefixed) + workdir; any change no longer matches | CWE-284, CWE-345 |
| A model plants standing instructions | `instructionsSet`, approve, record, remove are person-only; model summaries print titles only | CWE-862, OWASP LLM01 |
| Injection through titles | one line, no control or bidi characters, capped; closed enums; ids 16 hex | CWE-20, CWE-117, ASVS V5.1 |
| Path traversal by workspace id | id must pass `store::id_ok` before it names a file | CWE-22 |
| Disk and memory exhaustion | caps: 2,000 items, 100 checks, 1,000 notes, 4 MiB file | CWE-400, CWE-770 |
| Tampered or damaged file | read with size cap, links refused, re-validated; damaged file is an error, never replaced | CWE-59, CWE-345 |
| Registry text attacks (detail) | name allow-list, https link filter (no credentials, no `javascript:`), text cleaned and capped | CWE-79, CWE-601, CWE-918 |
| Marketplace terms | only open-vsx.org is contacted; the Visual Studio Marketplace is never used | licence compliance |
Formal compliance with any framework needs an assessment; these are the controls this code applies.

## 4. How to use it (core API, until the view exists)
```rust
let store = p2p_ide_core::ade::AdeStore::new(app_data.join("ade"));
let (out, rev) = store.act(&workspace_id, Actor::Model, "itemAdd", &json!({"kind":"todo","title":"fix parser"}))?;
let d = p2p_ide_core::ext_detail::fetch(&real_get(), "dracula-theme", "theme-dracula")?;
```
## 5. Dependencies
None new (serde, serde_json, sha2 already locked). CVE check: no dependency changed in this batch; lockfile audit of
2026-12-05 stands. Re-run `cargo audit` (HX-18).
## 6. Limitations and known risks
No window yet; the check runner (HX-10) does not exist, so `checkRecord` is person-driven. Review is only as good as the
person's review. Extension licences are shown, not interpreted.
## 7. Troubleshooting
`that value is not allowed`: a field failed validation (length, control character, bad id). `only the person can do that`:
the action is person-only. `a saved file is damaged`: the board file failed validation; move it aside to start fresh.
## 8. Test evidence
See the changelog entry of 2026-12-08 for the `HistoryTest/runs/...ade...` folder.
