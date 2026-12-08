# 2026-12-08_082130Z_licence-gateway_cb21eb9 — project licence view against a real P2P-AI gateway (58df9f76)

- **Date (UTC) / duration:** 2026-12-08T08:21:30Z / 0.4 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** cb21eb9582f8e9b5c32e11d992a3247a3b714b51 / not recorded
- **Area / components under test:** licence-gateway (integration test)
- **Machine:** cloud container

## What was tested and why

Loopback gateway built from P2P-AI main 58df9f76; two user keys; project; read-only 405; owner reads view; other key refused

## How it was run

scripts/project_licence_e2e.sh /tmp/p2pgw core

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.4 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd P2P-AI/P2P-AI-Gateways/Go && go build -o /tmp/p2pgw ./cmd/gateway; cd P2P-AI-IDE && scripts/project_licence_e2e.sh /tmp/p2pgw core

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_082130Z_licence-gateway_cb21eb9`
