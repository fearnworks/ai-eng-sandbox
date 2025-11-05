# AgentEnv Observability

This document describes the observability architecture for AgentEnv, including trace collection, storage, and visualization using Arize Phoenix and OpenTelemetry.

## Architecture Overview

AgentEnv uses **Arize Phoenix** as its observability backend with **PostgreSQL** for persistent trace storage. The system automatically instruments FastAPI endpoints and application logic using **OpenTelemetry** semantic conventions.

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

### Components

**Phoenix**: LLM observability platform providing trace visualization, analytics, and debugging capabilities.

**PostgreSQL**: Persistent database storing all traces, spans, and metadata for long-term analysis.

**OpenTelemetry SDK**: Automatic instrumentation of FastAPI application code with semantic tracing.

**Docker Compose**: Orchestrates Phoenix and PostgreSQL services with proper networking and health checks.

## Port Mapping

| Port | Service | Purpose |
|------|---------|---------|
| 6006 | Phoenix | HTTP UI and OTLP HTTP collector |
| 4317 | Phoenix | OTLP gRPC collector (traces/spans) |
| 5432 | PostgreSQL | Database (internal to Docker network) |
| 8000 | FastAPI | Application development server |

## Environment Variables

All configuration is managed through `.env` file (gitignored). See `.env.example` for template.

### Phoenix Configuration

| Variable | Description | Example |
|----------|-------------|---------|
| `PHOENIX_ENDPOINT` | Phoenix HTTP endpoint for OTLP | `http://localhost:6006` |
| `PHOENIX_API_KEY` | API key for authentication | (optional for local dev) |
| `PHOENIX_ENABLE_AUTH` | Enable Phoenix authentication | `true` (recommended) |
| `PHOENIX_SECRET` | Secret key for Phoenix (32+ chars) | Generate: `openssl rand -base64 32` |

### PostgreSQL Configuration

| Variable | Description | Example |
|----------|-------------|---------|
| `POSTGRES_USER` | PostgreSQL username | `postgres` |
| `POSTGRES_PASSWORD` | PostgreSQL password | (secure random string) |
| `POSTGRES_DB` | Database name | `phoenix` |
| `PHOENIX_SQL_DATABASE_URL` | Full connection string | `postgresql://postgres:{password}@db:5432/phoenix` |

## Quick Start

The observability stack is automatically started when you run the development server:

```bash
make dev
```

This command:
1. Starts Phoenix and PostgreSQL containers via `docker compose up -d`
2. Waits for services to become healthy
3. Launches FastAPI development server
4. Automatically instruments all endpoints for tracing

**Access Phoenix UI**: http://localhost:6006  
**In-app shortcut**: Click the Phoenix UI button in the AppBar to open it in a new tab when the endpoint is configured.

## Trace Collection Flow

1. **Request arrives** at a FastAPI endpoint (e.g., `GET /health`)
2. **Framework auto-instrumentation** (Starlette/FastAPI middleware) records a server span
3. **Span enriched** with standard HTTP attributes by the OpenTelemetry SDK
4. **Span exported** to Phoenix OTLP endpoint (localhost:4317)
5. **Phoenix processes** span and stores in PostgreSQL
6. **UI displays** trace with full context and timing

## Semantic Span Kinds

AgentEnv uses OpenInference semantic conventions for AI/LLM observability when instrumenting agent workflows. HTTP request spans come exclusively from auto-instrumentation.

| Decorator | Span Kind | Use Case | Example |
|-----------|-----------|----------|---------|
| `@traced_chain` | CHAIN | Agent orchestration entry points | Workbench agent controller |
| `@traced_tool` | TOOL | External function/API calls | Weather API, calculator |
| `@traced_agent` | AGENT | Multi-step reasoning | Agent orchestration loops |

All decorators work with both sync and async functions automatically. Apply them only to GenAI logic so Phoenix receives spans that follow the GenAI conventions, and rely on auto-instrumentation for HTTP or infrastructure work.

## Adding Observability to New Code

Observability for incoming requests is automatic; use the decorators from `agentenv_core.observability` only inside agent workflows that need GenAI span kinds:

```python
from agentenv_core.observability import traced_chain, traced_tool, traced_agent

@traced_chain
async def coordinate_workflow(query: str) -> str:
    """High-level orchestration traced with CHAIN span kind."""
    context = gather_context(query)
    return await run_agent(context)

@traced_tool
def gather_context(query: str) -> str:
    """External calls traced as TOOL spans."""
    response = requests.get("https://api.example.com/data", params={"q": query}, timeout=10)
    response.raise_for_status()
    payload = response.json()
    return payload.get("summary", "")

@traced_agent
async def run_agent(query: str):
    """Agent workflows traced as AGENT spans."""
    # Multi-step reasoning logic
    return response
```

No configuration needed - traces appear automatically in Phoenix UI.

## Docker Compose Management

While `make dev` handles startup automatically, you can manage services manually:

```bash
# Stop services (when shutting down dev environment)
docker compose down

# View logs
docker compose logs -f phoenix

# Check service status
docker compose ps

# Restart Phoenix (if needed)
docker compose restart phoenix

# Stop services and remove volumes (full cleanup)
docker compose down -v
```

## Troubleshooting

### Phoenix not starting

**Symptoms**: `docker compose ps` shows Phoenix as unhealthy or restarting

**Solutions**:
1. Check logs: `docker compose logs phoenix`
2. Verify environment variables: `docker compose config`
3. Check port conflicts: `lsof -i :6006` (should be free)
4. Verify database is healthy: `docker compose logs db`

Common issues:
- Missing or invalid `PHOENIX_SECRET` (must be 32+ characters)
- PostgreSQL not ready (wait for healthcheck to pass)
- Port 6006 or 4317 already in use

