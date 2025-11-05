---
title: "Feature: Initialize TypeScript Frontend with Modern Tooling"
description: "Original end-to-end plan for bootstrapping a pnpm-managed TypeScript monorepo with React 19, Vite 7, TanStack tooling, and Docker workflows aligned with the FastAPI backend."
type: "feature-spec"
tags: ["frontend", "typescript", "monorepo", "pnpm", "react", "vite", "tanstack", "docker"]
category: "frontend"
subcategory: "infrastructure"
version: "1.0"
last_updated: "2025-11-02"
status: "archived"
dependencies: []
phases: 7
---
# Feature: Initialize TypeScript Frontend with Modern Tooling

## Feature Description
Bootstrap a production-ready TypeScript monorepo workspace under `app/ts/` with modern development tooling including pnpm workspaces, Vite 7, React 19, Biome v2, Vitest, Playwright, Material-UI v7, TanStack Query/Form, and Zod v4. The frontend will integrate seamlessly with the existing Python FastAPI backend through an auto-generated TypeScript API client, maintain consistent development workflow patterns with the existing Python tooling, and include comprehensive Docker support for both development and production modes.

## User Story
As a developer
I want a modern TypeScript monorepo with best-in-class tooling and framework support
So that I can build a type-safe, performant React application that integrates seamlessly with our FastAPI backend while maintaining high code quality standards and excellent developer experience

## Problem Statement
The project currently has a well-architected Python backend with FastAPI, comprehensive observability via Phoenix, and Docker orchestration, but lacks any frontend infrastructure. We need to establish a TypeScript frontend that:
- Mirrors the Python monorepo workspace pattern
- Uses cutting-edge React 19 features (Actions, Server Components, new hooks)
- Provides type safety between frontend and backend via auto-generated API clients
- Maintains the same high quality standards as the Python codebase
- Integrates into the existing development workflow (Makefile, dev scripts, Docker Compose)
- Supports both rapid development and production deployment

## Solution Statement
Create a pnpm-based TypeScript workspace under `app/ts/` starting with a `client` package that uses:
- **pnpm v10.9** for workspace management with catalogs for version consistency
- **Vite 7** with Environment API for ultra-fast builds and HMR
- **React 19** with Actions, new hooks, and TypeScript v19 types
- **Biome v2.3** for 35x faster linting/formatting than ESLint+Prettier
- **Material-UI v7** with global theme overrides for consistent design
- **TanStack Query v6** for declarative data fetching with automatic caching
- **TanStack Form v0.1.8** for type-safe form management
- **Zod v4** for runtime validation (14x faster than v3)
- **Vitest 4** for unit/integration testing
- **Playwright** for E2E and visual regression testing
- **openapi-typescript-codegen** for auto-generating type-safe API clients from FastAPI OpenAPI schema

The solution extends the existing `scripts/dev.sh` unified development script, adds Makefile targets for frontend commands, and integrates the frontend into `docker-compose.yml` with support for both dev (volume mount + HMR) and production (nginx static build) modes.

## Relevant Files

### Existing Files
- **package.json** (root) - Currently empty; will become the workspace root package.json with pnpm workspace configuration
- **Makefile** - Will be extended with frontend targets (client, client-test, client-build, etc.)
- **scripts/dev.sh** - Will be extended with TypeScript/frontend command handlers
- **docker-compose.yml** - Will be extended with frontend service definition
- **.env.example** - Will be extended with frontend environment variables (VITE_API_URL, etc.)
- **.gitignore** - Will be extended with Node.js/TypeScript ignore patterns

