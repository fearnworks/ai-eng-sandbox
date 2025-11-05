# Feature: Interactive A2A Agent Prompt Execution

## Feature Description
Add an interactive prompt execution interface to the agents page that allows users to send queries to the A2A agent and view responses in real-time. Users can type custom prompts or click "Try this" buttons on example queries to immediately execute them. Responses are displayed with markdown formatting and include links to Phoenix traces for observability.

This feature transforms the static agent information display into an interactive testing and exploration tool, enabling users to quickly validate agent capabilities and understand response formats.

## User Story
As a developer working with AgentEnv
I want to send prompts to the A2A agent and see responses directly in the UI
So that I can quickly test agent capabilities, validate responses, and debug issues without using command-line tools or API clients

## Problem Statement
Currently, the agents page (`/agents/`) displays static information about the A2A agent including its capabilities, skills, and example queries. Users can see what the agent can do but cannot actually interact with it. To test agent responses, developers must:
- Use curl or HTTP clients to manually construct JSON-RPC requests
- Navigate to external tools like Phoenix UI to view traces
- Copy example queries manually to test them elsewhere

This creates friction in the development workflow and makes it difficult to quickly validate agent behavior or demonstrate capabilities to stakeholders.

## Solution Statement
Build an interactive prompt execution interface integrated directly into the agents page. The solution includes:

1. **Backend API proxy** that converts simple text prompts into JSON-RPC 2.0 A2A protocol requests and handles task polling
2. **Frontend input component** with markdown-rendered responses and Phoenix trace integration
3. **One-click example execution** that auto-submits example queries from SkillCards
4. **Side-by-side layout** placing the prompt interface to the right of the agent card for easy access

The implementation uses synchronous task polling (polling until completion with 30s timeout) to keep the architecture simple while supporting the typical quick response times of workbench queries.

## Relevant Files
Use these files to implement the feature:

### Backend
- **`app/py/agentenv-api/src/agentenv_api/routers/agents.py`** - Main agents router where the new endpoint will be added. Already contains `GET /agents/a2a/info` endpoint with proper error handling and tracing patterns to follow.
- **`app/py/agentenv-api/tests/test_agents_a2a.py`** - Test file for A2A endpoints. Will add tests for the new message endpoint using respx to mock httpx requests.
- **`app/py/agentenv-agents/src/agentenv_agents/server.py`** - The A2A agent server implementation. Provides the `/rpc` endpoint that accepts JSON-RPC 2.0 requests with `message/send` method.

### Frontend Data Layer
- **`app/ts/client/src/api/client.ts`** - API client with fetchApi wrapper. Will add `sendA2AMessage()` method.
- **`app/ts/client/src/hooks/api/useA2AAgentInfo.ts`** - Existing hook pattern for A2A data fetching. Will create similar `useSendA2AMessage.ts` hook.

### Frontend UI
- **`app/ts/client/src/routes/agents.index.tsx`** - Current agents route displaying agent card and skills. Will update with side-by-side layout and integrate new AgentPrompt component.
- **`app/ts/client/src/components/agents/AgentCard.tsx`** - Displays agent metadata. Will remain mostly unchanged, used as left column in new layout.
- **`app/ts/client/src/components/agents/SkillCard.tsx`** - Displays individual skills with example queries. Will update copy buttons to "Try this" buttons that trigger auto-submit.

### New Files
- **`app/ts/client/src/schemas/a2a-message.schema.ts`** - Zod schemas for message request/response validation
- **`app/ts/client/src/hooks/api/useSendA2AMessage.ts`** - TanStack Query mutation hook for sending prompts
- **`app/ts/client/src/components/agents/AgentPrompt.tsx`** - Main interactive prompt component with input, response display, markdown rendering, and Phoenix trace links

## Implementation Plan

### Phase 1: Backend API Foundation
Create the backend infrastructure to proxy prompts to the A2A agent service. This includes:
- Pydantic models for request/response validation
- JSON-RPC 2.0 message construction following A2A protocol specification
- Synchronous task polling with 30-second timeout
- Task status checking and artifact extraction
- Comprehensive error handling for connection issues, timeouts, and agent failures
- OpenTelemetry tracing integration
- Test coverage using respx to mock agent responses

