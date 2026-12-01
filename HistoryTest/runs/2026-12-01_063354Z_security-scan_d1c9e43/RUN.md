# 2026-12-01_063354Z_security-scan_d1c9e43 — cargo audit of both lockfiles after RUSTSEC-2026-0620 fix

- **Date (UTC) / duration:** 2026-12-01T06:33:54Z / 2.0 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** d1c9e43118f69f2540374433f3fc0707fde09ad4 / not recorded
- **Area / components under test:** security-scan (scan test)
- **Machine:** cloud container

## What was tested and why

no vulnerabilities in core/Cargo.lock and app/src-tauri/Cargo.lock

## How it was run

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 2.0 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `d1c9e43118f6` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-01_063354Z_security-scan_d1c9e43`
