# LLM Providers & Configuration

SQLumAI can summarize profiles via a local or remote LLM.

## Environment variables
- `LLM_PROVIDER`: `ollama` or `openai` (generic OpenAI-compatible).
- `LLM_MODEL`: model name (e.g., `llama3.2`, `gpt-4o-mini`). Default: `llama3.2`
- `LLM_ENDPOINT`:
  - Ollama: `http://ollama:11434` (in Compose) or `http://localhost:11434`
  - OpenAI-compatible: e.g., `https://api.openai.com/v1/chat/completions`
- `OPENAI_API_KEY`: optional credential for the configured OpenAI-compatible endpoint.

## Ollama (local, default in Compose)
- Compose launches an `ollama` service and sets env for the proxy.
- First pull can take time; warm up the model:

```bash
docker compose up -d --build
docker compose exec -T ollama ollama pull llama3.2
```

- With field profiles available in the container, generate a summary:

```bash
docker compose exec -T proxy python scripts/llm_summarize_profiles.py
```

## OpenAI-compatible endpoint
- Set the following in `.env` or environment:

```bash
export LLM_PROVIDER=openai
export LLM_MODEL=gpt-4o-mini
export LLM_ENDPOINT=https://api.openai.com/v1/chat/completions
export OPENAI_API_KEY=...   # if your endpoint requires Authorization header
```

## Safety & privacy

Leave `LLM_PROVIDER` and `LLM_ENDPOINT` unset to use heuristic summaries, or use an Ollama endpoint on infrastructure you control. The scripts use `LLM_ENDPOINT` as the destination for OpenAI-compatible requests. Review the profiles and approve the destination before configuring a remote endpoint.
