# 2026-12-08_072924Z_core_a055104 — Core tests incl. Open VSX browse and local .vsix install (HX-7, HX-8)

- **Date (UTC) / duration:** 2026-12-08T07:29:24Z / 14.9 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** a055104 / not recorded
- **Area / components under test:** core (unit test)
- **Machine:** cloud container

## What was tested and why

cargo test (lib + integration) incl. browse_builds_safe_urls, recommend_is_offline_and_capped, installs_a_local_vsix_marked_unverified_hx8

## How it was run

cargo test

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 14.9 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd core && cargo test

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_072924Z_core_a055104`
