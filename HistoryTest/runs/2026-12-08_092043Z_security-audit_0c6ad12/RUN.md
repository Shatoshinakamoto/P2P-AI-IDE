# 2026-12-08_092043Z_security-audit_0c6ad12 — HX-18 batch dependency audit refresh (core, Tauri shell, webview, extension)

- **Date (UTC) / duration:** 2026-12-08T09:20:43Z / 4.3 s
- **Requested by / task or thread:** Finish P2P-AI-IDE as hybrid IDE and ADE
- **Commit / branch / PR:** 0c6ad1255136a51f84211e498d9a39b16f06b5f5 (plus uncommitted changes) / not recorded
- **Area / components under test:** security-audit (scan test)
- **Machine:** cloud container

## What was tested and why

RustSec cargo audit of core and app/src-tauri lock files, and the npm audit gate for app and vscode-extension, after the HX-9/13/14/15/16/19 batch. Also checks that the picomatch exception can go (advisory withdrawn upstream).

## How it was run

bash script quoted in NOTES.md; cargo-audit with the current RustSec database; npm audit via scripts/npm_audit_gate.py

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed 4, failed 0, skipped not counted; exit code 0; duration 4.3 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

Check out commit `0c6ad1255136` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `NOTES.md`: dated notes and corrections added to this run
- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_092043Z_security-audit_0c6ad12`
