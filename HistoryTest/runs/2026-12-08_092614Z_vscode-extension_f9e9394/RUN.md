# 2026-12-08_092614Z_vscode-extension_f9e9394 — Extension unit tests after licence receipts (I8b)

- **Date (UTC) / duration:** 2026-12-08T09:26:14Z / 1.0 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** f9e9394508c6e4ccadc4e45a022949298071d8e0 / not recorded
- **Area / components under test:** vscode-extension (unit test)
- **Machine:** cloud container

## What was tested and why

All extension unit tests, including receipt headers on chatStream/agentStep, hostile header dropped, distinct per-turn receipts, label text.

## How it was run

npm test in vscode-extension

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed 63, failed 0, skipped 0 (packages); exit code 0; duration 1.0 s.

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_092614Z_vscode-extension_f9e9394`
