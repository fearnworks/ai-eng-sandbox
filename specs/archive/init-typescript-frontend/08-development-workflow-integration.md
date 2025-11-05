---
title: "Feature: Phase 8 - Development Workflow Integration"
description: "Integrates frontend tooling into the broader workflow with Makefile targets, environment validation, MSW-backed integration tests, and VS Code presets."
type: "feature-spec"
tags: ["tooling", "makefile", "msw", "documentation", "frontend", "developer-experience"]
category: "frontend"
subcategory: "tooling"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/init-typescript-frontend/archive/01-foundation-workspace-setup.md"
  - "specs/archive/init-typescript-frontend/archive/02-react-application-core.md"
  - "specs/archive/init-typescript-frontend/archive/03-testing-infrastructure.md"
  - "specs/archive/init-typescript-frontend/archive/04-api-integration-data-fetching.md"
  - "specs/archive/init-typescript-frontend/archive/05-forms-validation.md"
  - "specs/archive/init-typescript-frontend/archive/06-component-library-ui.md"
  - "specs/archive/init-typescript-frontend/archive/07-docker-integration.md"
phases: 1
---
# Phase 8: Development Workflow Integration

## Phase Description
Integrate the TypeScript frontend into the existing development workflow with minimal overhead. This phase focuses on pragmatic integration: environment variable validation, essential Makefile targets, VS Code tooling, comprehensive testing with MSW, and thorough documentation. The implementation follows a **lean philosophy** - only adding tooling and scripts that provide clear value, preferring direct pnpm usage for frontend-specific operations. By the end of this phase, developers can work with the frontend using familiar patterns while maintaining a clean, maintainable development experience.

## Phase Dependencies
**Depends on: All previous phases (1-7)**

This phase ties everything together and requires:
- Complete pnpm workspace setup (Phase 1)
- React application with Vite (Phase 2)
- Testing infrastructure (Phase 3)
- API integration (Phase 4)
- Forms and validation (Phase 5)
- Component library (Phase 6)
- Docker configuration (Phase 7)

## Phase Goals
- ✅ Add minimal Makefile targets (test-client, generate-api)
- ✅ Implement runtime environment variable validation with Zod
- ✅ Configure committed environment files (.env.development, .env.production)
- ✅ Set up VS Code settings and extensions for optimal DX
- ✅ Add MSW (Mock Service Worker) for integration testing
- ✅ Write comprehensive integration tests for API and forms
- ✅ Create detailed client package documentation
- ✅ Verify full stack integration works end-to-end
- ✅ Run complete validation suite (all phases)

## Pragmatic Design Decisions

### Lean Makefile Philosophy
**Decision:** Keep Makefile minimal with only essential frontend targets.

**Rationale:**
- Most frontend operations are infrequent (type checking, building, linting)
- Developers can use `pnpm --filter client <command>` directly
- Avoids bloating Makefile with rarely-used shortcuts
- Frontend and backend have different workflow patterns - forcing consistency adds overhead

**Implementation:**
- Only 2 frontend targets: `test-client` and `generate-api`
- `test-client`: Runs TypeScript tests (commonly used in CI/CD and local development)
- `generate-api`: Convenience for API client generation
- All other operations use pnpm directly

### Backend-Focused scripts/dev.sh
**Decision:** Keep dev.sh backend-focused; no frontend commands.

**Rationale:**
- Clear separation of concerns: dev.sh handles Python/backend operations
- Frontend developers use pnpm commands directly (matches ecosystem norms)
- Avoids script complexity and maintenance burden
- pnpm provides excellent DX with filters and parallel execution

**Implementation:**
- dev.sh remains unchanged from previous phases
- Frontend operations: `pnpm --filter client dev|test|lint|build`
- Documentation clearly explains both workflows

### Committed Environment Files
**Decision:** Use committed `.env.development` and `.env.production` instead of `.env.example`.

**Rationale:**
- Monorepo context: Environment is consistent across all developers
- No secrets in frontend env vars (all VITE_ vars are public in build)
- Prevents "copy .env.example to .env" confusion
- Vite mode system handles dev/prod switching automatically

**Implementation:**
- `.env.development`: Development configuration (Vite proxy: `/api`)
- `.env.production`: Production configuration (full URL or path)
- Runtime validation with Zod catches missing/invalid vars

