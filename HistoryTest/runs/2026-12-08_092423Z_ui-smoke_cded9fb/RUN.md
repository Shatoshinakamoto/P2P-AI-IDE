# 2026-12-08_092423Z_ui-smoke_cded9fb — UI smoke after agent-turn licence receipts (I8b), rebuilt dist

- **Date (UTC) / duration:** 2026-12-08T09:24:23Z / 27.9 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** cded9fb06d9b9de457afad946dbf47a95e679a44 (plus uncommitted changes) / not recorded
- **Area / components under test:** ui-smoke (e2e test)
- **Machine:** cloud container

## What was tested and why

Playwright smoke of the built webview with faked Tauri commands; new check: a tools turn shows every distinct served model licence. Re-run after building dist/ (the run before used a stale dist/).

## How it was run

npm run build, then npm run ui-smoke

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 27.9 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `cded9fb06d9b` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration
- Secrets or personal details were blanked in 1 file(s) before storing.

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_092423Z_ui-smoke_cded9fb`