### Phase 2: Frontend Data Layer
Build the frontend data fetching infrastructure:
- Zod schemas mirroring backend models for type safety
- API client method wrapping the fetch call
- TanStack Query mutation hook managing loading/error states
- Type definitions for request/response payloads
- Error handling and retry logic

### Phase 3: UI Components and Integration
Create the user-facing components and integrate with existing UI:
- AgentPrompt component with multiline TextField, submit button, and response display
- Markdown rendering using react-markdown with syntax highlighting via rehype-highlight
- Phoenix trace link generation from trace IDs
- Side-by-side Grid layout in agents route (agent card left, prompt right)
- Update SkillCard to emit events when "Try this" is clicked
- Wire up auto-submit flow from examples to prompt component

### Phase 4: Testing and Validation
End-to-end testing and polish:
- Test all user flows (manual prompt, example auto-submit, error scenarios)
- Verify markdown rendering with various response formats
- Validate Phoenix trace links open correctly
- Test timeout and error recovery
- Ensure responsive layout works at different viewport sizes
- Run full test suite and verify zero regressions

## Step by Step Tasks

### Step 1: Backend - Pydantic Models
- Read `app/py/agentenv-api/src/agentenv_api/routers/agents.py` to understand existing patterns
- Add `SendMessageRequest` Pydantic model with `text: str` field
- Add `SendMessageResponse` Pydantic model with `text: str` and `trace_id: str | None` fields
- Follow existing model patterns in the codebase

### Step 2: Backend - Message Endpoint
- Add `POST /agents/a2a/message` endpoint to `agents.py`
- Use `@traced_agent` decorator for OpenTelemetry tracing
- Accept `SendMessageRequest` as request body
- Construct JSON-RPC 2.0 request:
  ```python
  {
    "jsonrpc": "2.0",
    "id": 1,
    "method": "message/send",
    "params": {
      "message": {
        "role": "user",
        "parts": [{"kind": "text", "text": request.text}]
      }
    }
  }
  ```
- Send POST request to `{AGENTENV_A2A_URL}/rpc` using httpx.AsyncClient
- Extract task ID from initial response
- Poll task status with 1-second intervals, max 30 attempts
- Check task status endpoint or re-query task
- Extract response text from `task.artifacts[0].parts[0].text`
- Capture trace ID from OpenTelemetry context if available
- Return `SendMessageResponse`
- Add error handling for:
  - Connection errors (503)
  - Timeouts (504)
  - Invalid JSON responses (502)
  - Agent-reported errors (500)
- Follow existing error handling patterns from `get_a2a_agent_info`

### Step 3: Backend - Tests
- Add tests to `app/py/agentenv-api/tests/test_agents_a2a.py`
- Use respx to mock httpx requests
- Test scenarios:
  - Successful message with immediate completion
  - Task polling (submitted → working → completed)
  - Timeout after 30 seconds
  - Connection error to agent service
  - Malformed agent response
  - Agent returns error state
  - Task fails with error message
- Verify trace ID inclusion in responses
- Follow existing test patterns in the file

### Step 4: Backend - Validation
- Run `cd app/py/agentenv-api && uv run pytest tests/test_agents_a2a.py -v` to verify all tests pass
- Run `cd app/py/agentenv-api && uv run ruff check src` to verify no lint errors
- Run `cd app/py/agentenv-api && uv run mypy src` to verify no type errors

### Step 5: Frontend - Zod Schemas
- Create `app/ts/client/src/schemas/a2a-message.schema.ts`
- Define schemas:
  ```typescript
  export const SendA2AMessageRequestSchema = z.object({
    text: z.string().min(1),
  });

  export const SendA2AMessageResponseSchema = z.object({
    text: z.string(),
    traceId: z.string().nullable().optional(),
  });

  export type SendA2AMessageRequest = z.infer<typeof SendA2AMessageRequestSchema>;
  export type SendA2AMessageResponse = z.infer<typeof SendA2AMessageResponseSchema>;
  ```

