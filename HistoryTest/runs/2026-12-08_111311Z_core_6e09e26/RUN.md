# 2026-12-08_111311Z_core_6e09e26 — core tests with distribution profiles (I9)

- **Date (UTC) / duration:** 2026-12-08T11:13:11Z / 14.1 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 6e09e26d562fbbf9069960a4d4e612afe5f72ed3 / not recorded
- **Area / components under test:** core (unit test)
- **Machine:** cloud container

## What was tested and why

All core unit tests incl. 5 new profile tests (hostile links, schema limits, preset checks)

## How it was run

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 14.1 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `6e09e26d562f` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_111311Z_core_6e09e26`
