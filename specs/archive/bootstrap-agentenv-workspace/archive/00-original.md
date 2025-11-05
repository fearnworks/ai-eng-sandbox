---
title: "Feature: Bootstrap AgentEnv Workspace"
description: "Original end-to-end plan for a uv-managed Python monorepo with core, API, and CLI packages plus Phoenix observability and tooling for AgentEnv."
type: "feature-spec"
tags: ["python", "uv", "monorepo", "fastapi", "observability", "phoenix", "workspace", "tooling"]
category: "platform"
subcategory: "workspace"
version: "1.0"
last_updated: "2025-11-02"
status: "archived"
dependencies: []
phases: 3
---
# Feature: Bootstrap AgentEnv Workspace

## Feature Description
Bootstrap a production-ready Python monorepo workspace for the 'agentenv' AI engineering environment using uv workspaces. The workspace will include three packages (core, api, cli) with modern Python tooling (ruff, mypy, pytest), a FastAPI server with observability via Arize Phoenix, and a complete development workflow. This establishes the foundation for building the agentic engineering workbench demonstrated in the event session, featuring AI agent orchestration, memory management, and tool integration.

## User Story
As a developer building an AI engineering workbench
I want a well-structured Python monorepo with modern tooling and observability
So that I can efficiently develop, test, and monitor FastAPI-based agent services with shared libraries and consistent dependency management

## Problem Statement
Starting a new AI engineering project requires significant boilerplate setup: configuring package managers, linters, formatters, type checkers, testing frameworks, and observability infrastructure. Without a proper workspace structure, managing dependencies across multiple related packages becomes fragile, leading to version conflicts, inconsistent tooling, and difficulty tracking LLM agent behavior in production. Manual setup is error-prone and time-consuming, delaying actual feature development.

## Solution Statement
Create a uv-based monorepo workspace that provides:
- **Unified dependency management** through a single lockfile across three packages (core, api, cli)
- **Modern Python tooling** (ruff for linting/formatting, mypy for type checking, pytest for testing)
- **FastAPI server foundation** with router-based architecture in the api package
- **Production observability** via Arize Phoenix with Docker Compose and PostgreSQL backend
- **Development workflow** with clear commands for testing, linting, formatting, and running services
- **Python 3.13** targeting the latest stable release with performance improvements

This bootstrap specification provides a turnkey solution that developers can initialize in minutes, allowing immediate focus on building AI agent features.

## Relevant Files

