# Agent-loop contract shared with `p2pai chat` and the NEXUS CLI (roadmap I8f)

## 1. Overview

The maintainer's goal G-19 (P2P-AI `docs/roadmap/OWNER-GOALS-2026-12-05.md`) asks for a terminal client like Claude
Code or Kimi Code next to the IDE. Two terminal clients exist or are planned: P2P-AI's `p2pai` (Go,
`P2P-AI-Clients/Go/cmd/p2pai`, documented in P2P-AI `docs/commands/p2pai.md`) and the future NEXUS CLI (owned by the
NEXUS Develop tab / CLI work). This page is the **contract** that the IDE, the VS Code extension and those terminal
clients follow so one long-running agent loop behaves the same in every front end. It is a documentation contract;
it adds no code. Rule from roadmap I8e: **one agent loop, on the gateway**; clients show and steer it, they do not
re-implement it.

## 2. How it works

### 2.1 Where the loop runs

| Loop | Started by | Gateway endpoint | Who runs model calls and tools |
|---|---|---|---|
| Mission (Autopilot / Auto Improve) | IDE, VS Code, future CLI | `POST /v1/missions` | The gateway, on its tools lane (see [long-runs.md](long-runs.md)) |
| Agent run | IDE chat agent mode, future CLI | `POST /v1/agents/runs` | The gateway |
| One chat turn | `p2pai chat` today, IDE chat | `POST /v1/chat/completions` | The gateway (no loop) |

`p2pai chat` is a single turn. A terminal agent loop uses missions: since P2P-AI 8e9c2a05,
`p2pai mission start|list|get|events [--follow]|dossier|pause|resume|stop` drives the same `/v1/missions` loop as the
IDE and the VS Code extension (P2P-AI `docs/commands/p2pai.md`), so there is still one loop, on the gateway.

### 2.2 What every client sends

| Item | Rule | Source of truth |
|---|---|---|
| Engine policy / route | Optional headers `X-P2P-Engine-Policy`, `X-P2P-Route`; nothing by default; `until-solved` and `ladder-bounce` only on agent runs | IDE `docs/features/engine-routing.md`, shared cases `core/tests/vectors/routing.json` |
| Trust level | `X-P2P-Trust` may only raise the key's level | P2P-AI `docs/features/gateway-trust-levels.md` |
| Licences | The project's licence block or narrow-only overrides (`p2pai chat --licence...`) | P2P-AI `docs/features/licence-routing.md` (licence thread) |
| Acceptance checks | Typed checks (`tests` with a known framework, or `command` argv, no shell) | `core/tests/vectors/missions.json` `acceptance` |
| Public sandbox | Per-mission confirmation before the first call | `core/tests/vectors/long_runs.json` `plans` |

### 2.3 What every client shows

| Item | Rule |
|---|---|
| Plan | Goal, steps, last test result, next action, built from `GET /v1/missions/{id}` (`long_runs.json` `run_plans`) |
| Progress | Events after the last seen sequence number, `GET /v1/missions/{id}/events?after=SEQ`; strictly increasing; show `chain_ok` |
| Approvals | A write/exec call waits; the decision carries the `arguments_sha256` the person saw |
| Gateway text | Control, bidi and zero-width characters removed; never interpreted as commands or markup |

### 2.4 Terminal output (for the CLI side)

| Mode | Output |
|---|---|
| Default | Human text on stdout; errors on stderr prefixed with the program name |
| `--json` | One JSON object per line per step or event (`{"seq":N,"kind":"...","text":"..."}`), control characters escaped |
| Exit codes | `0` the loop reached its goal (all checks passed); `1` it ended otherwise (failed, stopped, a call failed); `2` bad usage or settings. Same meaning as `p2pai` today |

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| Two loop implementations drift and one skips a safeguard | One loop on the gateway; clients share test vectors | NIST SA-8, SSDF PW.1 |
| Model output run as shell on the person's machine | Clients never run model text; commands run only as typed checks or approved calls, in the gateway's sandbox | CWE-78, OWASP LLM02/LLM06 |
| Terminal escape injection | Text cleaned; `--raw` stays an explicit, documented danger flag in `p2pai` | CWE-150 |
| Silent remote execution | Public-sandbox confirmation per mission; approvals bound to argument hashes | CWE-862, CWE-345 |

## 4. How to use it

A new front end (for example the NEXUS CLI) is conformant when it runs the shared vector files
`core/tests/vectors/{routing,missions,long_runs}.json` in its own tests and follows the tables above.

## 5. Dependencies

None (documentation only).

## 6. Limitations and known risks

- `p2pai` has mission commands (8e9c2a05) but no agent-run command; the NEXUS CLI follows the same contract.
- The gateway does not report which engine served an answer, so clients show what they asked for (engine-routing.md).

## 7. Troubleshooting

Not applicable (no code).

## 8. Test evidence

None for this page itself (no code). The vectors it names are run by the IDE core and the VS Code extension:
`HistoryTest/runs/2026-12-05_151811Z_core_7b6b144`, `HistoryTest/runs/2026-12-05_151846Z_vscode-ext_7b6b144`.
