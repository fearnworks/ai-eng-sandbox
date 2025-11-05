# Feature: A2A Streaming Events with Tool Call Visibility

## Feature Description
Implement Server-Sent Events (SSE) streaming for agent-to-agent (A2A) communication to provide real-time incremental updates including tool calls, progress indicators, and partial responses. This replaces the current polling-based approach that causes timeout errors (504 Gateway Timeout) and provides no visibility into agent execution progress.

The feature enables users to see:
- When the agent starts processing their request
- Which tools the agent is calling (e.g., list_workbench_files, read_workbench_file)
- Tool call arguments and results
- Incremental text generation as the agent formulates its response
- Task completion status and final result

This transforms the user experience from a black-box "loading" state to an interactive, transparent conversation where users understand what the agent is doing in real-time.

## User Story
As a developer using the AgentEnv workbench
I want to see real-time updates when interacting with the agent
So that I understand what the agent is doing, see tool calls as they happen, avoid timeout errors on long-running tasks, and have confidence the agent is working on my request

## Problem Statement
The current A2A message implementation uses a polling-based approach with the following critical issues:

1. **Timeout Errors**: Long-running agent tasks (>30 seconds) cause `httpx.ReadTimeout` errors with 504 Gateway Timeout responses, breaking the user experience
2. **No Progress Visibility**: Users see only a "loading" state with no indication of what the agent is doing or how long it will take
3. **No Tool Call Transparency**: When agents use filesystem tools (list_workbench_files, read_workbench_file, search_workbench_files), users cannot see which tools are being called or what data is being accessed
4. **Poor UX for Complex Queries**: Multi-step reasoning with multiple tool calls appears frozen, causing users to abandon requests
5. **Inefficient Resource Usage**: Backend polls the A2A server every second, wasting resources when streaming events would be more efficient

The error traceback shows:
```
agentenv-api | httpcore.ReadTimeout
agentenv-api | httpx.ReadTimeout
agentenv-api | INFO: 172.21.0.6:53926 - "POST /agents/a2a/message HTTP/1.1" 504 Gateway Timeout
```

## Solution Statement
Implement Server-Sent Events (SSE) streaming for A2A communication using Pydantic AI's `run_stream_events()` API and FastAPI's `StreamingResponse`. The solution:

1. **Replace Polling with Streaming**: Use `agent.run_stream_events()` to get real-time event updates instead of polling task status
2. **SSE Protocol**: Stream events from backend to frontend using SSE (text/event-stream) for automatic reconnection and browser compatibility
3. **Event Types**: Stream typed events for tool calls, text chunks, status changes, and errors
4. **Frontend EventSource**: Use native EventSource API or fetch with streaming to consume SSE events in React
5. **Graceful Degradation**: Keep existing `/agents/a2a/message` endpoint for non-streaming clients, add new `/agents/a2a/message/stream` endpoint

This approach:
- Eliminates timeout errors by streaming incremental progress
- Provides real-time visibility into agent reasoning and tool usage
- Follows industry standard SSE pattern (used by OpenAI, Anthropic, etc.)
- Maintains backward compatibility with existing clients
- Aligns with Pydantic AI's built-in streaming capabilities

## Relevant Files
Use these files to implement the feature:

### Backend (Python/FastAPI)
- `app/py/agentenv-api/src/agentenv_api/routers/agents.py:213-310` - Current A2A message endpoint with polling logic that needs streaming replacement
- `app/py/agentenv-agents/src/agentenv_agents/workbench_agent.py:87-142` - Workbench agent creation and execution, needs to use `run_stream_events()` instead of `run()`
- `app/py/agentenv-agents/src/agentenv_agents/server.py` - A2A server that may need streaming support configuration
- `app/py/agentenv-core/src/agentenv_core/observability.py` - Tracing utilities that should instrument streaming events

### Frontend (TypeScript/React)
- `app/ts/client/src/hooks/api/useSendA2AMessage.ts` - Current mutation hook needs streaming version with EventSource
- `app/ts/client/src/components/agents/AgentPrompt.tsx` - Chat UI component needs real-time event handling and tool call display
- `app/ts/client/src/api/client.ts:41-50` - API client needs streaming method
- `app/ts/client/src/schemas/a2a-message.schema.ts` - Schemas need streaming event types

