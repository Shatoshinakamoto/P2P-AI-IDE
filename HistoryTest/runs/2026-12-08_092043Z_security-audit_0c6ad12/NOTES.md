# Notes for 2026-12-08_092043Z_security-audit_0c6ad12

## 2026-12-08 09:20 UTC

Script: #!/usr/bin/env bash
# HX-18 batch refresh: RustSec (cargo audit) for the core crate and Tauri shell, npm audit gate for webview + extension.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
fail=0
echo "== cargo audit: core =="; (cd core && cargo audit --quiet) || fail=1
echo "== cargo audit: app/src-tauri =="; (cd app/src-tauri && cargo audit --quiet) || fail=1
echo "== npm audit gate: app =="; python3 scripts/npm_audit_gate.py app || fail=1
echo "== npm audit gate: vscode-extension =="; python3 scripts/npm_audit_gate.py vscode-extension || fail=1
exit "$fail"
