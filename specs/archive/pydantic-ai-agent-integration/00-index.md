# Pydantic AI Agent Integration - Phase Index

## Overview
This specification implements comprehensive Pydantic AI agent support in the AgentEnv monorepo by creating a new `agentenv-agents` package. The implementation uses OpenAI's gpt-5-nano model, exposes agents via the A2A (Agent2Agent) protocol for interoperability, and provides full OpenTelemetry instrumentation for distributed tracing with Arize Phoenix.

The spec has been split into 5 incremental phases, each independently validatable and building on previous phases.

## Phase Breakdown

### Phase 1: Foundation & Minimal Agent
**Status:** ✅ Completed (archived)
**Archive:** `archive/01-foundation-minimal-agent.md`

### Phase 2: OpenTelemetry Instrumentation
**Status:** ✅ Completed (archived)
**Archive:** `archive/02-opentelemetry-instrumentation.md`

---

### Phase 3: A2A Protocol Integration
**File:** `03-a2a-protocol.md`
**Dependencies:** Phase 1 (agent), Phase 2 (telemetry)
**Goals:**
- Implement FastA2A server for A2A protocol support
- Configure agent card with skills and metadata
- Use InMemoryStorage and InMemoryBroker for development
- Enable standardized agent interoperability

**Validation:**
- Agent card accessible at `/.well-known/agent.json`
- Can send messages via A2A JSON-RPC protocol
- Traces show A2A protocol interactions

**Why Third:** Agent works and is instrumented. Now add standardized protocol layer. A2A has its own complexity (Storage, Broker), easier to debug when foundation is solid.

---

### Phase 4: Docker Integration
**File:** `04-docker-integration.md`
**Dependencies:** Phase 1 (agent), Phase 2 (telemetry), Phase 3 (A2A server)
**Goals:**
- Create Dockerfile for agent service following agentenv-api patterns
- Add service to docker-compose.yml with proper networking
- Configure environment variables and volume mounts
- Enable hot reload development workflow
- Verify service-to-service communication

**Validation:**
- Docker service starts successfully with `make docker-up`
- Service accessible from other containers (phoenix, agentenv-api)
- Hot reload works for code changes
- Traces appear in Phoenix from Dockerized agent

**Why Fourth:** All components work individually (agent, telemetry, A2A). Now integrate in production-like Docker environment. Network issues easier to debug when components are proven.

---

### Phase 5: API Integration & Full Validation
**File:** `05-api-integration.md`
**Dependencies:** All previous phases
**Goals:**
- Add REST endpoints to agentenv-api router
- Implement `/agents/query` and `/agents/status` endpoints
- Write comprehensive integration tests
- Run complete validation suite
- Verify all acceptance criteria met

**Validation:**
- All API endpoints return correct responses
- Full end-to-end trace visible: API → Agent → OpenAI → Response
- All tests pass with >80% coverage
- Zero lint or type errors
- All original acceptance criteria met

**Why Last:** Presentation layer built on proven foundation. If API fails, agent still works via A2A protocol. Easier to debug when underlying system is validated.

---

## Dependency Graph

```
Phase 1: Foundation & Minimal Agent
    ↓
Phase 2: OpenTelemetry Instrumentation
    ↓ (both Phase 1 and 2 required)
Phase 3: A2A Protocol Integration
    ↓ (all previous phases required)
Phase 4: Docker Integration
    ↓ (all previous phases required)
Phase 5: API Integration & Full Validation
```

## Execution Order

Execute phases sequentially in numerical order:

1. **Phase 1: Foundation & Minimal Agent** - Package structure + basic agent
   - Creates package with gpt-5-nano agent
   - Validates OpenAI API connectivity
   - **Checkpoint**: `agent.run_sync()` returns responses

2. **Phase 2: OpenTelemetry Instrumentation** - Add observability
   - Configures Phoenix tracing
   - Enables automatic instrumentation
   - **Checkpoint**: Traces appear in Phoenix UI

3. **Phase 3: A2A Protocol Integration** - Standardize interface
   - Implements A2A server with FastA2A
   - Exposes agent via standardized protocol
   - **Checkpoint**: Agent card accessible, A2A messages work

4. **Phase 4: Docker Integration** - Production environment
   - Dockerizes agent service
   - Integrates with existing stack
   - **Checkpoint**: Service runs in Docker with networking

5. **Phase 5: API Integration & Full Validation** - User interface + complete testing
   - Adds REST API endpoints
   - Runs comprehensive test suite
   - **Checkpoint**: All acceptance criteria met

## Original Spec

The complete original specification is available in `00-original.md` for reference.

## Task Distribution

### Original Spec Tasks → Phase Mapping

**Phase 1:**
- Step 1: Create Package Structure and Configuration
- Step 3: Implement Core Workbench Agent
- Step 6: Create Public API

**Phase 2:**
- Step 2: Implement OpenTelemetry Configuration
- Step 4: Enable OpenTelemetry Instrumentation

**Phase 3:**
- Step 5: Implement A2A Protocol Server

**Phase 4:**
- Step 7: Create Dockerfile for Agent Service
- Step 8: Add Agent Service to Docker Compose
- Step 9: Update Environment Configuration

**Phase 5:**
- Step 10: Integrate with AgentEnv API
- Step 11: Write Comprehensive Tests
- Step 12: Run Validation Commands

All 12 original tasks are covered across the 5 phases.

## Validation Strategy

Each phase includes:
- **Phase-specific validation commands** to verify that phase is complete
- **Success criteria** defining what "done" means for that phase
- **Independent testability** - can validate phase without running future phases

Final validation (Phase 5) includes:
- Complete validation suite from original spec
- All acceptance criteria verification
- Zero regression testing

## Notes

### Critical Path
- OpenAI API access must work (Phase 1) before anything else
- Telemetry should be configured (Phase 2) before observing complex interactions
- A2A protocol (Phase 3) builds on stable instrumented agent
- Docker integration (Phase 4) comes after all components work individually
- API layer (Phase 5) is last - it's the presentation layer

### Risk Mitigation
- **Phase 1** catches OpenAI API issues immediately
- **Phase 2** isolates telemetry debugging from A2A complexity
- **Phase 3** validates A2A before Docker networking complications
- **Phase 4** proves Docker networking before API integration
- **Phase 5** validates complete stack with all components proven

### Development Workflow
- Complete each phase fully before starting the next
- Run phase validation commands to verify completion
- If phase validation fails, debug within that phase before proceeding
- Use Phoenix UI to observe agent behavior starting from Phase 2

### Reference Documentation
Throughout phases, inline references point to:
- `.claude/references/python/pydantic-ai/agents.md` - Agent creation patterns
- `.claude/references/python/pydantic-ai/openai-integration.md` - OpenAI configuration
- `.claude/references/python/pydantic-ai/a2a-integration.md` - A2A protocol implementation
- `.claude/references/python/pydantic-ai/phoenix-integration.md` - OpenTelemetry setup
- `.claude/references/observability/arize/docker-compose-deployment.md` - Phoenix Docker patterns
- `.claude/references/observability/arize/span-kinds-reference.md` - Span types (AGENT, LLM, CHAIN, TOOL)