### Runtime Environment Validation
**Decision:** Add Zod validation for environment variables despite minimal variables.

**Rationale:**
- Early error detection: Catches issues at startup, not during API calls
- Type safety: Proper boolean conversion (`"true"` → `true`)
- Developer experience: Clear error messages guide troubleshooting
- Foundation: Easy to extend as env vars grow

**Implementation:**
- `src/lib/env.ts`: Zod schema with helpful error messages
- Imported in `main.tsx` (validates on app startup)
- Replaces direct `import.meta.env` usage

## Relevant Files

### Modified Files
- **Makefile** - Added `test-client` and `generate-api` targets
- **app/ts/client/src/main.tsx** - Imports and validates env at startup
- **app/ts/client/src/api/client.ts** - Uses validated env object

### Created Files

#### Environment Validation
- **app/ts/client/src/lib/env.ts** - Zod-based runtime validation

#### Environment Configuration
- **app/ts/client/.env.development** - Development environment (committed)
- **app/ts/client/.env.production** - Production environment (committed)

#### Integration Tests
- **app/ts/client/tests/integration/api.test.ts** - API integration tests
- **app/ts/client/tests/integration/forms.test.tsx** - Form integration tests

#### MSW Configuration
- **app/ts/client/tests/mocks/handlers.ts** - API mock handlers
- **app/ts/client/tests/mocks/server.ts** - MSW Node.js server (tests)
- **app/ts/client/tests/mocks/server-browser.ts** - MSW browser server (Vitest browser mode)
- **app/ts/client/tests/setup.ts** - Test setup with MSW (Node mode)
- **app/ts/client/tests/setup-browser.ts** - Test setup for browser mode

#### VS Code Configuration
- **.vscode/settings.json** - Biome formatter, TypeScript workspace, search exclusions
- **.vscode/extensions.json** - Recommended extensions for frontend development

#### Documentation
- **app/ts/client/README.md** - Comprehensive package documentation (356 lines)

## Step by Step Tasks

### 1. Implement Runtime Environment Validation

**Objective:** Add Zod-based validation for environment variables with helpful error messages.

**Tasks:**
- Create `app/ts/client/src/lib/env.ts` with Zod schema:
  ```typescript
  import { z } from "zod";

  const envSchema = z.object({
    VITE_API_URL: z.string().min(1, "VITE_API_URL is required"),
    VITE_APP_NAME: z.string().min(1, "VITE_APP_NAME is required"),
    VITE_ENABLE_OBSERVABILITY: z
      .string()
      .optional()
      .default("false")
      .transform((val) => val === "true")
      .pipe(z.boolean()),
  });

  export const env = envSchema.parse({
    VITE_API_URL: import.meta.env.VITE_API_URL,
    VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
    VITE_ENABLE_OBSERVABILITY: import.meta.env.VITE_ENABLE_OBSERVABILITY,
  });

  export type Env = z.infer<typeof envSchema>;
  ```

- Update `src/main.tsx` to validate at startup:
  ```typescript
  import { env } from '@/lib/env';

  // Validate environment at startup
  console.log(`Starting ${env.VITE_APP_NAME} with API at ${env.VITE_API_URL}`);
  ```

- Update `src/api/client.ts` to use validated env:
  ```typescript
  import { env } from '@/lib/env';

  const API_BASE_URL = env.VITE_API_URL;
  ```

**Validation:**
- ✅ Missing env vars throw clear errors at startup
- ✅ `env.VITE_ENABLE_OBSERVABILITY` is boolean (not string)
- ✅ TypeScript autocompletes env properties
- ✅ App fails fast with helpful messages if misconfigured

---

### 2. Configure Committed Environment Files

**Objective:** Document the committed environment file approach.

**Current State:**
- `.env.development` exists with 3 variables
- `.env.production` exists with production URLs
- Both files are committed to git

**Content:**
```bash
# .env.development
VITE_API_URL=/api
VITE_APP_NAME=AgentEnv
VITE_ENABLE_OBSERVABILITY=true

# .env.production
VITE_API_URL=/api
VITE_APP_NAME=AgentEnv
VITE_ENABLE_OBSERVABILITY=true
```

