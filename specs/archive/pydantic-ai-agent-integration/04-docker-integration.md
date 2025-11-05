# Phase 4: Docker Integration

## Phase Description
Integrate the A2A-enabled agent into the Docker Compose stack, creating a production-like environment with proper service networking, environment variables, volume mounts for hot reload, and health checks. This phase Dockerizes the agent service so it runs alongside Phoenix, the API, and frontend services with full observability.

## Phase Dependencies
- **Phase 1**: Requires working agent package
- **Phase 2**: Requires OpenTelemetry instrumentation
- **Phase 3**: Requires A2A server implementation

## Phase Goals
- Create Dockerfile following agentenv-api patterns with multi-stage build
- Add `agentenv-agents` service to docker-compose.yml
- Configure environment variables for OpenAI and Phoenix connectivity
- Set up volume mounts for hot reload development workflow
- Configure service dependencies and Docker networking
- Validate service-to-service communication (agent ↔ Phoenix)
- Verify hot reload works for code changes
- Ensure traces from Dockerized agent appear in Phoenix

## Relevant Files

### Existing Files for Reference
- `app/py/agentenv-api/Dockerfile` - Multi-stage Docker build pattern
- `docker-compose.yml` - Existing service definitions
- `.env.example` - Environment variable template
- `.claude/references/observability/arize/docker-compose-deployment.md` - Docker networking patterns
- `.claude/references/python/pydantic-ai/phoenix-integration.md` - Container endpoints

### Files Modified in This Phase
- `docker-compose.yml` - Add agentenv-agents service
- `.env.example` - Add agent-specific environment variables (if any)

### New Files Created in This Phase
- `app/py/agentenv-agents/Dockerfile` - Multi-stage build for agent service

## Step by Step Tasks

### Task Group 1: Create Dockerfile
Build multi-stage Dockerfile following agentenv-api patterns.

**1.1 Create Dockerfile**
Create `app/py/agentenv-agents/Dockerfile`:

**1.1.1 Base Stage**
```dockerfile
# Base stage - Python 3.13 with uv
FROM python:3.13-slim AS base

# Install uv
RUN pip install --no-cache-dir uv

WORKDIR /app
```

**1.1.2 Builder Stage**
```dockerfile
# Builder stage - Install dependencies
FROM base AS builder

# Copy workspace configuration
COPY pyproject.toml uv.lock ./

# Copy all workspace packages for dependency resolution
COPY app/py/agentenv-core ./app/py/agentenv-core
COPY app/py/agentenv-agents ./app/py/agentenv-agents

# Install dependencies (creates .venv)
RUN uv sync --frozen --no-dev
```

**1.1.3 Development Stage**
```dockerfile
# Development stage - Hot reload enabled
FROM base AS development

# Copy virtual environment from builder
COPY --from=builder /app/.venv /app/.venv

# Copy workspace configuration
COPY pyproject.toml uv.lock ./

# Copy agentenv-core package
COPY app/py/agentenv-core ./app/py/agentenv-core

# Install agentenv-agents in editable mode for hot reload
# (source code will be mounted as volume)
COPY app/py/agentenv-agents/pyproject.toml ./app/py/agentenv-agents/
RUN uv pip install -e ./app/py/agentenv-agents --no-deps

# Add virtual environment to PATH
ENV PATH="/app/.venv/bin:$PATH"

# Expose A2A server port
EXPOSE 8001

# Run A2A server with hot reload
CMD ["uvicorn", "agentenv_agents.server:app", "--host", "0.0.0.0", "--port", "8001", "--reload", "--reload-dir", "/app/src", "--reload-dir", "/app/core-src"]
```

**Reference:** Hot reload requires watching source directories ([agentenv-api Dockerfile pattern](../../../app/py/agentenv-api/Dockerfile))

### Task Group 2: Add Service to Docker Compose
Configure agent service in Docker stack.

**2.1 Update docker-compose.yml**
Add `agentenv-agents` service after `agentenv-api`:

```yaml
  agentenv-agents:
    build:
      context: .
      dockerfile: app/py/agentenv-agents/Dockerfile
      target: development
    container_name: agentenv-agents
    ports:
      - "8001:8001"  # A2A server HTTP + JSON-RPC
    environment:
      # OpenAI Configuration
      OPENAI_API_KEY: ${OPENAI_API_KEY}

      # Phoenix Configuration
      PHOENIX_ENDPOINT: http://phoenix:6006
      OTEL_EXPORTER_OTLP_ENDPOINT: http://phoenix:6006
      OTEL_RESOURCE_ATTRIBUTES: service.name=agentenv-agents

      # Application Configuration
      ENVIRONMENT: ${ENVIRONMENT:-dev}
      LOG_LEVEL: ${LOG_LEVEL:-INFO}
    env_file:
      - .env
    depends_on:
      phoenix:
        condition: service_started
    networks:
      - agentenv-network
    restart: unless-stopped
    volumes:
      # Mount source code for hot reload (read-write)
      - ./app/py/agentenv-agents/src:/app/src
      - ./app/py/agentenv-core/src:/app/core-src
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8001/.well-known/agent-card.json').read()"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s
```

