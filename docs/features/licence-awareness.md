# Licence awareness: refusals and model-licence receipts (I8b, HX-9)

* **Status:** partly built 2026-12-08 (owner goal G-25). Done: licence refusals as actionable messages in the app and the
  VS Code extension; the served model's licence shown after a plain chat answer in the app. Open: showing the project's
  accepted licence set from the gateway (needs a gateway read endpoint), the receipt for agent (tools) turns and in
  the extension's chat view.
* **Code:** `core/src/licence.rs`, `core/src/client.rs` (`check_chat_status`, `StreamEnd.licence`),
  `vscode-extension/src/gateway/licence.ts` + `client.ts`, `app/src/components/ChatView.tsx` (footer label).
  Shared cases: `core/tests/vectors/licence.json` (run by both clients).

## 1. Overview
The P2P-AI gateway checks each model's licence against the project's accepted licences (P2P-AI
`docs/features/licence-routing.md`). Before this change the IDE showed a refused request as "the gateway refused the
key" (403) or "HTTP 503". Now each licence refusal has its own sentence that says what to do, and a served answer shows
the model's licence and obligations as the gateway reported them.

## 2. How it works
| Gateway answer | IDE shows |
|---|---|
| 403 `licence_conflict` | the model's licence does not allow serving on a shared network; pick another model or use your own gateway |
| 503 `licence_denied` | no model fits the accepted licences for this use; widen the set or pick another model |
| 503 `licence_unknown` | only unknown-licence models; allow unknown for this request or pick a known one |
| 503 `licence_unsatisfied` | no model satisfies the requirements; check accepted and required licences |
| 503 `licence_pool_denied` | a dataset or component the model needs is not licensed for this use |
| 503 `no_licence_compatible` | no model in this lane is compatible; pick another gateway or widen the set |
| 200 with `X-P2P-Model-License` (+ `X-P2P-License-Obligations`) | "model licence Apache-2.0 · attribution" in the chat footer |
Any other 403 is still a key problem, any other 503 is still "HTTP 503".

## 3. How it is secure
| Threat | Control | Standard |
|---|---|---|
| Gateway text injected into the UI or logs | only the error **code** is matched; message text is never shown | CWE-209, CWE-117, CWE-79 |
| Licence hint used to mask an auth failure (or the reverse) | `licence_conflict` counts only at 403; other licence codes only at 503 | CWE-345 |
| Header injection through receipts | SPDX characters only, ≤128 bytes; obligations `[a-z0-9-]` ≤40, ≤16 entries | CWE-20, CWE-113 |
| Memory exhaustion | refusal bodies read up to 4 KiB | CWE-400 |
| False legal assurance | the licence is shown as reported; the tooltip asks the person to check obligations | — |

## 4. How to use it
Nothing to set. Chat with a gateway that has licence routing on; a refusal appears as the chat's error line, a served
answer shows its licence in the footer next to the routing label.

## 5. Dependencies
None new. Gateway contract checked 2026-12-08 against P2P-AI 13015894 (`internal/gateway/server.go` `licenceErrorCode`,
`internal/gateway/licence_facts.go`).

## 6. Limitations
Receipts show for plain chat in the app only (agent turns return a turn summary, not the stream end). Project accepted-set
display waits for a gateway endpoint. If the gateway changes its codes, unknown codes fall back to the old status text.

## 7. Troubleshooting
"HTTP 503" with no licence sentence: the refusal was not a licence one (for example no capacity). No receipt shown: the
gateway has `GATEWAY_LICENCE_RECEIPTS` off or the model's licence is unknown.

## 8. Test evidence
See the changelog entry of 2026-12-08 (licence) for the HistoryTest runs.
