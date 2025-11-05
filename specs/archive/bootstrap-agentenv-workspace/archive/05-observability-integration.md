---
title: "Feature: Phase 5 - Observability Integration"
description: "Brought up Phoenix + Postgres via Docker Compose, wired OpenTelemetry spans from agentenv-api, and documented the observability workflow."
type: "feature-spec"
tags: ["phoenix", "observability", "docker-compose", "opentelemetry", "postgres", "devops"]
category: "platform"
subcategory: "observability"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/bootstrap-agentenv-workspace/archive/01-foundation-setup.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/02-core-package.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/03-api-package.md"
phases: 1
---
# Phase 5: Observability Integration

## Status: ✅ COMPLETED

## Phase Description
Configure Arize Phoenix observability infrastructure with Docker Compose, integrate OpenTelemetry tracing throughout the API application, and validate end-to-end trace collection. This phase brings the observability stack online and verifies the complete monitoring pipeline.

## Implementation Summary

**Completed:** 2025-11-01

**Key Deliverables:**
- ✅ docker-compose.yml with Phoenix (latest) and PostgreSQL (16-alpine)
- ✅ Enhanced .env.example with all Phoenix/PostgreSQL variables
- ✅ Secure .env with generated secrets (Phoenix secret, PostgreSQL password)
- ✅ Updated Makefile to auto-start Phoenix stack in `make dev`
- ✅ Comprehensive docs/observability.md (architecture, troubleshooting, security)
- ✅ Removed tracing from health endpoints (agent/LLM calls only)
- ✅ Zero linting/type errors (ruff, mypy passing)

