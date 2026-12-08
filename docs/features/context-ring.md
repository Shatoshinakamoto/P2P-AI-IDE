# Context ring in Chat (HX-13)

## 1. Overview

A small ring beside the model picker in **Chat** shows how much of the model's context window the conversation and
the current draft use, like Claude desktop and NEXUS Develop. When the gateway does not report a window, it shows
the token estimate only ("~1.2k").

## 2. How it works

- `core/src/context.rs`: `parse_show(body)` reads the window from an Ollama-style `POST /api/show` answer: first the
  effective `num_ctx` line in `parameters`, else the largest `<arch>.context_length` in `model_info`.
  `estimate(texts)` is about 4 characters per token plus 4 per message.
- `core/src/client.rs`: `Client::context_window(model)` sends `POST {gateway}/api/show {"model": ...}` with the same
  key, TLS and no-redirect rules as chat. Non-2xx (for example 404 on gateways without the route) means "unknown".
- `app/src-tauri/src/net.rs`: command `chat_context_window(model)` on the active gateway.
- `app/src/components/ContextRing.tsx` + `ChatView.tsx`: asks once per model change; the TS twin `estimateTokens` in
  `ipc.ts` uses the same rule as the Rust `estimate`.

P2P-AI gateways answer `/api/show` from their own Ollama or, for contributor-only models, from attached nodes' signed
`model_info` (P2P-AI `node_model_info.go`). NEXUS Runtime has no `/api/show`, so the ring shows the estimate only.

Colours: green below 80%, amber from 80%, red over the window ("over the window").

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| Hostile or wrong number from a gateway/node | Only `<arch>.context_length` keys (arch `[a-z0-9_-]{1,32}`) and `num_ctx <n>` are read; values must be 1..16 Mi; display only, never used to cut, drop or route messages | CWE-20, CWE-1284 |
| Huge answer (Ollama includes the licence text) | Body capped at 512 KiB before parsing | CWE-400 |
| Key leaves the gateway | Same client as chat: no env proxy, no redirects, https except allowed loopback | CWE-522, CWE-601, NIST SC-8 |
| Markup injection | The ring's label is built from numbers only | CWE-79 |

## 4. How to use it

Pick a model in Chat. Hover the ring for "about N of M tokens (P%, estimate)".

## 5. Dependencies

None new (`serde_json` 1.0.157, `ureq` already pinned; `cargo audit` clean for core on 2026-12-08).

## 6. Limitations and known risks

- Usage is an estimate (no tokenizer): code and non-Latin text can be off by 2x. Tool and system text sent by the
  agent loop are not counted.
- **Fit prediction (the second half of HX-13) is not built**: NEXUS `nexus-fit` is a CLI only; the IDE needs a
  read-only runtime route before it can show "fits / tight / will not fit" for a model. Tracked as HX-13 Partial.
- A contributor node can report a larger window than real (accepted risk in the gateway); the ring may read low.

## 7. Troubleshooting

| What you see | Meaning |
|---|---|
| `~850` without a ring arc | The gateway did not answer `/api/show` (or NEXUS Runtime). |
| Red, ">100%" | The conversation is longer than the reported window; start a new chat or trim it. |

## 8. Test evidence

- [`2026-12-08_074725Z_context-ring_3c76ad8`](../../HistoryTest/runs/2026-12-08_074725Z_context-ring_3c76ad8/RUN.md): core lib 179 passed, 0 failed.
- [`2026-12-08_074741Z_ui-smoke_3c76ad8`](../../HistoryTest/runs/2026-12-08_074741Z_ui-smoke_3c76ad8/RUN.md): UI smoke 151 passed, 0 failed.
