# Context ring and fit prediction in Chat (HX-13)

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

**Fit prediction (NEXUS only).** When the active gateway is a local NEXUS Runtime started with `NEXUS_FIT_ROUTE=1`
(nexus-engine cfc4d35e or newer), the ring also shows "· fits", "· tight" or "· won't fit". Hover: "Memory: tight on
this computer (needs about 6.0 GiB of 8.0 GiB free at 4.1k tokens; prediction)". Source: `GET /v1/nexus/fit?model=`
(`Client::nexus_fit`, `context::parse_fit`, Tauri `chat_fit`). NEXUS computes need = resident x1.10 + KV at ctx +
256 MiB; fits up to 70 % of RAM available now, tight up to 85 %. Other gateways, or the route off (404), show nothing.

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| Hostile or wrong number from a gateway/node | Only `<arch>.context_length` keys (arch `[a-z0-9_-]{1,32}`) and `num_ctx <n>` are read; values must be 1..16 Mi; display only, never used to cut, drop or route messages | CWE-20, CWE-1284 |
| Huge answer (Ollama includes the licence text) | Body capped at 512 KiB before parsing | CWE-400 |
| Key leaves the gateway | Same client as chat: no env proxy, no redirects, https except allowed loopback | CWE-522, CWE-601, NIST SC-8 |
| Markup injection | The ring's label is built from numbers only; the fit verdict is one of three fixed words | CWE-79 |
| Fit request leaves the computer | Only sent when the gateway URL is an exact loopback NEXUS URL; model name checked and percent-encoded; answer capped at 64 KiB, numbers bounded | CWE-918, CWE-74, CWE-400, CWE-190 |

## 4. How to use it

Pick a model in Chat. Hover the ring for "about N of M tokens (P%, estimate)".

## 5. Dependencies

None new (`serde_json` 1.0.157, `ureq` already pinned; `cargo audit` clean for core on 2026-12-08).

## 6. Limitations and known risks

- Usage is an estimate (no tokenizer): code and non-Latin text can be off by 2x. Tool and system text sent by the
  agent loop are not counted.
- The fit verdict is a prediction from file headers and free RAM at that moment, not a measurement; it needs
  `NEXUS_FIT_ROUTE=1` on the runtime and is asked once per model change (default context size of the runtime).
- A contributor node can report a larger window than real (accepted risk in the gateway); the ring may read low.

## 7. Troubleshooting

| What you see | Meaning |
|---|---|
| `~850` without a ring arc | The gateway did not answer `/api/show` (or NEXUS Runtime). |
| Red, ">100%" | The conversation is longer than the reported window; start a new chat or trim it. |

## 8. Test evidence

- [`2026-12-08_074725Z_context-ring_3c76ad8`](../../HistoryTest/runs/2026-12-08_074725Z_context-ring_3c76ad8/RUN.md): core lib 179 passed, 0 failed.
- [`2026-12-08_074741Z_ui-smoke_3c76ad8`](../../HistoryTest/runs/2026-12-08_074741Z_ui-smoke_3c76ad8/RUN.md): UI smoke 151 passed, 0 failed.
- [`2026-12-08_085143Z_context-ring_5b7ef6d`](../../HistoryTest/runs/2026-12-08_085143Z_context-ring_5b7ef6d/RUN.md): core lib 194 passed (fit parser, loopback-only client).
- [`2026-12-08_085201Z_ui-smoke_5b7ef6d`](../../HistoryTest/runs/2026-12-08_085201Z_ui-smoke_5b7ef6d/RUN.md): UI smoke 158 passed (fit verdict label).
- [`2026-12-08_085647Z_nexus-fit_cacc3a1`](../../HistoryTest/runs/2026-12-08_085647Z_nexus-fit_cacc3a1/RUN.md): real nexus-runtime (cfc4d35e) with a small GGUF: verdict read, unlisted model and route off show nothing (3/3).
