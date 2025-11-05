# Feature: Workbench Agent Filesystem Access

## Feature Description
Enable the workbench agent running in the agentenv-agents service to access and query the mounted workbench filesystem (.claude and specs directories). This will allow the agent to provide accurate, context-aware responses about the AgentEnv workspace by reading actual documentation files, reference materials, and specifications rather than relying solely on its training data.

Currently, the workbench agent responds with generic information (e.g., treating "AgentEnv" as a reinforcement learning concept) because it cannot access the mounted workspace documentation. The `scripts/verify_workbench_agent.py` script demonstrates the agent working correctly when provided with proper tools to access workspace files.

## User Story
As a developer using the AgentEnv workspace
I want the workbench agent to provide accurate information about the AgentEnv project
So that I can quickly learn about the workspace structure, available tools, documentation, and best practices without manually searching through files

## Problem Statement
The workbench agent currently has no access to the mounted workspace files (`.claude/` and `specs/` directories). When users ask "What is AgentEnv?", the agent provides generic answers about reinforcement learning instead of specific information about the AgentEnv workspace. This defeats the purpose of having a workbench agent that should be an expert on the actual workspace.

The `agentenv-agents` Docker service lacks:
1. Volume mounts for workbench directories (.claude and specs)
2. Pydantic AI tools to read and search workspace files
3. System prompts that reference the available filesystem context

## Solution Statement
Implement a file-access tool system for the Pydantic AI workbench agent that:
1. Mounts the `.claude` and `specs` directories into the agentenv-agents container at `/app/workbench/`
2. Creates Pydantic AI tools for reading, listing, and searching workspace files
3. Updates the agent's system prompt to inform it about available workspace file access
4. Adds safeguards to prevent path traversal and limit access to only whitelisted directories
5. Integrates with Phoenix observability to trace tool calls and file access patterns

This approach mirrors the pattern used in `scripts/verify_workbench_agent.py` but makes it production-ready with proper error handling, security, and observability.

## Relevant Files

### Existing Files
- **`docker-compose.yml`** (lines 55-88) - Configure volume mounts for agentenv-agents service. Currently only mounts source code; needs workbench directory mounts similar to agentenv-api service (lines 51-53)

- **`app/py/agentenv-agents/src/agentenv_agents/workbench_agent.py`** (lines 24-84) - Main agent implementation. Currently has only static system prompt; needs tools registration and enhanced instructions

- **`scripts/verify_workbench_agent.py`** (lines 1-30) - Reference implementation showing how the agent should work with workspace context

- **`.claude/references/python/pydantic-ai/agents.md`** (lines 180-250) - Pydantic AI tools documentation for implementing file access tools

- **`app/py/agentenv-api/src/agentenv_api/services/workbench.py`** - Contains file access utilities and path validation logic that can be adapted for agent tools

- **`app/py/agentenv-api/src/agentenv_api/routers/workbench.py`** - Workbench file router showing file listing, reading, and search patterns

### New Files
- **`app/py/agentenv-agents/src/agentenv_agents/tools/filesystem.py`** - Pydantic AI tools for file system operations (read, list, search)
- **`app/py/agentenv-agents/src/agentenv_agents/tools/__init__.py`** - Tools module initialization
- **`app/py/agentenv-agents/tests/test_filesystem_tools.py`** - Unit tests for filesystem tools

## Implementation Plan

### Phase 1: Foundation
Set up the infrastructure for agent filesystem access:
1. Add workbench volume mounts to agentenv-agents service in docker-compose.yml
2. Create tools module structure in agentenv-agents package
3. Extract and adapt file access utilities from agentenv-api

### Phase 2: Core Implementation
Implement Pydantic AI tools for workspace file access:
1. Create `list_workbench_files` tool for directory listing with filtering
2. Create `read_workbench_file` tool for reading file contents with validation
3. Create `search_workbench_files` tool for content search across workspace
4. Add comprehensive error handling and path validation
5. Integrate tools with workbench agent

### Phase 3: Integration
Connect tools to agent and validate end-to-end functionality:
1. Register tools with workbench agent
2. Update agent system prompt to inform about file access capabilities
3. Add Phoenix tracing for tool execution observability
4. Test agent responses with file context
5. Document tool usage and examples

## Step by Step Tasks