**Rationale:**
- No secrets in frontend env (all exposed in bundle)
- Vite mode system selects correct file automatically
- No .env.local or .env needed (prevented confusion)

**Validation:**
- ✅ `pnpm run dev` loads .env.development
- ✅ `pnpm run build` loads .env.production
- ✅ Environment validation works with both files

---

### 3. Add Essential Makefile Targets

**Objective:** Add minimal Makefile targets for commonly-used operations.

**Tasks:**
- Add to `.PHONY` declaration:
  ```makefile
  .PHONY: ... test-client generate-api
  ```

- Add test-client target (already exists):
  ```makefile
  test-client:
  	@pnpm --filter client test:run
  ```

- Add generate-api target:
  ```makefile
  generate-api:
  	@pnpm --filter client generate:api
  ```

- Update help text:
  ```makefile
  help:
  	@echo "Testing:"
  	@echo "  make test-client  - Run TypeScript tests only"
  	@echo ""
  	@echo "API:"
  	@echo "  make generate-api - Generate TypeScript API client from OpenAPI"
  ```

**Validation:**
- ✅ `make help` shows frontend commands
- ✅ `make test-client` runs TypeScript tests
- ✅ `make generate-api` generates API client
- ✅ Makefile remains lean (no bloat)

---

### 4. Set Up VS Code Settings

**Objective:** Configure VS Code for optimal TypeScript/React development experience.

**Tasks:**
- Create or update `.vscode/settings.json`:
  ```json
  {
    "editor.defaultFormatter": "biomejs.biome",
    "editor.formatOnSave": true,
    "editor.codeActionsOnSave": {
      "source.fixAll.biome": "explicit"
    },
    "typescript.enablePromptUseWorkspaceTsdk": true,
    "typescript.tsdk": "node_modules/typescript/lib",
    "search.exclude": {
      "**/node_modules": true,
      "**/dist": true,
      "**/.vite": true,
      "**/coverage": true
    }
  }
  ```

**Validation:**
- ✅ Biome formats on save
- ✅ TypeScript uses workspace version
- ✅ Build artifacts excluded from search

---

### 5. Set Up VS Code Extensions

**Objective:** Recommend focused set of extensions for frontend development.

**Tasks:**
- Create or update `.vscode/extensions.json`:
  ```json
  {
    "recommendations": [
      "biomejs.biome",
      "ms-playwright.playwright",
      "vitest.explorer",
      "editorconfig.editorconfig",
      "streetsidesoftware.code-spell-checker"
    ],
    "unwantedRecommendations": [
      "esbenp.prettier-vscode",
      "dbaeumer.vscode-eslint"
    ]
  }
  ```

**Rationale:**
- Focused list: Only essential tools
- Biome: Fast formatting + linting
- Playwright + Vitest: Testing support
- Spell checker: Documentation quality

**Validation:**
- ✅ VS Code prompts to install recommended extensions
- ✅ Conflicting extensions blocked (Prettier, ESLint)

---

### 6. Verify .editorconfig Coverage

**Objective:** Ensure consistent editor settings across team.

**Current State:**
Root `.editorconfig` already covers TypeScript:

```editorconfig
[*.{ts,tsx,js,jsx,json,jsonc,yaml,yml}]
indent_style = space
indent_size = 2
```

**Validation:**
- ✅ EditorConfig applies to TypeScript files
- ✅ 2-space indentation enforced
- ✅ Consistent with Biome configuration

---

### 7. Install and Configure MSW for Integration Testing

**Objective:** Set up Mock Service Worker for realistic API mocking in tests.

**Current State:** MSW already installed and configured.

**Implementation:**

**handlers.ts** - API mock definitions:
```typescript
import { http, HttpResponse } from 'msw';

const API_URL = 'http://localhost:8000';

export const handlers = [
  http.get(`${API_URL}/health`, () => {
    return HttpResponse.json({ status: 'healthy', timestamp: new Date().toISOString() });
  }),

  http.get(`${API_URL}/agents`, () => {
    return HttpResponse.json({ agents: [/* ... */], total: 2 });
  }),

  http.post(`${API_URL}/agents`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ id: '3', ...body, status: 'active' }, { status: 201 });
  }),
];
```

