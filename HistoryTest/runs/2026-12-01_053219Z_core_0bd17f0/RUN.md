# 2026-12-01_053219Z_core_0bd17f0 — Core tests + clippy with offers/tls_pin_sha256 advert fields

- **Date (UTC) / duration:** 2026-12-01T05:32:19Z / 11.6 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** 0bd17f01e6994b6beea5dfaee7f4cc32b520b1a3 / not recorded
- **Area / components under test:** core (unit test)
- **Machine:** cloud container

## What was tested and why

P2P-AI-IDE core verify_advert accepts the ADR-037 advert fields and refuses bad shapes (shared vectors)

## How it was run

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 11.6 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `0bd17f01e699` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-01_053219Z_core_0bd17f0`
