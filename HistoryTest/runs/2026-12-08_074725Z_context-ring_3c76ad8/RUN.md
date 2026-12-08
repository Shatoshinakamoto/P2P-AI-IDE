# 2026-12-08_074725Z_context-ring_3c76ad8 — core lib tests incl. context window parser (HX-13)

- **Date (UTC) / duration:** 2026-12-08T07:47:25Z / 11.1 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 3c76ad8cc69455e6dfcb8e0ebf89a5c0b8b10423 / not recorded
- **Area / components under test:** context-ring (unit test)
- **Machine:** cloud container

## What was tested and why

Rust core library tests including core/src/context.rs and Client::context_window against a fake gateway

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_074725Z_context-ring_3c76ad8`
