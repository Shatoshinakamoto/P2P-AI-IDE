# 2026-12-08_093331Z_ui-smoke_5a1c336 — UI smoke with the MCP tools panel (HX-17)

- **Date (UTC) / duration:** 2026-12-08T09:33:31Z / 28.5 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** 5a1c33650391020f5688bf48445363f04b8be560 (plus uncommitted changes) / not recorded
- **Area / components under test:** ui-smoke (e2e test)
- **Machine:** cloud container

## What was tested and why

Playwright smoke of the built webview; new checks: MCP tools panel lists servers, classes and params as text with nothing to run, and the class filter.

## How it was run

npm run build was run first; then npm run ui-smoke

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 28.5 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `5a1c33650391` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration
- Secrets or personal details were blanked in 1 file(s) before storing.

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_093331Z_ui-smoke_5a1c336`