### Reference Documentation (for implementation guidance)
- **.claude/references/ts/pnpm/** - pnpm workspace configuration, catalogs, filtering
- **.claude/references/ts/vite/** - Vite 7 configuration, Environment API, build optimization
- **.claude/references/ts/react/** - React 19 features, Actions, new hooks, migration guide
- **.claude/references/ts/biome/** - Biome v2.3 configuration, lint rules, monorepo support
- **.claude/references/ts/playwright/** - Playwright setup, trace viewer, visual regression
- **.claude/references/ts/zod/** - Zod v4 features, JSON Schema conversion, performance
- **.claude/references/ts/tanstack/query/** - TanStack Query v6 patterns, SSR, mutations
- **.claude/references/ts/tanstack/form/** - TanStack Form validation, Zod integration
- **.claude/references/ts/material-ui/** - MUI v7 theming, sx prop, styling approaches

### New Files

#### Root Configuration Files
- **pnpm-workspace.yaml** - Defines workspace packages and catalog dependencies
- **biome.json** - Biome v2.3 configuration for linting and formatting
- **.npmrc** - pnpm configuration (auto-install-peers, strict-peer-dependencies)

#### Client Package (`app/ts/client/`)
- **package.json** - Client package dependencies and scripts
- **tsconfig.json** - TypeScript configuration (strict mode, ESNext modules)
- **tsconfig.node.json** - TypeScript config for build tooling
- **vite.config.ts** - Vite 7 configuration with plugins
- **vitest.config.ts** - Vitest configuration for unit/integration tests
- **playwright.config.ts** - Playwright E2E and visual regression testing
- **index.html** - Vite entry point
- **src/main.tsx** - React 19 application entry point
- **src/App.tsx** - Root application component
- **src/theme.ts** - Material-UI v7 theme with global overrides
- **src/api/** - Auto-generated API client from FastAPI OpenAPI
- **src/components/** - Reusable React components
- **src/hooks/** - Custom React hooks
- **src/pages/** - Page components
- **src/lib/** - Utility functions and shared code
- **src/schemas/** - Zod v4 validation schemas
- **tests/setup.ts** - Vitest global test setup
- **tests/unit/** - Unit tests
- **tests/integration/** - Integration tests
- **e2e/** - Playwright E2E tests

#### Docker Files
- **docker/frontend/Dockerfile** - Multi-stage Dockerfile (dev + production)
- **docker/frontend/nginx.conf** - Nginx configuration for production mode
- **docker/frontend/.dockerignore** - Docker build context exclusions

#### Scripts
- **scripts/generate-api-client.sh** - Script to generate TypeScript API client from FastAPI OpenAPI
- **scripts/client-dev.sh** - Helper script for client-specific development commands

## Implementation Plan

### Phase 1: Foundation Setup
Establish the base TypeScript monorepo infrastructure with pnpm workspaces, root configuration files, and package manager setup. This phase creates the skeleton structure without any React or build tooling, ensuring the workspace is properly configured for subsequent phases.

### Phase 2: Client Package Initialization
Create the `app/ts/client` package with Vite 7, React 19, TypeScript, and Biome. Set up basic application structure with Material-UI theming, routing, and a minimal working application that can be served in development mode.

### Phase 3: Testing Infrastructure
Integrate Vitest for unit/integration testing, Playwright for E2E testing, and visual regression testing. Configure test runners, set up test utilities, and create example tests to validate the testing infrastructure.

### Phase 4: API Integration
Generate a type-safe TypeScript API client from the FastAPI OpenAPI schema using openapi-typescript-codegen. Integrate TanStack Query for data fetching and configure environment-based API endpoints.

### Phase 5: Form Management & Validation
Set up TanStack Form with Zod v4 validation. Create reusable form components and validation schemas that integrate with the Material-UI theme.

### Phase 6: Docker Integration
Create multi-stage Dockerfile supporting both development (volume mount + HMR) and production (nginx static build) modes. Integrate frontend service into docker-compose.yml with appropriate environment configuration.

### Phase 7: Development Workflow Integration
Extend scripts/dev.sh and Makefile to support frontend commands. Ensure consistent developer experience between Python and TypeScript workflows.

## Step by Step Tasks

### 1. Install pnpm and Initialize Root Workspace

**Prerequisites:**
- Ensure Node.js 20.19+ or 22.12+ is installed (required for Vite 7)
- Install pnpm via Corepack: `corepack enable && corepack prepare pnpm@latest-10 --activate`

**Tasks:**
- Verify Node.js version meets Vite 7 requirements
- Enable Corepack and install pnpm 10.9+
- Create `pnpm-workspace.yaml` defining workspace packages: `apps/ts/*` and `packages/ts/*`
- Create `.npmrc` with pnpm configuration (auto-install-peers=true, strict-peer-dependencies=false)
- Initialize root `package.json` with workspace metadata, pnpm version, and catalog dependencies
- Create `biome.json` at root with monorepo configuration, VCS integration, and strict lint rules
- Update `.gitignore` with Node.js patterns (node_modules, dist, .vite, coverage, etc.)
- Run `pnpm install` to validate workspace setup

**Validation:**
- `pnpm -v` shows 10.9+
- `pnpm list --depth=-1` shows workspace structure
- `pnpm biome --version` shows v2.3+

---

### 2. Create Client Package Structure

**Tasks:**
- Create directory structure: `app/ts/client/{src,tests,e2e,public}`
- Create `app/ts/client/package.json` with dependencies using catalog references
  - Core: `react@19`, `react-dom@19`, `typescript@~5.7.0`
  - Build: `vite@7`, `@vitejs/plugin-react`
  - UI: `@mui/material@7`, `@emotion/react`, `@emotion/styled`
  - Data: `@tanstack/react-query@6`, `@tanstack/react-form`, `@tanstack/zod-form-adapter`
  - Validation: `zod@4`
  - Testing: `vitest@4`, `@playwright/test`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`
  - Dev: `@biomejs/biome@2`, `@types/react@19`, `@types/react-dom@19`
- Create `app/ts/client/tsconfig.json` with strict TypeScript settings
  - `"strict": true`, `"target": "ES2022"`, `"module": "ESNext"`, `"moduleResolution": "Bundler"`
  - Path aliases: `"@/*": ["./src/*"]`
  - React 19 JSX: `"jsx": "react-jsx"`, `"types": ["vite/client"]`
- Create `app/ts/client/tsconfig.node.json` for build scripts
- Create `app/ts/client/index.html` as Vite entry point
- Run `pnpm install` to install all dependencies

**Validation:**
- `pnpm --filter client list` shows all dependencies
- `tsc --noEmit` in client directory shows no errors
- Biome can parse all TypeScript files

---

### 3. Configure Vite 7 with React 19

**Tasks:**
- Create `app/ts/client/vite.config.ts` with:
  - `@vitejs/plugin-react` with React 19 support
  - Path alias resolution matching tsconfig
  - Environment API configuration for multi-runtime support
  - Server settings (port 5173, proxy to FastAPI at port 8000)
  - Build optimization (manual chunks for vendors, sourcemaps)
- Create `app/ts/client/src/vite-env.d.ts` for Vite client types
- Add scripts to `app/ts/client/package.json`:
  - `"dev": "vite"`
  - `"build": "tsc && vite build"`
  - `"preview": "vite preview"`
  - `"type-check": "tsc --noEmit"`

**Validation:**
- `pnpm --filter client type-check` passes
- Vite config loads without errors

---

### 4. Create Material-UI Theme with Global Overrides

**Tasks:**
- Create `app/ts/client/src/theme.ts` with Material-UI v7 theme:
  - Use `createTheme()` with global component overrides
  - Set default props (disableElevation for buttons, etc.)
  - Define custom color palette (primary, secondary, error, etc.)
  - Configure typography scale and font families
  - Set spacing and border radius defaults
  - Add component style overrides (MuiButton, MuiTextField, MuiCard, etc.)
- Create theme type augmentation file for custom tokens

**Validation:**
- Theme object validates against MUI theme types
- No TypeScript errors when importing theme

---

### 5. Create React 19 Application Entry Point

**Tasks:**
- Create `app/ts/client/src/main.tsx`:
  - Use React 19 `createRoot()` API
  - Wrap app in `ThemeProvider` with custom theme
  - Add `CssBaseline` for consistent baseline styles
  - Add `QueryClientProvider` for TanStack Query
  - Include error boundary for production error handling
- Create `app/ts/client/src/App.tsx`:
  - Simple welcome component with Material-UI `Box`, `Typography`, `Button`
  - Display environment info (dev/prod, API URL from env vars)
  - Add basic routing structure placeholder
- Update `app/ts/client/index.html` to reference `src/main.tsx`

**Validation:**
- `pnpm --filter client dev` starts dev server on port 5173
- Browser shows React app with Material-UI components
- HMR works when editing App.tsx

---

### 6. Configure Biome for Code Quality

**Tasks:**
- Extend root `biome.json` with client-specific overrides if needed
- Add scripts to `app/ts/client/package.json`:
  - `"lint": "biome check src"`
  - `"lint:fix": "biome check --write src"`
  - `"format": "biome format --write src"`
  - `"format:check": "biome format src"`
- Configure Biome rules:
  - Enable `correctness`, `suspicious`, `complexity` rule groups
  - Enable `noUnusedVariables`, `noUnusedImports`
  - Configure import sorting
- Add `.editorconfig` for consistent editor settings

**Validation:**
- `pnpm --filter client lint` passes on initial code
- `pnpm --filter client format:check` shows no formatting issues
- Biome auto-fixes work correctly

---

### 7. Set Up Vitest for Unit/Integration Testing

**Tasks:**
- Create `app/ts/client/vitest.config.ts`:
  - Extend Vite config
  - Configure jsdom environment
  - Set up coverage with v8 provider (thresholds: 80% lines, functions)
  - Configure test file patterns (`**/*.{test,spec}.{ts,tsx}`)
  - Set up globals for expect, describe, it
- Create `app/ts/client/tests/setup.ts`:
  - Configure Testing Library
  - Set up global test utilities
  - Mock window.matchMedia for MUI components
- Add scripts to `app/ts/client/package.json`:
  - `"test": "vitest"`
  - `"test:ui": "vitest --ui"`
  - `"test:coverage": "vitest --coverage"`
- Create example test: `app/ts/client/tests/unit/App.test.tsx`
  - Test App component renders
  - Test Material-UI theme is applied
  - Test basic user interactions

**Validation:**
- `pnpm --filter client test` runs successfully
- Coverage report generates
- Test UI launches correctly

---

### 8. Set Up Playwright for E2E Testing

**Tasks:**
- Create `app/ts/client/playwright.config.ts`:
  - Configure test directory: `e2e/`
  - Enable parallel execution
  - Set up multiple browsers (Chromium, Firefox, WebKit)
  - Configure webServer to start dev server on port 5173
  - Enable trace on first retry
  - Set up visual regression with screenshots
  - Configure CI settings (GitHub Actions reporter, forbid only)
- Install Playwright browsers: `pnpm --filter client exec playwright install --with-deps`
- Create example E2E test: `app/ts/client/e2e/app.spec.ts`
  - Navigate to home page
  - Verify page title
  - Test basic user flow
  - Take screenshot for visual regression
- Add scripts to `app/ts/client/package.json`:
  - `"test:e2e": "playwright test"`
  - `"test:e2e:ui": "playwright test --ui"`
  - `"test:e2e:debug": "playwright test --debug"`

**Validation:**
- `pnpm --filter client test:e2e` runs successfully
- Trace viewer can open generated traces
- Screenshots are captured and compared

---

### 9. Generate TypeScript API Client from FastAPI OpenAPI

**Tasks:**
- Create `app/ts/client/scripts/generate-api-client.sh`:
  - Fetch OpenAPI schema from FastAPI `/openapi.json` endpoint
  - Run openapi-typescript-codegen to generate client
  - Output to `src/api/generated/`
  - Add header comment indicating auto-generation
- Add `openapi-typescript-codegen` to client dev dependencies
- Create `app/ts/client/src/api/client.ts`:
  - Initialize generated API client
  - Configure base URL from environment variables
  - Add request/response interceptors for error handling
  - Add authentication header injection
- Create environment variable files:
  - `app/ts/client/.env.development` with `VITE_API_URL=http://localhost:8000`
  - `app/ts/client/.env.production` with `VITE_API_URL=/api` (proxied)
