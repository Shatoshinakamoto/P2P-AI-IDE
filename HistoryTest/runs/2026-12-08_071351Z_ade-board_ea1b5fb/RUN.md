# 2026-12-08_071351Z_ade-board_ea1b5fb — ADE board, reply blocks, extension detail: core unit tests

- **Date (UTC) / duration:** 2026-12-08T07:13:51Z / 0.2 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** ea1b5fb / not recorded
- **Area / components under test:** ade-board (unit test)
- **Machine:** cloud container

## What was tested and why

core/src/ade.rs incl. model_blocks, core/src/ext_detail.rs (HX-1/4/5)

## How it was run

cargo test --lib -- ade ext_detail

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.2 s.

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_071351Z_ade-board_ea1b5fb`
