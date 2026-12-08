# 2026-12-08_071908Z_core_42eec38 — Core full test suite incl. licence refusals/receipts (I8b)

- **Date (UTC) / duration:** 2026-12-08T07:19:08Z / 13.9 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** 42eec38 / not recorded
- **Area / components under test:** core (unit test)
- **Machine:** cloud container

## What was tested and why

All core tests: lib (incl. licence.rs, client licence test, shared licence vectors) and integration tests

## How it was run

cargo test

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 13.9 s.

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_071908Z_core_42eec38`
