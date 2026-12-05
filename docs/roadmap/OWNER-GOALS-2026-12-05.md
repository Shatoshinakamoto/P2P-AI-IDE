# Owner goals of 2026-12-05 that touch the IDE

The full cross-repository map is public P2P-AI `docs/roadmap/OWNER-GOALS-2026-12-05.md` (30 goals). These are the
rows the IDE takes part in, with the IDE task that carries each. Status words (`Done`, `Partial`, `Open`, `Deferred`)
are counted by `scripts/universal_roadmap_inventory.py`. Planning page only: no hostnames, keys or personal data.

| Goal | IDE part | IDE task | Status |
|---|---|---|---|
| G-07 | Show whether a gateway lane is Ollama ("bruteforce") or NEXUS (ternary / hybrid) | I8a | Open |
| G-16 | Show the routing reason, engine policy and ladder route the gateway used; no client-side routing | I8a | Open |
| G-25 | Show the project's licence acceptance and licence refusals as actionable messages | I8b | Open |
| G-13 | Offer "run tools on a remote sandbox node" when the lane has no tools, with explicit confirmation | I8c | Open |
| G-04 | Long-horizon runs: plan, checkpoint, last test result, next action, resume after disconnect | I8d | Open |
| G-20 | Share run and artifact ids with the NEXUS Develop tab and the private studio; one agent loop, not two | I8e | Open |
| G-19 | Same agent-loop contract as `p2pai chat` and the future NEXUS CLI | I8f | Open |
| G-22 | The NEXUS desktop reserves an IDE/ADE tab; the IDE stays its own app until it drops in there | I8h | Open |
| G-12 | Private fork into P2P-AI-Private for autopilot and auto-improve, only after the IDE is finished | I9 | Deferred |
| G-28 | Universal roadmap with totals in this repository | UR-1 | Done: `docs/roadmap/UNIVERSAL-ROADMAP.md` (2026-12-05) |
| G-29 | Security and source audit of this repository | AUD-IDE | Done: [security audit](../security-audit-2026-12-05.md) |