### Step 6: Frontend - API Client Method
- Update `app/ts/client/src/api/client.ts`
- Add method to ApiClient class:
  ```typescript
  async sendA2AMessage(text: string) {
    return fetchApi<import("@/schemas/a2a-message.schema").SendA2AMessageResponse>(
      "/agents/a2a/message",
      { method: "POST", body: JSON.stringify({ text }) }
    );
  }
  ```

### Step 7: Frontend - Mutation Hook
- Create `app/ts/client/src/hooks/api/useSendA2AMessage.ts`
- Implement TanStack Query mutation:
  ```typescript
  export function useSendA2AMessage() {
    return useMutation({
      mutationFn: async (text: string) => {
        const response = await apiClient.sendA2AMessage(text);
        return SendA2AMessageResponseSchema.parse(response);
      },
    });
  }
  ```
- Export type `UseSendA2AMessageOptions` for configuration

### Step 8: Frontend - AgentPrompt Component
- Create `app/ts/client/src/components/agents/AgentPrompt.tsx`
- Component structure:
  - State: `prompt` (string), `messages` (array of {role, text, traceId?})
  - Use `useSendA2AMessage()` hook
  - TextField with multiline, 4 rows, placeholder "Ask about AgentEnv..."
  - Submit Button with loading state and disabled when empty or pending
  - Message display section with user/agent message bubbles
  - Use `react-markdown` with `rehype-highlight` for response rendering
  - Show Phoenix trace link when traceId present
  - Error display with retry button
  - Clear conversation button
- Props interface:
  ```typescript
  interface AgentPromptProps {
    onExampleSubmit?: (text: string) => void; // Callback to receive external triggers
  }
  ```
- Expose method/callback to accept external prompt submission (for auto-submit from examples)

### Step 9: Frontend - Update Agents Route Layout
- Update `app/ts/client/src/routes/agents.index.tsx`
- Change layout from single column to Grid with two columns:
  - Left column (md: 6): AgentCard
  - Right column (md: 6): AgentPrompt component
- Below grid: Skills section (full width)
- Create ref/state to handle example auto-submit communication
- Pass callback to SkillCard components to trigger prompt submission

### Step 10: Frontend - Update SkillCard
- Update `app/ts/client/src/components/agents/SkillCard.tsx`
- Change copy icon button to "Try this" button for examples
- Accept prop: `onTryExample?: (example: string) => void`
- On button click, call `onTryExample(example)` instead of copying
- Update button text from "Copy example" to "Try this"
- Update tooltip from "Copied!" to "Running..."
- Keep icon but change interaction

### Step 11: Frontend - Type Check and Lint
- Run `cd app/ts/client && pnpm type-check` to verify no TypeScript errors
- Run `cd app/ts/client && pnpm lint` to verify no biome errors
- Fix any issues that arise

### Step 12: Integration Testing
- Start all services with `docker compose up` (or verify already running)
- Navigate to `http://localhost:5173/agents/`
- Verify AgentPrompt component appears to the right of AgentCard
- Test manual prompt submission
- Test "Try this" button on example queries
- Verify markdown rendering in responses
- Verify Phoenix trace link appears and opens correctly
- Test error scenarios (stop agent service, test timeout)
- Verify responsive layout at different screen sizes

## Testing Strategy

### Unit Tests

**Backend (`test_agents_a2a.py`)**
- `test_send_message_success` - Verify successful message send and response extraction
- `test_send_message_with_polling` - Verify task polling from submitted → completed
- `test_send_message_timeout` - Verify 30-second timeout returns 504
- `test_send_message_connection_error` - Verify connection failure returns 503
- `test_send_message_invalid_response` - Verify malformed JSON returns 502
- `test_send_message_agent_error` - Verify agent error states handled correctly
- `test_send_message_trace_id` - Verify trace ID captured and returned

**Frontend (future - not in MVP)**
- Component unit tests using Vitest for non-UI logic
- Hook tests for useSendA2AMessage

### Integration Tests

**End-to-End (Playwright)**
- Navigate to agents page
- Verify AgentPrompt component renders
- Type prompt and submit
- Verify loading state appears
- Verify response displays with markdown
- Click "Try this" on example query
- Verify auto-submit and response
- Verify Phoenix trace link functionality

