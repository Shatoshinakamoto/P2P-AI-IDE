# 2026-12-05_150048Z_core_0efd22b — I8a routing: core tests (cargo test)

- **Date (UTC) / duration:** 2026-12-05T15:00:48Z / 15.4 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 0efd22b5143301c9a86fcfa7a173663a86eda639 (plus uncommitted changes) / not recorded
- **Area / components under test:** core (unit test)
- **Machine:** cloud container

## What was tested and why

p2p-ide-core full test suite incl. routing vectors, routing store and client header/refusal tests

## How it was run

cd core && cargo test

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 15.4 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `0efd22b51433` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-05_150048Z_core_0efd22b`