**server.ts** - Node.js server for tests:
```typescript
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

**server-browser.ts** - Browser server for Vitest browser mode:
```typescript
import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);
```

**setup.ts** - Test setup integration:
```typescript
import { beforeAll, afterEach, afterAll } from 'vitest';
import { server } from './mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

**Validation:**
- ✅ MSW intercepts API calls in tests
- ✅ Handlers cover all API endpoints
- ✅ Server resets between tests (no leakage)

---

### 8. Write API Integration Tests

**Objective:** Test API integration with realistic mocking.

**Current State:** Comprehensive tests in `tests/integration/api.test.ts`.

**Coverage:**
- Health check success
- Health check error handling
- List agents
- Create agent success
- Create agent with validation error
- Network error handling
- Retry logic

**Example Test:**
```typescript
describe('API Integration', () => {
  it('fetches health check successfully', async () => {
    const { result } = renderHook(() => useHealthCheck(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({
      status: 'healthy',
      timestamp: expect.any(String),
    });
  });

  it('handles API errors correctly', async () => {
    server.use(
      http.get('http://localhost:8000/health', () => {
        return HttpResponse.json({ error: 'Service Unavailable' }, { status: 503 });
      })
    );

    const { result } = renderHook(() => useHealthCheck(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
```

**Validation:**
- ✅ All API integration tests pass
- ✅ Success and error scenarios covered
- ✅ MSW mocks API realistically

---

### 9. Write Form Integration Tests

**Objective:** Test form submission, validation, and error handling.

**Current State:** Comprehensive tests in `tests/integration/forms.test.tsx`.

**Coverage:**
- Successful form submission
- API error handling
- Validation error from API
- Form reset after success

**Example Test:**
```typescript
describe('Form Integration', () => {
  it('submits form successfully', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(<CreateAgentForm onSuccess={onSuccess} />, {
      wrapper: createWrapper(),
    });

    await user.type(screen.getByLabelText(/name/i), 'New Agent');
    await user.type(screen.getByLabelText(/description/i), 'Test description');
    await user.click(screen.getByRole('button', { name: /create/i }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
  });

  it('handles API errors gracefully', async () => {
    server.use(
      http.post('http://localhost:8000/agents', () => {
        return HttpResponse.json({ error: 'Agent already exists' }, { status: 409 });
      })
    );

    const { container } = render(<CreateAgentForm />, {
      wrapper: createWrapper(),
    });

    // Fill and submit form, verify error shown
  });
});
```

**Validation:**
- ✅ Form integration tests pass
- ✅ Validation and error handling tested
- ✅ User interactions realistic

---

### 10. Create Comprehensive Client Package README

**Objective:** Document the frontend package for developers.

**Current State:** Excellent README at `app/ts/client/README.md` (356 lines).

**Content Highlights:**
- **Tech Stack**: React 19, Vite 7, TypeScript 5.7, MUI v7, TanStack Query/Form, Zod v4, Vitest, Playwright, Biome
- **Getting Started**: Prerequisites, installation, development commands
- **Available Commands**: 29+ pnpm scripts documented
- **Project Structure**: Complete directory layout
- **Environment Variables**: All VITE_ vars documented
- **Docker**: Dev and prod container usage
- **Code Style**: TypeScript strict mode, React patterns, formatting rules
- **Testing Guidelines**: Unit, integration, E2E, coverage requirements
- **API Integration**: Client generation, usage examples
- **Forms Module**: TanStack Form + Zod validation patterns
- **Troubleshooting**: Common issues and solutions

**Validation:**
- ✅ README is comprehensive (>350 lines)
- ✅ All commands documented and tested
- ✅ Examples are accurate
- ✅ Covers tech stack, testing, Docker, API integration

---

### 11. Update Root README

**Objective:** Ensure root README mentions frontend.