- Add script to `package.json`: `"generate:api": "./scripts/generate-api-client.sh"`
- Add `src/api/generated/` to `.gitignore` if regenerating frequently, or commit if stable

**Validation:**
- Start FastAPI server: `make dev`
- Generate client: `pnpm --filter client generate:api`
- Verify TypeScript types are generated in `src/api/generated/`
- TypeScript compiler validates generated types

---

### 10. Integrate TanStack Query for Data Fetching

**Tasks:**
- Create `app/ts/client/src/lib/queryClient.ts`:
  - Initialize `QueryClient` with default options
  - Configure staleTime (5 minutes), cacheTime (10 minutes)
  - Set up default error handling
  - Configure retry logic (3 retries with exponential backoff)
- Create example query hook: `app/ts/client/src/hooks/useHealthCheck.ts`
  - Use `useQuery` to fetch `/health` endpoint
  - Demonstrate query keys, error handling, loading states
- Update `App.tsx` to use health check query
  - Display loading state with MUI Skeleton
  - Display error state with MUI Alert
  - Display success state with health check data
- Create example mutation hook: `app/ts/client/src/hooks/useCreateAgent.ts`
  - Use `useMutation` for POST requests
  - Demonstrate optimistic updates
  - Demonstrate query invalidation

**Validation:**
- App fetches health check data from FastAPI
- Network tab shows queries with correct headers
- Query devtools show cached queries
- Loading and error states render correctly

