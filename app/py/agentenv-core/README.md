# agentenv-core

Core configuration and observability utilities for AgentEnv.

## Overview

`agentenv-core` provides foundational utilities for building LLM agent applications:

- **Configuration Management**: Pydantic-based settings with environment variable support
- **Observability**: Phoenix tracing integration with semantic span decorators

## Installation

This package is part of the AgentEnv workspace. Install it in editable mode:

```bash
uv pip install -e app/py/agentenv-core
```

Or add as a workspace dependency in your `pyproject.toml`:

```toml
[project]
dependencies = ["agentenv-core"]
```

## Configuration

### Basic Usage

```python
from agentenv_core.config import get_settings

settings = get_settings()
print(settings.app_name)  # "AgentEnv"
print(settings.environment)  # "dev"
```

### Environment Variables

Configuration values are loaded from multiple sources in priority order:

1. Environment variables (highest priority)
2. `.env` file (if present)
3. Default values (lowest priority)

```bash
# Set via environment variables
export APP_NAME="MyAgent"
export ENVIRONMENT="prod"
export LOG_LEVEL="DEBUG"
export PHOENIX_ENDPOINT="http://phoenix.example.com:6006"
export PHOENIX_API_KEY="secret-key"
```

Or create a `.env` file:

```
APP_NAME=MyAgent
ENVIRONMENT=prod
LOG_LEVEL=DEBUG
PHOENIX_ENDPOINT=http://phoenix.example.com:6006
PHOENIX_API_KEY=secret-key
```

### Available Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `app_name` | str | "AgentEnv" | Application name |
| `environment` | Literal["dev", "staging", "prod"] | "dev" | Deployment environment |
| `log_level` | str | "INFO" | Logging level |
| `phoenix_endpoint` | str | "http://localhost:6006" | Phoenix observability endpoint |
| `phoenix_api_key` | SecretStr \| None | None | Phoenix API key for authentication |

## Observability

### Setup Phoenix Tracing

Initialize Phoenix tracing at application startup:

```python
from agentenv_core.observability import setup_phoenix_tracing

# Initialize with default project name
setup_phoenix_tracing()

# Or specify a custom project name
setup_phoenix_tracing(project_name="my-agent")
```

### Semantic Tracing Decorators

Use semantic decorators to trace different types of functions:

#### @traced_chain

Use for high-level orchestration logic and workflow entry points:

```python
from agentenv_core.observability import traced_chain

@traced_chain
def process_document(doc: str) -> str:
    """Process a document through multiple stages."""
    chunks = split_document(doc)
    summaries = [summarize(chunk) for chunk in chunks]
    return combine_summaries(summaries)
```

#### @traced_tool

Use for external function calls, API invocations, and tool usage:

```python
from agentenv_core.observability import traced_tool

@traced_tool
def fetch_weather(city: str) -> dict:
    """Fetch weather data for a city."""
    response = requests.get(f"api.weather.com/{city}")
    return response.json()
```

#### @traced_agent

Use for multi-step reasoning workflows that use tools and make decisions:

```python
from agentenv_core.observability import traced_agent

@traced_agent
def research_agent(query: str) -> str:
    """Research a topic using multiple tools."""
    sources = search_tool(query)
    analysis = analyze_tool(sources)
    return synthesize_tool(analysis)
```

### Manual Tracing

For more control, use the tracer directly:

```python
from agentenv_core.observability import get_tracer

tracer = get_tracer(__name__)

with tracer.start_as_current_span("my-operation"):
    # Perform traced operation
    result = do_work()
```

## API Reference

### Configuration

#### `Settings`

Pydantic settings model with validation.

#### `get_settings() -> Settings`

Get cached settings instance. Uses `lru_cache` to ensure singleton behavior.

### Observability

#### `setup_phoenix_tracing(project_name: str = "agentenv") -> TracerProvider`

Initialize Phoenix tracing with OpenTelemetry.

**Parameters:**
- `project_name`: Name of the project for Phoenix tracking

**Returns:** Configured `TracerProvider`

#### `get_tracer(name: str = __name__) -> Tracer`

Get an OpenTelemetry tracer instance.

**Parameters:**
- `name`: Name of the tracer, typically `__name__` of the calling module

**Returns:** `Tracer` instance for creating spans

#### `@traced_chain`

Decorator for tracing chain functions with CHAIN span kind.

#### `@traced_tool`

Decorator for tracing tool functions with TOOL span kind.

#### `@traced_agent`

Decorator for tracing agent functions with AGENT span kind.

## Development

### Running Tests

```bash
# Run all tests
uv run pytest app/py/agentenv-core/tests -v

# Run with coverage
uv run pytest app/py/agentenv-core/tests --cov=agentenv_core --cov-report=term-missing

# Run specific test file
uv run pytest app/py/agentenv-core/tests/test_config.py -v
```

### Code Quality

```bash
# Lint with ruff
uv run ruff check app/py/agentenv-core

# Type check with mypy
uv run mypy app/py/agentenv-core/src
```

## License

See workspace root for license information.