**Current State:** Root README includes:
- Frontend URL in Quick Start (http://localhost:5173)
- Project structure shows `app/ts/client/`
- Brief mention in development workflow

**Validation:**
- ✅ Frontend documented in root README
- ✅ Quick Start includes frontend URL
- ✅ Links to detailed client README

---

### 12. Run Complete Validation Suite

**Objective:** Verify all phases work together without regressions.

**Tasks:**

**TypeScript Type Checking:**
```bash
pnpm --filter client type-check
```

**Code Quality:**
```bash
pnpm --filter client lint
pnpm --filter client format:check
```

**Testing:**
```bash
pnpm --filter client test:run      # All tests
pnpm --filter client test:coverage # With coverage
make test-client                   # Via Makefile
```

**Building:**
```bash
pnpm --filter client build
pnpm --filter client preview
```

**API Generation:**
```bash
make generate-api
```

**Backend Regression:**
```bash
make test-python
make lint
make format-check
```

**Validation:**
- ✅ All TypeScript checks pass
- ✅ All tests pass (Python + TypeScript)
- ✅ Linting and formatting pass
- ✅ Build succeeds
- ✅ No backend regressions

---

### 13. Test Full Stack Integration

**Objective:** Verify frontend and backend work together end-to-end.

**Tasks:**

**Start Backend:**
```bash
make dev
# Backend API: http://localhost:8000
# Phoenix: http://localhost:6006
```

**Start Frontend (separate terminal):**
```bash
pnpm --filter client dev
# Frontend: http://localhost:5173
```

**Verify Integration:**
- ✅ Frontend accessible at http://localhost:5173
- ✅ Backend API at http://localhost:8000
- ✅ Phoenix tracing at http://localhost:6006
- ✅ Frontend can fetch from backend (no CORS errors)
- ✅ Vite proxy routes `/api` to backend correctly
- ✅ Environment variables loaded correctly
- ✅ Error boundaries catch and display errors
- ✅ Loading states display during API calls
- ✅ Forms submit and validate correctly

**Test Features:**
- Health check displays
- Can create agent via form
- Agent appears in list
- Error handling shows user-friendly messages
- Optimistic updates work

**Validation:**
- ✅ Full stack runs without errors
- ✅ Frontend and backend communicate
- ✅ All features work end-to-end
- ✅ Observability captures traces

---

### 14. Test Docker Full Stack

**Objective:** Verify Docker setup works for development and production.

**Development Stack:**
```bash
docker compose --profile dev up --build
```

**Verify:**
- ✅ All services start (db, phoenix, api, frontend-dev)
- ✅ Frontend at http://localhost:5173 with HMR
- ✅ Backend at http://localhost:8000
- ✅ Phoenix at http://localhost:6006
- ✅ Hot reload works (edit file, see changes)
- ✅ API calls succeed
- ✅ Volume mounts preserve changes

**Production Stack:**
```bash
docker compose --profile dev down
docker compose --profile prod up --build
```

**Verify:**
- ✅ All services start (db, phoenix, api, frontend-prod)
- ✅ Frontend at http://localhost:80 (nginx)
- ✅ Backend at http://localhost:8000
- ✅ Static files serve correctly
- ✅ nginx gzip compression enabled
- ✅ API proxy works (`/api` → backend)
- ✅ Health checks pass
- ✅ No errors in logs

**Validation:**
- ✅ Both Docker modes work
- ✅ Full stack functional in containers
- ✅ Services communicate correctly

---

## Validation Commands

Execute every command to validate this phase is complete with zero regressions.

### Code Quality
```bash
pnpm --filter client type-check      # TypeScript strict mode passes
pnpm --filter client lint            # Biome linting passes
pnpm --filter client format:check    # Formatting check passes
```

### Testing
```bash
pnpm --filter client test:run        # All tests pass
pnpm --filter client test:coverage   # Coverage >80%
pnpm --filter client test:e2e        # E2E tests pass (Playwright)
make test-client                     # Via Makefile
```

### Building
```bash
pnpm --filter client build           # Production build succeeds
pnpm --filter client preview         # Preview build locally
```

### API Generation
```bash
make generate-api                    # Generates TypeScript API client
```

### Environment Validation
```bash
# Missing env var test (should fail with clear error):
VITE_API_URL= pnpm --filter client dev

# Valid env (should succeed):
pnpm --filter client dev
```

### Makefile Targets
```bash
make help                            # Shows test-client and generate-api
make test-client                     # Runs TypeScript tests
make generate-api                    # Generates API client
```

### Full Stack (Local)
```bash
# Terminal 1: Backend
make dev

# Terminal 2: Frontend
pnpm --filter client dev

# Verify:
# - http://localhost:5173 (frontend)
# - http://localhost:8000 (API)
# - http://localhost:6006 (Phoenix)
# - API calls work (no CORS)
# - Forms submit successfully
```

### Full Stack (Docker Development)
```bash
docker compose --profile dev up --build

# Verify:
# - Frontend at http://localhost:5173 with HMR
# - Backend at http://localhost:8000
# - All services communicate
```

### Full Stack (Docker Production)
```bash
docker compose --profile prod up --build

# Verify:
# - Frontend at http://localhost:80 (nginx)
# - Backend at http://localhost:8000
# - Static files served with gzip
```

### Backend Regression Tests
```bash
make test-python                     # Python tests pass
make lint                            # Python linting passes
make format-check                    # Python formatting passes
```

---

## Success Criteria

- ✅ Minimal Makefile with only essential frontend targets (`test-client`, `generate-api`)
- ✅ Environment variables validated with Zod at app startup
- ✅ Committed .env files eliminate configuration confusion
- ✅ VS Code configured for optimal TypeScript/React development
- ✅ MSW installed and configured for integration tests
- ✅ API integration tests comprehensive and passing
- ✅ Form integration tests comprehensive and passing
- ✅ Client package README comprehensive (>350 lines)
- ✅ All validation commands pass
- ✅ Full stack works locally (backend + frontend)
- ✅ Full stack works in Docker (dev + prod modes)
- ✅ No regressions in backend
- ✅ Code quality standards met (TypeScript strict mode, >80% coverage)

---

## Implementation Notes

### Lean Philosophy Benefits
- **Lower maintenance**: Fewer scripts to maintain and debug
- **Clearer separation**: Backend and frontend workflows distinct
- **Better DX**: Developers use tools natively (pnpm for frontend, uv for backend)
- **Ecosystem alignment**: Follows frontend community norms (pnpm workspaces)

### Environment Validation Approach
- **Runtime validation**: Catches issues at app startup
- **Type safety**: Zod transforms strings to proper types (boolean conversion)
- **Clear errors**: Developers immediately see what's misconfigured
- **Future-proof**: Easy to add validation rules as env grows

### Testing Strategy with MSW
- **Network-level mocking**: Intercepts actual fetch calls
- **Realistic testing**: Tests behave like production
- **Dual-mode support**: Node.js tests + browser mode tests
- **Reusable handlers**: Same mocks work across test types

### VS Code Configuration
- **Biome integration**: Fast format + lint on save
- **Workspace TypeScript**: Consistent version across team
- **Focused extensions**: Only essential tools recommended
- **Search optimization**: Build artifacts excluded

### Documentation Excellence
- **Comprehensive README**: 356 lines covering all aspects
- **Practical examples**: Real code samples developers can copy
- **Troubleshooting guide**: Common issues documented
- **Architecture overview**: Forms module, testing patterns explained

---

## Future Enhancements

These items were considered but not implemented. Add if team grows or requirements change:

### Low Priority
- **CONTRIBUTING.md**: Contributing guidelines (useful for open-source or large teams)
- **Storybook**: Component documentation (useful for design system work)
- **Bundle analysis**: Monitor bundle size over time
- **Chromatic**: Visual regression testing in CI/CD

### Monitor and Add If Needed
- **More Makefile targets**: If team frequently forgets pnpm commands
- **Frontend commands in dev.sh**: If unified interface becomes important
- **.env.example**: If env vars contain sensitive defaults or grow complex
- **More VS Code extensions**: Based on team feedback

---

## Phase Completion Checklist

Before marking this phase complete:

- [ ] Environment validation module created and tested
- [ ] main.tsx validates env at startup
- [ ] API client uses validated env
- [ ] Makefile has test-client target (already exists)
- [ ] Makefile has generate-api target (newly added)
- [ ] VS Code settings configured
- [ ] VS Code extensions recommended
- [ ] MSW handlers comprehensive
- [ ] API integration tests passing
- [ ] Form integration tests passing
- [ ] Client README comprehensive
- [ ] All validation commands pass
- [ ] Full stack tested locally
- [ ] Full stack tested in Docker (dev + prod)
- [ ] No backend regressions
- [ ] Documentation accurate and complete
