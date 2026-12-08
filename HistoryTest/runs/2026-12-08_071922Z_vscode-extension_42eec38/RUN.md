# 2026-12-08_071922Z_vscode-extension_42eec38 — VS Code extension unit tests incl. shared licence vectors (I8b)

- **Date (UTC) / duration:** 2026-12-08T07:19:22Z / 0.9 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** 42eec38 / not recorded
- **Area / components under test:** vscode-extension (unit test)
- **Machine:** cloud container

## What was tested and why

node --test tests/*.test.ts incl. licence.test.ts

## How it was run

npm test

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed 60, failed 0, skipped 0 (packages); exit code 0; duration 0.9 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd vscode-extension && npm ci && npm test

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_071922Z_vscode-extension_42eec38`
