# Phase 3: A2A Protocol Integration

## Phase Description
Expose the instrumented Pydantic AI agent via the A2A (Agent2Agent) protocol using FastA2A, enabling standardized agent interoperability. This phase creates an A2A server that converts the agent to a protocol-compliant service with agent card discovery, message handling via JSON-RPC, and task lifecycle management using in-memory storage and broker for development.

## Phase Dependencies
- **Phase 1**: Requires working agent implementation
- **Phase 2**: Requires OpenTelemetry instrumentation for observing A2A interactions

## Phase Goals
- Implement FastA2A server for A2A protocol support
- Configure agent card with metadata and skills description
- Use InMemoryStorage and InMemoryBroker for development deployment
- Enable JSON-RPC message handling with proper task lifecycle
- Validate agent card accessible at `/.well-known/agent.json`
- Verify message/send endpoint creates and executes tasks
- Observe A2A protocol interactions in Phoenix traces

## Relevant Files

### Existing Files for Reference
- `app/py/agentenv-agents/src/agentenv_agents/workbench_agent.py` - Agent to expose via A2A
- `.claude/references/python/pydantic-ai/a2a-integration.md` - Complete A2A implementation guide
- `.claude/references/observability/arize/span-kinds-reference.md` - Expected span types

### Files Modified in This Phase
- `app/py/agentenv-agents/pyproject.toml` - Add fasta2a dependency
- `app/py/agentenv-agents/src/agentenv_agents/__init__.py` - Export A2A server function

### New Files Created in This Phase
- `app/py/agentenv-agents/src/agentenv_agents/server.py` - A2A server implementation
- `app/py/agentenv-agents/tests/test_server.py` - A2A server tests

## Step by Step Tasks

### Task Group 1: Add A2A Dependencies
Add FastA2A library for A2A protocol implementation.

**1.1 Update pyproject.toml**
Add to `app/py/agentenv-agents/pyproject.toml` dependencies:
```toml
dependencies = [
    "agentenv-core",
    "pydantic-ai-slim[openai]>=0.0.14",
    "openai>=1.59.7",
    "opentelemetry-api>=1.38.0",
    "opentelemetry-sdk>=1.38.0",
    "opentelemetry-exporter-otlp>=1.38.0",
    "fasta2a>=0.2.3",
]
```

**Reference:** FastA2A provides A2A protocol implementation ([a2a-integration.md:38-74](../.claude/references/python/pydantic-ai/a2a-integration.md))

**1.2 Sync Dependencies**
```bash
cd /ai-eng-sandbox
uv sync
```

### Task Group 2: Implement A2A Server
Create server module with FastA2A configuration.

**2.1 Create Server Module**
Create `app/py/agentenv-agents/src/agentenv_agents/server.py`:

**2.1.1 Import Dependencies**
```python
import logging
from fasta2a import FastA2A, Skill
from fasta2a.storage import InMemoryStorage
from fasta2a.broker import InMemoryBroker
from agentenv_agents.workbench_agent import create_workbench_agent

logger = logging.getLogger(__name__)
```

**2.1.2 Define Skills Configuration**
```python
WORKBENCH_SKILLS = [
    Skill(
        id="workbench-info",
        name="Workbench Information",
        description="Provides information about the AgentEnv workspace, packages, and development workflows",
        tags=["workspace", "documentation", "development", "agentenv"],
        examples=[
            "What is AgentEnv?",
            "What packages are available in the workspace?",
            "How do I start the development environment?",
            "What is the project structure?",
            "How does Phoenix tracing work?",
        ],
        input_modes=["application/json"],
        output_modes=["application/json"],
    )
]
```

**Reference:** Skills describe agent capabilities for discovery ([a2a-integration.md:472-489](../.claude/references/python/pydantic-ai/a2a-integration.md))

**2.1.3 Implement create_a2a_app() Function**
```python
def create_a2a_app() -> FastA2A:
    """
    Create A2A-compliant server for workbench agent.

    Returns:
        FastA2A ASGI application ready for deployment.

    Examples:
        >>> app = create_a2a_app()
        >>> # Deploy with: uvicorn agentenv_agents.server:app
    """
```

**Step 1:** Create agent instance
```python
agent = create_workbench_agent()
logger.info("Created workbench agent for A2A server")
```

