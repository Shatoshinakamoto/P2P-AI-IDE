# Move settings: export and import (HX-16, part 1)

## 1. Overview

**Gateways → Move settings** saves the IDE's setup to a JSON file and loads it on another computer: saved gateways,
each one's routing choice (I8a), and the list of Open VSX extensions. Keys never go in the file. Share codes through
the P2P-AI relay (as NEXUS Desktop's Settings › Backup does) are part 2 and not built yet, so HX-16 is Partial.

Idea credit: NEXUS Engine settings export (`settings_bundle.rs`, settings-export thread). Code is new.

## 2. How it works

```mermaid
flowchart LR
  A[Export to file] -->|core settings_io::export| F[(p2p-ide-settings.json)]
  F -->|OS dialog, 256 KiB cap| P[settings_io::parse + preview]
  P -->|person presses Apply| X[settings_io::apply: add gateways WITHOUT keys + routing]
```

- `core/src/settings_io.rs`: `export`, `parse`, `preview`, `apply`; format in [files/ide-settings-v1.md](../files/ide-settings-v1.md).
- `app/src-tauri/src/settings_io.rs`: commands `settings_export`, `settings_import_preview`, `settings_import_apply`.
- `app/src/components/SettingsMove.tsx`: the section in the Gateways side bar.

## 3. How it is secure

| Threat | Control | Reference |
|---|---|---|
| Keys or tokens leak through the file | The bundle type has no key/account/id field; test asserts a saved key is absent | CWE-312, CWE-522 |
| A crafted file adds a bad gateway | Same checks as typing it in (`check_name`, `check_url` https-only except loopback dev, `check_ca`, `check_prefs`); unknown fields refused; schema tag must match | CWE-20, CWE-918, CWE-295, CWE-113 |
| A file turns a public gateway into a private-address one | `public` stays `public` (public addresses only); everything else is `manual` | CWE-918 |
| Silent changes | Preview first; Apply only adds new URLs, never edits or replaces; webview copy re-validated in Rust | CWE-602, NIST CM-3 |
| Code arrives through the file | Extension ids are only listed; install stays in Extensions with Open VSX checks | CWE-494 |
| Big files | 256 KiB, 32 gateways, 200 extension ids | CWE-400 |
| Path tricks | Files chosen in the OS dialog; regular files only | CWE-22, CWE-59 |

Exports and imports are written to the audit log as words only (NIST AU-2).

## 4. How to use it

1. **Gateways → Move settings → Export to file**, pick where to save.
2. On the other computer: **Import from file**, read the preview, press **Apply**.
3. Add each new gateway's key (or link the account), then install the listed extensions from **Extensions**.

## 5. Dependencies

None new. `cargo audit` on core 2026-12-08: no vulnerabilities (see the test run note).

## 6. Limitations and known risks

- TandemForge and NEXUS entries are not exported (each computer finds its own).
- Account links are not exported; link again on the new computer.
- The file holds gateway URLs and pinned CA certificates (not secret, but they describe your setup): keep it private.
- Share codes (part 2) not built.

## 7. Troubleshooting

| Message | Meaning |
|---|---|
| this is not a P2P-AI IDE settings file (or it has a bad entry) | Wrong schema, unknown field, or a value that fails the normal checks. |
| the settings file lists too many gateways or extensions | Over 32 gateways or 200 ids. |
| "Will add: nothing new" | Every gateway URL is already saved. |

## 8. Test evidence

- [`2026-12-08_075529Z_settings-io_92179f9`](../../HistoryTest/runs/2026-12-08_075529Z_settings-io_92179f9/RUN.md): core lib 184 passed, 0 failed.
- [`2026-12-08_075545Z_ui-smoke_92179f9`](../../HistoryTest/runs/2026-12-08_075545Z_ui-smoke_92179f9/RUN.md): UI smoke 154 passed, 0 failed.
