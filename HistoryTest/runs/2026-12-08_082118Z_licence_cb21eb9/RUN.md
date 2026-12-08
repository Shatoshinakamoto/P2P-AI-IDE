# 2026-12-08_082118Z_licence_cb21eb9 — core lib tests incl. project licence view (HX-9)

- **Date (UTC) / duration:** 2026-12-08T08:21:18Z / 11.1 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** cb21eb9582f8e9b5c32e11d992a3247a3b714b51 / not recorded
- **Area / components under test:** licence (unit test)
- **Machine:** cloud container

## What was tested and why

Rust core library tests incl. project_view allow-lists and licence_unresolved shared vectors

## How it was run

cargo test --lib in core/

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 11.1 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd core && cargo test --lib

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_082118Z_licence_cb21eb9`