---

### 11. Set Up TanStack Form with Zod Validation

**Tasks:**
- Create `app/ts/client/src/schemas/agent.schema.ts`:
  - Define Zod v4 schemas for agent creation/editing
  - Use new v4 format validators (z.email(), z.uuid())
  - Export TypeScript types inferred from schemas
- Create form hook helper: `app/ts/client/src/lib/formHooks.ts`
  - Use `createFormHookContexts()` for application-wide form setup
  - Configure Zod adapter for validation
- Create example form component: `app/ts/client/src/components/forms/AgentForm.tsx`
  - Use TanStack Form with Zod validation
  - Integrate Material-UI TextField, Button, etc.
  - Demonstrate linked validation (e.g., password confirmation)
  - Handle submission with TanStack Query mutation
  - Display validation errors with MUI FormHelperText
- Create form page: `app/ts/client/src/pages/CreateAgent.tsx`
  - Use AgentForm component
  - Handle form submission
  - Navigate on success

**Validation:**
- Form validates on change with Zod schema
- Validation errors display correctly
- Form submits to API successfully
- Optimistic UI updates work

---

### 12. Create Reusable UI Components

**Tasks:**
- Create component library structure:
  - `app/ts/client/src/components/layout/` - Layout components (Header, Footer, Sidebar)
  - `app/ts/client/src/components/common/` - Common components (LoadingSpinner, ErrorBoundary, etc.)
  - `app/ts/client/src/components/forms/` - Form components
  - `app/ts/client/src/components/data/` - Data display components (Tables, Cards, etc.)
