# `scripts/universal_roadmap_inventory.py`: universal roadmap census

Counts every task entry in the documents listed in the `## Sources` table of
[`docs/roadmap/UNIVERSAL-ROADMAP.md`](../roadmap/UNIVERSAL-ROADMAP.md) and writes the totals and a line-by-line
checklist beside it. The same file is used unchanged in P2P-AI (whose `docs/commands/universal-roadmap-inventory.md`
is the full reference) and P2P-AI-Private.

```sh
python3 scripts/universal_roadmap_inventory.py          # regenerate
python3 scripts/universal_roadmap_inventory.py --check  # exit 1 if stale
python3 -m unittest scripts/test_universal_roadmap_inventory.py
```

| Option | Type | Default | What it does |
|---|---|---|---|
| `--check` | flag | off | Compare with the committed files; write nothing |
| `-h`, `--help` | flag | off | Show help |

* **Counts:** checkboxes (`[x]`, `[~]`, `[ ]`, `[-]`) and rows of tables with a `Status`/`State` column.
* **Privileges:** normal user; reads and writes inside the checkout only; no network.
* **Exit codes:** 0 ok; 1 stale (`--check`); 2 index missing.
* **Security:** links outside the repository refused (CWE-22); files over 8 MiB skipped (CWE-400); control and bidi
  characters removed from output (CWE-117); standard library only.
