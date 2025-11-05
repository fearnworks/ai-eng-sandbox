# Feature: Pydantic AI Agent Integration with OpenAI, A2A, and OpenTelemetry

## Feature Description
Add comprehensive Pydantic AI agent support to the AgentEnv monorepo by creating a new `agentenv-agents` package that implements AI agents using OpenAI's gpt-5-nano model, exposes them via the A2A (Agent2Agent) protocol for interoperability, and provides full OpenTelemetry instrumentation for distributed tracing with Arize Phoenix. This foundational agent will serve as a workbench information assistant, answering questions about the AgentEnv project structure, features, and usage patterns.

## User Story
As a developer using AgentEnv
I want to interact with an AI agent that understands the workspace
So that I can quickly get information about project structure, development workflows, and best practices without searching through documentation manually

## Problem Statement
AgentEnv currently lacks AI agent capabilities despite having a production-ready infrastructure for observability and API services. Developers need an intelligent assistant that can answer questions about the workspace, guide them through development tasks, and demonstrate the integration patterns for building observable, production-grade AI agents. Without this, teams must build agent infrastructure from scratch, risking inconsistent observability patterns and missing best practices for agent interoperability.

## Solution Statement
Implement a new `agentenv-agents` Python package following the established monorepo patterns, using Pydantic AI for type-safe agent development, OpenAI's gpt-5-nano for inference, FastA2A for standardized agent interoperability via the A2A protocol, and OpenTelemetry for comprehensive distributed tracing. The initial workbench agent will demonstrate production-ready patterns while providing immediate value by answering workspace questions. This creates a foundation for future agent enhancements including tool usage, RAG implementations, and multi-agent orchestration.

## Relevant Files
Use these files to implement the feature:

### Existing Files for Reference

**Monorepo Configuration:**
- `pyproject.toml` - Root workspace configuration where the new package will be registered as a workspace member
- `docker-compose.yml` - Docker stack definition where the agent service will be added
- `.env.example` - Environment variable template where OPENAI_API_KEY needs to be added

**Existing Package Examples:**
- `app/py/agentenv-core/` - Reference for package structure, observability setup (observability.py), and configuration patterns (config.py)
- `app/py/agentenv-api/` - Reference for FastAPI integration patterns, router structure, and Docker configuration
- `app/py/agentenv-cli/` - Reference for minimal package structure and CLI patterns

**API Integration:**
- `app/py/agentenv-api/src/agentenv_api/routers/agents.py` - Existing placeholder agent router that needs implementation
- `app/py/agentenv-api/src/agentenv_api/main.py` - FastAPI app configuration for router registration

**Reference Documentation:**
- `.claude/references/python/pydantic-ai/agents.md` - Complete Pydantic AI agent API reference
- `.claude/references/python/pydantic-ai/openai-integration.md` - OpenAI provider configuration and usage
- `.claude/references/python/pydantic-ai/a2a-integration.md` - A2A protocol implementation guide with FastA2A
- `.claude/references/python/pydantic-ai/phoenix-integration.md` - OpenTelemetry instrumentation for Phoenix tracing
- `.claude/references/observability/arize/docker-compose-deployment.md` - Phoenix deployment patterns and environment variables
- `.claude/references/observability/arize/span-kinds-reference.md` - OpenTelemetry span types (AGENT, LLM, CHAIN, TOOL)

### New Files

#### Package Structure
- `app/py/agentenv-agents/pyproject.toml` - Package metadata and dependencies
- `app/py/agentenv-agents/README.md` - Package documentation
- `app/py/agentenv-agents/src/agentenv_agents/__init__.py` - Public API exports
- `app/py/agentenv-agents/src/agentenv_agents/py.typed` - PEP 561 type marker

#### Core Implementation
- `app/py/agentenv-agents/src/agentenv_agents/workbench_agent.py` - Pydantic AI agent implementation with OpenAI
- `app/py/agentenv-agents/src/agentenv_agents/server.py` - A2A server using FastA2A
- `app/py/agentenv-agents/src/agentenv_agents/telemetry.py` - OpenTelemetry configuration for Phoenix