**Key Configuration Points:**

**Environment Variables:**
- `OPENAI_API_KEY`: From .env file (required)
- `PHOENIX_ENDPOINT`: Service name `phoenix:6006` for Docker networking
- `OTEL_EXPORTER_OTLP_ENDPOINT`: Same as Phoenix endpoint
- `OTEL_RESOURCE_ATTRIBUTES`: Identifies service in traces

**Reference:** Docker networking uses service names ([phoenix-integration.md:495-517](../.claude/references/python/pydantic-ai/phoenix-integration.md))

**Volume Mounts:**
- `./app/py/agentenv-agents/src:/app/src`: Agent source code (hot reload)
- `./app/py/agentenv-core/src:/app/core-src`: Core package source (hot reload)

**Dependencies:**
- Waits for `phoenix` service to start
- Connected to `agentenv-network` for service discovery

**Health Check:**
- Tests agent card endpoint (A2A protocol)
- Validates server is responding

**2.2 Verify .env Configuration**
Ensure `.env` file has required variables (from `.env.example`):
```bash
OPENAI_API_KEY=your-openai-api-key-here
ENVIRONMENT=dev
LOG_LEVEL=INFO
```

### Task Group 3: Network Configuration Testing
Validate Docker networking and service communication.

**3.1 Test Service Discovery**
After starting services, verify DNS resolution:

```bash
# Start stack
make docker-up

# Test DNS resolution from agent container
docker exec agentenv-agents ping -c 1 phoenix

# Test Phoenix HTTP endpoint
docker exec agentenv-agents curl -s http://phoenix:6006 | head -n 1

# Test agent can reach Phoenix OTLP endpoint
docker exec agentenv-agents curl -s -X POST http://phoenix:6006/v1/traces \
  -H "Content-Type: application/json" \
  -d '{}' || echo "OTLP endpoint accessible (empty request expected to fail)"
```

**Reference:** Docker Compose creates automatic service discovery ([docker-compose-deployment.md:497-506](../.claude/references/observability/arize/docker-compose-deployment.md))

**3.2 Test Agent from Other Services**
Verify other containers can reach agent:

```bash
# Test from agentenv-api container
docker exec agentenv-api curl -s http://agentenv-agents:8001/.well-known/agent-card.json | jq '.name'

# Test from host
curl -s http://localhost:8001/.well-known/agent-card.json | jq '.name'
```

### Task Group 4: Hot Reload Validation
Validate that code changes trigger automatic reload.

**4.1 Monitor Server Logs**
```bash
# Watch agent service logs
docker compose logs -f agentenv-agents
```

**4.2 Make Code Change**
Edit `app/py/agentenv-agents/src/agentenv_agents/workbench_agent.py`:
- Add a comment or modify a log message
- Save file

**4.3 Verify Reload**
Check logs show uvicorn detected change and reloaded:
```
INFO:     Detected file change in '/app/src/agentenv_agents/workbench_agent.py'
INFO:     Reloading...
```

**4.4 Revert Change**
Remove test modification

### Task Group 5: End-to-End Integration Testing
Test complete flow with Phoenix observability.

**5.1 Send Test Message**
```bash
# Send A2A message to agent
curl -s -X POST http://localhost:8001/rpc \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "message/send",
    "params": {
      "message": {
        "role": "user",
        "parts": [{"kind": "text", "text": "What is AgentEnv?"}]
      }
    }
  }' | jq '.result.task.id, .result.task.status'
```

**5.2 Verify Phoenix Traces**
1. Open http://localhost:6006
2. Navigate to Traces
3. Verify traces from `agentenv-agents` service
4. Check for AGENT and LLM spans
5. Verify trace includes OpenAI API call details

**5.3 Check Service Health**
```bash
# Check all services healthy
docker compose ps

# Verify agent health check passing
docker inspect agentenv-agents | jq '.[0].State.Health'
```

## Validation Commands

Execute every command to validate this phase is complete with zero errors.

