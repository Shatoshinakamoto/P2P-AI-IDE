# 2026-12-12_144527Z_vscode-extension_82ce609 — VS Code extension tests (PRC-F-14 audit)

- **Date (UTC) / duration:** 2026-12-12T14:45:27Z / 1.0 s
- **Requested by / task or thread:** PRC-F partial-row closure
- **Commit / branch / PR:** 82ce609a31d0251b57318141afbb6de7a1128520 / not recorded
- **Area / components under test:** vscode-extension (unit test)
- **Machine:** cloud container

## What was tested and why

Extension unit tests on shared vectors with the IDE core (X1-X3 side track), no VSCodium run

## How it was run

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed 64, failed 0, skipped 0 (packages); exit code 0; duration 1.0 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `82ce609a31d0` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-12_144527Z_vscode-extension_82ce609`