#### Testing
- `app/py/agentenv-agents/tests/__init__.py` - Test package marker
- `app/py/agentenv-agents/tests/conftest.py` - Shared test fixtures
- `app/py/agentenv-agents/tests/test_workbench_agent.py` - Agent functionality tests
- `app/py/agentenv-agents/tests/test_server.py` - A2A server endpoint tests
- `app/py/agentenv-agents/tests/test_telemetry.py` - OpenTelemetry instrumentation tests

## Implementation Plan

### Phase 1: Foundation
Create the package infrastructure following established monorepo patterns:
- Create `app/py/agentenv-agents/` directory structure
- Write `pyproject.toml` with dependencies: `pydantic-ai-slim[openai]`, `fasta2a`, `opentelemetry-api`, `opentelemetry-sdk`, `opentelemetry-exporter-otlp`
- Add workspace dependency on `agentenv-core` for shared utilities
- Register package in root `pyproject.toml` workspace members
- Create README.md with package overview and usage examples
- Add `py.typed` marker for PEP 561 type checking support

### Phase 2: Core Implementation
Implement the Pydantic AI agent with OpenTelemetry instrumentation:
- Create `workbench_agent.py` with `create_workbench_agent()` function
- Configure agent with OpenAI `gpt-5-nano` model using shorthand syntax
- Define system prompt with workspace information (packages, structure, features)
- Implement `query_workbench()` async function and `query_workbench_sync()` sync wrapper
- Create `telemetry.py` to configure OpenTelemetry tracer provider with OTLP exporter
- Use `Agent.instrument_all()` for automatic span creation with semantic conventions
- Configure resource attributes with `service.name=agentenv-agents`
- Set OTLP endpoint to Phoenix collector at `http://phoenix:6006/v1/traces`

### Phase 3: Integration
Integrate A2A protocol support and expose agent capabilities:
- Create `server.py` with `create_a2a_app()` function using FastA2A
- Convert agent to A2A server using `agent.to_a2a()` method
- Configure agent card with metadata: name, version, description, skills
- Define skill for "workbench-info" with examples and descriptions
- Use InMemoryStorage and InMemoryBroker for development deployment
- Create `__init__.py` exporting public API: `create_workbench_agent`, `create_a2a_app`, `query_workbench`, `query_workbench_sync`
- Update `app/py/agentenv-api/src/agentenv_api/routers/agents.py` with endpoints
- Add `POST /agents/query` endpoint calling `query_workbench()`
- Add `GET /agents/status` endpoint for health checks

### Phase 4: Docker Integration
Add agent service to Docker Compose stack:
- Create `app/py/agentenv-agents/Dockerfile` following agentenv-api patterns
- Use multi-stage build with `development` target for hot reload
- Add `agentenv-agents` service to `docker-compose.yml`
- Configure environment variables: `OPENAI_API_KEY`, `PHOENIX_ENDPOINT`, `OTEL_EXPORTER_OTLP_ENDPOINT`
- Set up volume mounts for hot reload: `./app/py/agentenv-agents/src:/app/src`, `./app/py/agentenv-core/src:/app/core-src`
- Add dependency on `phoenix` service with `condition: service_started`
- Expose port 8001 for A2A server endpoints
- Add to `agentenv-network` for service discovery
- Update `.env.example` with `OPENAI_API_KEY=your-openai-api-key-here`

## Step by Step Tasks

### Step 1: Create Package Structure and Configuration
- Create `app/py/agentenv-agents/` directory
- Write `pyproject.toml` with project metadata, dependencies, and build system configuration
- Write `README.md` documenting package purpose, features, usage, and architecture
- Create `src/agentenv_agents/` source directory
- Add `py.typed` marker file for type checking support
- Register package in root `pyproject.toml` under `[tool.uv.workspace]` members
- Add workspace source in root `pyproject.toml` under `[tool.uv.sources]`
- Update root dependencies to include `agentenv-agents`