**Step 2:** Convert agent to A2A app
```python
app = agent.to_a2a(
    name="AgentEnv Workbench Assistant",
    url="http://localhost:8001",  # Will be overridden in Docker
    version="0.1.0",
    description="AI assistant for AgentEnv workspace information, development workflows, and project structure",
    skills=WORKBENCH_SKILLS,
)
```

**Reference:** `agent.to_a2a()` automatically configures FastA2A server ([a2a-integration.md:95-115](../.claude/references/python/pydantic-ai/a2a-integration.md))

**Step 3:** Log server creation
```python
logger.info(
    "A2A server created",
    extra={
        "name": "AgentEnv Workbench Assistant",
        "skills_count": len(WORKBENCH_SKILLS),
    },
)
```

**Step 4:** Return configured app
```python
return app
```

**2.1.4 Create Module-Level App Instance**
```python
# Create app instance for ASGI servers
app = create_a2a_app()
```

**Reference:** ASGI servers (uvicorn) import `app` variable directly ([a2a-integration.md:103-107](../.claude/references/python/pydantic-ai/a2a-integration.md))

**2.1.5 Add Module Docstring**
```python
"""
A2A (Agent2Agent) protocol server for workbench agent.

This module exposes the Pydantic AI workbench agent via the A2A protocol,
enabling standardized agent interoperability and discovery.

Usage:
    uvicorn agentenv_agents.server:app --host 0.0.0.0 --port 8001
"""
```

### Task Group 3: Update Public API
Export A2A server creation function.

**3.1 Update __init__.py**
Modify `app/py/agentenv-agents/src/agentenv_agents/__init__.py`:

```python
"""Pydantic AI agents with OpenAI integration and A2A protocol support."""

__version__ = "0.1.0"

from agentenv_agents.workbench_agent import (
    create_workbench_agent,
    query_workbench,
    query_workbench_sync,
)
from agentenv_agents.telemetry import setup_telemetry
from agentenv_agents.server import create_a2a_app

__all__ = [
    "create_workbench_agent",
    "query_workbench",
    "query_workbench_sync",
    "setup_telemetry",
    "create_a2a_app",
]
```

### Task Group 4: Testing
Create tests to validate A2A server functionality.

**4.1 Create Server Tests**
Create `app/py/agentenv-agents/tests/test_server.py`:

**4.1.1 Test App Creation**
```python
def test_create_a2a_app_returns_fasta2a_instance():
    """Test that create_a2a_app returns FastA2A ASGI application."""
    from agentenv_agents.server import create_a2a_app
    from fasta2a import FastA2A

    app = create_a2a_app()

    assert isinstance(app, FastA2A)
```

**4.1.2 Test Agent Card Endpoint**
```python
import pytest
from starlette.testclient import TestClient


def test_agent_card_endpoint():
    """Test that agent card is accessible at /.well-known/agent.json."""
    from agentenv_agents.server import app

    client = TestClient(app)
    response = client.get("/.well-known/agent.json")

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/json"

    agent_card = response.json()
    assert agent_card["name"] == "AgentEnv Workbench Assistant"
    assert agent_card["version"] == "0.1.0"
    assert len(agent_card["skills"]) > 0
```

**Reference:** Agent card is RFC 8615 compliant at /.well-known/agent.json ([a2a-integration.md:431](../.claude/references/python/pydantic-ai/a2a-integration.md))

**4.1.3 Test Skills Configuration**
```python
def test_agent_card_includes_workbench_skill():
    """Test that agent card includes workbench-info skill."""
    from agentenv_agents.server import app
    from starlette.testclient import TestClient

    client = TestClient(app)
    response = client.get("/.well-known/agent.json")

    agent_card = response.json()
    skills = agent_card["skills"]

    # Find workbench-info skill
    workbench_skill = next(
        (s for s in skills if s["id"] == "workbench-info"), None
    )

    assert workbench_skill is not None
    assert workbench_skill["name"] == "Workbench Information"
    assert len(workbench_skill["examples"]) > 0
```

**4.1.4 Test Message Send Endpoint**
```python
@pytest.mark.asyncio
async def test_message_send_creates_task():
    """Test that message/send endpoint creates and executes task."""
    from agentenv_agents.server import app
    from starlette.testclient import TestClient

    client = TestClient(app)

    # Send message via JSON-RPC
    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "message/send",
        "params": {
            "message": {
                "role": "user",
                "parts": [{"kind": "text", "text": "What is AgentEnv?"}],
            }
        },
    }

    response = client.post("/rpc", json=payload)

    assert response.status_code == 200
    result = response.json()

    # Verify JSON-RPC response structure
    assert "jsonrpc" in result
    assert result["jsonrpc"] == "2.0"
    assert "id" in result
    assert result["id"] == 1

    # Verify task created
    assert "result" in result
    assert "task" in result["result"]

    task = result["result"]["task"]
    assert "id" in task
    assert "status" in task
    assert task["status"]["state"] in ["submitted", "working", "completed"]
```

