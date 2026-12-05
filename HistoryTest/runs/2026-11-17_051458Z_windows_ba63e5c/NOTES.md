# Notes for 2026-11-17_051458Z_windows_ba63e5c

## 2026-11-17 05:50 UTC

2026-11-17: 'window opens' here came from tasklist only. Looking at the window showed it blank (run 2026-11-17_054000Z_windows_ba63e5c); the build and test results above still stand, the launch check does not.

## 2026-12-05 14:59 UTC

AUD-IDE-03 (2026-12-05): commit e0494cc (2026-12-04) rewrote this run's CRLF text files to LF, so their SHA-256 no longer matched manifest.json. The recorded bytes were restored unchanged from e0494cc^ (each one checked against its manifest hash) and are now stored byte-exact through per-file '-text' rules in .gitattributes. No content of the run was changed; the run's verdict stands. Evidence: docs/security-audit-2026-12-05.md.