### Traces not appearing

**Symptoms**: FastAPI runs but no traces in Phoenix UI

**Solutions**:
1. Verify Phoenix endpoint configuration:
   ```bash
   uv run python -c "from agentenv_core.config import get_settings; print(get_settings().phoenix_endpoint)"
   ```
   Should print: `http://localhost:6006`

2. Check FastAPI startup logs for "Phoenix tracing setup complete" message

3. Verify Phoenix collector is accessible:
   ```bash
   curl -I http://localhost:4317
   ```

4. Check network connectivity between app and Phoenix:
   ```bash
   docker compose exec phoenix wget -O- http://localhost:6006/healthz
   ```

5. Verify decorators are applied to endpoint functions

### Database connection errors

**Symptoms**: Phoenix logs show PostgreSQL connection failures

**Solutions**:
1. Check PostgreSQL logs: `docker compose logs db`
2. Verify connection string in `.env`:
   ```bash
   docker compose config | grep PHOENIX_SQL_DATABASE_URL
   ```
3. Test PostgreSQL is accepting connections:
   ```bash
   docker compose exec db pg_isready -U postgres
   ```
4. Check `POSTGRES_PASSWORD` matches in all places (.env)

### Port conflicts

**Symptoms**: "Address already in use" errors when starting services

**Solutions**:
1. Find conflicting process:
   ```bash
   lsof -i :6006  # Phoenix HTTP
   lsof -i :4317  # Phoenix gRPC
   lsof -i :5432  # PostgreSQL
   ```

2. Edit `docker-compose.yml` to use different host ports:
   ```yaml
   ports:
     - "16006:6006"  # Use 16006 on host, 6006 in container
     - "14317:4317"  # Use 14317 on host, 4317 in container
   ```

3. Update `PHOENIX_ENDPOINT` in `.env` to match new port

### Traces are delayed or missing attributes

**Symptoms**: Traces appear slowly or lack HTTP metadata

**Solutions**:
1. Ensure decorators are applied to all relevant functions
2. Check FastAPI startup includes `setup_phoenix_tracing()` call
3. Verify OpenTelemetry SDK is properly initialized (should be automatic)
4. Check Phoenix UI project filter (select "agentenv-api")

## Security Best Practices

### Development Environment

Current `.env` configuration is suitable for local development:
- Simple passwords acceptable
- Authentication can be disabled for convenience
- Single-machine deployment

### Production Environment

**Required changes for production**:

1. **Strong secrets**:
   ```bash
   # Generate secure Phoenix secret
   PHOENIX_SECRET=$(openssl rand -base64 48)

   # Generate secure PostgreSQL password
   POSTGRES_PASSWORD=$(openssl rand -base64 32)
   ```

2. **Enable authentication**:
   ```bash
   PHOENIX_ENABLE_AUTH=true
   ```

3. **Use secrets management**:
   - Store credentials in AWS Secrets Manager, HashiCorp Vault, or similar
   - Load secrets at runtime via environment variables
   - Never commit `.env` file to version control

4. **Network security**:
   - Use TLS for OTLP connections (configure Phoenix with certificates)
   - Restrict PostgreSQL network access to Phoenix container only
   - Use Docker network isolation
   - Expose Phoenix UI through reverse proxy with authentication

5. **Regular updates**:
   - Update Docker images regularly for security patches
   - Monitor CVEs for Phoenix and PostgreSQL
   - Use specific image tags (not `latest`)

6. **Data retention**:
   - Configure Phoenix data retention policies
   - Regularly backup PostgreSQL database
   - Implement PII redaction for sensitive data

## Phoenix UI Features

### Traces View
Browse all collected traces with filtering by:
- Time range
- HTTP status code
- Route/endpoint
- Duration
- Error status

### Trace Details
Drill down into individual traces:
- Span hierarchy (parent-child relationships)
- Timing waterfall (visualize latency)
- Span attributes (HTTP method, route, status)
- Exception details (if errors occurred)

### Projects
Organize traces by project (default: "agentenv-api")

### Search
Query traces by attributes:
```
http.route = "/health"
http.status_code >= 400
span.kind = "CHAIN"
```

### Analytics
Aggregate statistics:
- Request rate (requests/second)
- Error rate (%)
- Latency percentiles (p50, p95, p99)
- Throughput trends

## Performance Considerations

### Trace Volume

Each API request generates 1+ spans (depends on decorator usage). For high-traffic applications:

1. **Sampling**: Configure trace sampling to reduce storage costs
2. **Batch processing**: Phoenix batches spans for efficient storage
3. **Database sizing**: Monitor PostgreSQL disk usage and scale as needed

### Overhead

OpenTelemetry instrumentation adds minimal overhead:
- ~1-2ms per instrumented function (negligible)
- Async export doesn't block request handling
- Memory impact is minimal (<10MB typical)

### Optimization Tips

1. Use `@traced_chain` on entry points only (not every internal function)
2. Apply `@traced_tool` to external API calls (useful for debugging)
3. Use `@traced_agent` for multi-step workflows (provides high-level view)
4. Avoid excessive span attributes (stick to semantic conventions)

## Additional Resources

- [Arize Phoenix Documentation](https://docs.arize.com/phoenix)
- [OpenTelemetry Python SDK](https://opentelemetry.io/docs/languages/python/)
- [OpenInference Semantic Conventions](https://github.com/Arize-ai/openinference)
- [FastAPI Observability Guide](https://fastapi.tiangolo.com/advanced/observability/)

## Support

For issues with observability infrastructure:
1. Check troubleshooting section above
2. Review Phoenix logs: `docker compose logs phoenix`
3. Verify configuration: `docker compose config`
4. Check application logs for OpenTelemetry errors
