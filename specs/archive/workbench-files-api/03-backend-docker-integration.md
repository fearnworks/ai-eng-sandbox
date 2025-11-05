---
title: "Feature: Phase 3 - Workbench Backend Docker Integration"
description: "Registered the workbench router, mounted documentation volumes into the API container, and validated live updates through Docker."
type: "feature-spec"
tags: ["workbench", "docker", "fastapi", "volumes", "devops", "observability"]
category: "workbench"
subcategory: "deployment"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/workbench-files-api/02-backend-api-endpoints.md"
phases: 1
---
# Phase 3: Backend Docker Integration

## Phase Description
Integrate the workbench files API into the main FastAPI application and Docker infrastructure. This phase registers the router in main.py, adds Docker volume mounts for `.claude/` and `specs/` directories, and validates the API is accessible through Docker with live file updates.

## Phase Dependencies
Phase 2 (requires functional API endpoints)

## Phase Goals
- Register workbench router in main.py with proper prefix and tags
- Add volume mounts to docker-compose.yml for `.claude/` and `specs/` directories
- Configure read-only (`:ro`) mounts for security
- Ensure /app/workbench/ directory structure exists in container
- Test live file updates are reflected immediately through volume mounts
- Verify API is accessible via Docker and appears in OpenAPI documentation

## Relevant Files

### Files to Modify
- `app/py/agentenv-api/src/agentenv_api/main.py` - Register workbench router
- `docker-compose.yml` - Add volume mounts for workbench directories

### Files to Verify
- `app/py/agentenv-api/Dockerfile` - May need workbench directory creation (check if needed)

## Step by Step Tasks

### 1. Register Workbench Router in Main Application
Update `app/py/agentenv-api/src/agentenv_api/main.py`:

Find the section where routers are included (after health and agents routers):
```python
# Add import at top of file
from agentenv_api.routers import agents, health, workbench

# Add router registration (after existing routers)
app.include_router(health.router, prefix="/health", tags=["health"])
app.include_router(agents.router, prefix="/agents", tags=["agents"])
app.include_router(workbench.router, prefix="/workbench-files", tags=["workbench"])
```

Verify the router registration follows the existing pattern with proper prefix and tags.

### 2. Update Docker Compose Configuration
Update `docker-compose.yml` to add volume mounts for the `agentenv-api` service:

Find the `agentenv-api` service volumes section and add the workbench mounts:
```yaml
services:
  agentenv-api:
    build:
      context: .
      dockerfile: app/py/agentenv-api/Dockerfile
    container_name: agentenv-api
    ports:
      - "8000:8000"
    environment:
      PHOENIX_ENDPOINT: http://phoenix:6006
      ENVIRONMENT: ${ENVIRONMENT:-dev}
      LOG_LEVEL: ${LOG_LEVEL:-INFO}
      APP_NAME: AgentEnv
    env_file:
      - .env
    depends_on:
      phoenix:
        condition: service_healthy
    networks:
      - agentenv-network
    restart: unless-stopped
    volumes:
      # Mount source code for development hot-reload (existing)
      - ./app/py/agentenv-api/src:/app/src:ro
      - ./app/py/agentenv-core/src:/app/core-src:ro
      # Mount workbench directories for file access (NEW)
      - ./.claude:/app/workbench/.claude:ro
      - ./specs:/app/workbench/specs:ro
```

**Key points**:
- Mount `./.claude` to `/app/workbench/.claude` (matches WORKBENCH_BASE_PATH)
- Mount `./specs` to `/app/workbench/specs`
- Use `:ro` (read-only) flag for security
- Mounts are relative to workspace root (where docker-compose.yml lives)

### 3. Verify Dockerfile Configuration
Check `app/py/agentenv-api/Dockerfile` to ensure `/app/workbench/` directory exists.

If the directory doesn't exist, add to Dockerfile (in runtime stage, before CMD):
```dockerfile
# Ensure workbench directory exists
RUN mkdir -p /app/workbench
```

