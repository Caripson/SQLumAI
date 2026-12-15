# Best practices for rolling out SQLumAI

## 1. Start in dry-run mode

Route one staging workload through the proxy with `ENFORCEMENT_MODE=log`. Run representative reads and writes with the application's actual SQL driver, connection pooling, and TLS configuration. Check which statements produce decisions and compare latency and client error rates with your baseline.

The [TDS parser](tds-parser.md) handles supported SQL batches and RPCs on a best-effort basis. Use [Extended Events and reports](howto-reports.md) to study traffic beyond the proxy pilot.

## 2. Review one rule at a time

Use a specific selector, such as a fully qualified column. Save rule changes in version control and use the Rules UI test panel or [sample replay](examples.md) to test clean, invalid, and boundary inputs. Review any AI-generated rule proposal in the same way.

Set `ENVIRONMENT` on the proxy and use `apply_in_envs` to stage the rule. During the pilot, verify real matches against the [dry-run dashboard](dryrun-chart.md) and check which legitimate writes would have been changed or blocked.

## 3. Keep captured data and management access private

Review what your configuration writes to decision logs and XEvents captures. Records can contain SQL text and field values. Use synthetic data for demos, redact sensitive fields before sharing artifacts, and set retention for raw captures, decision logs and reports.

Keep the Rules API and metrics listeners on a private network or behind access controls. Supply database credentials from your deployment's secret store. Prefer [local Ollama](llm-providers.md) for summaries and approve any external endpoint or webhook destination before sending data.

## 4. Enforce gradually and rehearse rollback

Enable `ENFORCEMENT_MODE=enforce` for a small pilot with a reviewed ruleset. Watch latency, client errors, corrections, and blocks alongside baseline metrics. Expand only after you confirm the pilot behaves as expected.

To revert, restore the previous ruleset or return the proxy configuration to `ENFORCEMENT_MODE=log` and recreate or restart the proxy. Plan for existing connections to reconnect so they pick up the new configuration. Confirm successful writes and inspect the [metrics dashboard](metrics-dashboard.md) before resuming the rollout.

See the [enforcement guide](ENFORCEMENT.md) for thresholds, feature flags, and parser limits.
