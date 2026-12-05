# 2026-12-05_144008Z_security-scan_69b1cb7 — Dependency, secret and hidden-character scan (security audit 2026-12-05)

- **Date (UTC) / duration:** 2026-12-05T14:40:08Z / not recorded
- **Requested by / task or thread:** Finish open roadmap goals across repos (audit fork)
- **Commit / branch / PR:** 69b1cb7a503d594925fc83135032b7e80f5a18c8 (plus uncommitted changes) / not recorded
- **Area / components under test:** security-scan (scan test)
- **Machine:** cloud container

## What was tested and why

cargo-audit on core/ and app/src-tauri lockfiles, npm audit --omit=dev on app/ and vscode-extension/, gitleaks, bidi/zero-width scan, manual review of core workspace confinement and the container runner. Report: docs/security-audit-2026-12-05.md.

## How it was run

Fresh clone at 69b1cb7, cloud container; versions in results/tools.txt

Only a written report of this run is available here: the raw logs are not in this folder.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

cargo-audit: core 0 warnings; Tauri shell 0 vulnerabilities, warnings (glib unsound, unmaintained GTK3 deps, yanked pin-project-lite). npm audit: app 42 high, all from dompurify 3.4.18 via the monaco-vscode packages (GHSA-hrxw-jjj6-2g2j) -> 0 after the 3.5.1 bump (npm_app_AFTER_FIX.json); vscode-extension 0. gitleaks: 6 hits, all test fixtures or a local build bundle. Hidden characters: 0.

passed 5, failed 0, skipped not counted.

## Failures and analysis

None recorded.

## Verdict: pass

No reason recorded.

## How to reproduce

Check out commit `69b1cb7a503d` and run the commands in `command.txt` in an environment like the one in `environment.md`.

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/pack_P2P-AI-IDE/cargo_P2P-AI-IDE__app_src-tauri_Cargo_lock.json`: result file
- `results/pack_P2P-AI-IDE/cargo_P2P-AI-IDE__core_Cargo_lock.json`: result file
- `results/pack_P2P-AI-IDE/gitleaks_P2P-AI-IDE.json`: result file
- `results/pack_P2P-AI-IDE/hidden_P2P-AI-IDE.txt`: result file
- `results/pack_P2P-AI-IDE/npm_P2P-AI-IDE___app.json`: result file
- `results/pack_P2P-AI-IDE/npm_P2P-AI-IDE___vscode-extension.json`: result file
- `results/pack_P2P-AI-IDE/npm_app_AFTER_FIX.json`: result file
- `results/pack_P2P-AI-IDE/tools.txt`: result file
- `results/summary.txt`: verdict, counts, exit code and duration
- Secrets or personal details were blanked in 1 file(s) before storing.

Check this folder: `python3 scripts/history_test.py verify 2026-12-05_144008Z_security-scan_69b1cb7`
