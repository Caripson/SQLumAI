# Architecture

SQLumAI has an inline proxy for SQL traffic and a separate pipeline for data-quality analysis.

## Query traffic

```mermaid
flowchart LR
  A[Applications, BI and ETL] <--> P[SQLumAI proxy] <--> S[Microsoft SQL Server]
  API[Rules API] --> P
```

The proxy forwards SQL Server's TDS traffic. When it can read and parse a supported statement, the rules engine evaluates it deterministically. Log mode records decisions while forwarding the original traffic. Enforcement mode can apply approved changes or block matching traffic. See the [enforcement guide](ENFORCEMENT.md) for rule scope and parser limits.

## Background analysis

```mermaid
flowchart LR
  XE[SQL Server Extended Events] --> R[Ring buffer or file reader] --> P[Field profiles]
  P --> REPORTS[Reports]
  P --> LLM[Optional LLM summaries]
```

Extended Events can capture SQL batch and RPC activity on the server. Jobs aggregate the capture into field profiles and use those profiles for [reports](howto-reports.md) and [optional model summaries](llm-providers.md). Model calls run outside the query path.
