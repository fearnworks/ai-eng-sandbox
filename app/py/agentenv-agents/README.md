# agentenv-agents

Foundational Pydantic AI agents for the AgentEnv workspace with OpenAI integration.

## Features

- **Minimal Workbench Agent** – Uses `pydantic-ai` with the `openai:gpt-5-nano` model.
- **Environment-Driven Auth** – Reads `OPENAI_API_KEY` from environment variables.
- **Sync & Async Helpers** – Convenience helpers wrap Pydantic AI's `run` and `run_sync`.
- **Strict Typing** – Fully typed public API compatible with mypy strict mode.
- **Phoenix Tracing** – OpenTelemetry setup exports agent spans to Arize Phoenix.
- **OpenInference Span Kinds** – Phoenix receives spans classified with AGENT/LLM semantics via OpenInference instrumentation.

## Usage

```python
from agentenv_agents import create_workbench_agent, query_workbench_sync

agent = create_workbench_agent()
result = agent.run_sync("What is AgentEnv?")
print(result.data)

response = query_workbench_sync("How do I start the dev environment?")
print(response)
```

For async usage:

```python
import asyncio
from agentenv_agents import query_workbench

async def main() -> None:
    response = await query_workbench("Which packages ship with AgentEnv?")
    print(response)

asyncio.run(main())
```

## Configuration

The package uses `pydantic-settings` to load configuration. Set the OpenAI
credentials before running examples or tests:

```bash
export OPENAI_API_KEY="sk-your-api-key"
```

Alternatively, add the value to `.env`.

Tracing is enabled automatically when the module is imported. Configure the
Phoenix endpoint (defaults shown) to stream spans:

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
# Optional: override derived endpoint or resource attributes
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:6006/v1/traces"
export OTEL_RESOURCE_ATTRIBUTES="service.name=agentenv-agents"
# OpenInference/Phoenix auto-classifies AGENT spans when the collector receives traces
```

## Development

```bash
# Install dependencies
uv sync

# Format, lint, and run type checks
make format
make lint

# Run tests for this package
cd app/py/agentenv-agents
uv run pytest tests/ -v
```

### A2A Server

Launch the A2A-compliant FastA2A server:

```bash
uv run uvicorn agentenv_agents.server:app --host 0.0.0.0 --port 8001
```

Then:
- Agent card: `http://localhost:8001/.well-known/agent.json`
- JSON-RPC: `http://localhost:8001/rpc`

### Manual Verification

With `OPENAI_API_KEY` set, you can run an end-to-end query:

```bash
uv run python scripts/verify_workbench_agent.py
```

The script prints both the prompt and the model response for review.

## Roadmap

- A2A protocol server for external interoperability
- Additional agents and tool integrations