**Reference:** A2A JSON-RPC message/send method ([a2a-integration.md:776](../.claude/references/python/pydantic-ai/a2a-integration.md))

**4.1.5 Test Error Handling**
```python
def test_invalid_json_rpc_returns_error():
    """Test that invalid JSON-RPC request returns error response."""
    from agentenv_agents.server import app
    from starlette.testclient import TestClient

    client = TestClient(app)

    # Send invalid payload
    response = client.post("/rpc", json={"invalid": "payload"})

    assert response.status_code == 200  # JSON-RPC errors return 200
    result = response.json()

    # Verify error response
    assert "error" in result
    assert result["error"]["code"] in [-32600, -32700]  # Invalid Request or Parse error
```

**Reference:** JSON-RPC error codes ([a2a-integration.md:837-851](../.claude/references/python/pydantic-ai/a2a-integration.md))

## Validation Commands

Execute every command to validate this phase is complete with zero errors.

```bash
# Navigate to project root
cd /ai-eng-sandbox

# Sync dependencies (adds fasta2a)
uv sync

# Verify fasta2a installed
uv pip list | grep fasta2a

# Run format
make format

# Run lint
make lint

# Run server tests
cd app/py/agentenv-agents
uv run pytest tests/test_server.py -v

# Run all agent tests
uv run pytest tests/ -v

# Start A2A server locally for manual testing
echo "Starting A2A server on port 8001..."
uv run uvicorn agentenv_agents.server:app --host 0.0.0.0 --port 8001 &
SERVER_PID=$!

# Wait for server to start
sleep 3

# Test agent card endpoint
echo "Testing agent card endpoint..."
curl -s http://localhost:8001/.well-known/agent.json | jq '.' | head -n 20

# Test message/send endpoint
echo "Testing message/send endpoint..."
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
  }' | jq '.result.task.id, .result.task.status.state'

# Stop server
kill $SERVER_PID

# Ensure Phoenix is running for trace validation
cd /ai-eng-sandbox
make docker-up phoenix db
sleep 5

# Test with Phoenix tracing
echo "Testing A2A server with Phoenix tracing..."
PHOENIX_ENDPOINT=http://localhost:6006 uv run uvicorn agentenv_agents.server:app --host 0.0.0.0 --port 8001 &
SERVER_PID=$!
sleep 3

# Send test message
curl -s -X POST http://localhost:8001/rpc \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "message/send",
    "params": {
      "message": {
        "role": "user",
        "parts": [{"kind": "text", "text": "What packages are in AgentEnv?"}]
      }
    }
  }' | jq '.result.task'

# Clean up
kill $SERVER_PID

echo "✓ A2A server validation complete"
echo "Open http://localhost:6006 to view traces in Phoenix"

# Run all tests to ensure no regressions
cd /ai-eng-sandbox
make test-python

# Validate workspace
make validate
```

## Success Criteria

This phase is complete when:

- [ ] `fasta2a` dependency added to pyproject.toml
- [ ] `server.py` module created with A2A server implementation
- [ ] Agent card accessible at `/.well-known/agent.json`
- [ ] Agent card includes correct metadata (name, version, description)
- [ ] Workbench-info skill configured with examples
- [ ] JSON-RPC `/rpc` endpoint accepts messages
- [ ] `message/send` method creates and executes tasks
- [ ] Tasks have proper lifecycle states (submitted → working → completed)
- [ ] Agent responses accessible from task artifacts
- [ ] `create_a2a_app()` exported in public API
- [ ] All server tests pass
- [ ] A2A protocol interactions visible in Phoenix traces
- [ ] Zero lint or type errors
- [ ] No regressions in existing tests

## Notes

### A2A Protocol Overview

**Agent2Agent (A2A)** is an open standard for agent interoperability introduced by Google ([a2a-integration.md:47-50](../.claude/references/python/pydantic-ai/a2a-integration.md)).

