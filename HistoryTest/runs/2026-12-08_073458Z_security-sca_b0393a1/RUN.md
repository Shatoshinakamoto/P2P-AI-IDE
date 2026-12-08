# 2026-12-08_073458Z_security-sca_b0393a1 — cargo audit Tauri shell after serde_json 1.0.157 and pin-project-lite 0.2.19

- **Date (UTC) / duration:** 2026-12-08T07:34:58Z / 1.2 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** b0393a1 / not recorded
- **Area / components under test:** security-sca (scan test)
- **Machine:** cloud container

## What was tested and why

RustSec scan of app/src-tauri/Cargo.lock; 0 vulnerabilities expected, 6 GTK3-stack warnings remain (AUD-IDE-02)

## How it was run

cargo audit

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 1.2 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd app/src-tauri && cargo audit

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_073458Z_security-sca_b0393a1`
