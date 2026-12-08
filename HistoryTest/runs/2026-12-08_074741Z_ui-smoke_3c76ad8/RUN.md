# 2026-12-08_074741Z_ui-smoke_3c76ad8 — UI smoke incl. HX-13 context ring

- **Date (UTC) / duration:** 2026-12-08T07:47:41Z / 27.0 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 3c76ad8cc69455e6dfcb8e0ebf89a5c0b8b10423 (plus uncommitted changes) / not recorded
- **Area / components under test:** ui-smoke (e2e test)
- **Machine:** cloud container

## What was tested and why

Playwright smoke of the built webview with faked Tauri commands, including the Chat context ring

## How it was run

npm run build && npm run ui-smoke in app/

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 27.0 s.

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_074741Z_ui-smoke_3c76ad8`