### 1. Configure Docker Volume Mounts
- Add `.claude` and `specs` volume mounts to agentenv-agents service in `docker-compose.yml`
- Mount paths: `./.claude:/app/workbench/.claude:ro` and `./specs:/app/workbench/specs:ro`
- Rebuild and restart agentenv-agents service to validate mounts
- **Validation**: Run `docker exec agentenv-agents ls /app/workbench` to confirm directories are accessible

### 2. Create Tools Module Structure
- Create `app/py/agentenv-agents/src/agentenv_agents/tools/` directory
- Create `__init__.py` with exports
- Create `filesystem.py` for file operation tools
- Add module to package exports in `agentenv_agents/__init__.py`

### 3. Implement Path Validation Utility
- Create `_validate_workbench_path` function in `filesystem.py`
- Implement checks for:
  - Path is relative (no absolute paths)
  - No path traversal (`..` not allowed)
  - Path starts with `.claude/` or `specs/`
  - Resolved path stays within workbench directory
- Add comprehensive error messages for security violations
- Write unit tests for path validation edge cases

### 4. Implement list_workbench_files Tool
- Create Pydantic AI tool function with `@agent.tool` decorator
- Parameters:
  - `directory: str` - relative path within workbench (default: ".")
  - `pattern: str | None` - optional glob pattern for filtering
- Return list of file/directory entries with metadata (name, type, size)
- Add error handling for non-existent directories
- Write unit tests with various directory patterns

### 5. Implement read_workbench_file Tool
- Create Pydantic AI tool function with `@agent.tool` decorator
- Parameters:
  - `file_path: str` - relative path to file within workbench
- Return file contents as string
- Handle encoding errors for non-UTF-8 files
- Limit file size to prevent memory issues (e.g., 1MB max)
- Add error handling for non-existent files, directories, binary files
- Write unit tests for various file types and edge cases

### 6. Implement search_workbench_files Tool
- Create Pydantic AI tool function with `@agent.tool` decorator
- Parameters:
  - `query: str` - search term or phrase
  - `file_type: str | None` - optional filter by extension (e.g., "md")
  - `limit: int` - max results (default: 10)
- Use simple case-insensitive text search across file contents
- Return list of matches with file path, line number, and context snippet
- Add error handling for search failures
- Write unit tests for search scenarios

### 7. Integrate Tools with Workbench Agent
- Import filesystem tools in `workbench_agent.py`
- Register tools with agent using decorators
- Update agent instantiation to include tools
- Test tool invocation through agent.run_sync

### 8. Update Agent System Prompt
- Enhance `WORKBENCH_INSTRUCTIONS` to inform agent about file access capabilities
- Add guidance on when to use each tool
- Include examples of tool usage patterns
- Emphasize reading actual files for accurate information

### 9. Add Integration Tests
- Create `tests/test_workbench_agent_with_tools.py`
- Test agent responses to questions requiring file access:
  - "What is AgentEnv?" should read README.md
  - "What Python packages are available?" should list packages
  - "How do I configure Phoenix?" should reference observability docs
- Verify agent uses tools appropriately
- Check response accuracy against actual file contents

### 10. Add Phoenix Observability
- Verify tool calls appear in Phoenix traces
- Add custom attributes to tool spans (file_path, tool_name, result_size)
- Test trace visualization in Phoenix UI
- Document observability patterns for tool usage

### 11. Update Documentation
- Add tool usage examples to workbench agent docstrings
- Document security considerations (path validation, file size limits)
- Create developer guide for adding new tools
- Update README with filesystem access capabilities

### 12. Run Validation Commands
- Execute all validation commands listed in "Validation Commands" section
- Fix any failures or regressions
- Verify zero lint/type errors
- Confirm all tests pass

## Testing Strategy

### Unit Tests
- **Path Validation**: Test all path traversal scenarios, absolute paths, allowed vs disallowed directories
- **List Tool**: Test directory listing, pattern filtering, non-existent directories, empty directories
- **Read Tool**: Test reading markdown, JSON, YAML files; handle binary files, missing files, oversized files
- **Search Tool**: Test case-insensitive search, file type filtering, result limiting, empty results

### Integration Tests
- **Agent with Tools**: Test full agent execution using filesystem tools
- **Real File Access**: Test against actual mounted .claude and specs directories
- **Error Scenarios**: Test agent behavior when tools fail (file not found, permission denied)
- **Multi-Tool Workflows**: Test agent using multiple tools in sequence to answer complex questions

