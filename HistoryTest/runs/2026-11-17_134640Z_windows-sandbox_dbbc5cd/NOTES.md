# Notes for 2026-11-17_134640Z_windows-sandbox_dbbc5cd

## 2026-11-17 13:52 UTC

2026-11-17: the 8819a48 run mentioned under 'How it was run' is now archived after all, as an excerpt: 2026-11-17_134223Z_windows-sandbox_8819a48.

## 2026-12-05 14:59 UTC

AUD-IDE-03 (2026-12-05): commit e0494cc (2026-12-04) rewrote this run's CRLF text files to LF, so their SHA-256 no longer matched manifest.json. The recorded bytes were restored unchanged from e0494cc^ (each one checked against its manifest hash) and are now stored byte-exact through per-file '-text' rules in .gitattributes. No content of the run was changed; the run's verdict stands. Evidence: docs/security-audit-2026-12-05.md.
