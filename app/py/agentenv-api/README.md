# agentenv-api

FastAPI server for AgentEnv workbench - provides REST API for agent orchestration and management.

## Overview

The agentenv-api package provides a FastAPI-based REST API server that serves as the interface for the AgentEnv AI Engineering Environment. It implements a router-based architecture for modular endpoint organization and includes OpenTelemetry integration via Phoenix for comprehensive observability.

## Architecture

### Router-Based Organization

The API uses FastAPI's router system to organize endpoints by domain:

```
/                    → Root info and version (main.py)
/health/             → Health check (health.py router)
/health/ready        → Readiness probe (health.py router)
/agents/             → Agent list (agents.py router)
```

### Key Components

- **main.py**: FastAPI application entry point with lifecycle event handlers
- **routers/health.py**: Health check and readiness probe endpoints
- **routers/agents.py**: Agent orchestration endpoints (placeholder for future implementation)

### Observability Integration

OpenTelemetry spans are exported to Phoenix via the shared `setup_phoenix_tracing` bootstrap. Request/response activity is captured by the FastAPI auto-instrumentation stack, while downstream agent executions rely on the Pydantic AI instrumentation bundled with `agentenv-agents`. No additional manual spans are emitted from this package.

## Local Development

### Prerequisites

- Python 3.13+
- uv package manager

### Installation

From the workspace root:

```bash
# Install in editable mode
uv sync

# Or sync with dev dependencies
uv sync --all-extras
```

### Running the Server

Development mode with auto-reload:

```bash
uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py
```

Production mode:

```bash
uv run --package agentenv-api fastapi run app/py/agentenv-api/src/agentenv_api/main.py
```

The API will be available at `http://localhost:8000` with interactive docs at `http://localhost:8000/docs`.

## API Endpoints

### Root Endpoint

