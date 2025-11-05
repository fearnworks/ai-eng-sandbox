# Feature: A2A Agent Information Display in Web UI

## Feature Description
Replace the placeholder "Create Agent" form with a comprehensive agent information display that shows the running A2A (Agent-to-Agent) agent's details. The feature will fetch agent metadata from the agentenv-agents service (running on port 8001) and display it in an intuitive, user-friendly interface. This includes agent name, version, description, skills, capabilities, and protocol information.

The A2A agent service is already fully deployed and operational with the agent card available at `/.well-known/agent-card.json`. This feature exposes that information through the REST API and renders it in the web UI, removing the temporary create-agent form that was only a placeholder.

## User Story
As a **developer or user of AgentEnv**
I want to **view information about the available A2A agent in the web interface**
So that **I can understand what capabilities the agent has, what questions I can ask it, and how to interact with it effectively**

## Problem Statement
Currently, the `/agents/create` route displays a placeholder form for creating agents. However, AgentEnv already has a fully functional A2A agent (AgentEnv Workbench Assistant) running at port 8001 with comprehensive metadata available via its agent card endpoint. Users have no way to discover:

- What agent is available
- What the agent can do (skills)
- Example queries to try
- Agent version and protocol information
- Agent status and availability

This creates a poor user experience where the running agent is invisible to users, and the UI shows a non-functional placeholder form instead of useful information.

## Solution Statement
Create a backend API proxy endpoint that fetches the A2A agent card from the agentenv-agents service, and build a frontend UI that displays this information in a clean, organized format. Replace the existing `/agents/create` route with an `/agents` route that shows:

1. **Agent Overview Card**: Name, description, version, and status
2. **Skills Display**: Each skill with description, tags, and example queries
3. **Technical Details**: Protocol version, supported I/O modes, capabilities
4. **Interactive Elements**: Copy example queries, link to Phoenix traces, agent health status

The implementation follows existing patterns:
- Backend: FastAPI endpoint with httpx for service-to-service communication
- Frontend: TanStack Query for data fetching, Zod schemas for validation, Material-UI components for UI
- Error handling: Graceful fallbacks with retry options
- Loading states: Skeletons and spinners during data fetch

## Relevant Files

### Backend Files
- **`app/py/agentenv-api/src/agentenv_api/routers/agents.py`** - Current placeholder agent router with `list_agents()` endpoint. Will add new `get_a2a_agent_info()` endpoint to proxy the agent card from agentenv-agents service.

- **`app/py/agentenv-api/src/agentenv_api/main.py`** - Main FastAPI application. Includes agents router, no changes needed but useful for understanding app structure.

- **`app/py/agentenv-api/tests/test_agents.py`** (exists) - Existing agent endpoint tests. Will add tests for new A2A info endpoint.

- **`.env.example`** - Environment configuration template. Already includes `AGENTENV_A2A_URL` configuration for agent service URL.

### Frontend Files
- **`app/ts/client/src/routes/agents.create.tsx`** - Current placeholder form route. Will be replaced with new agent info display route at `agents.tsx` (or `agents.index.tsx`).

- **`app/ts/client/src/api/client.ts`** - API client with typed methods. Will add `getA2AAgentInfo()` method to fetch agent card.

- **`app/ts/client/src/schemas/api.schema.ts`** - Existing API schemas. Contains basic `AgentSchema` and `AgentsResponseSchema`. Will be supplemented by new A2A-specific schemas.

- **`app/ts/client/src/components/common/DataCard.tsx`** - Reusable card component for displaying data. Perfect for showing agent information sections.

- **`app/ts/client/src/components/common/LoadingSpinner.tsx`** - Loading state component. Will use for data fetching states.

- **`app/ts/client/src/components/common/ErrorAlert.tsx`** - Error display component. Will use for error handling.

- **`app/ts/client/src/components/common/StatusBadge.tsx`** - Status indicator component. Will use to show agent online/offline status.

- **`app/ts/client/src/hooks/api/useHealthCheck.ts`** - Example of TanStack Query hook pattern. Reference for creating useA2AAgentInfo hook.

### Reference Documentation
- **`.claude/references/ai/a2a/overview.md`** - Complete A2A protocol overview. Explains agent cards, skills, tasks, and JSON-RPC messaging.

