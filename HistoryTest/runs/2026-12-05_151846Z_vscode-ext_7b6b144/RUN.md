# 2026-12-05_151846Z_vscode-ext_7b6b144 — VS Code extension tests and build (I8c/I8d shared vectors)

- **Date (UTC) / duration:** 2026-12-05T15:18:46Z / 1.3 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 7b6b144ea6e29fe66dbb40357ca44df68219a205 (plus uncommitted changes) / not recorded
- **Area / components under test:** vscode-ext (unit test)
- **Machine:** cloud container

## What was tested and why

node tests incl. longRun.test.ts on core/tests/vectors/long_runs.json; tsc build

## How it was run

npm test && npm run build in vscode-extension

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 1.3 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `7b6b144ea6e2` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-05_151846Z_vscode-ext_7b6b144`
