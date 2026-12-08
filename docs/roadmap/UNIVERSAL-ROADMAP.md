# P2P-AI-IDE universal roadmap

**What this is.** One entry point to every roadmap and status list in this repository, with generated totals, the
same way nexus-engine and P2P-AI do it (maintainer request, 2026-12-05).

- **Totals:** [UNIVERSAL-ROADMAP-TOTALS.txt](UNIVERSAL-ROADMAP-TOTALS.txt) (generated)
- **Every counted entry:** [UNIVERSAL-ROADMAP-CHECKLIST.txt](UNIVERSAL-ROADMAP-CHECKLIST.txt) (generated)
- **Generator:** `scripts/universal_roadmap_inventory.py` ([command page](../commands/universal-roadmap-inventory.md)),
  the same file as in P2P-AI. `--check` fails when the totals are stale.

## Working rules (2026-12-05)

- Unstable new code lives in opt-in files or behind a setting so one line removes it (maintainer, 2026-12-05).
- Direct commits to `main` for this work (maintainer, 2026-12-05).
- The sandbox stays on by default; no gateway keys in extension hosts.

## Sources

| Document | Category | What it plans |
|---|---|---|
| [ROADMAP.md](../ROADMAP.md) | Repository roadmap | Phases I0-I9, side tracks, the Pass 6 integration backlog |
| [OWNER-GOALS-2026-12-05.md](OWNER-GOALS-2026-12-05.md) | Owner goals 2026-12-05 | The 2026-12-05 owner goals that touch the IDE |
| [HYBRID-IDE-ADE-PLAN.md](HYBRID-IDE-ADE-PLAN.md) | Repository roadmap | Hybrid IDE + ADE tasks HX-1..HX-20 |
| [security-audit-2026-12-05.md](../security-audit-2026-12-05.md) | Security | 2026-12-05 audit open findings |
