# MCP tools in NEXUS Proxy (HX-17)

* **Status:** built 2026-12-08, read-only listing (first step of HX-17). Using MCP-NX tools from the IDE agent is a
  later step and is not built.
* **Code:** `core/src/mcp_tools.rs`, Tauri command `mcp_tools_list` (`app/src-tauri/src/net.rs`),
  `app/src/components/McpToolsPanel.tsx` (inside the NEXUS Engine card), `app/src/ipc.ts` (`mcpToolsList`).
* **Needs:** NEXUS Proxy from nexus-engine e79c9bb3 or newer, started with `NEXUS_MCP_NX=1`.

## 1. Overview
NEXUS Proxy's MCP-NX layer keeps a catalogue of MCP tools (tool cards). This panel shows that catalogue in the IDE:
each server, its tools, a one-line purpose, the side-effect class (reads only, can change things, can delete things)
and the tool's parameter names. Seeing the tools is the first step toward offering them to the IDE agent as an
optional tool source.

## 2. How it works
```mermaid
flowchart LR
  P[McpToolsPanel: Show / class filter] -->|invoke mcp_tools_list| T[Tauri command]
  T --> C[core mcp_tools::read]
  C -->|GET /v1/nexus/mcp/tools?class=...| X[NEXUS Proxy 127.0.0.1:11435]
  X -->|tool cards from nexus-store| C
  C -->|ToolsView: shown / off / needs_desktop / unavailable| P
```
The proxy address comes from the same discovery as the NEXUS Engine card (`~/.nexus-studio/studio-settings.json`,
else port 11435). Answers: 200 with `{count, truncated, read_only: true, tools: [...]}`; 404 `mcp_nx_off` when the
proxy runs without `NEXUS_MCP_NX=1`; 401/403 when it has a management token (the IDE never holds one).

## 3. How it is secure
| Threat | Control | Standard |
|---|---|---|
| The IDE running a tool by accident | GET only; no run button; nothing is turned into a tool call | OWASP LLM06, NIST AC-6 |
| Request sent somewhere else | URL must pass `nexus::is_engine_url` (127.0.0.1, http, port only) before any I/O; no redirects, no env proxy | CWE-918, CWE-601, NIST SC-7 |
| Query injection | the class filter is one of three constants; anything else is refused before any I/O | CWE-74 |
| Huge or hostile answer | body at most 2 MiB, 500 tools, 16 parameter names each; text cleaned of control characters and capped at 200 characters | CWE-400, CWE-117 |
| Markup or odd names from tool authors | names must match `[A-Za-z0-9_.:-]{1,64}`, class must be one of three words, full input schema dropped (names only); React renders text | CWE-20, CWE-79 |
| Token leakage | no API key or management token is sent or stored | CWE-522 |

## 4. How to use it
1. Start NEXUS Proxy with `NEXUS_MCP_NX=1` (for example `NEXUS_MCP_NX=1 nexus-proxy`).
2. In the IDE, open **Network → NEXUS Engine on this computer**. With the proxy running, the **MCP tools in NEXUS
   Proxy** panel appears. Press **Show**; pick a class (All, Read only, Write, Destructive) to filter.

## 5. Dependencies
None new (`ureq`, `serde_json` already used). Proxy contract checked 2026-12-08 against nexus-engine e79c9bb3
(`crates/nexus-proxy/src/routes/mcp_nx.rs`). Audit of the existing lock files: [HX-18 run](../../HistoryTest/runs/2026-12-08_092043Z_security-audit_0c6ad12/RUN.md).

## 6. Limitations and known risks
List only: the IDE agent does not call MCP-NX tools yet. With a management token on the proxy the list stays in NEXUS
Desktop. The description is the tool author's own words: read it as a claim, not a guarantee; the class is what the
catalogue says, so a mislabelled tool could do more than its class.

## 7. Troubleshooting
- "MCP-NX is off": start the proxy with `NEXUS_MCP_NX=1`.
- "keeps its tool list private": the proxy has `NEXUS_MANAGEMENT_TOKEN` set; use NEXUS Desktop.
- "Not available": the proxy is not running on the discovered port, or it is older than e79c9bb3.
- "No tools registered": the proxy's catalogue is empty; add MCP servers in NEXUS first.

## 8. Test evidence
- [`2026-12-08_093308Z_core_5a1c336`](../../HistoryTest/runs/2026-12-08_093308Z_core_5a1c336/RUN.md): core 201 passed (6 new `mcp_tools` tests).
- [`2026-12-08_093330Z_mcp-nx-real_5a1c336`](../../HistoryTest/runs/2026-12-08_093330Z_mcp-nx-real_5a1c336/RUN.md): real nexus-proxy (e79c9bb3): list shown, off, needs NEXUS Desktop.
- [`2026-12-08_093331Z_ui-smoke_5a1c336`](../../HistoryTest/runs/2026-12-08_093331Z_ui-smoke_5a1c336/RUN.md): UI smoke 161 passed (two HX-17 checks).