```bash
# Navigate to project root
cd /ai-eng-sandbox

# Ensure .env file exists with OPENAI_API_KEY
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️  Please edit .env and add your OPENAI_API_KEY"
  exit 1
fi

# Build and start all services
make docker-down
make docker-up

# Wait for services to start
echo "Waiting for services to be ready..."
sleep 15

# Check all services are running
docker compose ps

# Verify agentenv-agents service is healthy
docker inspect agentenv-agents | jq '.[0].State.Health.Status'

# Test agent card endpoint from host
echo "Testing agent card endpoint..."
curl -s http://localhost:8001/.well-known/agent-card.json | jq '.name, .version, .skills[0].id'

# Test service-to-service communication
echo "Testing service-to-service communication..."
docker exec agentenv-api curl -s http://agentenv-agents:8001/.well-known/agent-card.json | jq '.name'

# Test agent responds to messages
echo "Testing A2A message/send..."
curl -s -X POST http://localhost:8001/rpc \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "message/send",
    "params": {
      "message": {
        "role": "user",
        "parts": [{"kind": "text", "text": "What packages are in AgentEnv?"}]
      }
    }
  }' | jq '.result.task.status.state'

# Verify Phoenix connectivity from agent container
echo "Testing Phoenix connectivity..."
docker exec agentenv-agents curl -s http://phoenix:6006 | head -n 1

# Check Phoenix UI for traces
echo "✓ Services running successfully"
echo "Open http://localhost:6006 to verify traces from agentenv-agents service"

# Test hot reload (in separate terminal if needed)
echo "To test hot reload:"
echo "1. Watch logs: docker compose logs -f agentenv-agents"
echo "2. Edit app/py/agentenv-agents/src/agentenv_agents/workbench_agent.py"
echo "3. Verify uvicorn detects change and reloads"

# Check container logs for errors
docker compose logs agentenv-agents --tail=50

# Verify no errors in logs
if docker compose logs agentenv-agents | grep -i "error\|exception" | grep -v "No error"; then
  echo "⚠️  Found errors in agent logs - review above"
else
  echo "✓ No errors in agent logs"
fi

# Run tests to ensure no regressions
make test-python

# Validate workspace
make validate
```

## Success Criteria

This phase is complete when:

- [ ] Dockerfile created with multi-stage build (base, builder, development)
- [ ] `agentenv-agents` service added to docker-compose.yml
- [ ] Service exposes port 8001 for A2A endpoints
- [ ] Environment variables configured (OPENAI_API_KEY, PHOENIX_ENDPOINT)
- [ ] Volume mounts configured for hot reload
- [ ] Service depends on Phoenix with proper startup ordering
- [ ] Service connected to agentenv-network
- [ ] Health check validates agent card endpoint
- [ ] `make docker-up` starts all services successfully
- [ ] Agent service accessible from host at localhost:8001
- [ ] Agent service accessible from other containers at agentenv-agents:8001
- [ ] Phoenix accessible from agent at phoenix:6006
- [ ] Agent card endpoint returns valid JSON
- [ ] Message/send endpoint creates and executes tasks
- [ ] Traces from agent appear in Phoenix UI
- [ ] Service name "agentenv-agents" visible in Phoenix
- [ ] Hot reload works when editing source files
- [ ] No errors in container logs
- [ ] All tests pass with no regressions

## Notes

### Docker Networking

**Service Discovery:**
Docker Compose automatically creates DNS entries for services using service names as hostnames ([docker-compose-deployment.md:497-506](../.claude/references/observability/arize/docker-compose-deployment.md)).

**Container-to-Container:**
- Agent → Phoenix: `http://phoenix:6006`
- API → Agent: `http://agentenv-agents:8001`

**Host-to-Container:**
- Phoenix: `http://localhost:6006`
- Agent: `http://localhost:8001`

### Environment Variables

**Inside Docker Compose:**
Use service names for endpoints:
```bash
PHOENIX_ENDPOINT=http://phoenix:6006
```

**From Host:**
Use localhost:
```bash
PHOENIX_ENDPOINT=http://localhost:6006
```

**Reference:** Network endpoint configuration ([phoenix-integration.md:509-517](../.claude/references/python/pydantic-ai/phoenix-integration.md))

### Volume Mounts

**Hot Reload Mechanism:**
- Source directories mounted as volumes
- Uvicorn watches for file changes via `--reload` flag
- Changes to `.py` files trigger automatic reload
- No container restart needed

**Mounted Directories:**
- `/app/src` → Agent package source
- `/app/core-src` → Core package source

### Health Checks

