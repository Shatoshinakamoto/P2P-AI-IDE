# 2026-12-08_093330Z_mcp-nx-real_5a1c336 — HX-17 MCP-NX tool list against a real nexus-proxy (nexus-engine e79c9bb3)

- **Date (UTC) / duration:** 2026-12-08T09:33:30Z / 1.2 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** 5a1c33650391020f5688bf48445363f04b8be560 / not recorded
- **Area / components under test:** mcp-nx-real (integration test)
- **Machine:** cloud container

## What was tested and why

Real nexus-proxy debug build from nexus-engine e79c9bb3 with a temp database and 3 test tool cards: list shown with NEXUS_MCP_NX=1, off without it, needs NEXUS Desktop when a management token is set.

## How it was run

scripts/mcp_tools_e2e.sh <nexus-proxy> core

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 1.2 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `5a1c33650391` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_093330Z_mcp-nx-real_5a1c336`