**Key Components:**
- **Agent Card**: Discovery document at `/.well-known/agent.json` describing capabilities
- **JSON-RPC**: Message transport using JSON-RPC 2.0 protocol
- **Tasks**: Asynchronous execution units with lifecycle management
- **Contexts**: Conversation threads spanning multiple tasks

### Pydantic AI Integration

**Automatic Conversion:**
Pydantic AI's `agent.to_a2a()` method automatically:
1. Creates FastA2A server instance
2. Configures agent card with metadata
3. Sets up message routing and task lifecycle
4. Converts agent outputs to A2A artifacts ([a2a-integration.md:95-115](../.claude/references/python/pydantic-ai/a2a-integration.md))

**Message History:**
Pydantic AI automatically persists complete conversation including tool calls ([a2a-integration.md:721-729](../.claude/references/python/pydantic-ai/a2a-integration.md))

**Output Conversion:**
- String outputs → TextPart
- Structured data → DataPart

### InMemory Storage and Broker

**Development Use Only:**
- `InMemoryStorage`: Stores tasks in memory (data lost on restart)
- `InMemoryBroker`: Handles task queuing in-process

**Production Note:**
For production, implement custom Storage/Broker with PostgreSQL or Redis ([a2a-integration.md:1031-1042](../.claude/references/python/pydantic-ai/a2a-integration.md))

### Agent Card Fields

**Generated by agent.to_a2a():**
- `name`: Agent identifier
- `description`: Human-readable description
- `url`: Agent endpoint URL
- `version`: Agent version
- `protocol_version`: A2A protocol version
- `capabilities`: Supported features (streaming, notifications, etc.)
- `skills`: Array of agent capabilities
- `default_input_modes`: Accepted content types
- `default_output_modes`: Response content types

**Reference:** Agent card structure ([a2a-integration.md:435-470](../.claude/references/python/pydantic-ai/a2a-integration.md))

### JSON-RPC Endpoints

**Supported Methods:**
- `message/send`: Submit user message, returns task
- `tasks/get`: Retrieve task state
- `tasks/cancel`: Terminate execution
- `tasks/resubscribe`: Reconnect to task

**Reference:** JSON-RPC methods ([a2a-integration.md:771-789](../.claude/references/python/pydantic-ai/a2a-integration.md))

### Observability

**Expected Spans in Phoenix:**
- AGENT span for agent execution
- LLM span for OpenAI calls
- Additional spans for A2A protocol handling

Traces will show complete flow: A2A message → Agent execution → OpenAI → Response

### Troubleshooting

**Agent card not accessible:**
1. Verify server started successfully
2. Check URL: `http://localhost:8001/.well-known/agent.json`
3. Verify no port conflicts

**Message/send returns errors:**
1. Check JSON-RPC payload structure
2. Verify Content-Type: application/json header
3. Check server logs for exceptions

**Tasks stuck in "submitted" state:**
1. Verify InMemoryBroker is configured
2. Check agent execution isn't blocking
3. Review server logs for errors

## Implementation Report (Phase 3)
- **Task Group 1 (Dependencies)** – Added `fasta2a` to `app/py/agentenv-agents/pyproject.toml` followed by `uv sync`.
- **Task Group 2 (Server)** – Added `agentenv_agents/server.py` to build the FastA2A application with in-memory storage/broker, immutable skill definitions, environment overrides, and informative logging.
- **Task Group 3 (Public API)** – Re-exported `create_a2a_app` from `agentenv_agents/__init__.py` so downstream services can bootstrap the server.
- **Task Group 4 (Environment & Docs)** – README details launch instructions and endpoints; defaults remain localhost while `AGENTENV_A2A_*` env vars allow overrides.
- **Task Group 5 (Testing)** – Implemented `tests/test_server.py` exercising the agent card and `message/send` flow via HTTPX/AnyIO; shared fixture in `tests/conftest.py` ensures OpenAI credentials. Manual `uv run scripts/verify_workbench_agent.py` validated functionality (trace confirmed by user).

### Reference Documentation
- [Pydantic AI A2A Integration](../.claude/references/python/pydantic-ai/a2a-integration.md) - Complete A2A guide
- [FastA2A GitHub](https://github.com/pydantic/fasta2a) - FastA2A repository
- [A2A Protocol Spec](https://ai.pydantic.dev/a2a/) - Official specification

### Next Phase
Phase 4 will integrate the A2A server into Docker Compose, creating a production-like environment with proper networking, environment variables, and hot reload support. The agent will be accessible from other services via Docker networking.