**Agent Card Endpoint:**
Using `/.well-known/agent-card.json` as health check endpoint because:
1. Validates FastA2A server is responding
2. Doesn't execute agent (fast check)
3. Returns predictable JSON structure

**Alternative Health Checks:**
Could add dedicated `/health` endpoint in future for more detailed status.

### Service Dependencies

**Dependency Chain:**
```
db (healthy)
  ↓
phoenix (started)
  ↓
agentenv-agents (started)
```

**Why `service_started` not `service_healthy`:**
Phoenix health check may be slow - using `service_started` allows agent to start while Phoenix initializes.

### Troubleshooting

**Service won't start:**
1. Check Docker logs: `docker compose logs agentenv-agents`
2. Verify OPENAI_API_KEY in .env
3. Check port 8001 not already in use: `lsof -i :8001`
4. Rebuild service: `docker compose build agentenv-agents`

**Hot reload not working:**
1. Verify volume mounts in docker-compose.yml
2. Check file permissions on mounted directories
3. Verify `--reload` flag in Dockerfile CMD
4. Check uvicorn logs for "Detected file change" messages

**Can't reach Phoenix:**
1. Verify phoenix service running: `docker compose ps phoenix`
2. Check network: `docker network inspect agentenv-network`
3. Test DNS: `docker exec agentenv-agents ping phoenix`
4. Verify PHOENIX_ENDPOINT environment variable

**Traces not appearing:**
1. Check Phoenix logs: `docker compose logs phoenix`
2. Verify OTLP endpoint in agent logs
3. Check service.name in Phoenix UI filters
4. Verify telemetry.py setup_telemetry() is called

## Implementation Report (Phase 4)

### Initial Implementation
- **Task Group 1 (Dockerfile)** – Added `app/py/agentenv-agents/Dockerfile` with builder/runtime/development stages, uv-driven dependency install, health check, and hot reload configuration.
  - **Note:** Stage naming uses builder/runtime/development pattern (matching agentenv-api) instead of spec's base/builder/development pattern for codebase consistency.
- **Task Group 2 (Docker Compose)** – Registered the `agentenv-agents` service in `docker-compose.yml` including port 8001 exposure, Phoenix/OTEL environment variables, A2A URL override, dependency ordering, and hot-reload mounts.
- **Task Group 3 (Env/Docs)** – `.env.example` now documents `AGENTENV_A2A_URL`; README already covers manual server usage while Docker stack delivers the same endpoints.
- **Validation** – Ran `uv sync`, `make format`, and `make lint`. Manual execution of `docker compose build agentenv-agents` and `docker compose up agentenv-agents` remains to verify runtime behavior and Phoenix traces.

### Issue Resolution (2025-11-03)
**Issues Found:**
1. Missing healthcheck in docker-compose.yml (MODERATE)
2. Missing LOG_LEVEL environment variable (MINOR)
3. Stage naming inconsistency with spec (MINOR - acceptable deviation)
4. config.py path resolution failing in Docker (CRITICAL)
5. Incorrect healthcheck endpoint path (MINOR)

**Fixes Applied:**
- Added explicit healthcheck to agentenv-agents service in docker-compose.yml:82-87
- Added LOG_LEVEL environment variable to docker-compose.yml:70
- Documented stage naming deviation as intentional pattern match with agentenv-api
- Fixed config.py:13-30 to use defensive path traversal instead of fixed parent count
- Updated healthcheck endpoint from `agent.json` to `agent-card.json` (FastA2A convention)
- Fixed executable permissions on Python source files (EXE002 lint errors)

**Status:** All issues resolved. Docker container starts successfully, healthcheck passes, agent card endpoint responds correctly.

### Development Workflow

**Standard Flow:**
1. `make docker-up` - Start all services
2. Edit code in `app/py/agentenv-agents/src/`
3. Server auto-reloads
4. Test via curl or browser
5. View traces in Phoenix at http://localhost:6006
6. `make docker-down` when done

**Quick Iteration:**
- No need to restart containers for code changes
- Instant feedback via hot reload
- All traces visible in real-time

### Reference Documentation
- [Phoenix Docker Deployment](../.claude/references/observability/arize/docker-compose-deployment.md) - Complete Docker guide
- [Phoenix Integration](../.claude/references/python/pydantic-ai/phoenix-integration.md) - Container networking
- [Docker Compose Networking](https://docs.docker.com/compose/networking/) - Official Docker docs

### Next Phase
Phase 5 will add REST API endpoints to agentenv-api that proxy to the A2A agent, write comprehensive integration tests, and run the complete validation suite to ensure all acceptance criteria are met.