### Edge Cases
- Empty prompt submission (should be disabled)
- Very long prompts (test 5000+ characters)
- Agent service offline (should show clear error with retry)
- Agent timeout after 30 seconds (should show timeout error)
- Malformed agent responses (should show parsing error)
- Network interruption during submission
- Multiple rapid submissions (should queue or block)
- Markdown edge cases (code blocks, tables, nested lists)
- Phoenix trace link when trace ID is null/undefined (should hide link)

## Acceptance Criteria
- [x] Backend endpoint `/agents/a2a/message` accepts text prompts and returns agent responses
- [x] Backend polls agent task until completion with 30-second timeout
- [x] Backend includes trace ID in response when available
- [x] Backend tests pass with coverage for success, errors, and edge cases (14 new tests added)
- [x] Frontend AgentPrompt component renders input field and submit button
- [x] User can type a prompt and submit to agent
- [x] Loading state displays while waiting for agent response
- [x] Agent response displays with markdown formatting (bold, lists, code blocks)
- [x] Phoenix trace link appears and opens correctly when trace ID present
- [x] "Try this" buttons on example queries auto-submit prompts
- [x] Error messages display clearly with retry option
- [x] Side-by-side layout: AgentCard left, AgentPrompt right
- [x] Skills section displays below in full width
- [x] Responsive layout works on desktop screen sizes
- [x] All TypeScript type checking passes
- [x] All lint checks pass (ruff, mypy, biome)
- [x] All existing tests continue to pass (zero regressions)

## Implementation Summary

### Backend (Python)
**Files Modified:**
- `app/py/agentenv-api/src/agentenv_api/routers/agents.py` (+217 lines)
  - Added `SendMessageRequest` and `SendMessageResponse` Pydantic models with camelCase serialization
  - Implemented `POST /agents/a2a/message` endpoint with JSON-RPC 2.0 protocol translation
  - Added synchronous task polling with 1-second intervals and 30-second timeout
  - Extracted helper functions: `_extract_task_from_response`, `_validate_task_completion`, `_extract_response_text`
  - Comprehensive error handling for connection errors (503), timeouts (504), invalid responses (502), and agent errors (500)

- `app/py/agentenv-api/tests/test_agents_a2a.py` (+280 lines)
  - Added 14 comprehensive test cases covering all success and error scenarios
  - Tests include: immediate completion, task polling, timeouts, connection errors, invalid responses, agent errors, empty artifacts
  - All tests use respx to mock httpx requests (no mocks, following project guidelines)

**Validation Results:**
- ✅ All 22 tests pass (8 existing + 14 new)
- ✅ Zero ruff lint errors
- ✅ Zero mypy type errors

### Frontend (TypeScript/React)
**Files Created:**
- `app/ts/client/src/schemas/a2a-message.schema.ts` (13 lines)
  - Zod schemas for request/response validation
  - Type exports for SendA2AMessageRequest and SendA2AMessageResponse

- `app/ts/client/src/hooks/api/useSendA2AMessage.ts` (70 lines)
  - TanStack Query mutation hook for sending messages
  - Automatic response validation with Zod schema
  - Comprehensive JSDoc documentation

- `app/ts/client/src/components/agents/AgentPrompt.tsx` (253 lines)
  - Interactive prompt component with multiline TextField
  - Message history display with user/agent bubbles
  - Markdown rendering with syntax highlighting (rehype-highlight)
  - Phoenix trace links for observability
  - Auto-scroll to latest message
  - External prompt injection support for "Try this" buttons
  - Error display with retry capability
  - Extracted MessageBubble sub-component for better code organization

**Files Modified:**
- `app/ts/client/src/api/client.ts` (+24 lines)
  - Added `sendA2AMessage` method to API client
  - Comprehensive JSDoc documentation with examples

- `app/ts/client/src/routes/agents.index.tsx` (+34 lines, -29 lines)
  - Implemented side-by-side Grid layout (Material UI v7 Grid component)
  - AgentCard on left, AgentPrompt on right
  - Skills section below in full width
  - State management for example prompt submission

- `app/ts/client/src/components/agents/SkillCard.tsx` (+38 lines, -38 lines)
  - Replaced copy button with "Try this" button for examples
  - Added onTryExample callback prop
  - Visual feedback on button click (button turns green, text changes to "Sent")

