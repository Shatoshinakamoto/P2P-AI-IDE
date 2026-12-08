# 2026-12-08_092615Z_vscode-extension-view_f9e9394 — Chat view webview smoke with the licence label (I8b)

- **Date (UTC) / duration:** 2026-12-08T09:26:15Z / 0.5 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** f9e9394508c6e4ccadc4e45a022949298071d8e0 / not recorded
- **Area / components under test:** vscode-extension-view (e2e test)
- **Machine:** cloud container

## What was tested and why

Chromium render of the extension chat view; new check: the end message's licence label is shown as text only (markup stays text).

## How it was run

node tests/ui/view-smoke.cjs with a screenshot in the run's artifacts

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.5 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `f9e9394508c6` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_092615Z_vscode-extension-view_f9e9394`