**GET /**

Returns API version and status information.

Response:
```json
{
  "message": "AgentEnv API - AI Engineering Environment",
  "version": "0.1.0"
}
```

### Health Endpoints

**GET /health/**

Basic health check endpoint. Returns service health status.

Response:
```json
{
  "status": "healthy",
  "timestamp": "2025-11-01T12:34:56.789Z"
}
```

**GET /health/ready**

Readiness probe endpoint. Indicates if the service is ready to accept traffic.

Response:
```json
{
  "status": "ready",
  "timestamp": "2025-11-01T12:34:56.789Z"
}
```

### Agent Endpoints

**GET /agents/**

Lists active agents in the environment. Currently returns empty list as placeholder.

Response:
```json
{
  "agents": []
}
```

## OpenTelemetry Integration

The API automatically exports traces to Phoenix on startup:

1. `setup_phoenix_tracing(project_name="agentenv-api")` is called during startup
2. All traced endpoints create spans with appropriate metadata
3. Traces can be viewed in Phoenix UI at the configured endpoint (default: `http://localhost:6006`)

### Configuration

Phoenix settings are configured via environment variables or `.env` file:

```env
PHOENIX_ENDPOINT=http://localhost:6006
PHOENIX_API_KEY=your-api-key  # Optional
ENVIRONMENT=dev  # dev, staging, or prod
LOG_LEVEL=INFO
```

## Docker Deployment

The API can be deployed using Docker containers for consistent deployment across environments.

### Building the Docker Image

```bash
./scripts/docker-dev.sh build [tag]
```

Or build manually:

```bash
docker build -f app/py/agentenv-api/Dockerfile -t agentenv-api:latest .
```

The Dockerfile uses a multi-stage build optimized for:
- Fast dependency installation with UV package manager
- Minimal image size (~293MB)
- Layer caching for quick rebuilds
- Non-root user for security
- Built-in health checks

### Running with Docker Compose

```bash
# Start the full stack (API + Phoenix + PostgreSQL)
./scripts/docker-dev.sh up

# Access services:
# - API: http://localhost:8000
# - API Docs: http://localhost:8000/docs
# - Phoenix UI: http://localhost:6006

# Stop the stack
./scripts/docker-dev.sh down
```

### Environment Configuration

**For Docker deployments**, use container networking:

```env
PHOENIX_ENDPOINT=http://phoenix:6006
```

**For local development** (non-Docker), use localhost:

```env
PHOENIX_ENDPOINT=http://localhost:6006
```

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
# Edit .env with your configuration
```

For container-specific configuration, see `.env.docker` template.

### Health Checks

The container includes automatic health checks:

**Check container health status:**
```bash
docker ps
# Look for "(healthy)" in STATUS column
```

**Manual health check:**
```bash
curl http://localhost:8000/health
```

Expected response:
```json
{"status": "healthy", "timestamp": "..."}
```

### Development Workflow

```bash
# View logs (all services or specific)
./scripts/docker-dev.sh logs [agentenv-api]

# Restart a service
./scripts/docker-dev.sh restart [agentenv-api]

# Check service status
./scripts/docker-dev.sh ps

# Run validation tests
./scripts/docker-dev.sh validate

# Build a specific image tag
./scripts/docker-dev.sh build test
```

### Troubleshooting

**Container exits immediately:**
- Check logs: `./scripts/docker-dev.sh logs agentenv-api`
- Verify environment variables in `.env`
- Ensure Phoenix is running and healthy

**Health check fails:**
- Container may still be starting (wait 10-15 seconds)
- Check if app is binding to 0.0.0.0 (not 127.0.0.1)
- Verify port 8000 is not in use: `lsof -i :8000`

**Phoenix integration not working:**
- Verify both containers are on same network: `docker network inspect agentenv-network`
- Check Phoenix is healthy: `curl http://localhost:6006`
- Ensure `PHOENIX_ENDPOINT=http://phoenix:6006` (use service name, not localhost)

**Slow builds:**
- UV package manager provides fast builds (~1s cached)
- Layer caching should speed up subsequent builds
- Ensure `.dockerignore` is present to exclude unnecessary files

## Testing

Run tests from workspace root:

```bash
# Run all tests
uv run pytest app/py/agentenv-api/tests -v

# Run with coverage
uv run pytest app/py/agentenv-api/tests --cov=agentenv_api --cov-report=term-missing

# Run specific test file
uv run pytest app/py/agentenv-api/tests/test_health.py -v
```

### Test Structure

- `test_main.py`: Tests for main application, root endpoint, and app configuration
- `test_health.py`: Tests for health check endpoints including concurrent requests

## Dependencies

### Core Dependencies

- **fastapi[standard]**: Web framework with standard extras (uvicorn, pydantic, etc.)
- **uvicorn**: ASGI server
- **agentenv-core**: Workspace dependency for configuration and observability

### Development Dependencies

- **pytest**: Test framework
- **pytest-cov**: Coverage reporting
- **pytest-asyncio**: Async test support
- **httpx**: HTTP client for TestClient

## Future Enhancements

The agents router is a placeholder for upcoming features:

- Pydantic-AI agent orchestration endpoints
- Mem0 memory management integration
- Agent-to-Agent (A2A) communication
- WebSocket support for streaming responses
- Agent lifecycle management (create, start, stop, delete)
- Agent status monitoring and health checks

## Development Guidelines

### Code Quality

- All code must pass `ruff check` with zero violations
- All code must pass `mypy` with zero errors
- Test coverage must be >80%

### Testing Patterns

- Use `TestClient` for synchronous API testing
- Use Pydantic models for all request/response validation
- Test both successful responses and error cases
- Include concurrent request tests for critical endpoints

## Package Structure

```
app/py/agentenv-api/
├── pyproject.toml              # Package metadata and dependencies
├── README.md                   # This file
├── src/agentenv_api/
│   ├── __init__.py            # Package exports
│   ├── main.py                # FastAPI application
│   └── routers/
│       ├── __init__.py
│       ├── health.py          # Health check endpoints
│       └── agents.py          # Agent endpoints
└── tests/
    ├── __init__.py
    ├── test_main.py           # Main app tests
    └── test_health.py         # Health endpoint tests
```

## License

Part of the AgentEnv workspace project.
