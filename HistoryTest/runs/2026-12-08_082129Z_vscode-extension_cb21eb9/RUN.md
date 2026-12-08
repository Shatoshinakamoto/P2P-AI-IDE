# 2026-12-08_082129Z_vscode-extension_cb21eb9 — VS Code extension tests incl. licence_unresolved vector

- **Date (UTC) / duration:** 2026-12-08T08:21:29Z / 1.1 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** cb21eb9582f8e9b5c32e11d992a3247a3b714b51 / not recorded
- **Area / components under test:** vscode-extension (unit test)
- **Machine:** cloud container

## What was tested and why

extension node tests, shared licence vectors

## How it was run

npm test in vscode-extension/

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed 60, failed 0, skipped 0 (packages); exit code 0; duration 1.1 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd vscode-extension && npm test

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_082129Z_vscode-extension_cb21eb9`
