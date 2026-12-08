# 2026-12-08_075125Z_folder-explain_f510371 — core lib tests incl. folder_explain (HX-19)

- **Date (UTC) / duration:** 2026-12-08T07:51:25Z / 11.1 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** f5103716f7ac46c02d67c32ab5dd3773bb3afc9f / not recorded
- **Area / components under test:** folder-explain (unit test)
- **Machine:** cloud container

## What was tested and why

Rust core library tests including the folder overview and prompt fencing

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_075125Z_folder-explain_f510371`
