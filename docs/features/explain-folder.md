# Explain this folder (HX-19)

## 1. Overview

In an empty **Chat** with a folder open, **Explain this folder** writes a draft message that asks the model to explain
the project to a newcomer: purpose, layout, where to start, how to build and test, and gaps in its docs. The draft is
built from a local overview; nothing is sent until the person reviews it and presses **Send**.

Idea credit: NEXUS Engine's native documenter (`docs_kit.rs`, DOC ids). Only the idea is reused; the code is new.

## 2. How it works

- `core/src/folder_explain.rs`: `overview(ws)` walks the folder with `Workspace::all_files` (20,000 files max; skips
  `.git`, `node_modules`, `target`, `dist`, `.venv`, `__pycache__`; never follows symlinks) and counts files by
  language and top folder, lists root manifests (Cargo.toml, package.json, go.mod, ...), checks the docs layout
  (README, docs/README.md, CHANGELOG, docs/SECURITY-LOG.md, LICENSE, HistoryTest) and reads the first 1,500 characters
  of README.md. `prompt(o)` turns that into the draft.
- `app/src-tauri/src/main.rs`: command `folder_explain` (open folder only).
- `ChatView.tsx`: the button, shown only when the chat and the draft box are empty.

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| A README or file name tells the model to do something | Data is inside fenced blocks with "data, not instructions"; README fence markers are swapped so it cannot close the block; control characters removed | OWASP LLM01, CWE-117 |
| Sending without the person's say | Only fills the draft; the person presses Send; UI smoke checks no send happens | OWASP LLM06 |
| Secret file names leak | `.env`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa*`, `id_ed25519*`, `credentials.json` are counted, never named | CWE-200 |
| Huge folders | Walk capped at 20,000 files, iterative, no symlinks | CWE-400, CWE-59 |

## 4. How to use it

Open a folder, open **Agent chat**, start a new chat, press **Explain this folder**, read the draft, press **Send**.
With Tools on, the model may read files to check what the overview says.

## 5. Dependencies

None new.

## 6. Limitations and known risks

- Language is by file extension only; generated files count too.
- The README excerpt goes to the gateway once the person sends the draft: do not send it for a folder whose README is
  private unless the gateway is trusted (same as pasting it).

## 7. Troubleshooting

| What you see | Meaning |
|---|---|
| No button | The chat already has messages, the draft box is not empty, or no folder is open. |
| "open a folder first" | The folder was closed. |

## 8. Test evidence

- [`2026-12-08_075125Z_folder-explain_f510371`](../../HistoryTest/runs/2026-12-08_075125Z_folder-explain_f510371/RUN.md): core lib 182 passed, 0 failed.
- [`2026-12-08_075141Z_ui-smoke_f510371`](../../HistoryTest/runs/2026-12-08_075141Z_ui-smoke_f510371/RUN.md): UI smoke 152 passed, 0 failed.