- Create example components:
  - `LoadingSpinner.tsx` - MUI CircularProgress wrapper
  - `ErrorAlert.tsx` - MUI Alert for error display
  - `PageHeader.tsx` - Consistent page header component
- Add component tests in `tests/unit/components/`

**Validation:**
- Components render correctly in isolation
- Components pass TypeScript type checking
- Component tests pass
- Components integrate with theme

---

### 13. Create Docker Configuration for Frontend

**Tasks:**
- Create `docker/frontend/Dockerfile` with multi-stage build:
  - **Stage 1 (base)**: Install pnpm, copy workspace files
  - **Stage 2 (dependencies)**: Install dependencies with `--frozen-lockfile`
  - **Stage 3 (builder)**: Build production bundle with Vite
  - **Stage 4 (production)**: Nginx Alpine serving static files
  - **Stage 5 (development)**: Volume mount with HMR support
- Create `docker/frontend/nginx.conf`:
  - Serve static files from `/usr/share/nginx/html`
  - Configure SPA routing (fallback to index.html)
  - Add security headers (X-Frame-Options, X-Content-Type-Options, etc.)
  - Configure gzip compression
  - Proxy `/api/*` to backend service
- Create `docker/frontend/.dockerignore`:
  - Exclude node_modules, dist, coverage, .vite, etc.
- Update `docker-compose.yml`:
  - Add `frontend-dev` service (profile: dev)
    - Volume mount source code
    - Expose port 5173
    - Depends on: agentenv-api
    - Environment: VITE_API_URL=http://agentenv-api:8000
  - Add `frontend-prod` service (profile: prod)
    - Use production stage from Dockerfile
    - Expose port 80
    - Depends on: agentenv-api
    - Health check on root endpoint

**Validation:**
- Build production image: `docker build -f docker/frontend/Dockerfile -t agentenv-frontend:latest .`
- Start dev stack: `docker compose --profile dev up frontend-dev`
- Access http://localhost:5173 and verify HMR works
- Start prod stack: `docker compose --profile prod up frontend-prod`
- Access http://localhost:80 and verify static build serves correctly

---

### 14. Extend Development Scripts

