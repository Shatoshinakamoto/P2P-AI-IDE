# Distribution profile format `p2p-ide-profile/v1`

**Where:** `app/src-tauri/profile/profile.json` (embedded at build time). **Read by:** `core/src/profile.rs`
(`profile::parse`), through the Tauri command `profile_get` and `core/examples/check_profile.rs`.
**Feature:** [features/distribution-profile.md](../features/distribution-profile.md). JSON, UTF-8, at most 300 KiB;
unknown keys are refused.

| Key | Type | Default | Allowed values | Required | Description / security impact |
|---|---|---|---|---|---|
| `schema` | string | none | `p2p-ide-profile/v1` | yes | version tag; anything else is refused |
| `name` | string | `""` | empty, or 1-40 printable characters | no | build name in "This build"; empty + no settings + no links = public build |
| `settings` | object or null | null | a `p2p-ide-settings/v1` bundle ([ide-settings-v1.md](ide-settings-v1.md)) | no | preset offered through the import preview; same checks as a file; never holds keys |
| `links` | array | `[]` | at most 8 `{label, url}` | no | shown as text to copy |
| `links[].label` | string | none | 1-40 printable characters | yes | |
| `links[].url` | string | none | `https://host[:port][/path]`; `http://` only for 127.0.0.1, localhost, [::1]; path chars `A-Z a-z 0-9 / - _ . ~`, no `..`; no query, fragment, user info or `%` | yes | prevents open-redirect and script links (CWE-601, CWE-79) |

Public build value (who: I9 work, 2026-12-08):

```json
{ "schema": "p2p-ide-profile/v1", "name": "", "settings": null, "links": [] }
```

Example downstream profile (placeholder addresses):

```json
{
  "schema": "p2p-ide-profile/v1",
  "name": "P2P-AI master",
  "settings": {
    "schema": "p2p-ide-settings/v1", "exported_at": 0,
    "gateways": [{ "name": "P2P-AI master gateway", "url": "https://master.example.org", "kind": "manual" }],
    "extensions": ["rust-lang.rust-analyzer"]
  },
  "links": [{ "label": "Master studio", "url": "https://studio.example.org/boards" }]
}
```

**Changing it:** never commit a real private address to this public repository; downstream builds generate their file
(P2P-AI-Private `master/scripts/make_ide_profile.py`). Changes to the public default need a review by the maintainer.
**Risk of misconfiguring:** a wrong gateway URL in a preset sends chats to that gateway once the person applies it;
the preview names every gateway first.
