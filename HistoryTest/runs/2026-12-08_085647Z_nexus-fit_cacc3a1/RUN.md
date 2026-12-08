# 2026-12-08_085647Z_nexus-fit_cacc3a1 — IDE fit display against a real nexus-runtime (cfc4d35e)

- **Date (UTC) / duration:** 2026-12-08T08:56:47Z / 0.7 s
- **Requested by / task or thread:** not recorded
- **Commit / branch / PR:** cacc3a130c670444db1877abda7355c35458b905 / not recorded
- **Area / components under test:** nexus-fit (integration test)
- **Machine:** cloud container

## What was tested and why

nexus-runtime debug build of nexus-engine main cfc4d35e serving one small GGUF (tinyllamas stories15M-q4_0, 19,077,344 bytes, sha256 66967fbece6dbe97886593fdbb73589584927e29119ec31f08090732d1861739, from huggingface ggml-org/models); NEXUS_FIT_ROUTE=1 then off; core real_nexus_fit_hx13

## How it was run

scripts/nexus_fit_e2e.sh <runtime> <models> core

The recorder ran the command itself and saved its full output.

Commands: see `command.txt`. Environment: see `environment.md`.

## Results

passed not counted, failed not counted, skipped not counted; exit code 0; duration 0.7 s.

## Failures and analysis

None recorded.

## Verdict: pass

The command ended with exit code 0.

## How to reproduce

cd nexus-engine && cargo build -p nexus-runtime --bin nexus-runtime; download the GGUF into a folder; cd P2P-AI-IDE && scripts/nexus_fit_e2e.sh nexus-engine/target/debug/nexus-runtime <folder> core

## Files in this snapshot

- `RUN.md`: this description
- `command.txt`: the exact commands that were run
- `environment.md`: machine, OS, tools, models and settings of the run
- `logs/output.log`: log of the run
- `manifest.json`: run facts and the SHA-256 of every file in this folder
- `results/summary.txt`: verdict, counts, exit code and duration

Check this folder: `python3 scripts/history_test.py verify 2026-12-08_085647Z_nexus-fit_cacc3a1`