### Existing Files
- **.claude/references/python/dev-tools/astral/uv/uv-workspaces-reference.md** - Complete uv workspace patterns, configuration options, and best practices for monorepo management
- **.claude/references/python/fastapi/fastapi-framework-guide.md** - FastAPI application structure, router patterns, settings management, and production deployment
- **.claude/references/python/pydantic/pydantic-library-guide.md** - Pydantic models for data validation, configuration patterns, and performance optimization
- **.claude/references/observability/arize/** - Phoenix deployment patterns, semantic span kinds, and tracing configuration
- **.local/event_copy.md** - Vision for the agentic engineering workbench (Phoenix, Pydantic-AI, FastAPI, React)

### New Files
These files will be created during implementation:

#### Workspace Root
- **pyproject.toml** - Workspace root configuration with `[tool.uv.workspace]` defining members, shared settings for ruff/mypy/pytest
- **uv.lock** - Shared lockfile for all workspace members (auto-generated)
- **.python-version** - Pin Python 3.13 for uv's automatic version management
- **docker-compose.yml** - Phoenix and PostgreSQL services for observability
- **.env.example** - Template for environment variables (Phoenix credentials, database URL)
- **.gitignore** - Standard Python ignores plus workspace-specific patterns

#### Core Package (app/py/agentenv-core)
- **app/py/agentenv-core/pyproject.toml** - Core library package metadata and dependencies (Pydantic, OpenTelemetry)
- **app/py/agentenv-core/src/agentenv_core/__init__.py** - Package initialization
- **app/py/agentenv-core/src/agentenv_core/config.py** - Shared settings using pydantic-settings
- **app/py/agentenv-core/src/agentenv_core/observability.py** - Phoenix tracing setup and utilities
- **app/py/agentenv-core/tests/__init__.py** - Test package initialization
- **app/py/agentenv-core/tests/test_config.py** - Configuration tests
- **app/py/agentenv-core/tests/test_observability.py** - Observability integration tests

#### API Package (app/py/agentenv-api)
- **app/py/agentenv-api/pyproject.toml** - FastAPI service package metadata and dependencies
- **app/py/agentenv-api/src/agentenv_api/__init__.py** - Package initialization
- **app/py/agentenv-api/src/agentenv_api/main.py** - FastAPI application entry point
- **app/py/agentenv-api/src/agentenv_api/routers/__init__.py** - Router package initialization
- **app/py/agentenv-api/src/agentenv_api/routers/health.py** - Health check endpoints
- **app/py/agentenv-api/src/agentenv_api/routers/agents.py** - Agent orchestration endpoints (placeholder)
- **app/py/agentenv-api/tests/__init__.py** - Test package initialization
- **app/py/agentenv-api/tests/test_main.py** - Application tests
- **app/py/agentenv-api/tests/test_health.py** - Health endpoint tests

#### CLI Package (app/py/agentenv-cli)
- **app/py/agentenv-cli/pyproject.toml** - CLI tools package metadata and dependencies
- **app/py/agentenv-cli/src/agentenv_cli/__init__.py** - Package initialization
- **app/py/agentenv-cli/src/agentenv_cli/main.py** - CLI entry point using typer
- **app/py/agentenv-cli/tests/__init__.py** - Test package initialization
- **app/py/agentenv-cli/tests/test_cli.py** - CLI command tests

#### Development Scripts
- **scripts/dev.sh** - Start FastAPI in development mode with hot reload
- **scripts/test.sh** - Run pytest across all workspace members
- **scripts/lint.sh** - Run ruff check and mypy across workspace
- **scripts/format.sh** - Run ruff format across workspace
- **scripts/docker-up.sh** - Start Phoenix observability stack
- **scripts/docker-down.sh** - Stop Phoenix observability stack

## Implementation Plan

### Phase 1: Foundation
Establish the workspace structure and core tooling configuration. Initialize the uv workspace with proper Python version pinning, create the root pyproject.toml with workspace members definition, and configure development tools (ruff, mypy, pytest) with sensible defaults that will be inherited by all workspace members.

### Phase 2: Core Implementation
Create the three workspace packages (core, api, cli) with their individual pyproject.toml files, source directories, and test suites. Implement foundational functionality in each package: shared configuration and observability utilities in core, FastAPI application with routers in api, and CLI entry point in cli. Establish inter-package dependencies using workspace references.

### Phase 3: Integration
Configure Arize Phoenix observability with Docker Compose, integrate OpenTelemetry tracing into the FastAPI application, create development scripts for common workflows (dev/test/lint/format), and validate the entire workspace with comprehensive tests. Ensure editable installations work correctly and all packages can communicate through workspace dependencies.

## Step by Step Tasks

### 1. Initialize Workspace Root
- Create workspace root directory structure
- Initialize bare uv project at workspace root: `uv init --bare`
- Create `.python-version` file with `3.13` to pin Python version
- Create `.gitignore` with Python and uv-specific patterns
- Create `.env.example` template for environment variables

### 2. Configure Workspace Root pyproject.toml
- Define `[project]` metadata (name: "agentenv", version: "0.1.0", requires-python: ">=3.13")
- Add `[tool.uv.workspace]` with members: `["app/py/*"]`
- Configure `[tool.ruff]` with line-length: 88, target-version: "py313"
- Configure `[tool.ruff.lint]` to select common rules (E, F, I, B, UP, C90, N)
- Configure `[tool.ruff.format]` with quote-style: "double", indent-style: "space"
- Configure `[tool.mypy]` with python_version: "3.13", strict mode enabled
- Configure `[tool.pytest.ini_options]` with asyncio_mode: "auto", testpaths: `["app/py/*/tests"]`
- Configure `[tool.coverage.run]` with source: `["app/py"]`, omit: `["*/tests/*"]`

