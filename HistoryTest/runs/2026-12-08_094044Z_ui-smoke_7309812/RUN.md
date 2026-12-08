# 2026-12-08_094044Z_ui-smoke_7309812 — UI smoke with NEXUS tools approval card (HX-17)

- **Date (UTC) / duration:** 2026-12-08T09:40:44Z / 28.7 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** 7309812545bfeb2f65ee992a30c1b699dc1a9652 (plus uncommitted changes) / not recorded
- **Area / components under test:** ui-smoke (e2e test)
- **Machine:** cloud container

## What was tested and why

Built webview smoke; new checks: NEXUS tools toggle off by default, approval card shows tool id and args as text before anything runs, allowed call shows as a tool line.

## How it was run

npm run build was run first; then npm run ui-smoke

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 28.7 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `7309812545bf` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration
- Secrets or personal details were blanked in 1 file(s) before storing.

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_094044Z_ui-smoke_7309812`
