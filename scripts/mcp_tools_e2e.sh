#!/usr/bin/env bash
# scripts/mcp_tools_e2e.sh -- real check of the IDE's MCP-NX tool list (HX-17) against nexus-proxy.
# Usage: scripts/mcp_tools_e2e.sh <nexus-proxy binary (nexus-engine e79c9bb3+)> <path to core>
# 1. Starts the proxy once on 127.0.0.1:18435 with a temp database so it creates its schema, then stops it.
# 2. Adds three test tool cards (fs/read_file readonly, fs/delete_path destructive, git/commit write) with Python's
#    sqlite3 module (parameterized INSERT; CWE-89).
# 3. Runs core's real_proxy_listing_hx17 three times: NEXUS_MCP_NX=1 (expects the list), without it (expects "off"),
#    and with NEXUS_MANAGEMENT_TOKEN set (expects "open NEXUS Desktop", since the IDE never sends a token).
# 4. HX-17 part 2: with a fresh database holding a read-only `virtual:memory.recall` card (NEXUS runs it itself),
#    a read-only `fs:read_file` card with no MCP gateway behind it, and a destructive card, runs
#    real_proxy_execute_hx17: only read-only tools are offered, the virtual one runs, the gateway one is refused.
# SECURITY: loopback only; the token is a random throwaway made here and never printed; temp folder removed;
# no upstream model is contacted (the list route reads the local store only); no GPU work.
set -euo pipefail
PX="$1"; CORE="$2"
WORK="$(mktemp -d)"; trap 'kill $(jobs -p) 2>/dev/null || true; rm -rf "$WORK"' EXIT
export NO_PROXY=127.0.0.1 no_proxy=127.0.0.1
BASE=http://127.0.0.1:18435
DB="$WORK/state.db"
start() { env "$@" "$PX" --port 18435 --db-path "$DB" >"$WORK/px.log" 2>&1 &
  for _ in $(seq 1 100); do curl -s -o /dev/null "$BASE/v1/models" && return 0; sleep 0.2; done; echo "proxy did not start"; tail -5 "$WORK/px.log"; exit 1; }
stop() { kill $(jobs -p) 2>/dev/null || true; wait 2>/dev/null || true; }
start NEXUS_MCP_NX=0; stop
python3 -I - "$DB" <<'PY'
import sqlite3, sys
rows = [
    ("fs:read_file", "fs", "read_file", "files", "Read a file", "read_file(path)", '{"type":"object","properties":{"path":{"type":"string"}}}', "readonly"),
    ("fs:delete_path", "fs", "delete_path", "files", "Delete a path", "delete_path(path, recursive)", '{"type":"object","properties":{"path":{},"recursive":{}}}', "destructive"),
    ("git:commit", "git", "commit", "git", "Commit staged changes", "commit(message)", '{"type":"object","properties":{"message":{}}}', "write"),
]
c = sqlite3.connect(sys.argv[1])
c.executemany("INSERT INTO tool_cards (id, server_name, tool_name, capability_tags, one_line_purpose, compact_signature, full_schema_json, side_effect_level, embedding) VALUES (?,?,?,?,?,?,?,?,NULL)", rows)
c.commit(); print("tool cards added:", c.execute("SELECT count(*) FROM tool_cards").fetchone()[0])
PY
check() { local out
  out="$(cd "$CORE" && P2PIDE_REAL_MCP_URL="$BASE" P2PIDE_REAL_MCP_EXPECT="$1" cargo test --lib real_proxy_listing_hx17 -- --nocapture 2>&1 || true)"
  grep -E "real listing|panicked|test result" <<<"$out" || true
  # A FAILED test result must not print PASS.
  if grep -q "test result: ok. 1 passed" <<<"$out"; then echo "PASS $1"; else echo "FAIL $1"; FAILS=$((FAILS+1)); fi; }
FAILS=0
start NEXUS_MCP_NX=1; check shown; stop
start NEXUS_MCP_NX=0; check off; stop
TOKEN="$(python3 -I -c 'import secrets; print(secrets.token_hex(16))')"
start NEXUS_MCP_NX=1 NEXUS_MANAGEMENT_TOKEN="$TOKEN"; check needs_desktop; stop
# HX-17 part 2: execute a read-only tool through /nexus/tools/execute (fresh database with the virtual card added).
rm -f "$DB"; start NEXUS_MCP_NX=0; stop
python3 -I - "$DB" exec <<'PY2'
import sqlite3, sys
c = sqlite3.connect(sys.argv[1])
rows = [("virtual:memory.recall", "virtual", "memory.recall", "memory", "Recall saved memories", "memory.recall(query)", '{"type":"object","properties":{"query":{}}}', "readonly"),
        ("fs:read_file", "fs", "read_file", "files", "Read a file", "read_file(path)", '{"type":"object","properties":{"path":{}}}', "readonly"),
        ("fs:delete_path", "fs", "delete_path", "files", "Delete a path", "delete_path(path)", '{"type":"object","properties":{"path":{}}}', "destructive")]
c.executemany("INSERT INTO tool_cards (id, server_name, tool_name, capability_tags, one_line_purpose, compact_signature, full_schema_json, side_effect_level, embedding) VALUES (?,?,?,?,?,?,?,?,NULL)", rows)
c.commit(); print("exec tool cards added:", c.execute("SELECT count(*) FROM tool_cards").fetchone()[0])
PY2
start NEXUS_MCP_NX=1
out="$(cd "$CORE" && P2PIDE_REAL_MCP_URL="$BASE" P2PIDE_REAL_MCP_EXEC=1 cargo test --lib real_proxy_execute_hx17 -- --nocapture 2>&1 || true)"
grep -E "offered|virtual:|fs:|panicked|test result" <<<"$out" || true
if grep -q "test result: ok. 1 passed" <<<"$out"; then echo "PASS execute"; else echo "FAIL execute"; FAILS=$((FAILS+1)); fi
stop
[ "$FAILS" -eq 0 ] || { echo "$FAILS check(s) failed"; exit 1; }