### 3. Create agentenv-core Package
- Create directory structure: `mkdir -p app/py/agentenv-core/src/agentenv_core app/py/agentenv-core/tests`
- Initialize package with uv: `cd app/py/agentenv-core && uv init --lib`
- Update pyproject.toml with correct package name, version, and Python requirement
- Add core dependencies: `uv add pydantic pydantic-settings opentelemetry-api opentelemetry-sdk arize-phoenix-otel`
- Add dev dependencies: `uv add --dev pytest pytest-cov pytest-asyncio`
- Create `src/agentenv_core/__init__.py` with version export
- Create `src/agentenv_core/config.py` with BaseSettings class for environment configuration
- Create `src/agentenv_core/observability.py` with Phoenix registration and tracer utilities
- Create `tests/__init__.py`
- Create `tests/test_config.py` with configuration validation tests
- Create `tests/test_observability.py` with tracing setup tests

### 4. Create agentenv-api Package
- Create directory structure: `mkdir -p app/py/agentenv-api/src/agentenv_api/routers app/py/agentenv-api/tests`
- Initialize package with uv: `cd app/py/agentenv-api && uv init --lib`
- Update pyproject.toml with correct package name, version, and Python requirement
- Add workspace dependency on agentenv-core in dependencies list
- Add `[tool.uv.sources]` with `agentenv-core = { workspace = true }`
- Add api dependencies: `uv add "fastapi[standard]" uvicorn`
- Add dev dependencies: `uv add --dev pytest pytest-cov pytest-asyncio httpx`
- Create `src/agentenv_api/__init__.py` with version export
- Create `src/agentenv_api/main.py` with FastAPI app initialization, Phoenix tracing, and router registration
- Create `src/agentenv_api/routers/__init__.py`
- Create `src/agentenv_api/routers/health.py` with GET /health and GET /health/ready endpoints
- Create `src/agentenv_api/routers/agents.py` with placeholder GET /agents endpoint
- Create `tests/__init__.py`
- Create `tests/test_main.py` with application startup tests
- Create `tests/test_health.py` with TestClient-based health endpoint tests

### 5. Create agentenv-cli Package
- Create directory structure: `mkdir -p app/py/agentenv-cli/src/agentenv_cli app/py/agentenv-cli/tests`
- Initialize package with uv: `cd app/py/agentenv-cli && uv init --app`
- Update pyproject.toml with correct package name, version, and Python requirement
- Add workspace dependency on agentenv-core in dependencies list
- Add `[tool.uv.sources]` with `agentenv-core = { workspace = true }`
- Add cli dependencies: `uv add typer rich`
- Add dev dependencies: `uv add --dev pytest pytest-cov`
- Create `src/agentenv_cli/__init__.py` with version export
- Create `src/agentenv_cli/main.py` with typer app and info command
- Add `[project.scripts]` with `agentenv = "agentenv_cli.main:app"` entry point
- Create `tests/__init__.py`
- Create `tests/test_cli.py` with CLI invocation tests using CliRunner

### 6. Lock Workspace Dependencies
- Return to workspace root: `cd /ai-eng-sandbox`
- Run `uv lock` to generate shared uv.lock file resolving all workspace members
- Verify lockfile includes all expected packages (fastapi, pydantic, typer, pytest, ruff, mypy)
- Run `uv sync` to install all workspace members in editable mode