- **`.claude/references/python/pydantic-ai/a2a-integration.md`** - Pydantic AI A2A implementation guide. Shows how the agent service implements A2A protocol.

- **`.claude/references/frontend/tanstack-query.md`** - TanStack Query patterns and best practices for data fetching.

- **`.claude/references/frontend/material-ui.md`** - Material-UI v7 component reference and theming guide.

### Service Configuration
- **`docker-compose.yml`** - Docker services configuration. Shows agentenv-agents service running on port 8001 with health checks.

- **`app/py/agentenv-agents/src/agentenv_agents/server.py`** - A2A agent server implementation. Creates FastA2A app with agent card at `/.well-known/agent-card.json`.

### New Files

#### Backend
- **`app/py/agentenv-api/tests/test_agents_a2a.py`** - Tests for new A2A agent info endpoint including success cases, error handling, and service unavailability.

#### Frontend
- **`app/ts/client/src/schemas/a2a.schema.ts`** - Zod schemas for A2A agent card structure (skills, capabilities, agent metadata).

- **`app/ts/client/src/hooks/api/useA2AAgentInfo.ts`** - TanStack Query hook for fetching agent card with appropriate caching and refetch strategy.

- **`app/ts/client/src/routes/agents.index.tsx`** - New agent list/info route replacing the create form. Displays agent card information.

- **`app/ts/client/src/components/agents/AgentCard.tsx`** - Reusable component to display agent overview information.

- **`app/ts/client/src/components/agents/SkillCard.tsx`** - Component to display individual skill information with examples.

## Implementation Plan

### Phase 1: Foundation - Backend API Proxy
Set up the backend infrastructure to fetch and expose A2A agent card information from the agentenv-agents service through the REST API.

**Key Tasks:**
- Add httpx dependency for HTTP client functionality
- Create backend endpoint to proxy agent card
- Add error handling for service unavailability
- Add OpenTelemetry tracing
- Write backend tests

**Deliverable:** Working `/agents/a2a/info` API endpoint that returns agent card JSON

### Phase 2: Core Implementation - Frontend Data Layer
Build the frontend data fetching layer with schemas, API client methods, and React hooks following existing patterns.

**Key Tasks:**
- Define Zod schemas for A2A agent card structure
- Add API client method for fetching agent info
- Create custom TanStack Query hook
- Configure appropriate caching strategy

**Deliverable:** Type-safe data fetching hook that provides agent card data with loading/error states

### Phase 3: Integration - UI Components and Route
Create the user-facing UI components and integrate with the data layer. Replace the placeholder create form with the agent information display.

**Key Tasks:**
- Build AgentCard and SkillCard components
- Create new agent info route
- Remove old create form route
- Add loading and error states
- Implement responsive design
- Add interactive elements (copy examples, links)

**Deliverable:** Complete agent information display replacing the old form, accessible at `/agents`

## Step by Step Tasks

### 1. Backend: Add httpx Dependency
- Navigate to `app/py/agentenv-api/`
- Run `uv add httpx` to add HTTP client library
- Verify httpx is added to `pyproject.toml` dependencies

### 2. Backend: Create A2A Agent Info Endpoint
- Open `app/py/agentenv-api/src/agentenv_api/routers/agents.py`
- Import required modules: `httpx`, `os`, `HTTPException`
- Add new endpoint `@router.get("/a2a/info")` with `@traced_agent` decorator
- Implement async function that:
  - Gets agent URL from environment variable `AGENTENV_A2A_URL` (default: `http://agentenv-agents:8001`)
  - Uses httpx.AsyncClient to fetch `/.well-known/agent-card.json`
  - Handles timeouts (5 second timeout)
  - Handles connection errors with appropriate HTTP exceptions
  - Returns parsed JSON response
- Add docstring explaining the endpoint purpose
- Add response model type annotation using `dict` (or create Pydantic model if time permits)

### 3. Backend: Add Error Handling
- Add try-except blocks for:
  - `httpx.ConnectError` - Service unavailable (503 Service Unavailable)
  - `httpx.TimeoutException` - Request timeout (504 Gateway Timeout)
  - `httpx.HTTPStatusError` - Non-200 responses (502 Bad Gateway)
  - Generic exceptions (500 Internal Server Error)
