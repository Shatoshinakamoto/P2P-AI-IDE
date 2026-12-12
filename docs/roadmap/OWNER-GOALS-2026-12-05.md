# Owner goals of 2026-12-05 that touch the IDE

The full cross-repository map is public P2P-AI `docs/roadmap/OWNER-GOALS-2026-12-05.md` (30 goals). These are the
rows the IDE takes part in, with the IDE task that carries each. Status words (`Done`, `Partial`, `Open`, `Deferred`)
are counted by `scripts/universal_roadmap_inventory.py`. Planning page only: no hostnames, keys or personal data.

| Goal | IDE part | IDE task | Status |
|---|---|---|---|
| G-07 | Show whether a gateway lane is Ollama ("bruteforce") or NEXUS (ternary / hybrid) | I8a | Done 2026-12-08: asked engine shown, and the served engine kind from P2P-AI 8e9c2a05 shown after each answer (7c5657f) |
| G-16 | Show the routing reason, engine policy and ladder route the gateway used; no client-side routing | I8a | Done 2026-12-08: opt-in policy/route per gateway, refusal reasons (2026-12-05) and the served engine kind (7c5657f); the gateway reports no ladder rung by design |
| G-25 | Show the project's licence acceptance and licence refusals as actionable messages | I8b | Done 2026-12-08: refusals, served-model licence and the project's accepted set (IDE cb21eb9, gateway 58df9f76) |
| G-13 | Offer "run tools on a remote sandbox node" when the lane has no tools, with explicit confirmation | I8c | Done: tool-lane check and per-mission public-sandbox confirmation (2026-12-05) |
| G-04 | Long-horizon runs: plan, checkpoint, last test result, next action, resume after disconnect | I8d | Done: plan and log view with resume from the last event (2026-12-05) |
| G-20 | Share run and artifact ids with the NEXUS Develop tab and the private studio; one agent loop, not two | I8e | Done 2026-12-08: IDE export with shared ids + NEXUS Develop boardImport (nexus 70935931) + P2P-AI-Private Boards "Import from the P2P-AI IDE" (private f8fed64, same it_ ids) |
| G-19 | Same agent-loop contract as `p2pai chat` and the future NEXUS CLI | I8f | Done 2026-12-08: contract documented; `p2pai mission` drives the same gateway loop (P2P-AI 8e9c2a05) |
| G-22 | The NEXUS desktop reserves an IDE/ADE tab; the IDE stays its own app until it drops in there | I8h | Done: embedding contract written ([features/embedding-contract.md](../features/embedding-contract.md)) |
| G-12 | Private fork into P2P-AI-Private for autopilot and auto-improve, only after the IDE is finished | I9 | Done (2026-12-08: pinned public IDE + profile in P2P-AI-Private master/ide; closed 2026-12-12, remaining: P2P-AI-Private PRV-12a/12b) |
| G-28 | Universal roadmap with totals in this repository | UR-1 | Done: `docs/roadmap/UNIVERSAL-ROADMAP.md` (2026-12-05) |
| G-29 | Security and source audit of this repository | AUD-IDE | Done: [security audit](../security-audit-2026-12-05.md) |
