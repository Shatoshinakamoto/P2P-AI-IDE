# NEXUS node status: "What this computer shares" (HX-14, HX-15)

## 1. Overview

The hybrid IDE + ADE can talk to a NEXUS Runtime on this computer (see [nexus-engine.md](nexus-engine.md)). NEXUS
can also join **peer swarms** (SWM) and **passive network training** (NT). Both share something with other computers,
so the person should be able to see at a glance whether they are on. This read-only panel shows that inside the IDE,
under **Gateways → NEXUS Engine on this computer → What this computer shares**. It never changes anything: switches
stay in NEXUS Desktop, which shows the consent text and holds the management token.

## 2. How it works

```mermaid
sequenceDiagram
  participant UI as NexusNodePanel (webview)
  participant T as Tauri nexus_node_status
  participant C as core nexus_node::read
  participant R as NEXUS Runtime 127.0.0.1:11436
  UI->>T: Show / Refresh (person presses)
  T->>C: spawn_blocking
  C->>R: GET /v1/nexus/swarm/status
  C->>R: GET /v1/nexus/network/training
  R-->>C: JSON (or 401/403 when a management token is set)
  C-->>UI: NodeStatus (allow-listed, capped)
```

- `core/src/nexus_node.rs`: `parse_swarm`, `parse_training`, `read_from(url)`, `read()`.
- `app/src-tauri/src/net.rs`: command `nexus_node_status`.
- `app/src/components/NexusNodePanel.tsx`: the panel, shown only when the runtime is detected; loads on "Show".

Fields shown:

| Source | Shown | Not shown |
|---|---|---|
| swarm status | state (on / off / stopped by kill switch), networking text, peer count, swarm count, LAN listening, first 16 chars of the node id | public address, banned peers, download bytes, peer list |
| network training | per model: learning on/off, shares updates; privacy noise required; background loop off | inbox counters, update ids, signer policy |

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| The IDE (or a model in it) switches sharing on | Module issues `GET` only; no toggle route is called; panel has no switches. Test asserts the fake runtime only sees `GET`. | NIST AC-6, owner rule "never enable silently" |
| Request sent off this computer | URL from `nexus::discover_endpoints`, checked by `is_engine_url` (exact `http://127.0.0.1:<port>`), no redirects, no env proxy | CWE-918, CWE-601, NIST SC-7 |
| Huge or hostile answer | 64 KiB body cap, 32 models max, strings stripped of control characters and cut to 80 chars | CWE-400, CWE-117 |
| Leaking where the node is | Public address and per-peer details are never read into the view | CWE-200 |
| Markup in model names | Rendered as React text; UI smoke checks `<b>m1</b>` stays text | CWE-79 |
| Token theft | No API key or management token is sent or stored; 401/403 just says "open NEXUS Desktop" | CWE-522 |

## 4. How to use it

1. Start NEXUS Runtime (NEXUS Desktop or `nexus-runtime`).
2. In the IDE open **Gateways**. When the runtime shows "running", press **Show** under *What this computer shares*.
3. To change anything, open NEXUS Desktop (Swarm / Network training pages).

## 5. Dependencies

No new crates or npm packages: `ureq` and `serde_json` (already pinned; serde_json 1.0.157 after the 2026-12-08
RUSTSEC fix, `cargo audit` clean for core on 2026-12-08).

## 6. Limitations and known risks

- When the runtime has a management token (production setting), network training shows only "open NEXUS Desktop".
- Swarm status is an open read on the runtime, so any local process can read the same; the IDE adds nothing new.
- Only the discovered runtime port is read; a custom-port runtime connected by hand is not used yet.
- Not yet clicked through against a real runtime: PC pass list item in the plan (section 8).

## 7. Troubleshooting

| Message | Meaning |
|---|---|
| NEXUS Runtime is not running. | Neither route answered on the discovered port. |
| Peer swarms: not reported | An older runtime without `/v1/nexus/swarm/status`. |
| Network training: open NEXUS Desktop to see it | The runtime asked for its management token (401/403). |
| Network training: not reported by this runtime | Route missing or answer not understood. |

## 8. Test evidence

- [`2026-12-08_074321Z_nexus-node_81a0456`](../../HistoryTest/runs/2026-12-08_074321Z_nexus-node_81a0456/RUN.md): core lib 175 passed, 0 failed (incl. 3 nexus_node tests).
- [`2026-12-08_074332Z_ui-smoke_81a0456`](../../HistoryTest/runs/2026-12-08_074332Z_ui-smoke_81a0456/RUN.md): UI smoke 150 passed, 0 failed (incl. HX-14, HX-15).
