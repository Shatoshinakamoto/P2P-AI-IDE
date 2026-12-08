# 2026-12-08_080205Z_settings-envelope-xcheck_3a0229b — independent Python check of the share envelope (HX-16)

- **Date (UTC) / duration:** 2026-12-08T08:02:05Z / 0.2 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 3a0229b35ad723bc6eb12acbbd4dc89d0eff7f16 / not recorded
- **Area / components under test:** settings-envelope-xcheck (integration test)
- **Machine:** cloud container

## What was tested and why

Rust seals an envelope; Python cryptography (HKDF-SHA256, AES-256-GCM) re-derives lookup id and opens it per the documented NEXUS-compatible layout

## How it was run

cargo test print_envelope_for_cross_check --ignored | scripts/check_settings_envelope.py

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.2 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd core && cargo test --lib print_envelope_for_cross_check -- --ignored --nocapture | python3 -I ../scripts/check_settings_envelope.py

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_080205Z_settings-envelope-xcheck_3a0229b`
