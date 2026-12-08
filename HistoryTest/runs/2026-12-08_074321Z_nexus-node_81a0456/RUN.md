# 2026-12-08_074321Z_nexus-node_81a0456 — core lib tests incl. nexus_node (HX-14/15)

- **Date (UTC) / duration:** 2026-12-08T07:43:21Z / 11.0 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 81a0456a46ddf85b9ef01dd8c420439c9feac03b / not recorded
- **Area / components under test:** nexus-node (unit test)
- **Machine:** cloud container

## What was tested and why

Rust core library tests, including the new read-only NEXUS swarm/network-training status parser and GET-only fake-runtime test

## How it was run

cargo test --lib in core/

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 11.0 s.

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_074321Z_nexus-node_81a0456`
