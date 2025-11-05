---
title: "Feature: Phase 2 - Core Package"
description: "Built the agentenv-core library with Pydantic settings, Phoenix observability helpers, and high-coverage tests shared across the workspace."
type: "feature-spec"
tags: ["python", "pydantic", "observability", "opentelemetry", "uv", "workspace"]
category: "platform"
subcategory: "core"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/bootstrap-agentenv-workspace/archive/01-foundation-setup.md"
phases: 1
---
# Phase 2: Core Package

## Phase Description
Create the agentenv-core package containing shared configuration management and observability utilities. This package provides the foundation that other workspace packages (api, cli) will depend on for settings and Phoenix tracing integration.

## Phase Dependencies
Phase 1 - Foundation Setup must be complete

## Phase Goals
- Create agentenv-core package with proper src-layout structure
- Implement Pydantic-based configuration management with environment variables
- Implement Phoenix observability setup with OpenTelemetry integration
- Write comprehensive unit tests for config and observability modules
- Validate package is installable and importable in workspace

## Relevant Files

### Existing Files
- **pyproject.toml** - Workspace root (created in Phase 1)
- **.claude/references/python/pydantic/pydantic-library-guide.md** - Pydantic configuration patterns
- **.claude/references/observability/arize/** - Phoenix tracing setup

### New Files
- **app/py/agentenv-core/pyproject.toml** - Core package metadata and dependencies
- **app/py/agentenv-core/src/agentenv_core/__init__.py** - Package initialization with version
- **app/py/agentenv-core/src/agentenv_core/config.py** - Settings management with Pydantic
- **app/py/agentenv-core/src/agentenv_core/observability.py** - Phoenix tracing utilities
- **app/py/agentenv-core/tests/__init__.py** - Test package initialization
- **app/py/agentenv-core/tests/test_config.py** - Configuration tests
- **app/py/agentenv-core/tests/test_observability.py** - Observability tests
- **app/py/agentenv-core/README.md** - Package documentation

## Step by Step Tasks

### Create Package Directory Structure
- Create directory: `mkdir -p app/py/agentenv-core/src/agentenv_core`
- Create directory: `mkdir -p app/py/agentenv-core/tests`
- Navigate to package: `cd app/py/agentenv-core`

### Initialize Package with uv
- Run `uv init --lib` to create package structure
- Verify `pyproject.toml` was created

### Configure Package Metadata
- Edit `app/py/agentenv-core/pyproject.toml`:
  - Set name = "agentenv-core"
  - Set version = "0.1.0"
  - Set description = "Core configuration and observability utilities for AgentEnv"
  - Set requires-python = ">=3.13"
  - Add readme = "README.md"
  - Add authors with appropriate attribution

### Add Core Dependencies
- Add pydantic: `uv add pydantic`
- Add pydantic-settings: `uv add pydantic-settings`
- Add opentelemetry-api: `uv add opentelemetry-api`
- Add opentelemetry-sdk: `uv add opentelemetry-sdk`
- Add arize-phoenix-otel: `uv add arize-phoenix-otel`

### Add Development Dependencies
- Add pytest: `uv add --dev pytest`
- Add pytest-cov: `uv add --dev pytest-cov`
- Add pytest-asyncio: `uv add --dev pytest-asyncio`

### Implement Package Initialization
- Create `src/agentenv_core/__init__.py`:
  ```python
  """AgentEnv Core - Configuration and observability utilities."""

  __version__ = "0.1.0"

  from agentenv_core.config import Settings, get_settings
  from agentenv_core.observability import (
      get_tracer,
      setup_phoenix_tracing,
      traced_agent,
      traced_chain,
      traced_tool,
  )

  __all__ = [
      "Settings",
      "get_settings",
      "setup_phoenix_tracing",
      "get_tracer",
      "traced_chain",
      "traced_tool",
      "traced_agent",
  ]
  ```

### Implement Configuration Module
- Create `src/agentenv_core/config.py` with:
  - Import Pydantic BaseSettings, Field, SecretStr, field_validator
  - Import functools.lru_cache
  - Define Settings class extending BaseSettings:
    - app_name: str = "AgentEnv"
    - environment: str = "dev"
    - log_level: str = "INFO"
    - phoenix_endpoint: str = "http://localhost:6006"
    - phoenix_api_key: SecretStr | None = None
  - Add model_config with env_file=".env", extra="ignore"
  - Add @field_validator for environment to validate ["dev", "staging", "prod"]
  - Implement @lru_cache decorated get_settings() function returning Settings()
  - Add docstrings explaining configuration sources and validation

### Implement Observability Module
- Create `src/agentenv_core/observability.py` with:
  - Import os, phoenix.otel.register
  - Import opentelemetry.trace for Tracer access
  - Import functools.wraps for decorators
  - Implement setup_phoenix_tracing(project_name: str = "agentenv") -> TracerProvider:
    - Get settings using get_settings()
    - Set OTEL_EXPORTER_OTLP_ENDPOINT from settings.phoenix_endpoint
    - Call register(project_name=project_name, auto_instrument=False)
    - Return tracer_provider
  - Implement get_tracer(name: str = __name__) -> Tracer
  - Implement decorator @traced_chain for CHAIN span kind
  - Implement decorator @traced_tool for TOOL span kind
  - Implement decorator @traced_agent for AGENT span kind
  - Add comprehensive docstrings with usage examples

### Write Configuration Tests
- Create `tests/__init__.py` (empty file)
- Create `tests/test_config.py` with:
  - Test Settings instantiation with defaults
  - Test Settings with environment variables (using monkeypatch)
  - Test get_settings() returns same instance (caching test)
  - Test environment field validation (valid values)
  - Test environment field validation rejects invalid values
  - Test phoenix_api_key as SecretStr (verify str() doesn't expose value)
  - Test Settings.model_dump() excludes secrets appropriately

### Write Observability Tests
- Create `tests/test_observability.py` with:
  - Test setup_phoenix_tracing() returns TracerProvider
  - Test get_tracer() returns Tracer instance
  - Test traced_chain decorator preserves function metadata
  - Test traced_tool decorator preserves function metadata
  - Test traced_agent decorator preserves function metadata
  - Test OTEL_EXPORTER_OTLP_ENDPOINT environment variable is set correctly
  - Mock phoenix.otel.register to avoid actual Phoenix connection

### Write Package README
- Create `README.md` with:
  - Package description and purpose
  - Installation instructions (workspace member)
  - Configuration examples
  - Observability setup examples
  - API reference for Settings and tracing functions

### Lock and Sync Workspace
- Return to workspace root: `cd /ai-eng-sandbox`
- Run `uv lock` to update lockfile with new core package
- Run `uv sync` to install agentenv-core in editable mode
- Verify installation: `uv pip list | grep agentenv-core`

### Run Core Package Tests
- Run tests: `uv run pytest app/py/agentenv-core/tests -v`
- Run with coverage: `uv run pytest app/py/agentenv-core/tests --cov=agentenv_core --cov-report=term-missing`
- Verify coverage >80%

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.

```bash
# Verify package structure
test -f app/py/agentenv-core/pyproject.toml && echo "✓ Core package pyproject.toml exists"
test -f app/py/agentenv-core/README.md && echo "✓ Core package README exists"
test -d app/py/agentenv-core/src/agentenv_core && echo "✓ Core package src directory exists"
test -d app/py/agentenv-core/tests && echo "✓ Core package tests directory exists"

# Verify source modules
test -f app/py/agentenv-core/src/agentenv_core/__init__.py && echo "✓ Core __init__.py exists"
test -f app/py/agentenv-core/src/agentenv_core/config.py && echo "✓ Core config.py exists"
test -f app/py/agentenv-core/src/agentenv_core/observability.py && echo "✓ Core observability.py exists"

# Verify test modules
test -f app/py/agentenv-core/tests/__init__.py && echo "✓ Core tests __init__.py exists"
test -f app/py/agentenv-core/tests/test_config.py && echo "✓ Core test_config.py exists"
test -f app/py/agentenv-core/tests/test_observability.py && echo "✓ Core test_observability.py exists"

# Verify workspace integration
uv sync && echo "✓ Workspace sync successful"
uv pip list | grep agentenv-core && echo "✓ agentenv-core installed"

# Verify imports work
uv run python -c "from agentenv_core import __version__; print(f'✓ Core version: {__version__}')"
uv run python -c "from agentenv_core.config import get_settings; print('✓ Config import works')"
uv run python -c "from agentenv_core.observability import get_tracer; print('✓ Observability import works')"

# Verify Settings instantiation
uv run python -c "from agentenv_core.config import get_settings; s = get_settings(); assert s.app_name == 'AgentEnv'; print('✓ Settings instantiation works')"

# Run tests
uv run pytest app/py/agentenv-core/tests -v && echo "✓ All core tests pass"

# Verify test coverage
uv run pytest app/py/agentenv-core/tests --cov=agentenv_core --cov-report=term-missing --cov-fail-under=80 && echo "✓ Coverage >80%"

# Verify linting
uv run ruff check app/py/agentenv-core && echo "✓ Core package lints clean"

# Verify type checking
uv run mypy app/py/agentenv-core/src && echo "✓ Core package type checks clean"

# Final validation
echo "✓✓✓ PHASE 2 COMPLETE ✓✓✓"
```

## Success Criteria

1. **Package Structure**: agentenv-core exists in app/py/ with src-layout (src/agentenv_core/)
2. **Package Metadata**: pyproject.toml configured with name, version, dependencies
3. **Dependencies Installed**: pydantic, pydantic-settings, opentelemetry-api, opentelemetry-sdk, arize-phoenix-otel
4. **Configuration Module**: config.py implements Settings with Pydantic, environment validation
5. **Observability Module**: observability.py implements Phoenix setup and tracing decorators
6. **Test Coverage**: Tests pass with >80% coverage for both config and observability modules
7. **Workspace Integration**: Package installed in editable mode, importable from workspace
8. **Code Quality**: ruff and mypy pass with zero violations/errors
9. **Documentation**: README.md exists with usage examples

## Notes

### Pydantic Settings Pattern
The Settings class uses pydantic-settings to load configuration from:
1. Environment variables (highest priority)
2. .env file (if present)
3. Default values (lowest priority)

This pattern supports the Twelve-Factor App methodology for configuration management.

### Observability Decorators
The traced_* decorators provide semantic span kinds for Phoenix:
- `@traced_chain`: High-level orchestration logic, entry points
- `@traced_tool`: External function/API calls, tools
- `@traced_agent`: Multi-step reasoning workflows with tool usage

These align with Phoenix's semantic conventions for LLM applications.

### SecretStr Handling
Using `SecretStr` for `phoenix_api_key` prevents accidental logging:
```python
settings = get_settings()
print(settings.phoenix_api_key)  # SecretStr('**********')
print(settings.phoenix_api_key.get_secret_value())  # actual value
```

### Testing Philosophy
- **Unit tests**: Test each function/class in isolation with mocks
- **Integration tests**: Deferred to Phase 5 when Phoenix is available
- **Coverage target**: >80% line coverage, focusing on critical paths

### Next Phase
Phase 3 will create the agentenv-api package with FastAPI application, depending on agentenv-core for configuration and observability.
