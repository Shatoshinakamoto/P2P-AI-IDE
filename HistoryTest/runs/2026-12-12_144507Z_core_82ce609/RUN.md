# 2026-12-12_144507Z_core_82ce609 — core unit tests with codexbox, dev_orch, routing_pages (PRC-F-23..F-25)

- **Date (UTC) / duration:** 2026-12-12T14:45:07Z / 15.8 s
- **Requested by / task or thread:** PRC-F partial-row closure
- **Commit / branch / PR:** 82ce609a31d0251b57318141afbb6de7a1128520 / not recorded
- **Area / components under test:** core (unit test)
- **Machine:** cloud container

## What was tested and why

All core unit tests incl. 22 new tests: codexbox (Seatbelt profile, hostile paths, pinned helper, runs via stand-ins), dev_orch (sidecar, slot board, loopback calls), routing_pages (validation, presets, answers)

## How it was run

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 15.8 s.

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

Check this folder: `python3 scripts/history_test.py verify 2026-12-12_144507Z_core_82ce609`
