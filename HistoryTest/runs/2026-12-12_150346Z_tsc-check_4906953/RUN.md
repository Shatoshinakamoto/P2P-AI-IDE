# 2026-12-12_150346Z_tsc-check_4906953 — app tsc --noEmit

- **Date (UTC) / duration:** 2026-12-12T15:03:46Z / 2.1 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 49069530b051d27b84b418308641061379cd72f0 / not recorded
- **Area / components under test:** tsc-check (build test)
- **Machine:** cloud container

## What was tested and why

Type check of the three pages and ipc types.

## How it was run

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 2.1 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd app && npx tsc --noEmit

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-12_150346Z_tsc-check_4906953`
