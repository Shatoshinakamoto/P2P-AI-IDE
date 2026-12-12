# 2026-12-12_150344Z_tauri-unit_4906953 — cargo test of app/src-tauri command checks

- **Date (UTC) / duration:** 2026-12-12T15:03:44Z / 1.6 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 49069530b051d27b84b418308641061379cd72f0 / not recorded
- **Area / components under test:** tauri-unit (unit test)
- **Machine:** cloud container

## What was tested and why

Command-level checks: hostile setups, hosts, presets, backends.

## How it was run

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 1.6 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd app/src-tauri && cargo test --locked

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-12_150344Z_tauri-unit_4906953`
