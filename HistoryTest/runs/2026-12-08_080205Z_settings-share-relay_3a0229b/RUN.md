# 2026-12-08_080205Z_settings-share-relay_3a0229b — IDE share codes through a real P2P-AI gateway relay (open + off)

- **Date (UTC) / duration:** 2026-12-08T08:02:05Z / 0.4 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** 3a0229b35ad723bc6eb12acbbd4dc89d0eff7f16 / not recorded
- **Area / components under test:** settings-share-relay (integration test)
- **Machine:** cloud container

## What was tested and why

Built P2P-AI gateway (P2P-AI-Gateways/Go cmd/gateway, P2P-AI main) on loopback with GATEWAY_SETTINGS_SHARES=open and off; core real_relay_round_trip_hx16: share/fetch/open/parse, use limit, revoke wrong/right token, ciphertext only; off mode 404

## How it was run

scripts/settings_share_relay_e2e.sh /tmp/p2pgw core

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.4 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd P2P-AI/P2P-AI-Gateways/Go && go build -o /tmp/p2pgw ./cmd/gateway; cd P2P-AI-IDE && scripts/settings_share_relay_e2e.sh /tmp/p2pgw core

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_080205Z_settings-share-relay_3a0229b`
