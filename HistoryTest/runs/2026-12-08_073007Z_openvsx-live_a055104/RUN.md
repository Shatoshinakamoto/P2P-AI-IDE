# 2026-12-08_073007Z_openvsx-live_a055104 — Live Open VSX API check: browse params and detail fields used by HX-5/HX-7

- **Date (UTC) / duration:** 2026-12-08T07:30:07Z / 0.5 s
- **Requested by / task or thread:** claude
- **Commit / branch / PR:** a055104 / not recorded
- **Area / components under test:** openvsx-live (manual test)
- **Machine:** cloud container

## What was tested and why

One live GET each of the search URL shape (category + sortBy) and the detail URL, to confirm field names the parser reads

## How it was run

curl -s --max-time 15 URL

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.5 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

curl -s 'https://open-vsx.org/api/-/search?size=2&offset=0&sortBy=downloadCount&sortOrder=desc&category=Themes'

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_073007Z_openvsx-live_a055104`
