# 2026-12-08_080238Z_security-sca_3a0229b — cargo audit core + Tauri after adding ring as a direct dep

- **Date (UTC) / duration:** 2026-12-08T08:02:38Z / 2.3 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 3a0229b35ad723bc6eb12acbbd4dc89d0eff7f16 (plus uncommitted changes) / not recorded
- **Area / components under test:** security-sca (scan test)
- **Machine:** cloud container

## What was tested and why

RustSec scan of both lockfiles after ring 0.17.14 became a direct dependency of core

## How it was run

cargo audit in core and app/src-tauri

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 2.3 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd core && cargo audit; cd ../app/src-tauri && cargo audit

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_080238Z_security-sca_3a0229b`