### 7. Configure Docker Compose for Phoenix
- Create `docker-compose.yml` at workspace root with two services:
  - phoenix: arizephoenix/phoenix:4.0.0 image, ports 6006 (HTTP) and 4317 (gRPC), environment variables for PostgreSQL connection and auth
  - db: postgres:16-alpine image, environment variables for database initialization, volume mount for persistence
- Add volumes configuration: `phoenix_db` for PostgreSQL data
- Configure phoenix service to depend on db and restart unless-stopped
- Create `.env.example` with template values for PHOENIX_SECRET, POSTGRES_PASSWORD, PHOENIX_API_KEY
- Document required minimum secret length (32 characters) in comments

### 8. Implement Core Configuration Module
- In `agentenv_core/config.py`, create `Settings` class extending BaseSettings
- Add fields: app_name (str), environment (str), log_level (str), phoenix_endpoint (str), phoenix_api_key (SecretStr | None)
- Configure `model_config` with env_file: ".env", env_file_encoding: "utf-8", extra: "ignore"
- Add `@field_validator` for environment to validate allowed values (dev/staging/prod)
- Add cached `get_settings()` function using `@lru_cache`
- Export Settings and get_settings in `__init__.py`

### 9. Implement Core Observability Module
- In `agentenv_core/observability.py`, create `setup_phoenix_tracing()` function
- Import phoenix.otel.register and configure with project_name from settings
- Set OTEL_EXPORTER_OTLP_ENDPOINT environment variable from settings
- Return tracer_provider for application use
- Create convenience decorators: `@traced_chain`, `@traced_tool`, `@traced_agent`
- Add `get_tracer()` function to retrieve tracer instance
- Export all utilities in `__init__.py`

### 10. Implement FastAPI Application
- In `agentenv_api/main.py`, create FastAPI app instance with title, version, description
- Import and call `setup_phoenix_tracing()` from agentenv_core on startup
- Add startup event handler to log application start with settings
- Add shutdown event handler to log graceful shutdown
- Include health router: `app.include_router(health.router, prefix="/health", tags=["health"])`
- Include agents router: `app.include_router(agents.router, prefix="/agents", tags=["agents"])`
- Add root GET / endpoint returning {"message": "AgentEnv API", "version": "0.1.0"}

### 11. Implement Health Router
- In `agentenv_api/routers/health.py`, create APIRouter instance
- Implement `GET /` endpoint returning basic health status with timestamp
- Implement `GET /ready` endpoint checking database connectivity (placeholder returns True)
- Add response models using Pydantic: HealthResponse with status and timestamp fields
- Add OpenTelemetry tracing with `@traced_chain` decorator
- Export router in `__init__.py`

### 12. Implement CLI Application
- In `agentenv_cli/main.py`, create typer.Typer() app instance
- Implement `info` command displaying workspace information (Python version, uv version, packages)
- Implement `dev` command to start FastAPI server using uvicorn with reload=True
- Implement `test` command to run pytest with coverage
- Implement `lint` command to run ruff check and mypy
- Implement `format` command to run ruff format
- Add rich console for formatted output
- Set up `if __name__ == "__main__":` block calling app()

### 13. Create Development Scripts
- Create `scripts/dev.sh` that runs: `uv run --package agentenv-api fastapi dev src/agentenv_api/main.py`
- Create `scripts/test.sh` that runs: `uv run pytest --cov=app/py --cov-report=term-missing --cov-report=html`
- Create `scripts/lint.sh` that runs: `uv run ruff check . && uv run mypy app/py`
- Create `scripts/format.sh` that runs: `uv run ruff format .`
- Create `scripts/docker-up.sh` that runs: `docker compose up -d && docker compose logs -f phoenix`
- Create `scripts/docker-down.sh` that runs: `docker compose down`
- Make all scripts executable: `chmod +x scripts/*.sh`

