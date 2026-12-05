# 2026-12-05_143946Z_security-audit_69b1cb7 — IDE app after the dompurify 3.5.1 bump (AUD-IDE-01)

- **Date (UTC) / duration:** 2026-12-05T14:39:46Z / 14.5 s
- **Requested by / task or thread:** Finish open roadmap goals across repos (audit fork)
- **Commit / branch / PR:** 69b1cb7a503d594925fc83135032b7e80f5a18c8 (plus uncommitted changes) / not recorded
- **Area / components under test:** security-audit (build test)
- **Machine:** cloud container

## What was tested and why

npm ci, unit tests, production build and npm audit of the IDE webview after raising the dompurify override to 3.5.1 (GHSA-hrxw-jjj6-2g2j).

## How it was run

bash script in a cloud container (script quoted in NOTES.md)

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed 8, failed 0, skipped 0 (packages); exit code 0; duration 14.5 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `69b1cb7a503d` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-05_143946Z_security-audit_69b1cb7`
