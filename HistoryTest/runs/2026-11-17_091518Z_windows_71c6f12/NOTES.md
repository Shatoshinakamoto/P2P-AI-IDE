# Notes for 2026-11-17_091518Z_windows_71c6f12

## 2026-12-05 14:59 UTC

AUD-IDE-03 (2026-12-05): commit e0494cc (2026-12-04) rewrote this run's CRLF text files to LF, so their SHA-256 no longer matched manifest.json. The recorded bytes were restored unchanged from e0494cc^ (each one checked against its manifest hash) and are now stored byte-exact through per-file '-text' rules in .gitattributes. No content of the run was changed; the run's verdict stands. Evidence: docs/security-audit-2026-12-05.md.
