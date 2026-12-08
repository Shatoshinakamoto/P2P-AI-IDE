# 2026-12-08_072448Z_ade-board_523ae45 — ADE board incl. stale-digest record refusal (HX-10)

- **Date (UTC) / duration:** 2026-12-08T07:24:48Z / 0.1 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** 523ae45 / not recorded
- **Area / components under test:** ade-board (unit test)
- **Machine:** cloud container

## What was tested and why

core ade tests incl. record_with_stale_digest_is_refused

## How it was run

cargo test --lib ade

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.1 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd core && cargo test --lib ade

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_072448Z_ade-board_523ae45`