**Tasks:**
- Update `scripts/dev.sh` to handle frontend commands:
  - `./scripts/dev.sh client` - Start client dev server
  - `./scripts/dev.sh client-build` - Build client for production
  - `./scripts/dev.sh client-test` - Run client tests
  - `./scripts/dev.sh client-e2e` - Run E2E tests
  - `./scripts/dev.sh client-lint` - Run Biome checks
  - `./scripts/dev.sh client-format` - Format client code
  - `./scripts/dev.sh generate-api` - Generate API client
- Add frontend Docker commands:
  - `./scripts/dev.sh docker client-dev` - Start frontend dev container
  - `./scripts/dev.sh docker client-prod` - Start frontend prod container
- Update help text in `scripts/dev.sh` to include frontend commands

**Validation:**
- `./scripts/dev.sh client` starts dev server
- `./scripts/dev.sh client-test` runs all tests
- `./scripts/dev.sh client-lint` checks code quality
- All commands exit with correct status codes

---

### 15. Update Makefile with Frontend Targets

**Tasks:**
- Add frontend convenience targets to Makefile:
  - `make client` → `./scripts/dev.sh client`
  - `make client-build` → `./scripts/dev.sh client-build`
  - `make client-test` → `./scripts/dev.sh client-test`
  - `make client-e2e` → `./scripts/dev.sh client-e2e`
  - `make client-lint` → `./scripts/dev.sh client-lint`
  - `make client-format` → `./scripts/dev.sh client-format`
  - `make generate-api` → `./scripts/dev.sh generate-api`
  - `make docker-client-dev` → `./scripts/dev.sh docker client-dev`
  - `make docker-client-prod` → `./scripts/dev.sh docker client-prod`
- Update `make help` target to display frontend commands
- Add `.PHONY` declarations for all frontend targets

**Validation:**
- `make help` shows frontend commands
- `make client` starts dev server
- All frontend make targets work correctly

---

### 16. Update Environment Configuration

**Tasks:**
- Update `.env.example` with frontend variables:
  - `VITE_API_URL` - Frontend API endpoint
  - `VITE_APP_NAME` - Application name
  - `VITE_ENABLE_OBSERVABILITY` - Toggle Phoenix tracing in browser
  - `VITE_PHOENIX_ENDPOINT` - Phoenix collector endpoint for browser traces
- Create environment loading documentation in `app/ts/client/README.md`
- Add environment variable validation in `src/main.tsx` using Zod

**Validation:**
- Environment variables load correctly in dev
- Environment variables load correctly in Docker
- Missing required variables show helpful errors

---

### 17. Create Client Package Documentation

**Tasks:**
- Create `app/ts/client/README.md` with:
  - Package overview and tech stack
  - Development setup instructions
  - Available scripts and commands
  - Project structure explanation
  - Testing guidelines
  - Environment variable documentation
  - Docker usage instructions
  - Contributing guidelines
- Add JSDoc comments to key functions and components
- Create inline code comments for complex logic

**Validation:**
- README is clear and comprehensive
- New developers can follow setup instructions
- All commands are documented

---

### 18. Set Up Development Tooling

**Tasks:**
- Create `.vscode/settings.json` (if not exists):
  - Configure Biome as default formatter
  - Enable format on save
  - Configure TypeScript validation
  - Set up path intellisense
- Create `.vscode/extensions.json` with recommended extensions:
  - Biome extension
  - TypeScript extension
  - Playwright extension
  - ESLint (if keeping alongside Biome)
- Update root `.editorconfig` if needed

**Validation:**
- VS Code uses correct settings
- Format on save works with Biome
- TypeScript errors show in editor

---

### 19. Create Integration Tests

**Tasks:**
- Create integration test: `app/ts/client/tests/integration/api.test.ts`
  - Mock FastAPI responses using MSW (Mock Service Worker)
  - Test TanStack Query integration
  - Test error handling and retries
  - Test authentication flow
- Create integration test: `app/ts/client/tests/integration/forms.test.ts`
  - Test form submission with TanStack Form
  - Test Zod validation integration
  - Test optimistic updates
- Set up MSW handlers in `tests/mocks/handlers.ts`

**Validation:**
- Integration tests pass
- MSW correctly mocks API responses
- Coverage report includes integration tests

---

### 20. Run Final Validation