- Include helpful error messages for debugging
- Log errors using Python logging

### 4. Backend: Write Tests for A2A Endpoint
- Create `app/py/agentenv-api/tests/test_agents_a2a.py`
- Import required test fixtures and httpx mock utilities
- Write test cases:
  - `test_get_a2a_agent_info_success` - Successful fetch returns agent card
  - `test_get_a2a_agent_info_service_unavailable` - Handle connection error
  - `test_get_a2a_agent_info_timeout` - Handle timeout
  - `test_get_a2a_agent_info_invalid_response` - Handle non-200 status
- Use `respx` or similar library for mocking httpx requests
- Verify correct HTTP status codes returned
- Run tests: `cd app/py/agentenv-api && uv run pytest tests/test_agents_a2a.py -v`

### 5. Backend: Run All Tests and Lint
- Run full test suite: `make test-python`
- Run linting: `make lint`
- Fix any issues that arise

### 6. Frontend: Create A2A Schemas
- Create new file `app/ts/client/src/schemas/a2a.schema.ts`
- Import Zod: `import { z } from "zod"`
- Define schemas matching A2A agent card structure:
  - `A2ASkillSchema` - For skill objects (id, name, description, tags, examples, inputModes, outputModes)
  - `A2ACapabilitiesSchema` - For capabilities object (streaming, pushNotifications, stateTransitionHistory)
  - `A2AAgentCardSchema` - Main schema (name, description, url, version, protocolVersion, skills, defaultInputModes, defaultOutputModes, capabilities)
- Export TypeScript types: `export type A2AAgentCard = z.infer<typeof A2AAgentCardSchema>`
- Add JSDoc comments explaining each schema

### 7. Frontend: Add API Client Method
- Open `app/ts/client/src/api/client.ts`
- Import A2A types: `import type { A2AAgentCard } from "@/schemas/a2a.schema"`
- Add method to apiClient object:
  ```typescript
  async getA2AAgentInfo() {
    return fetchApi<A2AAgentCard>("/agents/a2a/info");
  }
  ```
- Add JSDoc comment documenting the method

### 8. Frontend: Create TanStack Query Hook
- Create new file `app/ts/client/src/hooks/api/useA2AAgentInfo.ts`
- Import required dependencies: `useQuery`, `UseQueryOptions` from TanStack Query
- Import API client and schemas
- Define query key constant: `export const a2aAgentInfoQueryKey = ["a2a", "agent-info"] as const`
- Create fetch function:
  ```typescript
  async function fetchA2AAgentInfo(): Promise<A2AAgentCard> {
    const response = await apiClient.getA2AAgentInfo();
    return A2AAgentCardSchema.parse(response);
  }
  ```
- Create custom hook `useA2AAgentInfo`:
  - Wrap useQuery with queryKey and queryFn
  - Set `staleTime: 5 * 60 * 1000` (5 minutes - agent card rarely changes)
  - Set `retry: 3` for resilience
  - Accept optional UseQueryOptions parameter for overrides
- Export hook with proper TypeScript types

### 9. Frontend: Create AgentCard Component
- Create new file `app/ts/client/src/components/agents/AgentCard.tsx`
- Import Material-UI components: Card, CardContent, Typography, Box, Chip
- Import StatusBadge component
- Define props interface:
  ```typescript
  interface AgentCardProps {
    name: string;
    description: string;
    version: string;
    protocolVersion: string;
    url: string;
    isOnline?: boolean;
  }
  ```
- Implement component:
  - Display agent name as Card title with StatusBadge
  - Show version and protocol version as subtitle
  - Display description
  - Show URL with copy button
  - Use theme spacing and colors
  - Make responsive with sx prop
- Export component

### 10. Frontend: Create SkillCard Component
- Create new file `app/ts/client/src/components/agents/SkillCard.tsx`
- Import Material-UI components: Card, CardContent, Typography, Box, Chip, IconButton, Tooltip
- Import icons: ContentCopy from @mui/icons-material
- Define props interface:
  ```typescript
  interface SkillCardProps {
    skill: A2ASkill; // from a2a.schema.ts
  }
  ```
