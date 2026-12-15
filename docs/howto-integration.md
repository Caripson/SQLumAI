# Get started with SQLumAI

Start the demo stack, run a query through the proxy, and open the dry-run dashboard. To try the rule engine without SQL Server, [replay the included sample events](examples.md).

## 1. Start the demo stack

You need Git, Docker with Compose, and a SQL Server client for the query step. The Compose stack uses host ports `1433`, `61433`, `8080`, and `11434`.

Microsoft supports the SQL Server container on x86-64 Linux. If you're working on an ARM machine, use a supported Docker host or try the [sample replay](examples.md). See the [SQL Server Docker quickstart](https://learn.microsoft.com/sql/linux/install-upgrade/quickstart-install-docker).

Use the bundled stack on a trusted development machine. It publishes its service ports and uses a sample SQL Server password defined in [compose.yml](https://github.com/Caripson/SQLumAI/blob/main/compose.yml). The proxy starts in `ENFORCEMENT_MODE=log`.

```bash
git clone https://github.com/Caripson/SQLumAI.git
cd SQLumAI
docker compose up -d --build
curl --fail http://localhost:8080/healthz
```

Wait for SQL Server to initialize. The health endpoint returns `"status":"ok"` when the proxy API is up. Run `docker compose ps` or `docker compose logs mssql proxy` to check startup.

## 2. Connect through the proxy

Point SQL Server Management Studio, `sqlcmd`, or your application at `localhost,61433` and use database `master`. For the bundled demo, use SQL authentication with user `sa` and the sample password from the Compose file.

```sql
SELECT 1 AS proxy_connection_ok;
```

The result confirms that the connection and query made it through the proxy. Use the same drivers and encryption configuration as your applications in a pilot. The parser needs readable TDS payloads to inspect traffic. See the [TDS parser scope](tds-parser.md) and [development TLS setup](https://github.com/Caripson/SQLumAI/blob/main/CERTS_README.md).

## 3. Inspect rules and decisions

- Open [Rules UI](http://localhost:8080/rules/ui) to browse the bundled rules and use **Test Decision** to evaluate an example event.
- Open the [dry-run dashboard](http://localhost:8080/dryrun.html) to review recorded decisions by rule, action, and UTC date.
- Open [Metrics](http://localhost:8080/metrics.html) to review counters. An empty decision view can occur before inspectable traffic reaches the proxy.

```bash
curl --fail http://localhost:8080/metrics
curl --fail "http://localhost:8080/dryrun.json?date=$(date -u +%F)"
```

To exercise a supported column rule with sample data, run the following in a fresh demo database through the proxy. The bundled `example-1` rule targets `dbo.Customers.Phone`.

```sql
CREATE TABLE dbo.Customers (Phone NVARCHAR(32));
INSERT INTO dbo.Customers (Phone) VALUES ('070 123 45 67');
SELECT Phone FROM dbo.Customers;
```

In log mode, the stored value stays as submitted. When the proxy can inspect the batch, check the dashboard for the proposed correction.

## Add Extended Events and reports

Generate a ring-buffer session definition with the API, then review and run the SQL on your development SQL Server. Use `mode=file` for a file target.

```bash
curl --fail -X POST 'http://localhost:8080/xevents/setup?mode=ring' \
  | jq -r .sql > create_xevents.generated.sql
```

You can also generate the script locally with `python3 scripts/setup_xevents.py`. Follow the [reports guide](howto-reports.md) to read events and build field profiles.

The demo Compose stack includes a local Ollama service. If you have generated `data/aggregations/field_profiles.json` on the host, copy it into the proxy container and generate a summary.

```bash
docker compose exec -T ollama ollama pull llama3.2
docker compose exec -T proxy mkdir -p data/aggregations
docker compose cp data/aggregations/field_profiles.json proxy:/app/data/aggregations/field_profiles.json
docker compose exec -T proxy python scripts/llm_summarize_profiles.py
docker compose cp proxy:/app/reports ./reports
```

See [LLM providers](llm-providers.md) for configuration. You can also ask `POST /rules/suggest` for a draft rule from plain text. Review and test the draft before adding it through the Rules API.

## Move beyond the demo

Use the [rollout checklist](best-practices.md) before enabling enforcement. The base Compose file sets `ENFORCEMENT_MODE=log` directly. To change it, supply a Compose override and recreate the proxy service. The repository's `compose.ci.yml` is an example for integration testing.

Stop the demo stack with `docker compose down`. The bundled stack does not mount a volume for SQL Server data, so keep any data you want to retain in a separate backup.