**Tasks:**
- Run complete test suite:
  - `pnpm --filter client test` - Unit/integration tests
  - `pnpm --filter client test:coverage` - Verify >80% coverage
  - `pnpm --filter client test:e2e` - E2E tests
- Run code quality checks:
  - `pnpm --filter client lint` - Biome linting
  - `pnpm --filter client format:check` - Formatting check
  - `pnpm --filter client type-check` - TypeScript compilation
- Test development workflow:
  - `make client` - Start dev server
  - `make generate-api` - Generate API client
  - Verify HMR works
  - Test API integration
- Test Docker workflow:
  - `make docker-client-dev` - Start dev container
  - `make docker-client-prod` - Build and start prod container
  - Verify both modes work correctly
- Test full stack integration:
  - Start backend: `make dev`
  - Start frontend: `make client`
  - Verify frontend can communicate with backend
  - Verify Phoenix traces show both frontend and backend requests

**Validation:**
- All tests pass with >80% coverage
- Code quality checks pass with zero errors
- Dev server runs without errors
- Docker containers build and run successfully
- Full stack integration works end-to-end
- Both dev and prod modes function correctly

## Testing Strategy

### Unit Tests
- **Component Tests**: Test all React components in isolation using Testing Library
  - Render behavior with different props
  - User interaction handling (clicks, form input, etc.)
  - Conditional rendering based on state
  - Material-UI theme integration
- **Hook Tests**: Test custom React hooks using `renderHook` from Testing Library
  - TanStack Query hooks with mock data
  - Form validation hooks with Zod schemas
  - State management hooks
- **Utility Tests**: Test pure functions and utilities
  - Validation functions
  - Formatting functions
  - Helper functions

### Integration Tests
- **API Integration**: Test frontend-backend communication using MSW
  - Data fetching with TanStack Query
  - Mutations with optimistic updates
  - Error handling and retry logic
  - Authentication flows
- **Form Integration**: Test complete form submission flows
  - Field validation with Zod
  - Multi-step forms
  - Dependent field validation
  - Error recovery

### E2E Tests (Playwright)
- **User Flows**: Test complete user journeys
  - Application navigation
  - CRUD operations (Create agent, view list, edit, delete)
  - Authentication (login, logout, protected routes)
  - Error scenarios (network failures, validation errors)
- **Visual Regression**: Screenshot comparison testing
  - Component visual consistency
  - Responsive design breakpoints
  - Theme variations
  - Loading and error states

### Edge Cases
- **Network Failures**: Test offline scenarios, slow connections, request timeouts
- **Invalid Data**: Test form validation with edge case inputs (empty strings, special characters, very long text)
- **Browser Compatibility**: Test across Chromium, Firefox, WebKit
- **Responsive Design**: Test at mobile (320px), tablet (768px), desktop (1920px) breakpoints
- **Accessibility**: Test keyboard navigation, screen reader compatibility, ARIA attributes
- **Performance**: Test with large datasets, concurrent requests, memory leaks
- **Concurrent Users**: Test optimistic updates with race conditions

## Acceptance Criteria
- ✅ pnpm workspace successfully manages TypeScript monorepo with catalog dependencies
- ✅ Vite 7 dev server runs on port 5173 with HMR functioning correctly
- ✅ React 19 application renders with Material-UI v7 components using global theme overrides
- ✅ TypeScript strict mode passes with zero errors
- ✅ Biome v2.3 linting and formatting passes with zero errors
- ✅ All unit tests pass with >80% code coverage
- ✅ All E2E tests pass across Chromium, Firefox, and WebKit
- ✅ Visual regression tests capture and compare screenshots successfully
- ✅ TypeScript API client auto-generates from FastAPI OpenAPI schema
- ✅ TanStack Query successfully fetches data from FastAPI backend
- ✅ TanStack Form with Zod v4 validation works correctly
- ✅ Docker dev mode supports volume mounting with HMR
- ✅ Docker production mode serves optimized static build via nginx
- ✅ Frontend service integrates into docker-compose.yml
- ✅ Makefile targets work for all frontend commands
- ✅ scripts/dev.sh handles all frontend development tasks
- ✅ Full stack (Python backend + TypeScript frontend) runs together successfully
- ✅ Environment variables load correctly in dev and Docker modes
- ✅ Code quality standards match Python backend (strict typing, comprehensive testing)

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