### Step 2: Implement OpenTelemetry Configuration
- Create `src/agentenv_agents/telemetry.py`
- Import OpenTelemetry SDK components: `TracerProvider`, `BatchSpanProcessor`, `OTLPSpanExporter`, `Resource`
- Implement `setup_telemetry()` function to configure tracer provider
- Create resource with `service.name=agentenv-agents` attribute
- Configure OTLP HTTP exporter pointing to `PHOENIX_ENDPOINT` environment variable
- Add batch span processor for efficient trace export
- Set global tracer provider with `trace.set_tracer_provider()`
- Add logging to confirm telemetry setup completion
- Write tests in `tests/test_telemetry.py` verifying tracer configuration

### Step 3: Implement Core Workbench Agent
- Create `src/agentenv_agents/workbench_agent.py`
- Define `WORKBENCH_INSTRUCTIONS` constant with detailed system prompt about AgentEnv
- Implement `create_workbench_agent()` returning `Agent[None, str]`
- Configure agent with model `openai:gpt-5-nano`, `deps_type=None`, `output_type=str`
- Set `system_prompt=WORKBENCH_INSTRUCTIONS`
- Implement `async query_workbench(query: str) -> str` calling `agent.run()`
- Implement `query_workbench_sync(query: str) -> str` calling `agent.run_sync()`
- Add error handling and logging for all functions
- Add type hints and comprehensive docstrings with examples

### Step 4: Enable OpenTelemetry Instrumentation
- In `workbench_agent.py` or initialization code, call `Agent.instrument_all()`
- Import and call `setup_telemetry()` at module level or in server startup
- Verify AGENT span kind is used for agent execution
- Verify LLM span kind is used for OpenAI API calls
- Verify CHAIN span kind is used for orchestration logic
- Test traces appear in Phoenix UI with proper span hierarchy
- Write tests in `tests/test_workbench_agent.py` for agent functionality

### Step 5: Implement A2A Protocol Server
- Create `src/agentenv_agents/server.py`
- Import `FastA2A`, `InMemoryStorage`, `InMemoryBroker`, `Skill`
- Implement `create_a2a_app()` function returning ASGI application
- Create agent instance and convert using `agent.to_a2a()`
- Configure agent card with name="AgentEnv Workbench Assistant", version="0.1.0"
- Add description explaining agent capabilities
- Define "workbench-info" skill with examples: "What is AgentEnv?", "How do I start development?", "What packages are available?"
- Use in-memory storage and broker for development
- Return configured FastA2A app
- Write tests in `tests/test_server.py` for A2A endpoints

### Step 6: Create Public API
- Create `src/agentenv_agents/__init__.py`
- Import public functions: `create_workbench_agent`, `query_workbench`, `query_workbench_sync`, `create_a2a_app`
- Define `__version__ = "0.1.0"`
- Define `__all__` list with exported symbols
- Add module-level docstring describing package

### Step 7: Create Dockerfile for Agent Service
- Create `app/py/agentenv-agents/Dockerfile`
- Use multi-stage build with base, builder, and development targets
- Base stage: Python 3.13 slim image, install uv
- Builder stage: Copy workspace files, install dependencies with `uv sync`
- Development stage: Install agentenv-agents in editable mode, watch agentenv-core for changes
- Set CMD to run uvicorn with A2A server: `uvicorn agentenv_agents.server:app --host 0.0.0.0 --port 8001 --reload`
- Configure working directory as `/app`

### Step 8: Add Agent Service to Docker Compose
- Open `docker-compose.yml`
- Add `agentenv-agents` service after `agentenv-api`
- Set build context to root with dockerfile path to new Dockerfile
- Set target to `development` for hot reload
- Expose port 8001:8001 for A2A endpoints
- Add environment variables: `OPENAI_API_KEY`, `PHOENIX_ENDPOINT=http://phoenix:6006`, `OTEL_EXPORTER_OTLP_ENDPOINT=http://phoenix:6006`, `OTEL_RESOURCE_ATTRIBUTES=service.name=agentenv-agents`
- Use `env_file: - .env` to load additional environment variables
- Add dependency on phoenix service: `depends_on: phoenix: condition: service_started`
- Add to `agentenv-network`
- Set `restart: unless-stopped`
- Add volume mounts: `./app/py/agentenv-agents/src:/app/src`, `./app/py/agentenv-core/src:/app/core-src`

