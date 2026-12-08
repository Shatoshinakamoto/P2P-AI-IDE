# 2026-12-08_080210Z_ui-smoke_3a0229b — UI smoke incl. HX-16 share codes

- **Date (UTC) / duration:** 2026-12-08T08:02:10Z / 27.7 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 3a0229b35ad723bc6eb12acbbd4dc89d0eff7f16 (plus uncommitted changes) / not recorded
- **Area / components under test:** ui-smoke (e2e test)
- **Machine:** cloud container

## What was tested and why

Playwright smoke incl. Make a share code, Revoke, Open code preview

## How it was run

npm run build && npm run ui-smoke in app/

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 27.7 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd app && npm run build && npm run ui-smoke

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration
- Secrets or personal details were blanked in 1 file(s) before storing.

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_080210Z_ui-smoke_3a0229b`
