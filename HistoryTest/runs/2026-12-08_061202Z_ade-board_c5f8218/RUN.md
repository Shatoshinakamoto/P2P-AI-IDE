# 2026-12-08_061202Z_ade-board_c5f8218 — ADE board and Open VSX detail unit tests

- **Date (UTC) / duration:** 2026-12-08T06:12:02Z / 0.2 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** c5f8218 / not recorded
- **Area / components under test:** ade-board (unit test)
- **Machine:** cloud container

## What was tested and why

Unit tests of core/src/ade.rs and core/src/ext_detail.rs (HX-1, HX-5)

## How it was run

cargo test --lib -- ade ext_detail

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed 10, failed 0, skipped not counted; exit code 0; duration 0.2 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd core && cargo test --lib -- ade ext_detail

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_061202Z_ade-board_c5f8218`
