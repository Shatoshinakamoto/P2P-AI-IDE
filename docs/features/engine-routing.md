# Engine and route choice for P2P-AI gateways (roadmap I8a)

## 1. Overview

Since 2026-12-05 the P2P-AI Go gateway can serve a chat from **Ollama ("bruteforce") lanes** or **NEXUS lanes**
(proxy, native, sliced swarm) and walk its **VRAM tier ladder** in a chosen order, when its operator turns engine
routing on (`GATEWAY_ENGINE_ROUTING=auto`). It reads two request headers. The IDE and the VS Code extension now let a
person ask for these per gateway, and show, read-only, what was asked and why the gateway refused it. This covers the
IDE part of the maintainer's goals G-07 and G-16 (P2P-AI `docs/roadmap/OWNER-GOALS-2026-12-05.md`).

**Default: nothing is sent and nothing changes.** The gateway, not the IDE, decides where a request runs.

**Served engine (HX-12, 2026-12-08):** since P2P-AI 8e9c2a05 the gateway reports `served_model_engine` (engine kind
only: `ollama`, `nexus-proxy`, `nexus-native`; never a node name) on the last stream chunk, the one with
`finish_reason`. The IDE chat footer and the VS Code chat view show it as "served by NEXUS Proxy" (a tools turn lists
each distinct engine its steps used). Code: `core/src/client.rs` (`served_engine_of`, `StreamEnd.served_engine`),
`core/src/agent.rs` (`TurnEnd.served_engines`), `vscode-extension/src/gateway/client.ts` (`servedEngineOf`).

## 2. How it works

| Header | Values the IDE accepts (same as the gateway) |
|---|---|
| `X-P2P-Engine-Policy` | `auto` (heavy work to NEXUS, light to Ollama), `ollama`, `nexus`, `nexus-proxy`, `nexus-native`, `nexus-slice`, `mixed` |
| `X-P2P-Route` | `climb-up`, `climb-down`, `custom:STEP[,STEP...]` with STEP = `TIER`, `TIER/ENGINE` or `*/ENGINE` (ENGINE not `auto`/`mixed`), 1 to 8 steps, at most 256 bytes |

`until-solved` and `ladder-bounce` exist on the gateway only for agent runs started with `POST /v1/agents/runs`; the
IDE's chat uses `/v1/chat/completions`, so the IDE refuses them with a clear message instead of sending a header the
gateway would reject. Missions are created through `/v1/missions`, which does not read these headers, so missions
show no routing label.

```mermaid
flowchart LR
  UI["Gateways view: Routing (Tauri) / 'P2P-AI: Set Gateway Routing' (VS Code)"] -->|"routing_set / setRouting"| CHECK["core/src/routing.rs / src/gateway/routing.ts: allow-lists + grammar"]
  CHECK --> STORE["routing.json (app data) / extension state file"]
  STORE --> CLIENT["Client::with_routing / GatewayTarget.routing"]
  CLIENT -->|"chat: X-P2P-Engine-Policy, X-P2P-Route (re-checked)"| GW["P2P-AI Go gateway"]
  GW -->|"400 + fixed sentence"| MAP["refusal(): fixed table -> IDE's own words"]
  STORE --> LABEL["chat status line: 'engine nexus · route climb-up'"]
```

Key components: `core/src/routing.rs` (rules, store, refusal table), `core/src/client.rs` (`with_routing`,
`check_chat_status`), `app/src-tauri/src/net.rs` (`routing_get`, `routing_set`), `app/src/components/RoutingPanel.tsx`,
the chat status line in `ChatView.tsx`; the extension's `src/gateway/routing.ts`, `GatewayStore.routing/setRouting`,
command `p2pAi.setRouting` and the chat header label. Both clients run the shared cases in
`core/tests/vectors/routing.json`.

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| A typed or hand-edited value breaks the HTTP request (header injection) | Allow-lists and a strict grammar; header values can only hold `[A-Za-z0-9_.*,:/-]`; stored values are re-checked on load and before every send, a bad one is dropped | CWE-113, CWE-93, CWE-20 |
| Oversized values or files | 256-byte route, 8 steps, 32-character tiers; `routing.json` 64 KiB and 256 entries; error bodies read up to 4 KiB | CWE-400, CWE-770 |
| A gateway's error text is shown or logged (markup, misleading text) | Only an exact match against a fixed table of the gateway's refusal sentences is used, and the IDE shows its own words; any other 400 is status-only | CWE-209, CWE-117, CWE-79 |
| The IDE silently changes where work runs | Opt-in per gateway; nothing sent by default; the label says it was *asked*, and applies only when the gateway has engine routing on | NIST AC-4, CISA Secure by Design |
| A gateway names a node or sends markup as the served engine | Only the three engine kinds are accepted; anything else is dropped; shown as React/`textContent` text | CWE-200, CWE-20, CWE-79 |
| Secrets in the choice | None: the file holds only the two values per gateway id; keys stay in the keychain | CWE-312 |

## 4. How to use it

1. Tauri app: **Gateways** view -> a gateway -> **Routing**. Pick an engine, optionally type a route (presets
   `climb-up`, `climb-down`, or `custom:edge/ollama,mid/nexus,apex`), **Save routing**. Clear both to stop sending.
2. VS Code: **P2P-AI: Set Gateway Routing (engine and tier order)**, pick the gateway, the engine and the route.
3. The chat status line (Tauri) or the chat header (VS Code) shows e.g. `engine nexus · route climb-up`.

## 5. Dependencies

No new dependency: serde / serde_json and ureq in Rust, Node built-ins in the extension (already audited
2026-12-05, see [../security-audit-2026-12-05.md](../security-audit-2026-12-05.md)).

## 6. Limitations and known risks

- The served engine is the gateway's own claim from its job record; the IDE cannot check it. The ladder rung (tier)
  that served is not reported (the gateway reports the engine kind only), and missions show no served engine.
- Checked against unit tests and the contract in P2P-AI `docs/api/gateway.md`; a live check against a gateway with a
  real node is on the PC pass list.
- Tier names are the operator's; the IDE checks only their shape. A wrong name is refused by the gateway and shown as
  "it has no tier with that name".
- Gateways without engine routing ignore the headers.

## 7. Troubleshooting

| Message | Fix |
|---|---|
| `until-solved and ladder-bounce work only on agent runs, not on chat` | Use `climb-up`, `climb-down` or `custom:` for chat |
| `the gateway refused the route: it has no tier with that name` | Ask the gateway's operator for its tier names (`GATEWAY_CLUSTERS`) |
| `the gateway answered with an error (HTTP 400)` | Another request problem; clear the routing and retry to rule it out |

## 8. Test evidence

See the I8a runs listed in [../CHANGELOG.md](../CHANGELOG.md) (2026-12-05 entry): core unit and vector tests, the
app type check, tests and build, and the extension tests. Served engine (HX-12):
[`2026-12-08_110459Z_core_7c5657f`](../../HistoryTest/runs/2026-12-08_110459Z_core_7c5657f/RUN.md) core 209 passed,
[`2026-12-08_110523Z_ui-smoke_7c5657f`](../../HistoryTest/runs/2026-12-08_110523Z_ui-smoke_7c5657f/RUN.md) UI smoke 166 passed,
[`2026-12-08_110552Z_vscode-extension_7c5657f`](../../HistoryTest/runs/2026-12-08_110552Z_vscode-extension_7c5657f/RUN.md) extension 64 passed.
