# Development Guide

This guide covers common development workflows, best practices, and debugging tips for working with the AgentEnv workspace.

## Table of Contents

- [Development Workflow](#development-workflow)
- [Common Tasks](#common-tasks)
- [Testing](#testing)
- [Code Quality](#code-quality)
- [Hot Reload](#hot-reload)
- [Debugging](#debugging)
- [Environment Management](#environment-management)
- [Adding Features](#adding-features)
- [Package Structure](#package-structure)

## Development Workflow

### Daily Development Loop

```bash
# Morning: Start services
make docker-up         # Start Phoenix observability
make dev               # Start FastAPI with hot reload

# During development:
# - Edit code in your IDE
# - Server automatically reloads on file save
# - View traces in Phoenix UI (http://localhost:6006)
# - Test endpoints in Swagger UI (http://localhost:8000/docs)

# Before committing:
make format            # Format code with ruff
make lint              # Check code quality
make test              # Run tests with coverage

# Evening: Clean up
# Ctrl+C to stop dev server
make docker-down       # Stop Phoenix (optional - data persists)
```

### Feature Development Workflow

```bash
# 1. Create feature branch
git checkout -b feature/new-endpoint

# 2. Write code
# - Add router in app/py/agentenv-api/src/agentenv_api/routers/
# - Add tests in app/py/agentenv-api/tests/

# 3. Run tests frequently during development
make test

# 4. Verify code quality
make lint

# 5. Format code
make format

# 6. Full validation
make validate

# 7. Commit with conventional commits
git add .
git commit -m "feat(api): add new endpoint for X"

# 8. Push and create PR
git push origin feature/new-endpoint
```

## Common Tasks

### Start Development Server

```bash
# Option 1: Using make (recommended)
make dev

# Option 2: Using script directly
./scripts/dev.sh

# Option 3: Using uv directly
uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py
```

The dev server:
- Runs on http://localhost:8000
- Auto-reloads on file changes
- Provides interactive docs at /docs
- Automatically connects to Phoenix for tracing

### Run Tests

```bash
# Run all tests with coverage
make test

# Run tests without coverage (faster)
make test-no-cov

# Run specific test file
./scripts/test.sh app/py/agentenv-api/tests/test_health.py

# Run tests matching a pattern
./scripts/test.sh -k "test_health"

# Run tests with verbose output
./scripts/test.sh -vv

# Stop on first failure
./scripts/test.sh -x
```

### Code Quality Checks

```bash
# Run both ruff and mypy
make lint

# Or run separately:

# Run ruff linter
uv run ruff check .

# Run ruff with auto-fix
uv run ruff check --fix .

# Run mypy type checker
uv run mypy app/py --exclude 'tests'
```

### Format Code

```bash
# Format all code
make format

# Check formatting without changes
make format-check

# Format specific file
uv run ruff format app/py/agentenv-api/src/agentenv_api/main.py
```

### Manage Phoenix Stack

```bash
# Start Phoenix + PostgreSQL
make docker-up

# Stop Phoenix (keeps data)
make docker-down

# Stop and remove volumes (deletes all traces)
docker compose down -v

# View logs
docker compose logs -f phoenix
docker compose logs -f db

# Restart Phoenix
make docker-down && make docker-up
```

### Clean Generated Files

```bash
# Remove caches and coverage reports
make clean

# What it removes:
# - __pycache__ directories
# - .pytest_cache
# - .mypy_cache
# - .ruff_cache
# - htmlcov/
# - .coverage
```

## Testing

### Test Structure

```
app/py/agentenv-api/tests/
├── conftest.py           # Shared fixtures
├── test_health.py        # Health endpoint tests
└── routers/
    └── test_agents.py    # Agent router tests
```

### Writing Tests

Use pytest with FastAPI's TestClient:

```python
from fastapi.testclient import TestClient
from agentenv_api.main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "service" in data
```

### Test Fixtures

Define shared fixtures in `conftest.py`:

```python
import pytest
from fastapi.testclient import TestClient

@pytest.fixture
def client():
    from agentenv_api.main import app
    return TestClient(app)

def test_example(client):
    response = client.get("/endpoint")
    assert response.status_code == 200
```

### Coverage Reports

```bash
# Run tests and generate HTML coverage report
make test

# View coverage report in browser
open htmlcov/index.html  # macOS
xdg-open htmlcov/index.html  # Linux
```

Coverage requirements:
- Minimum: 80% overall coverage
- Target: >90% for critical paths
- Tests fail if coverage drops below 80%

## Code Quality

### Ruff Configuration

Ruff handles both linting and formatting. Configuration in `pyproject.toml`:

```toml
[tool.ruff]
line-length = 100
target-version = "py313"

[tool.ruff.lint]
select = ["E", "F", "I"]
ignore = []
```

Common ruff commands:

```bash
# Check code
uv run ruff check .

# Fix auto-fixable issues
uv run ruff check --fix .

# Format code
uv run ruff format .

# Check formatting
uv run ruff format --check .
```

### Mypy Configuration

Mypy enforces type safety. Configuration in `pyproject.toml`:

```toml
[tool.mypy]
python_version = "3.13"
strict = true
warn_return_any = true
disallow_untyped_defs = true
```

Type checking best practices:

```python
# Good: Explicit types
def process_data(items: list[str]) -> dict[str, int]:
    return {item: len(item) for item in items}

# Bad: Missing types
def process_data(items):
    return {item: len(item) for item in items}
```

## Hot Reload

The development environment supports automatic hot reload for both Python backend and TypeScript frontend.

### Python API Hot Reload (Docker)

When running `make dev`, the FastAPI server runs in Docker with uvicorn's `--reload` flag enabled. The server automatically restarts when it detects file changes in:

✅ **Watched directories:**
- `app/py/agentenv-api/src/` - API source code
- `app/py/agentenv-core/src/` - Core utilities and shared code

✅ **Reload triggers:**
- Python file changes (`.py`)
- Changes to imported modules
- New files added to watched directories

❌ **Requires manual restart:**
- `.env` file changes
- `pyproject.toml` changes
- New dependencies added (run `docker compose restart agentenv-api`)
- Docker configuration changes (run `make docker-down && make dev`)

### Verifying Hot Reload is Working

1. **Start the dev stack:**
   ```bash
   make dev
   ```

2. **Watch the logs:**
   ```bash
   # In another terminal
   docker logs -f agentenv-api
   ```

3. **Make a code change:**
   Edit any Python file in `app/py/agentenv-api/src/` or `app/py/agentenv-core/src/`

4. **Check for reload message:**
   You should see in the logs:
   ```
   WARNING:  Detected file change in '/app/src/...'. Reloading...
   INFO:     Application startup complete.
   ```

### Reload Performance

- **Typical reload time**: 1-3 seconds in Docker
- **State preservation**: Server state is reset (database connections reconnect)
- **In-flight requests**: May be interrupted during reload
- **File system sync**: macOS/Windows may have 1-2s delay due to Docker volume virtualization

### Troubleshooting Hot Reload

**Problem: Changes not detected**
```bash
# Check volume mounts are correct
docker inspect agentenv-api | grep -A 10 Mounts

# Verify files are visible in container
docker exec agentenv-api ls -la /app/src
```

**Problem: Reload is slow**
- Expected on macOS/Windows (Docker Desktop file system overhead)
- Consider native development (without Docker) for faster reloads:
  ```bash
  uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py
  ```

**Problem: Syntax errors after reload**
- Check Docker logs for error details: `docker logs agentenv-api --tail 50`
- Fix the syntax error and save again to trigger another reload

### Disabling Hot Reload

To run in production mode without reload:

```bash
# Update docker-compose.yml to use 'runtime' target instead of 'development'
# Or run production build:
docker build -f app/py/agentenv-api/Dockerfile -t agentenv-api:prod .
docker run -p 8000:8000 agentenv-api:prod
```

### Frontend Hot Reload

The Vite frontend also has hot reload enabled automatically when running `make dev`. Changes to TypeScript/React files are reflected instantly in the browser without page refresh (Hot Module Replacement - HMR).

## Debugging

### Enable Debug Logging

Set log level in `.env`:

```bash
LOG_LEVEL=DEBUG
```

Restart the dev server to pick up changes.

### Python Debugger

Use `breakpoint()` for interactive debugging:

```python
def my_function(data: dict) -> str:
    breakpoint()  # Execution will pause here
    result = process(data)
    return result
```

### Phoenix Trace Debugging

1. Make a request that's failing
2. Open Phoenix UI: http://localhost:6006
3. Find the trace in the Traces tab
4. Click to expand and view:
   - Request parameters
   - Response data
   - Timing breakdown
   - Error details

### Print Debugging

Use structured logging instead of print():

```python
from agentenv_core.logger import get_logger

logger = get_logger(__name__)

def process_request(data: dict) -> dict:
    logger.info("Processing request", extra={"data": data})
    result = {"processed": True}
    logger.debug("Result ready", extra={"result": result})
    return result
```

### Common Issues

**Import errors:**
```bash
# Verify packages are installed
uv pip list | grep agentenv

# Reinstall if needed
uv sync
```

**Port already in use:**
```bash
# Find process using port 8000
lsof -i :8000

# Kill it or use different port
uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py --port 8001
```

**Traces not appearing in Phoenix:**
```bash
# Check Phoenix is running
docker compose ps

# Check API can connect to Phoenix
curl http://localhost:6006/v1/traces

# Check logs for connection errors
docker compose logs phoenix
```

## Environment Management

### Environment Variables

Application configuration uses `.env` file:

```bash
# Core settings
LOG_LEVEL=INFO
ENVIRONMENT=development

# Phoenix
PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006

# Database
PHOENIX_DB_PASSWORD=dev_postgres_password_2024

# API Keys (add as needed)
# OPENAI_API_KEY=sk-...
# ANTHROPIC_API_KEY=sk-ant-...
```

### Loading Environment Variables

The app automatically loads `.env` via `pydantic-settings`:

```python
from agentenv_core.config import get_settings

settings = get_settings()
print(settings.log_level)  # "INFO"
```

### Changing Environment Variables

1. Edit `.env` file
2. Restart dev server (Ctrl+C and `make dev`)
3. Changes are NOT picked up by hot reload

## Adding Features

### Adding a New API Endpoint

1. **Create router file**:
   ```bash
   touch app/py/agentenv-api/src/agentenv_api/routers/my_feature.py
   ```

2. **Implement router**:
   ```python
   from fastapi import APIRouter

   router = APIRouter(prefix="/my-feature", tags=["my-feature"])

   @router.get("/")
   async def get_items() -> dict:
       return {"items": []}
   ```

3. **Register router in main.py**:
   ```python
   from agentenv_api.routers import my_feature

   app.include_router(my_feature.router)
   ```

4. **Add tests**:
   ```bash
   touch app/py/agentenv-api/tests/routers/test_my_feature.py
   ```

5. **Run tests**:
   ```bash
   make test
   ```

### Adding a New Package

To add a fourth package to the workspace:

1. **Create package structure**:
   ```bash
   mkdir -p app/py/agentenv-newpackage/src/agentenv_newpackage
   mkdir -p app/py/agentenv-newpackage/tests
   ```

2. **Create pyproject.toml**:
   ```toml
   [project]
   name = "agentenv-newpackage"
   version = "0.1.0"
   dependencies = [
       "agentenv-core",
   ]
   ```

3. **Add to workspace**:
   Edit root `pyproject.toml`:
   ```toml
   [tool.uv.workspace]
   members = [
       "app/py/agentenv-core",
       "app/py/agentenv-api",
       "app/py/agentenv-cli",
       "app/py/agentenv-newpackage",  # Add this
   ]
   ```

4. **Sync workspace**:
   ```bash
   uv sync
   ```

### Adding Dependencies

Add to package's `pyproject.toml`:

```toml
[project]
dependencies = [
    "requests>=2.31.0",
    "pydantic>=2.0.0",
]
```

Then sync:

```bash
uv sync
```

## Package Structure

### agentenv-core

Shared utilities used by all packages:

```python
from agentenv_core.config import get_settings
from agentenv_core.logger import get_logger
from agentenv_core.observability import setup_phoenix_tracing
```

### agentenv-api

FastAPI application:

```
src/agentenv_api/
├── main.py              # FastAPI app initialization
├── dependencies.py      # Shared dependencies
└── routers/
    ├── health.py        # Health check endpoint
    └── agents.py        # Agent endpoints
```

### agentenv-cli

Command-line tools:

```python
# Run CLI
uv run agentenv --help
uv run agentenv info
```

## Best Practices

### Code Style

1. **Use type hints everywhere**:
   ```python
   def process(data: dict[str, Any]) -> list[str]:
       ...
   ```

2. **Write docstrings**:
   ```python
   def process(data: dict) -> list:
       """Process input data and return results.

       Args:
           data: Input dictionary with processing parameters

       Returns:
           List of processed items
       """
   ```

3. **Use pydantic models**:
   ```python
   from pydantic import BaseModel

   class Request(BaseModel):
       name: str
       age: int
   ```

### Testing

1. **Test edge cases**
2. **Use fixtures for setup**
3. **Mock external dependencies**
4. **Aim for >80% coverage**

### Commits

Use conventional commits:

```bash
feat(api): add new endpoint
fix(core): resolve configuration bug
docs: update development guide
test(api): add tests for agents router
chore: update dependencies
```

### Pull Requests

Before creating a PR:

```bash
make format     # Format code
make lint       # Check quality
make test       # Run tests
make validate   # Full validation
```

## Scripts Reference

All development scripts are in `scripts/` directory:

| Script | Purpose | Usage |
|--------|---------|-------|
| `dev.sh` | Start dev server | `./scripts/dev.sh` |
| `test.sh` | Run tests with coverage | `./scripts/test.sh` |
| `test-no-cov.sh` | Run tests without coverage | `./scripts/test-no-cov.sh` |
| `lint.sh` | Run quality checks | `./scripts/lint.sh` |
| `format.sh` | Format code | `./scripts/format.sh` |
| `format-check.sh` | Check formatting | `./scripts/format-check.sh` |
| `clean.sh` | Remove generated files | `./scripts/clean.sh` |
| `docker-up.sh` | Start Phoenix | `./scripts/docker-up.sh` |
| `docker-down.sh` | Stop Phoenix | `./scripts/docker-down.sh` |
| `validate.sh` | Validate workspace | `./scripts/validate.sh` |

You can also use `make` targets which delegate to these scripts.

## Next Steps

- Read [Observability Guide](observability.md) for Phoenix tracing details
- Explore the FastAPI docs at http://localhost:8000/docs
- Check out Phoenix UI at http://localhost:6006
- Start building your first AI agent feature!