### Testing
- `app/py/agentenv-api/tests/test_agents_a2a.py` - A2A endpoint tests need streaming test cases
- `app/ts/client/tests/e2e/agent-prompt.e2e.test.tsx` - E2E tests need streaming interaction validation

### New Files

#### Backend
- `app/py/agentenv-api/src/agentenv_api/models/sse_events.py` - SSE event type definitions and serialization
- `app/py/agentenv-api/tests/test_agents_streaming.py` - Comprehensive streaming endpoint tests

#### Frontend
- `app/ts/client/src/hooks/api/useStreamA2AMessage.ts` - New hook for consuming SSE stream
- `app/ts/client/src/components/agents/ToolCallDisplay.tsx` - Component for rendering tool call events
- `app/ts/client/src/schemas/sse-event.schema.ts` - TypeScript types for SSE events
- `app/ts/client/tests/unit/useStreamA2AMessage.test.ts` - Unit tests for streaming hook

## Implementation Plan

### Phase 1: Foundation - SSE Infrastructure
Set up the core infrastructure for Server-Sent Events streaming on both backend and frontend.

**Backend:**
- Create SSE event type definitions (Pydantic models) for different event kinds (tool_call, tool_result, text_chunk, status, error, completion)
- Implement SSE formatting utilities (event serialization to `event: type\ndata: json\n\n` format)
- Add helper functions for converting Pydantic AI stream events to SSE events

**Frontend:**
- Define TypeScript interfaces for SSE event types matching backend schemas
- Create utility functions for parsing SSE data
- Set up error handling patterns for stream interruptions

### Phase 2: Core Implementation - Streaming Endpoint
Implement the new streaming endpoint using Pydantic AI's streaming capabilities.

**Backend Streaming Endpoint:**
- Add `/agents/a2a/message/stream` POST endpoint that returns `StreamingResponse` with media_type="text/event-stream"
- Use `agent.run_stream_events()` to get async event iterator from Pydantic AI
- Transform Pydantic AI events (TextChunkEvent, FunctionToolCallEvent, FunctionToolResultEvent, etc.) into SSE events
- Include OpenTelemetry trace IDs in stream metadata
- Handle errors gracefully with error events before closing stream
- Set appropriate headers (Cache-Control: no-cache, Connection: keep-alive, X-Accel-Buffering: no)

**Agent Streaming Integration:**
- Update workbench agent query functions to support streaming mode
- Ensure filesystem tools (list_workbench_files, read_workbench_file, search_workbench_files) are properly instrumented for event streaming
- Add timeout configuration for streaming connections (e.g., 5 minutes max)

### Phase 3: Integration - Frontend Streaming Consumer
Build React hooks and components to consume and display the SSE stream.

**Frontend Hooks:**
- Create `useStreamA2AMessage` hook that uses EventSource or fetch with ReadableStream
- Handle SSE connection lifecycle (open, message, error, close events)
- Parse incoming SSE events and update React state incrementally
- Implement automatic reconnection on connection drops
- Provide abort capability for user-initiated cancellation

**UI Components:**
- Update AgentPrompt component to use streaming hook
- Add real-time text rendering as chunks arrive
- Create ToolCallDisplay component showing tool name, arguments, and results
- Add loading indicators for pending tool calls
- Show status messages (e.g., "Agent is thinking...", "Reading files...")
- Display errors inline without breaking the conversation flow

**Browser Compatibility:**
- Use EventSource for simple SSE consumption (preferred)
- Fall back to fetch with ReadableStream for abort/cancellation support
- Handle browser-specific quirks and connection limits

## Step by Step Tasks

### Step 1: Create SSE Event Models (Backend)
- Create `app/py/agentenv-api/src/agentenv_api/models/sse_events.py`
- Define Pydantic models for SSE event types:
  - `SSEEvent` base model with `event` and `data` fields
  - `ToolCallEvent` for function tool calls (tool name, args, call_id)
  - `ToolResultEvent` for tool execution results (call_id, result, success)
  - `TextChunkEvent` for incremental text generation (chunk, position)
  - `StatusEvent` for agent status updates (status message, timestamp)
  - `ErrorEvent` for error conditions (error message, code, recoverable)
  - `CompletionEvent` for stream end (final result, usage stats, trace_id)
- Implement `format_sse(event: SSEEvent) -> str` utility function
- Add unit tests for event serialization

