# 2026-12-01_070635Z_discovery_119516b — IDE discovery parser after P2P-AI ADR-039 M0 advert fields

- **Date (UTC) / duration:** 2026-12-01T07:06:35Z / 0.3 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 119516bab3f9d6bbcfe288a4c5682e0cc017b9d6 / not recorded
- **Area / components under test:** discovery (unit test)
- **Machine:** cloud container

## What was tested and why

role/open_slots/sandbox_os vectors, refused groups, dev-orchestrator excluded from public list

## How it was run

cargo test --test discovery

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.3 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `119516bab3f9` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-01_070635Z_discovery_119516b`