### 14. Write Comprehensive Tests
- Write `agentenv_core/tests/test_config.py`:
  - Test Settings instantiation with environment variables
  - Test get_settings() caching behavior
  - Test environment validation (valid/invalid values)
  - Test phoenix_api_key SecretStr handling
- Write `agentenv_api/tests/test_main.py`:
  - Test FastAPI app creation and metadata
  - Test root endpoint returns correct response
  - Test router inclusion (health and agents)
- Write `agentenv_api/tests/test_health.py`:
  - Test GET /health/health returns 200 with correct schema
  - Test GET /health/ready returns 200 with correct schema
  - Test timestamp format in responses
- Write `agentenv_cli/tests/test_cli.py`:
  - Test info command executes without errors
  - Test CLI help output
  - Test command discovery

### 15. Validate Complete Workspace
- Run all validation commands from workspace root (see Validation Commands section)
- Verify workspace structure matches expected layout
- Verify all packages are installed in editable mode: `uv pip list | grep agentenv`
- Verify inter-package imports work: `uv run python -c "from agentenv_core.config import get_settings; print(get_settings())"`
- Verify FastAPI server starts: `timeout 5 uv run --package agentenv-api fastapi dev src/agentenv_api/main.py || true`
- Verify Docker Compose services start: `docker compose config`
- Verify all tests pass with zero failures and good coverage
- Verify linting passes with zero violations
- Verify type checking passes with zero errors
- Verify formatting is consistent across codebase

## Testing Strategy

### Unit Tests
**Core Package (agentenv-core)**
- Configuration loading from environment variables with default values
- Settings validation for constrained fields (environment enum)
- Settings caching behavior using lru_cache
- SecretStr handling for sensitive values (phoenix_api_key)
- Phoenix tracing setup function initialization
- Tracer retrieval and span creation

**API Package (agentenv-api)**
- FastAPI application initialization with correct metadata
- Router registration and endpoint discovery
- Health endpoint response schemas and status codes
- Request/response validation using Pydantic models
- Error handling for invalid requests

**CLI Package (agentenv-cli)**
- Command registration and help text
- Command execution with various arguments
- Rich console output formatting
- Exit codes for success/failure scenarios

### Integration Tests
**Cross-Package Integration**
- agentenv-api importing and using agentenv-core.config
- agentenv-api importing and using agentenv-core.observability
- agentenv-cli importing and using agentenv-core.config
- Workspace dependencies resolved correctly via { workspace = true }

**API Integration**
- TestClient-based tests for full request/response cycle
- Multiple router endpoints accessible through main app
- Startup and shutdown event handlers executed correctly
- OpenTelemetry tracing propagation through request chain

**Docker Compose Integration**
- Phoenix service starts and becomes healthy
- PostgreSQL database accepts connections
- Phoenix UI accessible on port 6006
- OTLP collector accessible on port 4317
- Environment variable interpolation from .env file

### Edge Cases
**Configuration Edge Cases**
- Missing required environment variables (should use defaults)
- Invalid environment variable values (should raise validation errors)
- Empty string values for optional fields
- SecretStr serialization preventing accidental logging

**Workspace Edge Cases**
- Circular dependency detection (none should exist)
- Package not found when member path incorrect
- Multiple Python versions specified (should fail)
- Conflicting dependency versions across members

**API Edge Cases**
- Requests with missing required fields
- Requests with invalid data types
- Requests with extra unexpected fields (should be ignored based on config)
- Concurrent requests to health endpoints
- Server startup with missing configuration

**CLI Edge Cases**
- Commands with invalid arguments
- Commands executed from wrong directory
- Missing dependencies for specific commands
- SIGINT handling during long-running commands

## Acceptance Criteria

