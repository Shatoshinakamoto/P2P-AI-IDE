# 2026-12-08_094042Z_mcp-nx-real_7309812 — HX-17 list + agent execute against a real nexus-proxy (nexus-engine e79c9bb3)

- **Date (UTC) / duration:** 2026-12-08T09:40:42Z / 1.8 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** 7309812545bfeb2f65ee992a30c1b699dc1a9652 / not recorded
- **Area / components under test:** mcp-nx-real (integration test)
- **Machine:** cloud container

## What was tested and why

Real nexus-proxy: list shown/off/needs token; then only read-only tools offered to the agent, a virtual read-only tool executed through /nexus/tools/execute, a gateway tool refused (no MCP gateway).

## How it was run

scripts/mcp_tools_e2e.sh <nexus-proxy> core

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 1.8 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `7309812545bf` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_094042Z_mcp-nx-real_7309812`
