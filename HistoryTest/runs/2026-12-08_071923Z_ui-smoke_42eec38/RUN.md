# 2026-12-08_071923Z_ui-smoke_42eec38 — UI smoke incl. served-model licence label (I8b)

- **Date (UTC) / duration:** 2026-12-08T07:19:23Z / 25.5 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** 42eec38 / not recorded
- **Area / components under test:** ui-smoke (e2e test)
- **Machine:** cloud container

## What was tested and why

Headless Chromium UI smoke with faked Tauri commands; adds the licence receipt check

## How it was run

npm run build && npm run ui-smoke

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 25.5 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd app && npm ci && npm run build && npm run ui-smoke

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration
- Secrets or personal details were blanked in 1 file(s) before storing.

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_071923Z_ui-smoke_42eec38`