### Step 9: Update Environment Configuration
- Open `.env.example`
- Add `OPENAI_API_KEY=your-openai-api-key-here` with comment explaining it's required
- Add comment about obtaining key from platform.openai.com
- Ensure users know to copy to `.env` file

### Step 10: Integrate with AgentEnv API
- Open `app/py/agentenv-api/src/agentenv_api/routers/agents.py`
- Import `query_workbench` from agentenv_agents
- Create Pydantic model `AgentQueryRequest` with `query: str` field
- Create Pydantic model `AgentQueryResponse` with `response: str` field
- Implement `POST /agents/query` endpoint accepting AgentQueryRequest
- Call `await query_workbench(request.query)` in endpoint
- Return AgentQueryResponse with agent response
- Add error handling for OpenAI API failures
- Implement `GET /agents/status` endpoint returning agent availability
- Add OpenAPI documentation with examples

### Step 11: Write Comprehensive Tests
- Create `tests/conftest.py` with shared fixtures
- Add fixture for mock OpenAI client (if needed for offline tests)
- Add fixture for test agent instance
- Write `tests/test_workbench_agent.py`:
  - Test `create_workbench_agent()` returns configured agent
  - Test `query_workbench_sync()` with sample queries (integration test against real API)
  - Test error handling for invalid queries
  - Test agent maintains context in instructions
- Write `tests/test_server.py`:
  - Test A2A agent card endpoint `/.well-known/agent.json` returns valid schema
  - Test JSON-RPC `message/send` endpoint accepts messages
  - Test task creation and status endpoints
  - Test agent card skills configuration
- Write `tests/test_telemetry.py`:
  - Test `setup_telemetry()` configures tracer provider
  - Test resource attributes are set correctly
  - Test OTLP exporter endpoint configuration
- Ensure all tests follow project guidelines: no mocks for real implementations, mark integration tests appropriately

### Step 12: Run Validation Commands
Execute every command to validate the feature works correctly with zero regressions:
- `cd /ai-eng-sandbox && uv sync` - Install new package and dependencies
- `make format` - Format all code with ruff
- `make lint` - Run ruff check and mypy type checking, ensure zero errors
- `make test-python` - Run all Python tests with coverage, ensure >80% coverage
- `make docker-down && make docker-up` - Restart Docker stack with new agent service
- Verify Phoenix UI at http://localhost:6006 shows traces from agent service
- `curl http://localhost:8001/.well-known/agent.json` - Verify A2A agent card is accessible
- `curl -X POST http://localhost:8000/agents/query -H "Content-Type: application/json" -d '{"query":"What is AgentEnv?"}'` - Test API endpoint
- Check Phoenix UI for AGENT, LLM, and CHAIN spans from the query
- `make validate` - Run comprehensive workspace validation
- Manual verification: Start services with `make dev`, interact with agent through API, verify traces appear in Phoenix with correct span kinds and attributes

## Testing Strategy

### Unit Tests
- Test `create_workbench_agent()` configuration and return type
- Test telemetry setup configures OpenTelemetry correctly
- Test A2A app creation returns valid ASGI application
- Test error handling for missing environment variables
- Test public API exports are accessible

### Integration Tests
- Test agent queries against real OpenAI API (mark with `@pytest.mark.integration`)
- Test complete request flow: API → Agent → OpenAI → Response
- Test A2A protocol endpoints with actual message exchanges
- Test OpenTelemetry traces are exported to Phoenix
- Test agent responses are coherent and relevant to workspace
- Test Docker services start successfully and communicate

### Edge Cases
- Missing OPENAI_API_KEY environment variable
- OpenAI API rate limits or failures
- Invalid query inputs (empty strings, extremely long queries)
- Network failures to Phoenix collector
- Malformed A2A protocol requests
- Concurrent agent requests
- Agent timeout scenarios

