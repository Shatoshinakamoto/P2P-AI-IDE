# MCP tools in NEXUS Proxy (HX-17)

* **Status:** built 2026-12-08. Part 1: read-only listing. Part 2: the IDE agent can use the proxy's **read-only**
  MCP-NX tools when the person turns on **NEXUS** in the chat, with an Allow/Decline card for every call. Write and
  destructive tools are never offered to the agent.
* **Code:** `core/src/mcp_tools.rs`, Tauri command `mcp_tools_list` (`app/src-tauri/src/net.rs`),
  `app/src/components/McpToolsPanel.tsx` (inside the NEXUS Engine card), `app/src/ipc.ts` (`mcpToolsList`).
* **Agent use:** `core/src/mcp_tools.rs` (`agent_defs`, `execute_on`), `core/src/agent.rs` (`run_turn_with`, extra-tools
  seam), `app/src-tauri/src/agent.rs` (`agent_send` `nexus_tools`, shared `ask_person` approval), `ChatView.tsx`
  (**NEXUS** toggle, "NEXUS tool request" card).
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

### Agent use (part 2)
With **Tools** and **NEXUS** on, the turn reads the read-only listing (`?class=readonly`), turns each tool into a
function named `nexus__<server>__<tool>` (at most 24, parameter names only) and adds them to the IDE's own tools. When
the model calls one, the IDE shows the tool id and arguments on the approval card; only after **Allow tool** does it
send `POST /nexus/tools/execute` with `tool_name`, `args` and the fixed session id `p2p-ide-agent`. NEXUS then applies
its own registry allow-list, trusted side-effect level, MCP gateway approval and, with `NEXUS_GUARDRAIL=1`, its
budgets and audit trail. The result (summary and facts, at most 16 KiB) goes back to the model; the person sees a tool
line. A call NEXUS holds for owner approval comes back as "did not run".

## 3. How it is secure
| Threat | Control | Standard |
|---|---|---|
| The IDE running a tool by accident | GET only; no run button; nothing is turned into a tool call | OWASP LLM06, NIST AC-6 |
| Request sent somewhere else | URL must pass `nexus::is_engine_url` (127.0.0.1, http, port only) before any I/O; no redirects, no env proxy | CWE-918, CWE-601, NIST SC-7 |
| Query injection | the class filter is one of three constants; anything else is refused before any I/O | CWE-74 |
| Huge or hostile answer | body at most 2 MiB, 500 tools, 16 parameter names each; text cleaned of control characters and capped at 200 characters | CWE-400, CWE-117 |
| Markup or odd names from tool authors | names must match `[A-Za-z0-9_.:-]{1,64}`, class must be one of three words, full input schema dropped (names only); React renders text | CWE-20, CWE-79 |
| The agent using a tool that changes things | only `readonly` tools are offered; a name not in this turn's map is refused; the IDE's own tool names can't be shadowed | OWASP LLM06, NIST AC-6 |
| A call without consent | every NEXUS tool call waits for Allow on a card with a random id; Stop, a closed window or 5 minutes count as Decline | NIST AC-3, CWE-639 |
| The IDE claiming a grant | the execute body has only `tool_name`, `args`, `session_id`; never `approved`, `allow_write`, `allow_destructive`, `approval_id` or `mock_output` | CWE-285, CWE-639 |
| Huge arguments or answers | args a JSON object of at most 64 KiB; answer at most 1 MiB; text to the model at most 16 KiB | CWE-20, CWE-400 |
| Token leakage | no API key or management token is sent or stored | CWE-522 |

## 4. How to use it
1. Start NEXUS Proxy with `NEXUS_MCP_NX=1` (for example `NEXUS_MCP_NX=1 nexus-proxy`).
2. In the IDE, open **Network → NEXUS Engine on this computer**. With the proxy running, the **MCP tools in NEXUS
   Proxy** panel appears. Press **Show**; pick a class (All, Read only, Write, Destructive) to filter.
3. To let the agent use them: open a folder, turn on **Tools** and **NEXUS** in the chat bar, and ask. Each tool call
   shows a card with the tool id and arguments; press **Allow tool** or **Decline**.

## 5. Dependencies
None new (`ureq`, `serde_json` already used). Proxy contract checked 2026-12-08 against nexus-engine e79c9bb3
(`crates/nexus-proxy/src/routes/mcp_nx.rs`). Audit of the existing lock files: [HX-18 run](../../HistoryTest/runs/2026-12-08_092043Z_security-audit_0c6ad12/RUN.md).

## 6. Limitations and known risks
The agent gets read-only tools only; there is no way to offer write or destructive tools from the IDE yet. Parameter
types are not passed to the model (names only), so a model may send a wrong type; NEXUS validates and refuses it. A
live MCP tool needs an MCP gateway configured in NEXUS (otherwise NEXUS answers "No live MCP Gateway is configured").
With a management token on the proxy the list stays in NEXUS
Desktop. The description is the tool author's own words: read it as a claim, not a guarantee; the class is what the
catalogue says, so a mislabelled tool could do more than its class.

## 7. Troubleshooting
- "MCP-NX is off": start the proxy with `NEXUS_MCP_NX=1`.
- "keeps its tool list private": the proxy has `NEXUS_MANAGEMENT_TOKEN` set; use NEXUS Desktop.
- "Not available": the proxy is not running on the discovered port, or it is older than e79c9bb3.
- "No tools registered": the proxy's catalogue is empty; add MCP servers in NEXUS first.
- The agent never asks to use a NEXUS tool: check NEXUS is on (blue), the proxy runs with `NEXUS_MCP_NX=1` and has
  read-only tools, and the model supports tool calls.
- "holds this call for the owner's approval": approve it in NEXUS Desktop, then ask again.

## 8. Test evidence
- Part 2: [`2026-12-08_094022Z_core_7309812`](../../HistoryTest/runs/2026-12-08_094022Z_core_7309812/RUN.md) core 207 passed;
  [`2026-12-08_094042Z_mcp-nx-real_7309812`](../../HistoryTest/runs/2026-12-08_094042Z_mcp-nx-real_7309812/RUN.md) real proxy list 3/3 + execute;
  [`2026-12-08_094044Z_ui-smoke_7309812`](../../HistoryTest/runs/2026-12-08_094044Z_ui-smoke_7309812/RUN.md) UI smoke 164 passed;
  [`2026-12-08_094040Z_tauri-check_7309812`](../../HistoryTest/runs/2026-12-08_094040Z_tauri-check_7309812/RUN.md) Tauri shell check.
- [`2026-12-08_093308Z_core_5a1c336`](../../HistoryTest/runs/2026-12-08_093308Z_core_5a1c336/RUN.md): core 201 passed (6 new `mcp_tools` tests).
- [`2026-12-08_093330Z_mcp-nx-real_5a1c336`](../../HistoryTest/runs/2026-12-08_093330Z_mcp-nx-real_5a1c336/RUN.md): real nexus-proxy (e79c9bb3): list shown, off, needs NEXUS Desktop.
- [`2026-12-08_093331Z_ui-smoke_5a1c336`](../../HistoryTest/runs/2026-12-08_093331Z_ui-smoke_5a1c336/RUN.md): UI smoke 161 passed (two HX-17 checks).
