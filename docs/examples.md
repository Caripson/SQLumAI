# Examples

## Sample Events JSONL
- Path: `examples/events-sample.jsonl`
- Lines are JSON objects representing observed events. Minimal keys used by the simulator:
  - `sql_text` (string)
  - `table` (string, e.g., `dbo.Customers`)
  - `column` (string, e.g., `dbo.Customers.Email`)
  - `value` (string)

From the repository root, replay these synthetic events with Python 3.10 or later. The simulator uses the bundled rules and writes a Markdown summary under `reports/`.
```bash
python3 -m scripts.replay_dryrun examples/events-sample.jsonl
```

You can copy this file and tweak values to test rules, normalizers, and SELECT analysis.