## Acceptance Criteria
- [ ] `agentenv-agents` package successfully added to workspace and imports correctly
- [ ] Agent responds accurately to queries about AgentEnv using OpenAI gpt-5-nano
- [ ] Traces appear in Phoenix UI at http://localhost:6006 with proper span hierarchy
- [ ] AGENT span kind visible for agent execution in Phoenix
- [ ] LLM span kind visible for OpenAI API calls in Phoenix
- [ ] CHAIN span kind visible for orchestration logic in Phoenix
- [ ] A2A agent card accessible at http://localhost:8001/.well-known/agent.json
- [ ] Agent card contains valid skills configuration with workbench-info skill
- [ ] API endpoint `/agents/query` accessible and returns agent responses
- [ ] All tests pass with >80% code coverage
- [ ] No lint errors from ruff check
- [ ] No type errors from mypy strict mode
- [ ] Docker stack starts successfully with `make docker-up`
- [ ] Hot reload works for agent code changes in Docker
- [ ] Documentation in README.md is comprehensive and accurate

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

```bash
# Install dependencies
cd /ai-eng-sandbox
uv sync

# Format code
make format

# Run linting
make lint

# Run type checking (included in lint)
make lint

# Run all Python tests with coverage
make test-python

# Validate workspace structure
make validate

# Restart Docker stack
make docker-down
make docker-up

# Wait for services to be ready
sleep 10

# Test A2A agent card endpoint
curl http://localhost:8001/.well-known/agent.json | jq

# Test API endpoint
curl -X POST http://localhost:8000/agents/query \
  -H "Content-Type: application/json" \
  -d '{"query":"What is AgentEnv?"}' | jq

# Verify Phoenix traces
echo "Visit http://localhost:6006 to view traces in Phoenix UI"

# Test hot reload (make a code change and verify auto-restart)
# Manual: Edit workbench_agent.py, save, check Docker logs for reload

# Full development flow
make dev
# Press Ctrl+C after verification
```

## Notes

### Dependencies Added
- `pydantic-ai-slim[openai]>=0.0.14` - Pydantic AI framework with OpenAI support
- `fasta2a>=0.2.3` - FastA2A implementation of A2A protocol
- `opentelemetry-api>=1.38.0` - OpenTelemetry API for instrumentation
- `opentelemetry-sdk>=1.38.0` - OpenTelemetry SDK for tracing
- `opentelemetry-exporter-otlp>=1.38.0` - OTLP exporter for Phoenix
- `openai>=1.59.7` - OpenAI Python client (dependency of pydantic-ai)

### OpenAI Model Selection
Using `gpt-5-nano` as requested. This is OpenAI's efficient model suitable for basic tasks. The model name is referenced in the feature request and pydantic-ai examples.

### Future Enhancements (Post-MVP)
- **Tool Integration**: Add `@agent.tool` decorated functions for workbench file access, documentation search, and code exploration
- **RAG Implementation**: Vector store integration for semantic search over workspace documentation using RETRIEVER and RERANKER span kinds
- **Streaming Responses**: Implement `run_stream()` for progressive response delivery
- **Multi-turn Conversations**: Add message history support using `message_history` parameter
- **Advanced Patterns**: ReAct agent loops, planning capabilities, and multi-agent orchestration
- **Production Storage**: Replace InMemoryStorage with PostgreSQL-backed storage for A2A protocol
- **Authentication**: Add API key validation for agent endpoints
- **Rate Limiting**: Implement request throttling to prevent OpenAI quota exhaustion

### Observability Patterns
Following Phoenix span kind best practices from reference documentation:
- **AGENT**: Top-level span for complete agent execution (`create_workbench_agent`, `query_workbench`)
- **LLM**: Automatically created by Pydantic AI instrumentation for OpenAI API calls
- **CHAIN**: Orchestration logic connecting components (if we add multi-step workflows)
- **TOOL**: Function tool calls (for future tool integration)

### A2A Protocol Benefits
Implementing A2A protocol provides:
- **Interoperability**: Agent can be called by any A2A-compliant client
- **Standardization**: Well-defined message formats and task lifecycle
- **Discovery**: Agent card at `/.well-known/agent.json` describes capabilities
- **Extensibility**: Skills can be added without breaking clients
- **Future-proofing**: Prepares for multi-agent ecosystems

### Development Workflow
Hot reload enabled in Docker for rapid iteration:
1. Edit code in `app/py/agentenv-agents/src/`
2. Uvicorn auto-reloads on file changes
3. Test immediately via API or A2A endpoints
4. View traces in Phoenix UI in real-time
5. No manual container restarts needed