1. **Workspace Structure**: A valid uv workspace exists at project root with pyproject.toml containing [tool.uv.workspace] and members = ["app/py/*"]
2. **Python Version**: Python 3.13 is pinned in .python-version and required in all package pyproject.toml files (requires-python = ">=3.13")
3. **Package Organization**: Three packages exist (agentenv-core, agentenv-api, agentenv-cli) in app/py/ with proper src-layout and tests directories
4. **Shared Lockfile**: A single uv.lock file exists at workspace root containing resolved dependencies for all members
5. **Editable Installations**: All workspace packages are installed in editable mode, verified by changes to source code being immediately reflected
6. **Inter-Package Dependencies**: agentenv-api and agentenv-cli correctly depend on agentenv-core using { workspace = true } in [tool.uv.sources]
7. **Tool Configuration**: ruff, mypy, and pytest are configured in root pyproject.toml with settings inherited by all packages
8. **FastAPI Server**: agentenv-api contains a working FastAPI application with health router, accessible via `uv run --package agentenv-api fastapi dev`
9. **Observability**: Docker Compose configuration starts Phoenix and PostgreSQL, with FastAPI app configured to send OTLP traces
10. **CLI Tool**: agentenv-cli provides working commands (info, dev, test, lint, format) installable via project.scripts
11. **Test Coverage**: All packages have pytest suites with >80% code coverage, including async test support
12. **Development Scripts**: Executable bash scripts in scripts/ directory for common workflows (dev, test, lint, format, docker-up, docker-down)
13. **Code Quality**: Running `uv run ruff check .` produces zero violations; running `uv run mypy app/py` produces zero errors
14. **Test Passing**: Running `uv run pytest` executes all tests across all packages with zero failures
15. **Documentation**: .env.example exists with documented required environment variables and minimum length requirements
16. **Git Hygiene**: .gitignore includes Python, uv, coverage, and IDE-specific patterns to prevent committing generated files

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

```bash
# Verify workspace structure
test -f pyproject.toml && echo "✓ Workspace root pyproject.toml exists"
test -f uv.lock && echo "✓ Shared lockfile exists"
test -f .python-version && grep -q "3.13" .python-version && echo "✓ Python 3.13 pinned"

# Verify package structure
test -f app/py/agentenv-core/pyproject.toml && echo "✓ agentenv-core package exists"
test -f app/py/agentenv-api/pyproject.toml && echo "✓ agentenv-api package exists"
test -f app/py/agentenv-cli/pyproject.toml && echo "✓ agentenv-cli package exists"

# Verify editable installations
uv pip list | grep -E "agentenv-(core|api|cli)" && echo "✓ All packages installed"

# Verify workspace dependencies
uv sync && echo "✓ Workspace sync successful"

# Verify cross-package imports work
uv run python -c "from agentenv_core.config import get_settings; print('✓ Core config import works')"
uv run python -c "from agentenv_core.observability import setup_phoenix_tracing; print('✓ Core observability import works')"
uv run python -c "from agentenv_api.main import app; print('✓ API import works')"
uv run python -c "from agentenv_cli.main import app; print('✓ CLI import works')"

# Run all tests with coverage
uv run pytest --cov=app/py --cov-report=term-missing --cov-report=html -v

# Verify test coverage threshold
uv run pytest --cov=app/py --cov-fail-under=80

# Run linting
uv run ruff check .

# Run type checking
uv run mypy app/py

# Verify formatting
uv run ruff format --check .

# Verify Docker Compose configuration
docker compose config

# Verify FastAPI app structure
uv run python -c "from agentenv_api.main import app; assert len(app.routes) > 0; print('✓ FastAPI app has routes')"

# Verify health endpoints
uv run --package agentenv-api python -m pytest app/py/agentenv-api/tests/test_health.py -v

# Verify CLI commands are registered
uv run agentenv --help | grep -q "info" && echo "✓ CLI commands registered"

# Verify development scripts exist and are executable
test -x scripts/dev.sh && echo "✓ dev.sh is executable"
test -x scripts/test.sh && echo "✓ test.sh is executable"
test -x scripts/lint.sh && echo "✓ lint.sh is executable"
test -x scripts/format.sh && echo "✓ format.sh is executable"
test -x scripts/docker-up.sh && echo "✓ docker-up.sh is executable"
test -x scripts/docker-down.sh && echo "✓ docker-down.sh is executable"

# Verify environment template exists
test -f .env.example && echo "✓ .env.example exists"

# Verify gitignore exists
test -f .gitignore && echo "✓ .gitignore exists"

# Final comprehensive test
uv run pytest -v --cov=app/py --cov-report=term-missing && \
uv run ruff check . && \
uv run mypy app/py && \
echo "✓✓✓ ALL VALIDATIONS PASSED ✓✓✓"
```

