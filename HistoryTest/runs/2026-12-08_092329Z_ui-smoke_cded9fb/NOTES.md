# Notes for 2026-12-08_092329Z_ui-smoke_cded9fb

## 2026-12-08 09:26 UTC

2026-12-08: this failure is a stale build, not a product fault. ui-smoke tests the built dist/, which was not rebuilt after the ChatView change; the new I8b check could not find the label. Re-run after npm run build passed 159/0: 2026-12-08_092423Z_ui-smoke_cded9fb.