### Step 2: Implement Streaming Endpoint (Backend)
- Update `app/py/agentenv-api/src/agentenv_api/routers/agents.py`
- Add `@router.post("/a2a/message/stream")` endpoint
- Return `StreamingResponse` with `media_type="text/event-stream"`
- Implement async generator function that:
  - Calls `agent.run_stream_events(prompt, deps=deps)`
  - Iterates over Pydantic AI events
  - Transforms to SSE events using pattern matching on event types
  - Yields formatted SSE strings
  - Includes error handling and completion event
- Set SSE headers (Cache-Control, Connection, X-Accel-Buffering)
- Add distributed tracing with span for entire stream
- Add request timeout configuration (300 seconds)

### Step 3: Update Agent for Streaming (Backend)
- Update `app/py/agentenv-agents/src/agentenv_agents/workbench_agent.py`
- Add `async def query_workbench_stream(query: str)` function
- Use `agent.run_stream_events()` instead of `agent.run()`
- Ensure OpenTelemetry instrumentation captures streaming events
- Add logging for stream start/end with event counts

### Step 4: Create Frontend SSE Event Types
- Create `app/ts/client/src/schemas/sse-event.schema.ts`
- Define TypeScript types matching backend SSE event schemas:
  - `SSEEvent` base type
  - `ToolCallEvent`, `ToolResultEvent`, `TextChunkEvent`, `StatusEvent`, `ErrorEvent`, `CompletionEvent`
- Create Zod schemas for runtime validation
- Export discriminated union type for type-safe event handling

### Step 5: Implement Streaming API Client Method
- Update `app/ts/client/src/api/client.ts`
- Add `streamA2AMessage(text: string): Promise<ReadableStream>` method
- Use fetch with streaming response
- Return ReadableStream for consumption by hooks
- Handle non-200 status codes before streaming starts
- Include error parsing for initial connection failures

### Step 6: Create Streaming Hook
- Create `app/ts/client/src/hooks/api/useStreamA2AMessage.ts`
- Implement custom hook that:
  - Takes message text and callback options
  - Returns mutation interface (send, abort, status, events, error)
  - Uses EventSource or fetch ReadableStream to consume SSE
  - Parses SSE events using Zod validation
  - Maintains ordered array of all events received
  - Provides `onToolCall`, `onTextChunk`, `onComplete`, `onError` callbacks
  - Handles cleanup on component unmount
  - Supports abort controller for cancellation
- Include comprehensive JSDoc with examples
- Add loading/pending state management

### Step 7: Create Tool Call Display Component
- Create `app/ts/client/src/components/agents/ToolCallDisplay.tsx`
- Implement component that renders:
  - Tool name as badge/chip (e.g., "read_workbench_file")
  - Formatted arguments (JSON or key-value display)
  - Loading spinner while tool executes
  - Result summary when complete
  - Error state for failed tool calls
  - Expandable details for full result inspection
- Use Material-UI components for consistency
- Add syntax highlighting for code/JSON in results
- Support dark mode

### Step 8: Update Agent Prompt Component for Streaming
- Update `app/ts/client/src/components/agents/AgentPrompt.tsx`
- Replace `useSendA2AMessage` with `useStreamA2AMessage`
- Add state for streaming events and current message being built
- Render tool calls using ToolCallDisplay component
- Show incremental text updates as chunks arrive
- Add "Stop" button during streaming to abort request
- Display status messages (e.g., "Searching files...", "Reading documentation...")
- Handle stream completion and add final message to history
- Show error messages inline without breaking conversation

### Step 9: Write Backend Streaming Tests
- Create `app/py/agentenv-api/tests/test_agents_streaming.py`
- Test SSE event formatting with various event types
- Test streaming endpoint returns correct content-type header
- Test event sequence for simple query (status -> text chunks -> completion)
- Test tool call events appear in stream (call -> result)
- Test error handling mid-stream
- Test stream cleanup and connection close
- Test timeout behavior for long-running streams
- Test concurrent streams don't interfere
- Mock Pydantic AI agent to control event sequence

### Step 10: Write Frontend Streaming Tests
- Create `app/ts/client/tests/unit/useStreamA2AMessage.test.ts`
- Test hook initialization and cleanup
- Test SSE connection establishment
- Test event parsing and state updates
- Test callback invocation for different event types
- Test abort controller cancellation
- Test error handling and reconnection
- Test EventSource fallback behavior
- Mock fetch responses with SSE data