- Implement component:
  - Display skill name and description
  - Show tags as Chips
  - Display example queries with copy-to-clipboard buttons
  - Show input/output modes
  - Use card elevation and hover effects
  - Implement copy functionality using navigator.clipboard API
- Add toast/snackbar notification on copy (optional)
- Export component

### 11. Frontend: Create Agent Info Route
- Create new file `app/ts/client/src/routes/agents.index.tsx`
- Import TanStack Router: `createFileRoute`
- Import Material-UI components: Container, Box, Typography, Grid, Button
- Import custom components: PageHeader, MainContent, LoadingSpinner, ErrorAlert, AgentCard, SkillCard
- Import hook: `useA2AAgentInfo`
- Implement route component:
  - Use useA2AAgentInfo hook to fetch data
  - Show LoadingSpinner while loading
  - Show ErrorAlert on error with retry button
  - Display AgentCard with agent metadata
  - Display grid of SkillCards for each skill
  - Add "View in Phoenix" link button (to http://localhost:6006)
  - Add proper spacing and responsive layout
- Create route export:
  ```typescript
  export const Route = createFileRoute("/agents/")({
    component: AgentsRoute,
  });
  ```

### 12. Frontend: Remove Old Create Form Route
- Delete file `app/ts/client/src/routes/agents.create.tsx`
- Delete file `app/ts/client/src/components/forms/CreateAgentForm.tsx` (if it only serves the deleted route)
- Update any navigation links that pointed to `/agents/create` (check Sidebar component if it exists)

### 13. Frontend: Update Navigation
- Check if `app/ts/client/src/components/layout/Sidebar.tsx` exists
- If it references `/agents/create`, update to `/agents`
- Update any breadcrumbs or navigation menus
- Ensure "Agents" navigation item points to new route

### 14. Frontend: Add Agent Status Check
- Update `useA2AAgentInfo` hook to detect online status:
  - If query succeeds, agent is online
  - If query fails with network error, agent is offline
- Pass online status to AgentCard component
- Display green badge for online, red for offline

### 15. Frontend: Type Checking and Linting
- Run TypeScript type checking: `cd app/ts/client && pnpm type-check`
- Run linting: `cd app/ts/client && pnpm lint`
- Fix any type errors or lint warnings
- Ensure all imports are properly typed

### 16. Integration: Test Full Stack
- Start Docker services: `make docker-up`
- Wait for all services to be healthy
- Open browser to http://localhost:5173/agents
- Verify agent information displays correctly
- Test error states by stopping agentenv-agents container
- Test loading states by throttling network
- Verify responsive design on different screen sizes
- Test copy-to-clipboard functionality

### 17. Integration: Manual Testing Checklist
- [ ] Agent card displays with correct name, version, description
- [ ] Status badge shows "Online" in green
- [ ] Skills render as separate cards
- [ ] Example queries have copy buttons
- [ ] Clicking copy button copies text to clipboard
- [ ] Loading spinner appears briefly on page load
- [ ] Error alert appears if agent service is down
- [ ] Retry button works in error state
- [ ] "View in Phoenix" link opens http://localhost:6006
- [ ] Page is responsive on mobile/tablet/desktop
- [ ] No console errors in browser DevTools
- [ ] No TypeScript errors in IDE

### 18. Validation: Run All Validation Commands
- Execute every command in the "Validation Commands" section below
- Verify all commands execute without errors
- Check that all tests pass
- Confirm zero linting issues
- Verify application runs correctly

## Testing Strategy

### Unit Tests

#### Backend Tests (`app/py/agentenv-api/tests/test_agents_a2a.py`)
- **Test successful agent info fetch**
  - Mock httpx response with valid agent card JSON
  - Assert endpoint returns 200 status
  - Verify response matches agent card structure

- **Test service unavailable error**
  - Mock httpx.ConnectError
  - Assert endpoint returns 503 status
  - Verify error message includes helpful info

- **Test timeout error**
  - Mock httpx.TimeoutException
  - Assert endpoint returns 504 status
  - Verify timeout error message

- **Test invalid response**
  - Mock 500 response from agent service
  - Assert endpoint returns 502 status
  - Verify error handling

- **Test environment variable configuration**
  - Test with custom AGENTENV_A2A_URL
  - Verify correct URL is used

#### Frontend Tests (Optional - if time permits)
- **Hook tests** (`app/ts/client/tests/unit/hooks/useA2AAgentInfo.test.ts`)
  - Test successful data fetch and parsing
  - Test error handling
  - Test caching behavior
  - Test query key structure

- **Component tests** (if using Vitest for component tests)
  - Test AgentCard renders with props
  - Test SkillCard copy functionality
  - Test loading states
  - Test error states

### Integration Tests

#### End-to-End Flow
- **Full stack integration**
  - Start all Docker services
  - Navigate to /agents route
  - Verify data flows from agentenv-agents → agentenv-api → frontend
  - Check network tab for correct API calls
  - Verify no console errors

- **Error handling integration**
  - Stop agentenv-agents container
  - Verify frontend shows error state
  - Check error message is user-friendly
  - Test retry functionality
  - Restart container and verify recovery

- **Data refresh**
  - Load agent page
  - Modify agent service (if possible)
  - Wait for refetch or manually refresh
  - Verify updated data appears

### Edge Cases

1. **Agent service temporarily unavailable**
   - Simulate by stopping Docker container
   - Verify graceful error handling with retry option
   - Confirm error message is clear to users

2. **Network timeout**
   - Simulate slow network with DevTools throttling
   - Verify loading state persists appropriately
   - Check timeout error is handled (5 second timeout)

3. **Malformed agent card response**
   - Mock invalid JSON structure in tests
   - Verify Zod schema validation catches errors
   - Ensure user sees meaningful error message

4. **Empty skills array**
   - Mock agent card with no skills
   - Verify UI handles empty state gracefully
   - Show "No skills available" message

5. **Very long skill descriptions**
   - Test with lengthy text in skills
   - Verify text wraps properly
   - Check card layout doesn't break

6. **Special characters in agent data**
   - Test with HTML entities, emojis, etc.
   - Verify proper escaping and rendering
   - Check no XSS vulnerabilities

7. **Browser compatibility**
   - Test clipboard API in different browsers
   - Verify fallback for browsers without clipboard support
   - Test on Chrome, Firefox, Safari

8. **Race conditions**
   - Test rapid navigation away and back to page
   - Verify query cancellation works
   - Check no memory leaks from pending requests

9. **Stale data**
   - Load page, wait 6 minutes (past staleTime)
   - Verify data refetches automatically
   - Check background refetch doesn't disrupt UI

10. **Missing environment variables**
    - Test backend without AGENTENV_A2A_URL
    - Verify default URL is used
    - Check error handling if default fails

## Acceptance Criteria

1. **Backend API Endpoint**
   - [x] `/agents/a2a/info` endpoint exists and is accessible
   - [x] Endpoint successfully proxies agent card from agentenv-agents service
   - [x] Returns valid JSON matching A2A agent card structure
   - [x] Handles errors gracefully with appropriate HTTP status codes
   - [x] Has 5-second timeout to prevent hanging requests
   - [x] Includes OpenTelemetry tracing for observability
   - [x] All backend tests pass with 100% coverage of new code

2. **Frontend Data Layer**
   - [x] Zod schemas defined for complete A2A agent card structure
   - [x] API client method added and properly typed
   - [x] TanStack Query hook created with appropriate caching (5 min staleTime)
   - [x] Hook includes retry logic (3 retries)
   - [x] TypeScript types exported and available throughout app
   - [x] No TypeScript errors or warnings

3. **User Interface**
   - [x] Agent information displays in a clean, organized layout
   - [x] Agent name, version, and description are prominently shown
   - [x] Status badge indicates if agent is online/offline
   - [x] Each skill is displayed in its own card with:
     - Skill name and description
     - Tags as visual chips
     - Example queries with copy buttons
     - Input/output mode information
   - [x] Loading state shows spinner during data fetch
   - [x] Error state shows helpful message with retry button
   - [x] "View in Phoenix" link navigates to http://localhost:6006
   - [x] Copy-to-clipboard functionality works for example queries
   - [x] UI is responsive on mobile, tablet, and desktop screens
   - [x] Follows Material-UI design patterns and theme

4. **Navigation**
   - [x] Old `/agents/create` route is removed
   - [x] New `/agents` route is accessible
   - [x] Navigation links updated to point to new route
   - [x] No broken links in application

5. **Error Handling**
   - [x] Graceful degradation when agent service is unavailable
   - [x] Clear error messages for users
   - [x] Retry mechanism works correctly
   - [x] Timeout errors handled appropriately
   - [x] No uncaught exceptions or console errors

6. **Performance**
   - [x] Initial page load is fast (< 2 seconds with agent service running)
   - [x] Data is cached appropriately (5 minute staleTime)
   - [x] Background refetches don't disrupt user experience
   - [x] No memory leaks from React hooks or queries

7. **Code Quality**
   - [x] All Python tests pass
   - [x] All linting checks pass (ruff, mypy, biome, tsc)
   - [x] Code follows existing patterns and conventions
   - [x] Proper TypeScript typing throughout
   - [x] JSDoc comments on public APIs
   - [x] No TODO or FIXME comments in production code

8. **Documentation**
   - [x] API endpoint documented with docstrings
   - [x] Component props documented with JSDoc
   - [x] Schemas have explanatory comments
   - [x] README updated if necessary

## Validation Commands

Execute every command to validate the feature works correctly with zero regressions.

```bash
# Navigate to project root
cd /ai-eng-sandbox

# Ensure all Docker services are running
make docker-down
make docker-up

# Wait for services to be healthy (30 seconds)
sleep 30

# Check all services are running
docker compose ps

# Verify agentenv-agents service is healthy
docker inspect agentenv-agents | jq '.[0].State.Health.Status'

# Test backend A2A endpoint directly
echo "Testing backend A2A endpoint..."
curl -s http://localhost:8000/api/agents/a2a/info | jq '.name, .version, .skills | length'

# Run Python backend tests
echo "Running backend tests..."
cd app/py/agentenv-api
uv run pytest tests/test_agents_a2a.py -v

# Run all Python tests to ensure no regressions
echo "Running all Python tests..."
cd /ai-eng-sandbox
make test-python

# Run Python linting
echo "Running Python linting..."
make lint

# Run frontend type checking
echo "Running TypeScript type checking..."
cd app/ts/client
pnpm type-check

# Run frontend linting
echo "Running frontend linting..."
pnpm lint

# Run frontend tests (if any exist)
echo "Running frontend tests..."
pnpm test:run

# Build frontend to ensure no build errors
echo "Building frontend..."
pnpm build

# Verify frontend accessible
echo "Testing frontend accessibility..."
curl -s http://localhost:5173 | grep -q "AgentEnv" && echo "✓ Frontend is accessible"

# Test agent route specifically (check HTML includes agent reference)
echo "Testing /agents route..."
curl -s http://localhost:5173/agents | grep -q "agent" && echo "✓ Agent route exists"

# Manual verification checklist
echo ""
echo "=========================================="
echo "MANUAL VERIFICATION REQUIRED:"
echo "=========================================="
echo "1. Open http://localhost:5173/agents in browser"
echo "2. Verify agent information displays correctly"
echo "3. Check that skills are shown with examples"
echo "4. Test copy-to-clipboard for example queries"
echo "5. Verify status badge shows 'Online' (green)"
echo "6. Click 'View in Phoenix' link (should open http://localhost:6006)"
echo "7. Test error state: docker compose stop agentenv-agents"
echo "8. Verify error message appears with retry button"
echo "9. Restart agent: docker compose start agentenv-agents"
echo "10. Verify page recovers automatically or after retry"
echo "11. Test responsive design (resize browser window)"
echo "12. Check browser console for errors (should be none)"
echo "=========================================="

# Clean up
echo ""
echo "All validation commands completed!"
echo "Review manual verification checklist above."
```

## Notes

### Dependencies Added
- **Backend**: `httpx` - HTTP client for async service-to-service communication. This is the standard async HTTP client for Python and integrates well with FastAPI.

### Future Considerations

1. **Agent Interaction UI**
   - Future phase could add a chat interface to interact with the agent
   - Use the A2A JSON-RPC protocol to send messages
   - Display agent responses in conversation format
   - Integrate with Phoenix traces to show execution flow

2. **Multiple Agent Support**
   - Current implementation assumes single agent
   - Could extend to support multiple agents if needed
   - Would require agent discovery/registry mechanism

3. **Skill Testing Interface**
   - Add "Try this example" buttons that open a pre-filled chat
   - Allow users to quickly test agent capabilities
   - Show example responses for each skill

4. **Real-time Status Updates**
   - Use WebSocket or polling for live agent status
   - Show active tasks in progress
   - Display agent load/capacity metrics

5. **Agent Configuration UI**
   - Allow editing agent parameters (if supported)
   - Configure skill availability
   - Set agent behavior preferences

6. **Performance Monitoring**
   - Show agent response time metrics
   - Display success/failure rates
   - Graph skill usage over time

7. **Documentation Integration**
   - Link to full A2A protocol documentation
   - Provide guided tutorials for using agent
   - Embed help content for each skill

### Design Decisions

1. **Route Structure**: Chose `/agents` (list/index) over keeping `/agents/create` because:
   - More RESTful (GET /agents for list)
   - Creates space for future detail views (`/agents/:id`)
   - Clearer semantic meaning

2. **Caching Strategy**: 5-minute staleTime chosen because:
   - Agent card metadata rarely changes
   - Reduces unnecessary network requests
   - Background refetch ensures eventual freshness
   - Can be overridden with manual refetch if needed

3. **Error Handling**: Used HTTP status codes 502/503/504 for proxied errors to:
   - Clearly indicate error is from downstream service
   - Follow HTTP semantics for gateway/proxy errors
   - Help with debugging service mesh issues

4. **Component Granularity**: Split into AgentCard and SkillCard for:
   - Reusability across different views
   - Easier testing and maintenance
   - Clearer component responsibilities
   - Potential reuse in dashboard widgets

5. **Copy Functionality**: Used clipboard API for:
   - Better user experience than manual selection
   - Works on modern browsers
   - Provides feedback opportunity (toast notification)
   - Encourages users to try examples

### Related Specifications

This feature completes Phase 5 of the Pydantic AI Agent Integration spec:
- **Phase 1-4**: ✅ Complete (agent creation, instrumentation, A2A protocol, Docker)
- **Phase 5**: 🚧 This feature (API integration and UI display)

See `specs/pydantic-ai-agent-integration/` for complete agent implementation history.

### Environment Variables

**Backend** (already configured in docker-compose.yml):
```bash
AGENTENV_A2A_URL=http://agentenv-agents:8001  # Agent service URL (Docker)
# OR for local development:
AGENTENV_A2A_URL=http://localhost:8001
```

**Frontend** (Vite proxy handles API routing):
```bash
VITE_API_URL=/api  # Already configured
```

### Known Limitations

1. **Single Agent Only**: Currently designed for one agent. Multiple agent support requires architecture changes.

2. **No WebSocket Support**: Uses polling/HTTP for status. Real-time updates would need WebSocket integration.

3. **Basic Error Recovery**: Retry mechanism is simple. Could enhance with exponential backoff and circuit breaker pattern.

4. **Limited Agent Control**: Display-only interface. No start/stop/configure capabilities.

5. **Static Example Queries**: Examples come from agent card. No dynamic query suggestions or autocomplete.

### Security Considerations

1. **SSRF Protection**: Backend endpoint only connects to configured AGENTENV_A2A_URL, not arbitrary URLs

2. **XSS Prevention**: Material-UI components escape content by default. Markdown/HTML in agent descriptions should be sanitized if rendered.

3. **Error Message Safety**: Error messages don't expose sensitive internal details to frontend

4. **CORS**: Handled by FastAPI CORS middleware already in place

5. **Rate Limiting**: Consider adding rate limiting to proxy endpoint to prevent abuse

### Testing Notes

- Mock `httpx.AsyncClient` using `respx` library for clean async testing
- Use TanStack Query testing utilities for frontend hook tests
- Consider Playwright for E2E tests if comprehensive browser testing needed
- All existing tests must continue to pass (zero regressions)

### Accessibility Considerations

- Use semantic HTML elements
- Ensure sufficient color contrast for status badges
- Add ARIA labels for icon buttons (copy buttons)
- Test keyboard navigation (Tab, Enter)
- Screen reader friendly labels for all interactive elements
