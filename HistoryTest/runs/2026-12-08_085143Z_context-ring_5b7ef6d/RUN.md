# 2026-12-08_085143Z_context-ring_5b7ef6d — core lib tests incl. NEXUS fit parser + client (HX-13)

- **Date (UTC) / duration:** 2026-12-08T08:51:43Z / 11.3 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 5b7ef6d621fda5564dcf255c6759d48154f8b4c8 / not recorded
- **Area / components under test:** context-ring (unit test)
- **Machine:** cloud container

## What was tested and why

Rust core library tests incl. parse_fit allow-list and nexus_fit encoding/loopback-only rule

## How it was run

cargo test --lib in core/

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 11.3 s.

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_085143Z_context-ring_5b7ef6d`