**TypeScript & Code Quality:**
- `pnpm --filter client type-check` - TypeScript strict mode compilation with zero errors
- `pnpm --filter client lint` - Biome linting with zero errors
- `pnpm --filter client format:check` - Biome formatting check with zero errors

**Testing:**
- `pnpm --filter client test` - Run all unit and integration tests
- `pnpm --filter client test:coverage` - Verify >80% test coverage
- `pnpm --filter client test:e2e` - Run Playwright E2E tests across all browsers

**Development Workflow:**
- `make client` - Start dev server on port 5173 (verify HMR works)
- `make generate-api` - Generate TypeScript API client from FastAPI
- `make client-build` - Build production bundle with Vite

**Docker Workflow:**
- `docker build -f docker/frontend/Dockerfile --target development -t agentenv-frontend:dev .` - Build dev image
- `docker build -f docker/frontend/Dockerfile --target production -t agentenv-frontend:prod .` - Build prod image
- `make docker-client-dev` - Start frontend dev container with volume mount
- `make docker-client-prod` - Start frontend production container with nginx

**Full Stack Integration:**
- `make dev` - Start Python FastAPI backend on port 8000
- `make client` (in separate terminal) - Start TypeScript frontend on port 5173
- Verify frontend fetches from backend at http://localhost:5173
- Verify API client makes successful requests to http://localhost:8000
- `docker compose --profile dev up` - Start full stack in Docker dev mode
- Verify services communicate within Docker network

**Python Backend (Zero Regressions):**
- `cd app/py/agentenv-api && uv run pytest` - Run backend tests to ensure no regressions
- `make lint` - Run Python linting to ensure no regressions
- `make format-check` - Run Python formatting check to ensure no regressions

## Notes

### Technology Versions
All framework versions are based on October 2025 latest stable releases:
- **pnpm**: 10.9+ (requires Corepack)
- **Node.js**: 20.19+ or 22.12+ (Vite 7 requirement)
- **Vite**: 7.x with Environment API
- **React**: 19.x with Actions and new hooks
- **TypeScript**: 5.7.x
- **Biome**: 2.3.x
- **Material-UI**: 7.3.x
- **TanStack Query**: 6.x
- **TanStack Form**: 0.1.x
- **Zod**: 4.x (14x performance improvement over v3)
- **Vitest**: 4.x
- **Playwright**: Latest stable

### Performance Considerations
- Vite 7's Environment API enables multi-runtime support (future SSR/Edge support)
- Zod v4 provides 14x faster validation than v3
- Biome is 35x faster than ESLint + Prettier combination
- pnpm's hard linking saves significant disk space in monorepos
- TanStack Query automatic caching reduces API calls

### Future Enhancements
- **TanStack Router**: Add type-safe file-based routing when needed for multi-page app
- **SSR/SSG**: Leverage Vite 7 Environment API for server-side rendering
- **Micro-frontends**: Add additional packages under `app/ts/` (e.g., `admin`, `dashboard`)
- **Storybook**: Add component documentation and visual testing
- **Chromatic**: Add visual regression testing in CI/CD
- **Bundle Analysis**: Add rollup-plugin-visualizer for bundle size monitoring
- **Accessibility Testing**: Integrate axe-core for automated a11y testing
- **Internationalization**: Add i18next for multi-language support

### Migration from Python Patterns
The TypeScript setup mirrors Python backend patterns:
- **Workspace structure**: `app/ts/*` mirrors `app/py/*`
- **Dev scripts**: Frontend commands follow same pattern as backend commands
- **Docker integration**: Frontend service follows same Docker patterns as backend
- **Code quality**: Biome strict mode mirrors ruff + mypy strict configuration
- **Testing**: Vitest + Playwright mirrors pytest coverage standards
- **Environment config**: Vite env vars mirror Pydantic Settings pattern

### API Client Generation
The auto-generated API client ensures type safety between frontend and backend:
- Generate on backend changes: `make generate-api`
- Regeneration can be automated in CI/CD pipeline
- Types are shared between frontend requests and backend responses
- OpenAPI schema provides single source of truth

### Docker Profile Strategy
Use Docker Compose profiles to separate dev and prod:
- `docker compose --profile dev up` - Development with HMR
- `docker compose --profile prod up` - Production with nginx
- Default profile runs backend only
- Allows flexible deployment configurations
