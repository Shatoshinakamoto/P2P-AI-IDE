# Distribution profiles (I9 / owner goal G-12)

## Overview

A distribution profile lets a downstream build ship the **same public IDE source** with one small JSON file that
names the build, offers a settings preset (gateways without keys, routing choices, Open VSX extension ids) and lists
up to 8 web links. The public build ships an empty profile, so nothing changes for it. The owner's private master IDE
(P2P-AI-Private `master/ide`, PRV-12) is the first user: it pins a commit of this repository and generates the
profile from environment variables at build time ("consume, do not fork", P2P-AI-Private ADR-051 RS-2).

## How it works

- File: `app/src-tauri/profile/profile.json`, embedded with `include_bytes!` when the Tauri shell is built.
  Format: [files/ide-profile-v1.md](../files/ide-profile-v1.md).
- `core/src/profile.rs` parses and validates it. The preset is re-checked by `settings_io::parse`.
- Tauri command `profile_get` returns `null` for an empty profile, else `{name, links, pick}` where `pick` is the
  same import preview as a settings file.
- Settings → **Move settings** shows a **This build** box: the name, each link as selectable text, and
  **Use this build's preset**, which opens the normal import preview. **Apply** goes through `settings_import_apply`.
- `core/examples/check_profile.rs` validates a profile file before a downstream build embeds it.

## How it is secure

| Threat | Control | Standard |
|---|---|---|
| Malformed or oversized profile | strict schema, unknown fields refused, 300 KiB cap, ≤ 8 links, labels 1-40 printable chars | CWE-20, CWE-400, CWE-117 |
| Hostile links (open redirect, script URLs) | https only (loopback http for dev), host via `gateways::check_url`, path allow-list, no query/fragment/user info/encoding/`..`; shown as text, never opened | CWE-601, CWE-79, NIST SC-8 |
| Preset that weakens settings checks | re-serialised and checked by `settings_io::parse` exactly like an imported file | CWE-602, CWE-918 |
| Keys shipped in a build | no field for a key; Apply adds gateways WITHOUT keys | CWE-522, CWE-312 |
| Silent changes | nothing applies without the person's Apply on a preview | NIST AC-3 |
| Half-valid profile | parse fails closed; the box shows an error, nothing is used | CWE-754 |

## How to use it

Public build: nothing to do. Downstream build:

```bash
cp my-profile.json app/src-tauri/profile/profile.json     # in a pinned copy, not a fork
(cd core && cargo run --example check_profile -- ../app/src-tauri/profile/profile.json)
(cd app && npm ci && npm run tauri build)
```

## Dependencies

None new (serde, serde_json already pinned). CVE check: no dependency change on 2026-12-08.

## Limitations and known risks

- A profile is fixed at build time; changing it needs a rebuild.
- Links are text to copy; there is deliberately no opener.

## Troubleshooting

| Message | Fix |
|---|---|
| `the build's profile file is not valid` | run `check_profile` on the file; fix the field it names in the docs table |
| No "This build" box | the profile is empty (public build) |

## Test evidence

- [core](../../HistoryTest/runs/2026-12-08_111311Z_core_6e09e26/RUN.md): 220 passed (5 new profile tests).
- [UI smoke](../../HistoryTest/runs/2026-12-08_111325Z_ui-smoke_6e09e26/RUN.md): 168 passed (2 new I9 checks: text-only name/link, preset preview).
- [Tauri check](../../HistoryTest/runs/2026-12-08_111325Z_tauri-check_6e09e26/RUN.md).
- Downstream: P2P-AI-Private HistoryTest/runs/2026-12-08_111538Z_master-ide_8ad9b03 (real master build check, ALL PASS).