This is likely not needed as Docker will create mount points automatically, but verify the container starts successfully.

### 4. Build and Start Docker Services
```bash
# Rebuild the agentenv-api service with changes
docker compose build agentenv-api

# Start all services
docker compose up -d

# Check that agentenv-api started successfully
docker compose ps agentenv-api

# View logs to ensure no startup errors
docker compose logs agentenv-api --tail=50
```

### 5. Test Volume Mounts are Working
Verify the volume mounts are accessible inside the container:
```bash
# Check .claude directory is mounted
docker compose exec agentenv-api ls -la /app/workbench/.claude

# Check specs directory is mounted
docker compose exec agentenv-api ls -la /app/workbench/specs

# Verify read-only mounts (this should fail)
docker compose exec agentenv-api touch /app/workbench/.claude/test.txt
# Expected: "Read-only file system" error
```

### 6. Test API Endpoints Through Docker
```bash
# Test root endpoint
curl -s http://localhost:8000/workbench-files/ | python -m json.tool

# Test browse endpoint for .claude
curl -s "http://localhost:8000/workbench-files/browse?path=.claude" | python -m json.tool

# Test browse endpoint for specs
curl -s "http://localhost:8000/workbench-files/browse?path=specs" | python -m json.tool

# Test content endpoint (find a file first, then retrieve)
curl -s "http://localhost:8000/workbench-files/content?path=.claude/README.md"

# Test security - should reject
curl -s "http://localhost:8000/workbench-files/content?path=../../../etc/passwd" | python -m json.tool
```

### 7. Test Live File Updates
Verify that changes to mounted files are reflected immediately:
```bash
# Get initial content
curl -s "http://localhost:8000/workbench-files/content?path=.claude/README.md" > /tmp/before.txt

# Modify the file on the host
echo "# Test Update" >> .claude/README.md

# Get content again (should show the change immediately)
curl -s "http://localhost:8000/workbench-files/content?path=.claude/README.md" > /tmp/after.txt

# Compare files (should be different)
diff /tmp/before.txt /tmp/after.txt

# Revert the change
git checkout .claude/README.md
```

### 8. Verify OpenAPI Documentation
```bash
# Check OpenAPI schema includes workbench endpoints
curl -s http://localhost:8000/openapi.json | python -m json.tool | grep -A 5 workbench

# Visit Swagger UI in browser
# Open: http://localhost:8000/docs
# Verify "workbench" tag appears
# Test each endpoint interactively
```

### 9. Run Full Test Suite
Ensure no regressions were introduced:
```bash
# Stop services first (tests may use the same port)
docker compose down

# Run backend tests outside Docker
cd app/py/agentenv-api && uv run pytest -v

# Restart services
docker compose up -d

# Wait for services to be healthy
sleep 10

# Test again via Docker
curl http://localhost:8000/health/
curl http://localhost:8000/workbench-files/
```

### 10. Test CORS Configuration (if applicable)
If the frontend will access these endpoints, verify CORS is configured:
```bash
# Test preflight request
curl -X OPTIONS http://localhost:8000/workbench-files/ \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: GET" \
  -v

# Should return CORS headers if middleware is configured
```

## Testing Strategy

### Docker Integration Tests
- **Volume Mounts**: Verify directories are accessible inside container
- **Read-Only Enforcement**: Confirm writes are blocked
- **API Accessibility**: Test endpoints through Docker ports
- **Live Updates**: Verify file changes reflect immediately
- **Service Health**: Ensure service starts and stays healthy

### Endpoint Verification
- Test all three endpoints through Docker
- Verify error handling works in containerized environment
- Check OpenAPI schema generation includes new endpoints
- Test Swagger UI functionality

### Regression Testing
- Verify existing endpoints still work (health, agents)
- Confirm other services (Phoenix, DB) still accessible
- Check service dependencies are correct

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.