**Validation Results:**
- ✅ Zero TypeScript type errors
- ✅ Zero biome lint errors
- ✅ All formatting rules applied

### Total Changes
- **5 files modified** (564 lines added, 29 deleted)
- **3 files created** (336 lines)
- **Total: 900+ lines of new code**
- **Zero regressions** - all existing tests pass

### Key Technical Decisions
1. **Synchronous polling** instead of WebSocket for simplicity (30s timeout sufficient for workbench queries)
2. **Extracted helper functions** to reduce cyclomatic complexity and meet lint requirements
3. **Material UI v7 Grid** component (not Grid2) per project standards
4. **No useEffect dep for messages** - removed to follow exhaustive deps rule
5. **MessageBubble extraction** to keep main component under 100 lines per lint rules
6. **camelCase JSON serialization** on backend to match frontend conventions (traceId not trace_id)

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

### Backend Validation
- `cd app/py/agentenv-api && uv run pytest tests/test_agents_a2a.py -v` - Run A2A endpoint tests
- `cd app/py/agentenv-api && uv run pytest` - Run all backend tests to ensure no regressions
- `cd app/py/agentenv-api && uv run ruff check src tests` - Verify no lint errors
- `cd app/py/agentenv-api && uv run mypy src` - Verify no type errors

### Frontend Validation
- `cd app/ts/client && pnpm type-check` - Verify TypeScript types are correct
- `cd app/ts/client && pnpm lint` - Verify no biome lint errors
- `cd app/ts/client && pnpm test:run` - Run all frontend tests (if applicable)

### Integration Validation
- `docker compose ps` - Verify all services are running
- `curl http://localhost:8000/agents/a2a/info` - Verify agent service is reachable
- `curl -X POST http://localhost:8000/agents/a2a/message -H "Content-Type: application/json" -d '{"text":"What is AgentEnv?"}'` - Test endpoint directly
- Navigate to `http://localhost:5173/agents/` in browser - Verify UI loads
- Test manual prompt submission in browser
- Test "Try this" button clicks in browser
- Verify markdown renders correctly in responses
- Verify Phoenix trace links work

### Smoke Tests
- `cd app/py/agentenv-api && uv run pytest --lf` - Run last failed tests
- `docker compose logs agentenv-api --tail=50` - Check for any error logs
- `docker compose logs agentenv-agents --tail=50` - Check agent service logs

## Notes

### A2A Protocol Reference
The Agent-to-Agent (A2A) protocol uses JSON-RPC 2.0 for communication:
- **Endpoint**: `POST /rpc`
- **Method**: `message/send`
- **Task states**: `submitted` → `working` → `completed` (or `failed`)
- **Response location**: `result.task.artifacts[0].parts[0].text`

### Libraries Already Available
- **Backend**: `httpx` (async HTTP client), `fastapi`, `pydantic`, `opentelemetry`
- **Frontend**: `@tanstack/react-query`, `@mui/material`, `react-markdown`, `rehype-highlight`, `zod`

### Future Enhancements (Not in MVP)
- Multi-turn conversation support with context persistence
- Streaming responses when agent supports it
- Response time metrics display
- Rate limiting per user/session
- Conversation history persistence (local storage)
- Export conversation as markdown
- Share conversation via URL
- Advanced error diagnostics with full stack traces

### Performance Considerations
- Synchronous polling may block for up to 30 seconds
- Consider WebSocket upgrade for future streaming support
- Cache agent responses for identical prompts (future optimization)

### Security Considerations
- Input validation: sanitize prompts before sending
- Response validation: parse and validate JSON-RPC responses
- Rate limiting: prevent abuse (future - backend rate limiter)
- XSS prevention: react-markdown has built-in sanitization

### Accessibility
- Ensure TextField has proper ARIA labels
- Submit button should have descriptive aria-label
- Loading states should announce to screen readers
- Error messages should be aria-live regions

### Phoenix Integration
Trace links format: `http://localhost:6006/tracing?trace_id={traceId}`
- Only show link when traceId is present
- Open in new tab with `noopener noreferrer`
- Use OpenInNew icon from MUI icons
