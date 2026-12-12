# 2026-12-12_150329Z_core_4906953 — core cargo test after app commands

- **Date (UTC) / duration:** 2026-12-12T15:03:29Z / 12.4 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 49069530b051d27b84b418308641061379cd72f0 / not recorded
- **Area / components under test:** core (unit test)
- **Machine:** cloud container

## What was tested and why

Core unit tests with the new app commands and pages committed (M7, M9/M10, M8/M12).

## How it was run

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 12.4 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd core && cargo test

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-12_150329Z_core_4906953`
