# Getting Started with AgentEnv

This guide will help you set up and run the AgentEnv workspace for the first time.

## Prerequisites

Before starting, ensure you have the following installed:

### Required Software

| Tool | Version | Purpose | Installation |
|------|---------|---------|--------------|
| **Python** | 3.13+ | Runtime environment | [python.org](https://www.python.org/downloads/) |
| **uv** | 0.5.0+ | Package manager | `curl -LsSf https://astral.sh/uv/install.sh \| sh` |
| **Docker** | Latest | Container runtime | [docker.com](https://docs.docker.com/get-docker/) |
| **Docker Compose** | Latest | Multi-container orchestration | Included with Docker Desktop |
| **Git** | Latest | Version control | [git-scm.com](https://git-scm.com/downloads) |

### Verify Installation

```bash
python --version    # Should show 3.13 or higher
uv --version        # Should show 0.5.0 or higher
docker --version    # Should work without errors
docker compose version  # Should work without errors
git --version       # Should work without errors
```

## Installation

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd ai-eng-sandbox
```

### Step 2: Configure Environment

Copy the example environment file and customize it:

```bash
cp .env.example .env
```

Edit `.env` if needed (defaults work for local development):

```bash
# Database password for Phoenix PostgreSQL
PHOENIX_DB_PASSWORD=dev_postgres_password_2024

# Phoenix authentication secret (auto-generated in example)
PHOENIX_SECRET=bfDrrqtEJHu/uXBxXt9grDz1pzmgJCBcQVdXCjczVhs=

# Add your API keys if needed
# OPENAI_API_KEY=sk-...
# ANTHROPIC_API_KEY=sk-ant-...
```

### Step 3: Install Dependencies

Install all workspace packages and dependencies:

```bash
uv sync
```

This will:
- Install Python 3.13 if needed (via uv)
- Create a virtual environment
- Install all packages in editable mode
- Lock dependencies in `uv.lock`

Expected output:
```
Resolved XX packages in XXXms
Installed XX packages in XXXms
 + agentenv-api==0.1.0 (from file://...)
 + agentenv-cli==0.1.0 (from file://...)
 + agentenv-core==0.1.0 (from file://...)
 ...
```

### Step 4: Start Observability Stack

Start Phoenix and PostgreSQL with Docker Compose:

```bash
make docker-up
# Or: ./scripts/docker-up.sh
```

Expected output:
```
Starting AgentEnv observability stack...

[+] Running 2/2
 ✔ Container agentenv-db       Started
 ✔ Container agentenv-phoenix  Started

Waiting for services to be healthy...

NAME               IMAGE                         STATUS
agentenv-db        postgres:16-alpine            Up (healthy)
agentenv-phoenix   arizephoenix/phoenix:latest   Up

✓ Observability stack started

Phoenix UI: http://localhost:6006
OTLP gRPC Collector: http://localhost:4317
OTLP HTTP Collector: http://localhost:6006/v1/traces
```

### Step 5: Start Development Server

Start the FastAPI development server with hot reload:

```bash
make dev
# Or: ./scripts/dev.sh
```

If `uv.lock` is missing, the script will automatically run `uv lock` before building Docker images so new clones can start without extra setup.

Expected output:
```
Phoenix UI available at http://localhost:6006

Starting FastAPI development server...
Server will reload automatically on code changes.
Press Ctrl+C to stop.

INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [12345] using WatchFiles
INFO:     Started server process [12346]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

## Verify Installation

### ✅ Installation Checklist

Run through this checklist to verify everything is working:

1. **Phoenix UI accessible**
   ```bash
   curl -I http://localhost:6006
   # Should return: HTTP/1.1 200 OK or 302 Found
   ```
   - Open browser to: http://localhost:6006
   - You should see the Phoenix dashboard
   - Login with default credentials if auth is enabled: `admin@localhost` / `admin`

2. **API health endpoint working**
   ```bash
   curl http://localhost:8000/health
   ```

   Expected response:
   ```json
   {
     "status": "healthy",
     "service": "agentenv-api",
     "version": "0.1.0",
     "phoenix_url": "http://localhost:6006"
   }
   ```

3. **API documentation accessible**
   - Open browser to: http://localhost:8000/docs
   - You should see interactive Swagger UI

4. **Agents endpoint working**
   ```bash
   curl http://localhost:8000/agents
   ```

   Expected response:
   ```json
   {
     "agents": [],
     "count": 0
   }
   ```

5. **Tracing is active**
   - Make a few API requests
   - Visit Phoenix UI: http://localhost:6006
   - Click on "Traces" tab
   - You should see HTTP requests traced

6. **CLI command works**
   ```bash
   uv run agentenv info
   ```

   Expected output:
   ```
   AgentEnv Workspace Information
   ========================================
   Python: 3.13.x
   uv: x.x.x
   Packages: 3 installed
   ========================================
   ```

7. **Tests pass**
   ```bash
   make test
   # Or: ./scripts/test.sh
   ```

   All tests should pass with >80% coverage.

8. **Workspace validation**
   ```bash
   make validate
   # Or: ./scripts/validate.sh
   ```

   All checks should pass.

## First API Request

### Using curl

```bash
# Health check
curl http://localhost:8000/health

# List agents
curl http://localhost:8000/agents

# View OpenAPI schema
curl http://localhost:8000/openapi.json
```

### Using httpie

```bash
# Install httpie
pip install httpie

# Make requests
http :8000/health
http :8000/agents
```

### Using Python

```python
import requests

# Health check
response = requests.get("http://localhost:8000/health")
print(response.json())

# List agents
response = requests.get("http://localhost:8000/agents")
print(response.json())
```

## Phoenix UI Walkthrough

After making some API requests, explore Phoenix:

1. **Navigate to Phoenix**: http://localhost:6006

2. **View Traces Tab**:
   - See all HTTP requests
   - Click on a trace to see details
   - View timing breakdown
   - Inspect request/response data

3. **Explore Projects**:
   - Default project: `agentenv-api`
   - Filter traces by time range
   - Search traces by attributes

4. **Review Metrics** (if enabled):
   - Request latency
   - Error rates
   - Throughput

## Next Steps

Now that you're set up, you can:

1. **Explore the API**
   - Read endpoint descriptions in Swagger UI
   - Try the interactive API docs at http://localhost:8000/docs

2. **Review the Code**
   - Check out `app/py/agentenv-api/src/agentenv_api/`
   - Read through the router implementations
   - Understand the package structure

3. **Add a Feature**
   - Create a new router in `agentenv-api/src/agentenv_api/routers/`
   - Write tests in `agentenv-api/tests/`
   - Follow the [Development Guide](development.md)

4. **Run Tests**
   ```bash
   make test
   ./scripts/test.sh
   ```

5. **Check Code Quality**
   ```bash
   make lint
   ./scripts/lint.sh
   ```

6. **Read Documentation**
   - [Development Guide](development.md) - Workflows and best practices
   - [Observability Guide](observability.md) - Phoenix tracing details

## Troubleshooting

### uv sync fails

**Problem**: `uv sync` returns errors about missing packages or incompatible versions.

**Solution**:
```bash
# Clean cache and retry
rm -rf .venv uv.lock
uv sync
```

### Docker containers won't start

**Problem**: `make docker-up` fails with port conflicts.

**Solution**:
```bash
# Check what's using the ports
lsof -i :6006  # Phoenix UI
lsof -i :4317  # OTLP gRPC
lsof -i :5432  # PostgreSQL

# Stop conflicting services or change ports in docker-compose.yml
```

### Phoenix UI shows 502 Bad Gateway

**Problem**: Phoenix UI is not accessible.

**Solution**:
```bash
# Check container status
docker compose ps

# View Phoenix logs
docker compose logs phoenix

# Restart Phoenix
make docker-down
make docker-up
```

### FastAPI server won't start

**Problem**: `make dev` fails to start the server.

**Solution**:
```bash
# Check if port 8000 is in use
lsof -i :8000

# Try starting on different port
uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py --port 8001
```

### Tests fail with import errors

**Problem**: Tests fail with `ModuleNotFoundError`.

**Solution**:
```bash
# Ensure packages are installed in editable mode
uv sync

# Verify installation
uv pip list | grep agentenv
```

### Environment variables not loaded

**Problem**: Application can't find configuration.

**Solution**:
```bash
# Ensure .env file exists
test -f .env || cp .env.example .env

# Check file contents
cat .env

# Restart dev server to pick up changes
# (Ctrl+C and `make dev` again)
```

### Permission denied on scripts

**Problem**: Scripts fail with permission errors.

**Solution**:
```bash
# Make all scripts executable
chmod +x scripts/*.sh

# Or individually
chmod +x scripts/dev.sh
```

## Getting Help

If you encounter issues not covered here:

1. Check the [Development Guide](development.md) for workflow details
2. Review error logs: `docker compose logs phoenix`
3. Search existing GitHub issues
4. Create a new issue with:
   - Error message
   - Steps to reproduce
   - Output of `make validate`
   - Your OS and tool versions

## Summary

You now have a fully functional AgentEnv workspace with:

- ✅ FastAPI server running with hot reload
- ✅ Phoenix observability collecting traces
- ✅ All tests passing
- ✅ Development tools configured

Head to the [Development Guide](development.md) to learn about the development workflow!