### Edge Cases
- Empty directories and files
- Deeply nested directory structures
- Files with special characters in names
- Large files (test size limit enforcement)
- Symbolic links (ensure they're handled safely)
- Non-UTF-8 encoded files
- Concurrent tool access from multiple agent runs

## Acceptance Criteria
1. ✅ Agent can list files in `.claude/` and `specs/` directories
2. ✅ Agent can read specific files from workbench directories
3. ✅ Agent can search for content across workspace files
4. ✅ Agent responds to "What is AgentEnv?" with accurate workspace-specific information from README.md
5. ✅ Agent cannot access files outside `.claude/` and `specs/` directories
6. ✅ Agent handles file not found errors gracefully
7. ✅ All filesystem tool calls appear in Phoenix traces with proper attributes
8. ✅ All tests pass with zero regressions
9. ✅ No lint or type checking errors
10. ✅ Agent responses reference actual documentation files when available

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

### Backend Validation
- `cd app/py/agentenv-agents && uv run pytest tests/test_filesystem_tools.py -v` - Unit tests for filesystem tools
- `cd app/py/agentenv-agents && uv run pytest tests/test_workbench_agent.py -v` - Agent tests
- `cd app/py/agentenv-agents && uv run pytest tests/test_workbench_agent_with_tools.py -v` - Integration tests with tools
- `cd app/py/agentenv-agents && uv run ruff check src tests` - Lint checking
- `cd app/py/agentenv-agents && uv run mypy src` - Type checking

### Integration Validation
- `docker compose restart agentenv-agents` - Restart agent service with new mounts
- `docker exec agentenv-agents ls -la /app/workbench/.claude` - Verify .claude mount
- `docker exec agentenv-agents ls -la /app/workbench/specs` - Verify specs mount
- `uv run python scripts/verify_workbench_agent.py` - Manual verification script

### End-to-End Validation
- Start full development stack: `make dev`
- Navigate to `http://localhost:5173/agents`
- Send message to agent: "What is AgentEnv?"
- Verify response references actual AgentEnv workspace (not RL concepts)
- Send message: "What documentation is available in .claude/references?"
- Verify agent lists actual reference files
- Check Phoenix UI at `http://localhost:6006` for tool call traces

### Comprehensive Test Suite
- `cd app/py/agentenv-agents && uv run pytest -v` - Run all agent tests
- `make test` - Run entire workspace test suite
- `make lint` - Run all linting and type checks
- `make validate` - Full workspace validation

## Notes

### Security Considerations
- **Path Traversal Prevention**: All file paths must be validated to prevent `../` attacks
- **Directory Whitelisting**: Only `.claude/` and `specs/` directories are accessible
- **Read-Only Access**: Mounted directories are read-only in Docker (`:ro` flag)
- **File Size Limits**: Enforce maximum file size (1MB) to prevent memory exhaustion
- **Binary File Protection**: Detect and reject binary files to avoid encoding errors

### Performance Considerations
- **File Caching**: Consider caching frequently accessed files (README.md, common references)
- **Search Optimization**: For large workspaces, implement indexed search instead of scanning all files
- **Lazy Loading**: Only read files when explicitly requested by agent tools
- **Result Limiting**: Enforce reasonable limits on list and search results (e.g., 100 files max)

### Future Enhancements
- **Semantic Search**: Integrate vector embeddings for semantic file search
- **File Watching**: Detect file changes and invalidate caches
- **Git Integration**: Add tools to query git history and blame information
- **Syntax Parsing**: Add tools to extract structured information from code files
- **Cross-Reference Analysis**: Build tools to analyze relationships between reference documents

### Observability Patterns
- **Tool Execution Spans**: Each tool call creates a child span with attributes
- **File Access Logging**: Log all file paths accessed for audit trails
- **Performance Metrics**: Track tool execution time and file read sizes
- **Error Rate Monitoring**: Monitor tool failure rates and error types

### Development Workflow
1. Implement and test tools in isolation first
2. Register tools with agent one at a time
3. Test each tool through agent interface
4. Validate observability for each tool
5. Add integration tests last

### Related Documentation
- [Pydantic AI Tools Documentation](.claude/references/python/pydantic-ai/agents.md#tools)
- [Phoenix Integration Guide](.claude/references/python/pydantic-ai/phoenix-integration.md)
- [Workbench API File Access](app/py/agentenv-api/src/agentenv_api/routers/workbench.py)
- [Security Best Practices](app/py/agentenv-api/src/agentenv_api/services/workbench.py)