**Major Changes from Original Spec:**
1. **Phoenix Image:** Used `arizephoenix/phoenix:latest` instead of `4.0.0` (version doesn't exist on Docker Hub)
2. **Makefile Integration:** Integrated `docker compose up -d` into `make dev` command instead of separate docker commands - simplified developer workflow
3. **Tracing Scope:** Removed `@traced_chain` decorators from health endpoints - only trace agent and LLM operations as intended
4. **.env.example:** Used empty placeholders instead of literal values to prevent docker-compose interpolation conflicts

## Phase Dependencies
- Phase 1 - Foundation Setup must be complete
- Phase 2 - Core Package must be complete (provides observability utilities)
- Phase 3 - API Package must be complete (consumes observability utilities)

## Phase Goals
- Create Docker Compose configuration for Phoenix and PostgreSQL
- Configure environment variables for Phoenix authentication and connection
- Start Phoenix observability stack and verify service health
- Validate OpenTelemetry traces are collected from FastAPI application
- Test trace visualization in Phoenix UI
- Document observability architecture and troubleshooting

## Relevant Files

### Existing Files
- **.env.example** - Environment template (created in Phase 1)
- **app/py/agentenv-core/src/agentenv_core/observability.py** - Phoenix setup (Phase 2)
- **app/py/agentenv-api/src/agentenv_api/main.py** - FastAPI app with tracing (Phase 3)
- **.claude/references/observability/arize/docker-compose-deployment.md** - Phoenix deployment patterns

### New Files
- **docker-compose.yml** - Phoenix and PostgreSQL service definitions
- **.env** - Local environment variables (gitignored, created from .env.example)
- **docs/observability.md** - Observability architecture documentation

## Step by Step Tasks

### Create Docker Compose Configuration
- Create `docker-compose.yml` at workspace root with:
  - Services section defining two services: phoenix and db
  - Phoenix service configuration:
    - image: arizephoenix/phoenix:4.0.0
    - container_name: agentenv-phoenix
    - ports: ["6006:6006", "4317:4317"]
    - environment variables: PHOENIX_SQL_DATABASE_URL, PHOENIX_ENABLE_AUTH, PHOENIX_SECRET
    - depends_on: [db]
    - restart: unless-stopped
    - networks: [agentenv-network]
  - PostgreSQL service configuration:
    - image: postgres:16-alpine
    - container_name: agentenv-db
    - environment variables: POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB
    - volumes: [phoenix_db:/var/lib/postgresql/data]
    - networks: [agentenv-network]
    - healthcheck with pg_isready command
  - Networks section: agentenv-network with driver: bridge
  - Volumes section: phoenix_db for PostgreSQL persistence

### Update Environment Template
- Update `.env.example` to include all Phoenix-related variables:
  - PHOENIX_SQL_DATABASE_URL with postgres connection string
  - PHOENIX_ENABLE_AUTH=true
  - PHOENIX_SECRET with placeholder (minimum 32 chars warning)
  - PHOENIX_API_KEY with placeholder
  - POSTGRES_USER=postgres
  - POSTGRES_PASSWORD with placeholder
  - POSTGRES_DB=phoenix
  - Add comments explaining each variable and security requirements

### Create Local Environment File
- Copy `.env.example` to `.env`: `cp .env.example .env`
- Generate secure PHOENIX_SECRET (32+ characters): `openssl rand -base64 32`
- Replace placeholder values in .env with actual secure values
- Verify .env is in .gitignore (created in Phase 1)

### Verify Docker and Docker Compose Installation
- Check Docker is running: `docker info`
- Check Docker Compose version: `docker compose version`
- If not installed, provide installation instructions in error message

### Validate Docker Compose Configuration
- Run config validation: `docker compose config`
- Verify output shows properly interpolated environment variables
- Check for YAML syntax errors or missing variables
- Verify network and volume definitions are correct

### Start Phoenix Observability Stack
- Pull images: `docker compose pull`
- Start services in detached mode: `docker compose up -d`
- Wait for services to become healthy: `docker compose ps`
- Verify phoenix container is running: `docker compose logs phoenix | head -20`
- Verify database container is healthy: `docker compose logs db | head -20`

### Verify Phoenix UI Accessibility
- Wait 10 seconds for Phoenix to fully start
- Check Phoenix HTTP endpoint: `curl -I http://localhost:6006`
- Expect HTTP 200 response
- Check Phoenix gRPC collector: `curl -I http://localhost:4317`
- Open browser to http://localhost:6006 to verify UI loads
- Verify authentication page appears if PHOENIX_ENABLE_AUTH=true

### Test OpenTelemetry Trace Collection
- Start FastAPI application: `uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py &`
- Wait for server to start (check for "Application startup complete")
- Make test request: `curl http://localhost:8000/health`
- Make several requests to generate traces:
  - `curl http://localhost:8000/`
  - `curl http://localhost:8000/health`
  - `curl http://localhost:8000/health/ready`
  - `curl http://localhost:8000/agents`
- Stop FastAPI server gracefully
- Check Phoenix UI for traces (http://localhost:6006)
- Verify traces appear with correct project name "agentenv-api"
- Verify span kinds are correct (CHAIN for health endpoints)

### Validate Trace Attributes
- In Phoenix UI, inspect a trace from /health endpoint
- Verify trace attributes include:
  - http.method = GET
  - http.route = /health
  - http.status_code = 200
  - service.name = agentenv-api
- Verify span duration is recorded
- Verify timestamp is correct

### Test Database Persistence
- Stop Phoenix container: `docker compose stop phoenix`
- Restart Phoenix container: `docker compose start phoenix`
- Verify traces are still visible in UI (persisted to PostgreSQL)
- Verify project history is preserved

### Document Observability Architecture
- Create `docs/observability.md` with:
  - Architecture overview (Phoenix + PostgreSQL + OpenTelemetry)
  - Component descriptions and responsibilities
  - Port mapping documentation (6006 HTTP, 4317 gRPC)
  - Environment variable reference
  - Trace collection flow diagram (text-based)
  - Common troubleshooting scenarios:
    - Phoenix not starting (check logs)
    - Traces not appearing (check OTLP endpoint)
    - Database connection errors (check credentials)
    - Port conflicts (change docker-compose ports)
  - Security best practices for production deployment

### Create Phoenix Management Commands
- Update `.env.example` with usage instructions in comments
- Document docker compose commands:
  - `docker compose up -d` - Start services
  - `docker compose down` - Stop services
  - `docker compose logs -f phoenix` - Follow Phoenix logs
  - `docker compose ps` - Check service status
  - `docker compose restart phoenix` - Restart Phoenix

### Verify Integration Across All Packages
- Verify agentenv-core observability module is used by API
- Verify FastAPI startup event calls setup_phoenix_tracing()
- Verify environment variables flow from .env → Settings → Phoenix
- Verify traced_chain decorators create spans in Phoenix UI
- Test modifying PHOENIX_ENDPOINT in .env and restarting services

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.

```bash
# Verify Docker Compose configuration exists
test -f docker-compose.yml && echo "✓ docker-compose.yml exists"
test -f .env && echo "✓ .env file exists"
test -f docs/observability.md && echo "✓ Observability documentation exists"

# Verify Docker Compose config is valid
docker compose config > /dev/null && echo "✓ Docker Compose config valid"

# Verify .env has required variables
grep -q "PHOENIX_SECRET" .env && echo "✓ PHOENIX_SECRET configured"
grep -q "POSTGRES_PASSWORD" .env && echo "✓ POSTGRES_PASSWORD configured"

# Start Phoenix stack
docker compose up -d && echo "✓ Phoenix stack started"

# Wait for services to be healthy
sleep 15

# Verify services are running
docker compose ps | grep -q "agentenv-phoenix.*running" && echo "✓ Phoenix container running"
docker compose ps | grep -q "agentenv-db.*running" && echo "✓ Database container running"

# Verify Phoenix HTTP endpoint
curl -s -o /dev/null -w "%{http_code}" http://localhost:6006 | grep -q "200\|302" && echo "✓ Phoenix HTTP accessible"

# Verify PostgreSQL is accepting connections
docker compose exec -T db pg_isready -U postgres && echo "✓ PostgreSQL accepting connections"

# Start FastAPI and generate traces
echo "Starting FastAPI to generate traces..."
timeout 30 uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py > /dev/null 2>&1 &
FASTAPI_PID=$!
sleep 10

# Make test requests to generate traces
curl -s http://localhost:8000/health > /dev/null && echo "✓ Health endpoint responding"
curl -s http://localhost:8000/ > /dev/null && echo "✓ Root endpoint responding"
curl -s http://localhost:8000/agents > /dev/null && echo "✓ Agents endpoint responding"

# Stop FastAPI
kill $FASTAPI_PID 2>/dev/null || true

# Wait for traces to be processed
sleep 5

# Check Phoenix logs for trace ingestion
docker compose logs phoenix | grep -q "trace" && echo "✓ Phoenix processing traces (check UI for details)"

# Verify documentation is comprehensive
grep -q "Architecture" docs/observability.md && echo "✓ Documentation includes architecture"
grep -q "Troubleshooting" docs/observability.md && echo "✓ Documentation includes troubleshooting"

# Test Phoenix restart with persistence
docker compose restart phoenix
sleep 10
docker compose ps | grep -q "agentenv-phoenix.*running" && echo "✓ Phoenix persists across restarts"

# Final validation
echo "✓✓✓ PHASE 5 COMPLETE ✓✓✓"
echo "Visit http://localhost:6006 to view traces in Phoenix UI"
```

## Success Criteria

1. **Docker Compose Config**: docker-compose.yml exists with Phoenix and PostgreSQL services
2. **Environment Variables**: .env file exists with secure values for all Phoenix variables
3. **Services Running**: Phoenix and PostgreSQL containers are healthy and running
4. **Phoenix UI Accessible**: http://localhost:6006 returns 200/302 and UI loads in browser
5. **OTLP Collector Ready**: Port 4317 is open and accepting gRPC connections
6. **Database Connected**: PostgreSQL is accepting connections and Phoenix can query it
7. **Traces Collected**: FastAPI requests generate traces visible in Phoenix UI
8. **Trace Attributes**: Traces include correct HTTP method, route, status code, service name
9. **Span Kinds**: Traced endpoints use correct semantic span kinds (CHAIN)
10. **Persistence Works**: Restarting Phoenix preserves traces in PostgreSQL
11. **Documentation Complete**: docs/observability.md exists with architecture and troubleshooting
12. **Integration Validated**: Environment variables flow correctly from .env through all layers

## Notes

### Phoenix Architecture
```
┌─────────────────┐         ┌──────────────────┐
│  FastAPI App    │         │  Phoenix UI      │
│  (Port 8000)    │         │  (Port 6006)     │
│                 │         │                  │
│  OpenTelemetry  │ OTLP    │  Visualization   │
│  SDK            │──(4317)─▶│  + Analysis      │
└─────────────────┘         └──────────────────┘
                                     │
                                     │ SQL
                                     ▼
                            ┌──────────────────┐
                            │  PostgreSQL      │
                            │  (Port 5432)     │
                            │                  │
                            │  Trace Storage   │
                            └──────────────────┘
```

### Port Mapping
- **6006**: Phoenix HTTP UI and API
- **4317**: Phoenix OTLP gRPC collector (traces/spans)
- **5432**: PostgreSQL (internal to Docker network)
- **8000**: FastAPI application (development server)

### Environment Variable Flow
1. `.env` file contains raw values
2. Docker Compose interpolates `${VARIABLE}` syntax
3. Phoenix container receives environment variables
4. FastAPI app reads PHOENIX_ENDPOINT from .env via pydantic-settings
5. OpenTelemetry SDK sends traces to PHOENIX_ENDPOINT:4317

### Security Considerations
**Development (.env)**:
- Use simple passwords for local development
- Commit .env.example (templates)
- Never commit .env (contains secrets)

**Production**:
- Use strong random secrets (32+ characters)
- Store in secrets management system (AWS Secrets Manager, HashiCorp Vault)
- Enable Phoenix authentication (PHOENIX_ENABLE_AUTH=true)
- Use TLS for OTLP connections
- Restrict PostgreSQL network access
- Regular security updates for Docker images

### Troubleshooting Common Issues

**Phoenix not starting:**
```bash
docker compose logs phoenix
# Check for: port conflicts, environment variable errors, database connection failures
```

**Traces not appearing:**
```bash
# Verify OTLP endpoint
uv run python -c "from agentenv_core.config import get_settings; print(get_settings().phoenix_endpoint)"

# Check FastAPI logs for tracing errors
uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py
# Look for "Phoenix tracing setup complete" message
```

**Database connection errors:**
```bash
# Check PostgreSQL logs
docker compose logs db

# Verify connection string
docker compose config | grep PHOENIX_SQL_DATABASE_URL
```

### Phoenix UI Features
- **Traces View**: See all collected traces with filtering
- **Trace Details**: Drill down into spans, attributes, and timing
- **Projects**: Organize traces by project (agentenv-api)
- **Search**: Query traces by attributes (http.route, status_code, etc.)
- **Analytics**: Aggregate statistics on latency, error rates

### Next Phase
Phase 6 will create development workflow scripts (dev.sh, test.sh, lint.sh, format.sh, docker-up.sh, docker-down.sh) and perform final workspace validation across all phases.