### Step 11: Add E2E Streaming Test
- Update `app/ts/client/tests/e2e/agent-prompt.e2e.test.tsx`
- Add test for streaming message submission
- Verify tool call badges appear during execution
- Verify incremental text rendering
- Verify final message added to history
- Test stop button cancellation
- Test error display for failed streams

### Step 12: Update Documentation
- Add streaming architecture diagram to `app/py/agentenv-api/README.md`
- Document SSE event types and format
- Add examples of consuming streaming endpoint
- Document browser compatibility and EventSource usage
- Add troubleshooting guide for common streaming issues (proxies, buffering, CORS)

### Step 13: Run Validation Commands
- Execute all validation commands listed in "Validation Commands" section
- Fix any regressions or test failures
- Verify streaming works end-to-end in development environment
- Test timeout scenarios don't cause errors
- Verify Phoenix traces capture streaming events

## Testing Strategy

### Unit Tests

**Backend:**
- `test_sse_event_formatting`: Verify each event type serializes to correct SSE format
- `test_sse_event_parsing`: Verify SSE parser handles multi-line data correctly
- `test_pydantic_to_sse_conversion`: Test mapping from Pydantic AI events to SSE events
- `test_stream_generator_happy_path`: Mock agent events and verify SSE output sequence
- `test_stream_generator_error_handling`: Verify errors mid-stream send error event
- `test_stream_timeout`: Verify long streams respect timeout configuration

**Frontend:**
- `test_use_stream_hook_initialization`: Verify hook initial state
- `test_use_stream_hook_event_parsing`: Verify Zod validation of incoming events
- `test_use_stream_hook_callbacks`: Verify callback invocation on events
- `test_use_stream_hook_abort`: Verify abort controller cancels stream
- `test_use_stream_hook_cleanup`: Verify EventSource closes on unmount
- `test_tool_call_display_rendering`: Verify tool call component renders correctly
- `test_tool_call_display_states`: Verify loading/success/error states

### Integration Tests

**Backend:**
- `test_streaming_endpoint_full_flow`: Send request to `/agents/a2a/message/stream` and verify event sequence
- `test_streaming_with_real_agent`: Use test agent with mock tools to verify tool events
- `test_streaming_tracing`: Verify OpenTelemetry traces capture streaming spans
- `test_streaming_concurrent_requests`: Verify multiple simultaneous streams work correctly
- `test_streaming_error_recovery`: Test network interruption handling

**Frontend:**
- `test_streaming_integration_with_api`: Use MSW to mock SSE responses and test full hook flow
- `test_agent_prompt_streaming_ui`: Test component updates correctly with streaming events
- `test_tool_call_display_integration`: Verify tool calls render in conversation

### Edge Cases
- **Stream Interruption**: Network drops mid-stream - verify reconnection or graceful error
- **Malformed SSE Data**: Backend sends invalid JSON - verify error handling
- **Very Long Streams**: 1000+ events - verify memory management and performance
- **Empty Response**: Agent returns no text - verify completion event still sent
- **Tool Call Errors**: Tool execution fails - verify error event with details
- **Browser Refresh**: User refreshes during stream - verify cleanup and no memory leaks
- **Concurrent Abort**: User clicks stop multiple times - verify single abort
- **Slow Tool Execution**: Tool takes 30+ seconds - verify stream stays open
- **Unicode/Emoji in Events**: Verify proper encoding/decoding
- **Large Tool Results**: Tool returns 100KB+ data - verify chunking or truncation

## Acceptance Criteria
1. ✅ New `/agents/a2a/message/stream` endpoint returns `text/event-stream` responses
2. ✅ Streaming endpoint uses `agent.run_stream_events()` from Pydantic AI
3. ✅ SSE events include: `tool_call`, `tool_result`, `text_chunk`, `status`, `error`, `completion`
4. ✅ Tool calls show in UI with name, arguments, and results in real-time
5. ✅ Incremental text renders as agent generates response
6. ✅ No timeout errors for long-running agent tasks (300s max)
7. ✅ Users can abort in-progress requests with "Stop" button
8. ✅ Error handling shows user-friendly messages without breaking UI
9. ✅ OpenTelemetry traces capture streaming events with span metadata
10. ✅ All existing tests pass with zero regressions
11. ✅ New streaming tests achieve >80% coverage
12. ✅ E2E test validates full streaming flow from user input to final response
13. ✅ Documentation includes streaming architecture and usage examples
14. ✅ Backward compatibility: existing `/agents/a2a/message` endpoint still works

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

