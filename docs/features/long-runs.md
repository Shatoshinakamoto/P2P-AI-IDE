# Tool lane before a mission and the long-run view (roadmap I8c, I8d)

## 1. Overview

Two parts of the maintainer's 2026-12-05 goals for the IDE (P2P-AI `docs/roadmap/OWNER-GOALS-2026-12-05.md`):

- **I8c, tool lane (goal G-13).** On the P2P-AI network a node can serve models only, tools only, or both
  (ADR-037 P3 roles `models` / `tools` / `both`). An Autopilot mission runs its acceptance checks as commands in a
  sandbox node, so it needs a lane that can run tools. Before this change the IDE started the mission anyway and the
  checks failed later. Now the IDE looks first and, when the gateway's copy of the project has no command tool, does
  not start it there and points the person to a gateway that runs tools. On a **public** gateway (someone else's
  sandbox node) the person must confirm, **for that one mission**, that the copy and the check commands run there.
- **I8d, long-run view (goal G-04).** A long mission is shown as a plan: goal, steps, last test result, next action
  and the event log. After a disconnect or a restart, the log continues from the last event this computer saw.

## 2. How it works

| Need | Gateway endpoint the IDE reads (already in the P2P-AI Go gateway) |
|---|---|
| Can the copy run commands? | `GET /v1/projects/{id}/workspace/tools`: each tool has `access` (`read`, `write`, `exec`, `net`), `available` and, for OS-named tools, `os` |
| Plan, steps, last test result | `GET /v1/missions/{id}`: `goal`, `state`, `cycle`, `tasks`, `checks`, `checks_passed`, `tests_failed`, `waiting_approval`, `environment` |
| Event log after a reconnect | `GET /v1/missions/{id}/events?after=SEQ`: events with `seq`, `type`, `text`, plus `last_seq` and `chain_ok` |
| Continue a paused mission | `POST /v1/missions/{id}/resume` (the existing Resume button) |

The client cannot choose which node hosts tools: that is the gateway operator's `GATEWAY_TOOL_HOST`. "Run tools on a
remote sandbox node" therefore means running the mission on a gateway whose tools lane can run commands, for example
one whose signed advert says "Runs tools" in the public list.

```mermaid
flowchart TD
  START["Start Autopilot"] --> LIST["GET workspace/tools"]
  LIST -->|"no answer (older gateway)"| LEGACY["start as before"]
  LIST -->|"no available exec tool"| NOTOOLS["refuse: 'cannot run the checks here' + Find a gateway that runs tools"]
  LIST -->|"exec available, own gateway"| GO["POST /v1/missions"]
  LIST -->|"exec available, public gateway"| ACK{"person confirmed this mission?"}
  ACK -->|no| WAIT["Start stays disabled"]
  ACK -->|yes| GO
```

Decision rules (`core/src/long_run.rs` `tool_plan` / `check_start`, mirrored in
`vscode-extension/src/missions/longRun.ts`):

| Mission | Copy has an available `exec` tool | Gateway is public | Result |
|---|---|---|---|
| Autopilot | no | any | `no_tools`: not started |
| Autopilot | yes | no | `ready` |
| Autopilot | yes | yes | `needs_ack`: starts only with this mission's confirmation |
| Auto Improve | any | any | `ready` (it proposes ideas; it runs no checks) |
| anything else | any | any | refused |

Next action shown in the plan: `approve` when a call waits for a decision, else by state: running/queued `wait`,
paused `resume`, completed `review`, stopped/failed `start_new`, unknown `none`.

The event cursor is kept per mission in `mission_cursors.json` in the app data folder (mission id to last sequence
number; at most 256 missions, 64 KiB). It never moves backwards. "Show the whole log" reads from the start again.

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| A mission's project copy and commands silently go to a stranger's machine | Public gateway needs an explicit, per-mission confirmation; never stored; Start stays disabled until given | NIST AC-3, CWE-862, OWASP ASVS V4.1.3 |
| A mission starts where its checks cannot run, then loops on failures | `no_tools` refusal before `POST /v1/missions`; fixed message; audit line `refused mission_tool_lane` | NIST AU-2, CWE-754 |
| Gateway text reorders or hides what is shown (bidi, zero-width, terminal escapes) | `safe_text`: control (except newline), bidi and zero-width characters removed, lengths capped; React text nodes only | CWE-117, CWE-79, CVE-2021-42574 class |
| A hostile answer floods memory | Caps: 512 tools, 64 steps, 8 checks, 200 events per answer, 200 events kept in the view | CWE-400 |
| Replayed or out-of-order events | Only events with `seq` above the cursor, strictly increasing; the gateway's `chain_ok` is shown | CWE-20, NIST AU-10 |
| A tampered cursor file | Size-capped read, links refused, ids and numbers re-validated on load, atomic 0600 write | CWE-20, CWE-59, CWE-276 |
| A tools listing the gateway reports as available while it is not (`"true"` string) | Only a JSON boolean `true` counts | CWE-20 |

Accepted risk: when the gateway does not answer the tools listing (an older gateway, or tools switched off), the IDE
keeps the behaviour from before I8c and starts the mission; the public-gateway confirmation is still required.

## 4. How to use it

1. Link the folder to a project and send it (Missions view), as before.
2. Pick **Autopilot**. If the gateway cannot run commands for this project, a red note says so; press **Find a
   gateway that runs tools**, add one from the public list ("Runs tools"), link and send the folder there.
3. On a public gateway, tick **I confirm for this mission** (the note says what runs where), then **Start**.
4. In the mission list press **Plan and log** to see the goal, steps, last test result, next action and events. It
   refreshes every 10 seconds while the mission runs. After a restart it continues from the last event seen.

In VS Code the same tool-lane rule applies when a mission starts from the Missions view.

## 5. Dependencies

None added. serde / serde_json (already in the core); the extension uses no package for this.
`npm audit` and `cargo audit` status: see the 2026-12-05 security audit page and the test runs below.

## 6. Limitations and known risks

- The IDE cannot ask a gateway to send tool work to a particular tools node; that is the operator's
  `GATEWAY_TOOL_HOST`. Running elsewhere means using another gateway.
- The VS Code extension has no "public" gateway kind, so it never asks for the public-sandbox confirmation.
- Agent runs started from chat (`/v1/agents/runs`) are not covered by the plan view yet; missions are.

## 7. Troubleshooting

| Message | Cause | Fix |
|---|---|---|
| "This gateway cannot run the mission's checks..." | No tools node, or the operator put tools elsewhere | Use a gateway that runs tools, or ask its operator |
| "This is a public gateway: ... Confirm for this mission" | Public gateway, no confirmation | Tick the box if you accept, or use your own gateway |
| "the gateway could not verify its event chain" | `chain_ok` false on the events answer | Report it to the gateway operator; do not trust the log |

## 8. Test evidence

- `HistoryTest/runs/2026-12-05_151811Z_core_7b6b144` (core, shared vectors `core/tests/vectors/long_runs.json`)
- `HistoryTest/runs/2026-12-05_151835Z_webview_7b6b144` (app type check, tests, build, Tauri shell check)
- `HistoryTest/runs/2026-12-05_151846Z_vscode-ext_7b6b144` (extension tests incl. `tests/longRun.test.ts`, build)