## Notes

### Dependencies Added
The following dependencies will be added during implementation:

**agentenv-core:**
- `pydantic` - Data validation using Python type hints
- `pydantic-settings` - Settings management from environment variables
- `opentelemetry-api` - OpenTelemetry API for instrumentation
- `opentelemetry-sdk` - OpenTelemetry SDK for tracing
- `arize-phoenix-otel` - Phoenix-specific OTLP exporter
- `pytest` (dev) - Testing framework
- `pytest-cov` (dev) - Coverage reporting
- `pytest-asyncio` (dev) - Async test support

**agentenv-api:**
- `fastapi[standard]` - Web framework with all standard dependencies (includes uvicorn, pydantic, etc.)
- `uvicorn` - ASGI server (included in fastapi[standard] but explicit for clarity)
- `httpx` (dev) - HTTP client for TestClient
- `pytest` (dev) - Testing framework
- `pytest-cov` (dev) - Coverage reporting
- `pytest-asyncio` (dev) - Async test support

**agentenv-cli:**
- `typer` - CLI framework with type hints
- `rich` - Rich text formatting for terminal output
- `pytest` (dev) - Testing framework
- `pytest-cov` (dev) - Coverage reporting

**Workspace Root (dev tools):**
- `ruff` - Linter and formatter
- `mypy` - Static type checker

### Future Considerations

**Phase 2 Enhancements:**
- Add Pydantic-AI for agent framework integration
- Add Mem0 for memory management
- Implement A2A (Agent-to-Agent) communication patterns
- Add Playwright MCP for browser automation tools
- Create agentenv-models package for shared Pydantic schemas

**Production Readiness:**
- Add production ASGI server configuration (gunicorn with uvicorn workers)
- Configure structured logging with JSON output
- Add health checks with database connectivity verification
- Implement API authentication and authorization
- Add rate limiting and request validation middleware
- Configure CORS for frontend integration
- Add Prometheus metrics endpoint

**CI/CD Pipeline:**
- GitHub Actions workflow for automated testing
- Pre-commit hooks for ruff and mypy
- Automated dependency updates via Dependabot
- Docker image builds for containerized deployment
- Coverage reporting to Codecov

**Observability Enhancements:**
- Custom span attributes for business metrics
- Distributed tracing context propagation
- Error tracking and alerting integration
- Performance monitoring dashboards in Phoenix
- Log aggregation and correlation

**Documentation:**
- API documentation using FastAPI's automatic OpenAPI generation
- Architecture decision records (ADRs) for key design choices
- Developer onboarding guide with setup instructions
- Deployment runbook for production operations

### Alignment with Event Vision
This bootstrap specification directly supports the agentic engineering workbench vision from `.local/event_copy.md`:
- ✅ Arize Phoenix for observability (Docker Compose deployment)
- ✅ FastAPI backend foundation (with router-based architecture)
- 🔜 Pydantic-AI for agent framework (Phase 2)
- 🔜 Playwright MCP for tool integration (Phase 2)
- 🔜 Mem0 for memory (Phase 2)
- 🔜 A2A agent implementation (Phase 2)
- 🔜 React 19 frontend (separate package/spec)

The workspace structure supports incremental feature development while maintaining clean separation of concerns and unified dependency management.