### Backend Validation
- `cd app/py/agentenv-api && uv run pytest tests/test_agents_streaming.py -v` - Run streaming endpoint tests
- `cd app/py/agentenv-api && uv run pytest tests/test_agents_a2a.py -v` - Verify existing A2A tests pass
- `cd app/py/agentenv-api && uv run pytest -v` - Run all API tests
- `cd app/py/agentenv-agents && uv run pytest -v` - Run all agent tests
- `cd app/py && uv run mypy agentenv-api agentenv-agents` - Type check with zero errors
- `cd app/py && uv run ruff check agentenv-api agentenv-agents` - Lint with zero errors

### Frontend Validation
- `cd app/ts/client && pnpm test:run` - Run all unit tests including streaming hook tests
- `cd app/ts/client && pnpm type-check` - TypeScript compilation with zero errors
- `cd app/ts/client && pnpm lint` - ESLint with zero errors
- `cd app/ts/client && pnpm test:browser:e2e:run` - Run E2E tests including streaming test

### Integration Validation
- `make docker-up` - Start Docker stack (Phoenix, DB, services)
- Navigate to `http://localhost:5173` - Open frontend
- Send message "List the workbench files" - Verify streaming works with tool calls visible
- Send message "Read the README file" - Verify file content streams back
- Send complex query requiring multiple tool calls - Verify all tools show in UI
- Monitor `http://localhost:6006` - Verify traces capture streaming events

### Manual Testing Checklist
- [ ] Streaming endpoint returns SSE format correctly
- [ ] Tool calls appear in UI during execution
- [ ] Text chunks render incrementally
- [ ] Stop button cancels stream
- [ ] Error messages display correctly
- [ ] Long-running tasks (30s+) complete without timeout
- [ ] Multiple consecutive messages work
- [ ] Browser refresh doesn't leak connections
- [ ] Phoenix shows traces for streamed requests

## Notes

### Performance Considerations
- **Buffering**: Disable nginx/proxy buffering for SSE (X-Accel-Buffering: no)
- **Connection Limits**: Browsers limit concurrent SSE connections (6 per domain) - use HTTP/2 if possible
- **Memory**: Ensure streaming doesn't accumulate all events in memory - yield incrementally
- **Timeouts**: Set reasonable timeout (300s) to prevent indefinite connections

### Browser Compatibility
- **EventSource**: Supported in all modern browsers but cannot send custom headers or abort
- **Fetch Streaming**: Requires polyfill for older browsers but supports abort and headers
- **Recommendation**: Use EventSource for simple cases, fetch for abort capability

### Future Enhancements
- **Message History**: Store streamed messages in local storage or backend
- **Retry Logic**: Implement automatic reconnection with exponential backoff
- **Compression**: Consider gzip compression for large tool results
- **Push Notifications**: Implement WebSocket or long-polling fallback for browsers without SSE
- **Rate Limiting**: Add per-user rate limits to prevent abuse

### Security Considerations
- **Input Validation**: Sanitize all user input before streaming
- **Output Escaping**: Ensure SSE data field properly escapes newlines and special characters
- **Authentication**: Verify user authentication before opening stream
- **Resource Limits**: Set max stream duration and event count per stream

### Dependencies to Add
```bash
cd app/py/agentenv-api && uv add sse-starlette  # Optional: helper for SSE in FastAPI
```

Note: FastAPI's `StreamingResponse` natively supports SSE without additional dependencies, but `sse-starlette` provides convenient helpers if needed.

### Reference Documentation
- **Pydantic AI Streaming**: `.claude/references/python/pydantic-ai/agents.md` (lines 117-140)
- **Pydantic AI Events**: `.claude/references/python/pydantic-ai/tools.md` (line 253)
- **A2A Protocol**: `.claude/references/python/pydantic-ai/a2a-integration.md`
- **FastAPI Streaming**: Look up FastAPI StreamingResponse documentation
- **SSE Specification**: https://html.spec.whatwg.org/multipage/server-sent-events.html