```bash
# Rebuild and start services
docker compose build agentenv-api
docker compose up -d

# Wait for services to be healthy
sleep 15

# Check service status
docker compose ps

# Verify volume mounts
docker compose exec agentenv-api ls -la /app/workbench/.claude
docker compose exec agentenv-api ls -la /app/workbench/specs

# Test read-only enforcement (should fail)
docker compose exec agentenv-api touch /app/workbench/.claude/test.txt 2>&1 | grep -i "read-only"

# Test API endpoints
curl -f http://localhost:8000/health/ || echo "Health check failed"
curl -f http://localhost:8000/workbench-files/ || echo "Workbench root failed"
curl -f "http://localhost:8000/workbench-files/browse?path=.claude" || echo "Browse failed"

# Verify OpenAPI includes workbench
curl -s http://localhost:8000/openapi.json | grep -q "workbench-files" && echo "OpenAPI: OK" || echo "OpenAPI: MISSING"

# Check logs for errors
docker compose logs agentenv-api --tail=100 | grep -i error

# Run backend tests (stop services first to free port)
docker compose stop agentenv-api
cd app/py/agentenv-api && uv run pytest -v
docker compose start agentenv-api

# Manual test: Visit http://localhost:8000/docs and test endpoints
```

## Success Criteria
- [ ] Workbench router registered in main.py with `/workbench-files` prefix
- [ ] Volume mounts added to docker-compose.yml for `.claude` and `specs`
- [ ] Mounts configured as read-only (`:ro` flag)
- [ ] Docker services build and start successfully
- [ ] Volume mounts accessible inside container at `/app/workbench/`
- [ ] Read-only enforcement works (write attempts fail)
- [ ] All three workbench endpoints accessible via `http://localhost:8000`
- [ ] OpenAPI schema includes workbench endpoints
- [ ] Swagger UI shows workbench tag with all endpoints
- [ ] Live file updates reflected immediately through volume mounts
- [ ] All backend tests pass (zero regressions)
- [ ] Service stays healthy after restart
- [ ] Logs show no errors related to workbench endpoints

## Notes

### Volume Mount Path Structure
The volume mounts create this structure in the container:
```
/app/
├── src/                      # agentenv-api source (hot-reload)
├── core-src/                 # agentenv-core source (hot-reload)
└── workbench/               # Workbench files (read-only)
    ├── .claude/             # Claude configuration and references
    │   ├── README.md
    │   ├── commands/
    │   ├── references/
    │   └── ...
    └── specs/               # Project specifications
        ├── workbench-files-api/
        └── ...
```

This matches the `WORKBENCH_BASE_PATH = "/app/workbench"` constant in `workbench.py`.

### Read-Only Mounts
The `:ro` flag is critical for security:
- Prevents accidental writes from the API
- Protects host filesystem from container processes
- Ensures `.claude/` configuration can't be modified
- Follows principle of least privilege

### Hot-Reload vs Read-Only
- **Source code mounts** (src/, core-src/): Read-only but support hot-reload for development
- **Workbench mounts**: Read-only, content-only (no code execution)

### Docker Compose Context
All relative paths in docker-compose.yml are relative to the directory containing the file (workspace root), so:
- `./.claude` → `/ai-eng-sandbox/.claude`
- `./specs` → `/ai-eng-sandbox/specs`

### Testing Live Updates
The live update test is crucial to verify volume mounts work correctly. Changes should be visible immediately without restarting the container.

### CORS Configuration
If CORS isn't already configured in main.py, it may be needed for frontend access. Check if CORSMiddleware is already added. If not, this can be addressed in Phase 6.

### Service Health
The agentenv-api service has a health check configured:
```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:6006"]
```

Verify this still works with the router changes.

### Next Phase
Phase 4 will build the TypeScript frontend foundation with Zod schemas, API client methods, and TanStack Query hooks to consume these endpoints.

---

## Implementation Resolution

**Implementation Completed**: 2025-11-02

### Actual Implementation Details

Successfully integrated workbench files API into Docker infrastructure with all validation tests passing.

