# 2026-12-08_092309Z_core_cded9fb — core tests after turn-level licence receipts (I8b)

- **Date (UTC) / duration:** 2026-12-08T09:23:09Z / 20.6 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** cded9fb06d9b9de457afad946dbf47a95e679a44 / not recorded
- **Area / components under test:** core (unit test)
- **Machine:** cloud container

## What was tested and why

Whole p2p-ide-core test suite, including the new a_turn_keeps_distinct_licence_receipts_i8b.

## How it was run

cargo test in core

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 20.6 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `cded9fb06d9b` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_092309Z_core_cded9fb`
