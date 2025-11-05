---
title: "Feature: Phase 3 - API Package"
description: "Delivered the agentenv-api FastAPI service with health and agent routers, Phoenix tracing integration, and comprehensive TestClient coverage."
type: "feature-spec"
tags: ["fastapi", "uvicorn", "python", "observability", "workspace", "api"]
category: "backend"
subcategory: "api"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/bootstrap-agentenv-workspace/archive/01-foundation-setup.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/02-core-package.md"
phases: 1
---
# Phase 3: API Package

## Phase Description
Create the agentenv-api package containing a FastAPI application with router-based architecture. Implements health check endpoints and placeholder agent endpoints, with Phoenix observability integration from agentenv-core.

## Phase Dependencies
- Phase 1 - Foundation Setup must be complete
- Phase 2 - Core Package must be complete

## Phase Goals
- Create agentenv-api package with workspace dependency on agentenv-core
- Implement FastAPI application with proper initialization and lifecycle events
- Create health router with /health and /health/ready endpoints
- Create agents router with placeholder endpoints for future agent orchestration
- Integrate Phoenix tracing using agentenv-core observability utilities
- Write comprehensive tests using TestClient for API validation

## Relevant Files

### Existing Files
- **pyproject.toml** - Workspace root (created in Phase 1)
- **app/py/agentenv-core/** - Core package (created in Phase 2)
- **.claude/references/python/fastapi/fastapi-framework-guide.md** - FastAPI patterns

### New Files
- **app/py/agentenv-api/pyproject.toml** - API package metadata with workspace dependency
- **app/py/agentenv-api/src/agentenv_api/__init__.py** - Package initialization
- **app/py/agentenv-api/src/agentenv_api/main.py** - FastAPI app entry point
- **app/py/agentenv-api/src/agentenv_api/routers/__init__.py** - Router package
- **app/py/agentenv-api/src/agentenv_api/routers/health.py** - Health endpoints
- **app/py/agentenv-api/src/agentenv_api/routers/agents.py** - Agent endpoints (placeholder)
- **app/py/agentenv-api/tests/__init__.py** - Test package initialization
- **app/py/agentenv-api/tests/test_main.py** - Application tests
- **app/py/agentenv-api/tests/test_health.py** - Health endpoint tests
- **app/py/agentenv-api/README.md** - Package documentation

## Step by Step Tasks

### Create Package Directory Structure
- Create directory: `mkdir -p app/py/agentenv-api/src/agentenv_api/routers`
- Create directory: `mkdir -p app/py/agentenv-api/tests`
- Navigate to package: `cd app/py/agentenv-api`

### Initialize Package with uv
- Run `uv init --lib` to create package structure
- Verify `pyproject.toml` was created

### Configure Package Metadata
- Edit `app/py/agentenv-api/pyproject.toml`:
  - Set name = "agentenv-api"
  - Set version = "0.1.0"
  - Set description = "FastAPI server for AgentEnv workbench"
  - Set requires-python = ">=3.13"
  - Add readme = "README.md"
  - Add authors with appropriate attribution

### Add Workspace Dependency on Core
- Edit `app/py/agentenv-api/pyproject.toml`:
  - Add to dependencies list: `"agentenv-core"`
  - Add `[tool.uv.sources]` section:
    ```toml
    [tool.uv.sources]
    agentenv-core = { workspace = true }
    ```

### Add API Dependencies
- Add fastapi with standard extras: `uv add "fastapi[standard]"`
- Add uvicorn explicitly: `uv add uvicorn`
- Verify dependencies include pydantic (via fastapi)

### Add Development Dependencies
- Add pytest: `uv add --dev pytest`
- Add pytest-cov: `uv add --dev pytest-cov`
- Add pytest-asyncio: `uv add --dev pytest-asyncio`
- Add httpx: `uv add --dev httpx` (for TestClient)

### Implement Package Initialization
- Create `src/agentenv_api/__init__.py`:
  ```python
  """AgentEnv API - FastAPI server for agent workbench."""

  __version__ = "0.1.0"

  from agentenv_api.main import app

  __all__ = ["app"]
  ```

### Implement Main Application
- Create `src/agentenv_api/main.py` with:
  - Import FastAPI, Pydantic BaseModel for responses
  - Import agentenv_core: get_settings, setup_phoenix_tracing
  - Import routers: health, agents
  - Define RootResponse Pydantic model with message and version fields
  - Create app = FastAPI(
      title="AgentEnv API",
      description="AI Engineering Environment - Agent Workbench API",
      version="0.1.0"
    )
  - Add @app.on_event("startup") handler:
    - Call setup_phoenix_tracing(project_name="agentenv-api")
    - Get settings and log startup with environment
  - Add @app.on_event("shutdown") handler to log graceful shutdown
  - Add @app.get("/", response_model=RootResponse) returning version info
  - Include health router: app.include_router(health.router, prefix="/health", tags=["health"])
  - Include agents router: app.include_router(agents.router, prefix="/agents", tags=["agents"])

### Implement Health Router
- Create `src/agentenv_api/routers/__init__.py` (empty)
- Create `src/agentenv_api/routers/health.py` with:
  - Import APIRouter, Pydantic BaseModel
  - Import datetime for timestamps
  - Import agentenv_core.observability traced_chain decorator
  - Define HealthResponse model with status: str and timestamp: str fields
  - Create router = APIRouter()
  - Implement @router.get("/", response_model=HealthResponse):
    - Decorate with @traced_chain
    - Return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}
  - Implement @router.get("/ready", response_model=HealthResponse):
    - Decorate with @traced_chain
    - Check database connectivity (placeholder: always returns ready)
    - Return {"status": "ready", "timestamp": datetime.utcnow().isoformat()}

### Implement Agents Router
- Create `src/agentenv_api/routers/agents.py` with:
  - Import APIRouter, Pydantic BaseModel
  - Import agentenv_core.observability traced_agent decorator
  - Define AgentsResponse model with agents: list[str] field
  - Create router = APIRouter()
  - Implement @router.get("/", response_model=AgentsResponse):
    - Decorate with @traced_agent
    - Return placeholder: {"agents": []} (future: list active agents)
  - Add comprehensive docstring explaining future implementation

### Write Application Tests
- Create `tests/__init__.py` (empty file)
- Create `tests/test_main.py` with:
  - Import TestClient from fastapi.testclient
  - Import app from agentenv_api.main
  - Create client = TestClient(app)
  - Test GET / returns 200 with correct response schema
  - Test response contains version "0.1.0"
  - Test response contains message field
  - Test app.title equals "AgentEnv API"
  - Test app.routes includes health and agents prefixes

### Write Health Router Tests
- Create `tests/test_health.py` with:
  - Import TestClient from fastapi.testclient
  - Import app from agentenv_api.main
  - Create client = TestClient(app)
  - Test GET /health/health returns 200
  - Test health response has status="healthy" and timestamp fields
  - Test timestamp is valid ISO format datetime
  - Test GET /health/ready returns 200
  - Test ready response has status="ready" and timestamp fields
  - Test concurrent requests to health endpoint (async test)

### Write Package README
- Create `README.md` with:
  - Package description and purpose
  - Architecture overview (router-based FastAPI)
  - Local development instructions using `fastapi dev`
  - API endpoint documentation (/, /health, /agents)
  - OpenTelemetry integration notes
  - Testing instructions

### Lock and Sync Workspace
- Return to workspace root: `cd /ai-eng-sandbox`
- Run `uv lock` to update lockfile with api package and dependencies
- Run `uv sync` to install agentenv-api in editable mode
- Verify installation: `uv pip list | grep agentenv-api`

### Run API Package Tests
- Run tests: `uv run pytest app/py/agentenv-api/tests -v`
- Run with coverage: `uv run pytest app/py/agentenv-api/tests --cov=agentenv_api --cov-report=term-missing`
- Verify coverage >80%

### Verify FastAPI Server Starts
- Test server startup: `timeout 5 uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py || true`
- Verify no startup errors in output

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.

```bash
# Verify package structure
test -f app/py/agentenv-api/pyproject.toml && echo "✓ API package pyproject.toml exists"
test -f app/py/agentenv-api/README.md && echo "✓ API package README exists"
test -d app/py/agentenv-api/src/agentenv_api && echo "✓ API package src directory exists"
test -d app/py/agentenv-api/tests && echo "✓ API package tests directory exists"

# Verify source modules
test -f app/py/agentenv-api/src/agentenv_api/__init__.py && echo "✓ API __init__.py exists"
test -f app/py/agentenv-api/src/agentenv_api/main.py && echo "✓ API main.py exists"
test -f app/py/agentenv-api/src/agentenv_api/routers/health.py && echo "✓ Health router exists"
test -f app/py/agentenv-api/src/agentenv_api/routers/agents.py && echo "✓ Agents router exists"

# Verify test modules
test -f app/py/agentenv-api/tests/test_main.py && echo "✓ API test_main.py exists"
test -f app/py/agentenv-api/tests/test_health.py && echo "✓ API test_health.py exists"

# Verify workspace dependency
grep -q 'agentenv-core = { workspace = true }' app/py/agentenv-api/pyproject.toml && echo "✓ Workspace dependency configured"

# Verify workspace integration
uv sync && echo "✓ Workspace sync successful"
uv pip list | grep agentenv-api && echo "✓ agentenv-api installed"

# Verify imports work
uv run python -c "from agentenv_api import __version__; print(f'✓ API version: {__version__}')"
uv run python -c "from agentenv_api.main import app; print('✓ FastAPI app import works')"
uv run python -c "from agentenv_api.routers import health, agents; print('✓ Router imports work')"

# Verify cross-package import from core
uv run python -c "from agentenv_api.main import app; from agentenv_core.config import get_settings; print('✓ Cross-package imports work')"

# Verify FastAPI app structure
uv run python -c "from agentenv_api.main import app; assert app.title == 'AgentEnv API'; print('✓ FastAPI app configured correctly')"
uv run python -c "from agentenv_api.main import app; assert len(app.routes) > 0; print(f'✓ FastAPI app has {len(app.routes)} routes')"

# Run tests
uv run pytest app/py/agentenv-api/tests -v && echo "✓ All API tests pass"

# Verify test coverage
uv run pytest app/py/agentenv-api/tests --cov=agentenv_api --cov-report=term-missing --cov-fail-under=80 && echo "✓ Coverage >80%"

# Verify linting
uv run ruff check app/py/agentenv-api && echo "✓ API package lints clean"

# Verify type checking
uv run mypy app/py/agentenv-api/src && echo "✓ API package type checks clean"

# Verify health endpoints via test
uv run --package agentenv-api python -m pytest app/py/agentenv-api/tests/test_health.py -v && echo "✓ Health endpoints validated"

# Final validation
echo "✓✓✓ PHASE 3 COMPLETE ✓✓✓"
```

## Success Criteria

1. **Package Structure**: agentenv-api exists in app/py/ with src-layout (src/agentenv_api/)
2. **Package Metadata**: pyproject.toml configured with workspace dependency on agentenv-core
3. **Dependencies Installed**: fastapi[standard], uvicorn, httpx (dev), workspace link to agentenv-core
4. **Main Application**: main.py implements FastAPI app with Phoenix tracing integration
5. **Health Router**: health.py implements /health and /health/ready endpoints with Pydantic models
6. **Agents Router**: agents.py implements placeholder /agents endpoint with tracing
7. **Test Coverage**: Tests pass with >80% coverage using TestClient
8. **Workspace Integration**: Package installed in editable mode, imports from agentenv-core work
9. **Code Quality**: ruff and mypy pass with zero violations/errors
10. **Documentation**: README.md exists with API documentation and development instructions

## Notes

### Router-Based Architecture
FastAPI routers provide:
- Modular endpoint organization
- Independent testing per router
- Clear separation of concerns
- Easy scaling as endpoints grow

Example structure:
```
/                    → Root info (main.py)
/health/             → Health check (health.py)
/health/ready        → Readiness probe (health.py)
/agents/             → Agent list (agents.py)
```

### Workspace Dependency Pattern
The `[tool.uv.sources]` configuration enables:
```python
# In agentenv-api/main.py
from agentenv_core.config import get_settings  # Works!
from agentenv_core.observability import setup_phoenix_tracing  # Works!
```

This creates an editable link between packages, so changes to agentenv-core are immediately reflected in agentenv-api during development.

### TestClient Pattern
FastAPI's TestClient provides:
- Synchronous testing of async endpoints
- Automatic lifespan event handling
- Request/response validation
- No need for actual server startup

Example:
```python
from fastapi.testclient import TestClient
from agentenv_api.main import app

client = TestClient(app)
response = client.get("/health")
assert response.status_code == 200
```

### Phoenix Integration
The app startup event calls `setup_phoenix_tracing()` which:
1. Configures OpenTelemetry exporter to Phoenix endpoint
2. Registers tracer provider
3. Enables automatic span creation for requests
4. Allows manual tracing via @traced_* decorators

### Future Enhancements
Placeholder for Phase 2 features:
- Pydantic-AI agent orchestration endpoints
- Mem0 memory management integration
- A2A (Agent-to-Agent) communication
- WebSocket support for streaming responses

### Next Phase
Phase 4 will create the agentenv-cli package with Typer commands for workspace management, also depending on agentenv-core for configuration.
