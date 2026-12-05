# Notes for 2026-11-17_085943Z_windows_bfae51f

## 2026-11-17 08:59 UTC

The click-through of the Missions view on the PC was not done: a game was open on the PC, so screen control was not started. The release binary and a local gateway (gateway.exe from P2P-AI 56e497b on 127.0.0.1:18090) were started and then stopped. The Missions flow is covered by the cloud UI smoke (57/57) and the real-gateway live check (19/19).

## 2026-12-05 14:59 UTC

AUD-IDE-03 (2026-12-05): commit e0494cc (2026-12-04) rewrote this run's CRLF text files to LF, so their SHA-256 no longer matched manifest.json. The recorded bytes were restored unchanged from e0494cc^ (each one checked against its manifest hash) and are now stored byte-exact through per-file '-text' rules in .gitattributes. No content of the run was changed; the run's verdict stands. Evidence: docs/security-audit-2026-12-05.md.