#### main.py Changes (app/py/agentenv-api/src/agentenv_api/main.py)
1. **Added Imports**:
   - `from fastapi.middleware.cors import CORSMiddleware`
   - `from agentenv_api.routers import agents, health, workbench`

2. **CORS Configuration** (proactive for Phase 4+):
   ```python
   app.add_middleware(
       CORSMiddleware,
       allow_origins=["http://localhost:5173", "http://localhost:3000"],
       allow_credentials=True,
       allow_methods=["*"],
       allow_headers=["*"],
   )
   ```

3. **Router Registration**:
   ```python
   app.include_router(workbench.router, prefix="/workbench-files", tags=["workbench"])
   ```

#### docker-compose.yml Changes
Added workbench volume mounts to `agentenv-api` service:
```yaml
volumes:
  - ./app/py/agentenv-api/src:/app/src
  - ./app/py/agentenv-core/src:/app/core-src
  # Mount workbench directories for file access
  - ./.claude:/app/workbench/.claude:ro
  - ./specs:/app/workbench/specs:ro
```

### Key Deviations from Spec

1. **CORS Added Proactively**: Implemented CORS middleware configuration in Phase 3 (requested by user) instead of waiting for Phase 6, enabling immediate frontend integration.

2. **Source Mount Configuration**: Kept existing source code mounts as read-write (no `:ro` flag) to preserve hot-reload functionality for development. Only workbench mounts are read-only.

3. **Dockerfile Changes**: No changes needed - Docker automatically creates mount point directories when volumes are mounted.

### Validation Results

#### Volume Mounts
- ✅ `.claude` directory accessible at `/app/workbench/.claude` in container
- ✅ `specs` directory accessible at `/app/workbench/specs` in container
- ✅ Read-only enforcement working (write attempts fail with "Read-only file system")
- ✅ Live file updates reflected immediately through volume mounts

#### API Endpoints
- ✅ `GET /workbench-files/` returns `.claude` (82 files, 1,004,350 bytes) and `specs` (37 files, 787,716 bytes)
- ✅ `GET /workbench-files/browse?path=.claude` lists directories and files with metadata
- ✅ `GET /workbench-files/content?path=.claude/settings.local.json` returns file content with proper MIME type

#### OpenAPI Documentation
- ✅ All three workbench endpoints appear in OpenAPI schema at `/openapi.json`
- ✅ Swagger UI accessible at http://localhost:8000/docs with "workbench" tag
- ✅ Endpoint descriptions, parameters, and response models properly documented

#### CORS Configuration
- ✅ Preflight OPTIONS requests return proper CORS headers
- ✅ `access-control-allow-origin: http://localhost:5173` configured
- ✅ `access-control-allow-credentials: true` enabled
- ✅ All methods allowed for workbench endpoints

#### Testing
- ✅ All 25 backend tests passing (no regressions)
- ✅ Docker service starts successfully and stays healthy
- ✅ No errors in container logs related to workbench endpoints

### Files Modified
- `app/py/agentenv-api/src/agentenv_api/main.py`: +7 lines (imports, CORS, router registration)
- `docker-compose.yml`: +2 lines (workbench volume mounts)

### Success Criteria Status
- ✅ Workbench router registered in main.py with `/workbench-files` prefix
- ✅ Volume mounts added for `.claude` and `specs` with `:ro` flag
- ✅ Docker services build and start successfully
- ✅ Volume mounts accessible inside container at `/app/workbench/`
- ✅ Read-only enforcement works (write attempts fail)
- ✅ All three workbench endpoints accessible via http://localhost:8000
- ✅ OpenAPI schema includes workbench endpoints
- ✅ Swagger UI shows workbench tag with all endpoints
- ✅ Live file updates reflected immediately through volume mounts
- ✅ All backend tests pass (zero regressions)
- ✅ Service stays healthy after restart
- ✅ Logs show no errors related to workbench endpoints
- ✅ CORS configured for frontend access (bonus - ahead of schedule)
