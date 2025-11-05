---
title: "Feature: Workbench Files API Phase Index"
description: "Phase map covering backend and frontend milestones for delivering the workbench files browsing experience end to end."
type: "feature-spec"
tags: ["workbench", "planning", "fastapi", "react", "tanstack", "file-browser"]
category: "workbench"
subcategory: "planning"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/workbench-files-api/archive/01-backend-foundation.md"
  - "specs/workbench-files-api/archive/02-backend-api-endpoints.md"
  - "specs/archive/workbench-files-api/03-backend-docker-integration.md"
  - "specs/workbench-files-api/archive/04-frontend-foundation.md"
  - "specs/workbench-files-api/archive/05-frontend-ui-components.md"
  - "specs/workbench-files-api/archive/06-end-to-end-integration.md"
  - "specs/workbench-files-api/archive/07-route-params-navigation.md"
  - "specs/workbench-files-api/archive/08-markdown-rendering.md"
phases: 6
---
# Workbench Files API - Phase Index

## Overview
Add REST API endpoints to serve `.claude/` and `specs/` folders as browsable documentation through both backend API and frontend UI. This feature enables users and AI agents to programmatically discover, browse, and retrieve project specifications, references, and configuration files. The implementation spans both the FastAPI backend (Python) and React frontend (TypeScript).

## Phase Breakdown

### Phase 1: Backend Foundation & Models
**File:** `01-backend-foundation.md`
**Dependencies:** None - Foundation Phase
**Goals:**
- Create FastAPI router structure following existing patterns
- Define Pydantic models for API responses (DirectoryEntry, DirectoryListing, FileContent, WorkbenchRoot)
- Implement security utilities for path validation (prevent directory traversal attacks)
- Write unit tests for path security validation

**Validation:**
```bash
cd app/py/agentenv-api && uv run pytest tests/test_workbench.py::test_path_validation -v
cd app/py/agentenv-api && uv run mypy src/agentenv_api/routers/workbench.py
```

**Success Criteria:** Router module exists with all models defined, security utilities pass all attack vector tests, type checking passes with strict mypy.

---

### Phase 2: Backend API Endpoints
**File:** `02-backend-api-endpoints.md`
**Dependencies:** Phase 1 (requires models and security utilities)
**Goals:**
- Implement `GET /workbench-files/` root endpoint
- Implement `GET /workbench-files/browse?path=...` directory listing endpoint
- Implement `GET /workbench-files/content?path=...` file content endpoint
- Add comprehensive error handling (404, 403, 400)
- Write integration tests for all endpoints

**Validation:**
```bash
cd app/py/agentenv-api && uv run pytest tests/test_workbench.py -v
cd app/py/agentenv-api && uv run ruff check src/agentenv_api/routers/workbench.py
```

**Success Criteria:** All three endpoints functional with proper error handling, 100% test coverage of endpoint logic, all tests passing, linting clean.

---

### Phase 3: Backend Docker Integration
**File:** `03-backend-docker-integration.md`
**Dependencies:** Phase 2 (requires functional API endpoints)
**Goals:**
- Register workbench router in main.py application
- Add volume mounts to docker-compose.yml (`.claude/` and `specs/`)
- Configure read-only mounts for security
- Test live file updates through volume mounts
- Verify API accessible via Docker with proper CORS

**Validation:**
```bash
docker compose up -d agentenv-api
curl -s http://localhost:8000/workbench-files/ | python -m json.tool
curl -s "http://localhost:8000/workbench-files/browse?path=.claude" | python -m json.tool
# Modify a file in .claude/, verify immediate reflection in API
```

**Success Criteria:** API accessible in Docker, volume mounts working with live updates, Swagger UI shows workbench endpoints, all existing tests still pass (zero regressions).

---

### Phase 4: Frontend Foundation
**File:** `04-frontend-foundation.md`
**Dependencies:** Phase 3 (requires backend API to be deployed)
**Goals:**
- Create Zod schemas for workbench API types (WorkbenchRootSchema, DirectoryListingSchema, FileContentSchema)
- Add API client methods to `src/api/client.ts`
- Create TanStack Query hooks (useWorkbenchRoot, useWorkbenchBrowse, useWorkbenchContent)
- Add MSW mock handlers for testing
- Write integration tests for hooks

**Validation:**
```bash
cd app/ts/client && pnpm type-check
cd app/ts/client && pnpm test:run tests/integration/workbench.test.ts
cd app/ts/client && pnpm lint
```

**Success Criteria:** All schemas defined with Zod v4, API client methods type-safe, hooks tested with MSW, type checking passes, integration tests pass.

---

### Phase 5: Frontend UI Components
**File:** `05-frontend-ui-components.md`
**Dependencies:** Phase 4 (requires hooks and API layer)
**Goals:**
- Create FileBrowser component for directory/file navigation
- Create FileViewer component for displaying file contents
- Create WorkbenchBrowserPage as complete page
- Add loading, error, and empty states
- Write component unit tests with Testing Library
- Follow Material-UI design patterns

**Validation:**
```bash
cd app/ts/client && pnpm test:run tests/unit/components/FileBrowser.test.tsx
cd app/ts/client && pnpm test:run tests/unit/components/FileViewer.test.tsx
cd app/ts/client && pnpm format:check
```

**Success Criteria:** FileBrowser and FileViewer components functional with proper states, WorkbenchBrowserPage integrates both components, unit tests pass with >90% coverage, components follow existing patterns.

---

### Phase 6: End-to-End Integration
**File:** `06-end-to-end-integration.md`
**Dependencies:** All previous phases
**Goals:**
- Add routing for /workbench page in App.tsx
- Run complete test suite (backend + frontend)
- Write E2E tests with Playwright
- Test live file updates end-to-end
- Performance testing and optimization
- Documentation update (README)

**Validation:**
```bash
# Backend tests
cd app/py/agentenv-api && uv run pytest --cov=agentenv_api --cov-report=term-missing

# Frontend tests
cd app/ts/client && pnpm test:run

# E2E tests
cd app/ts/client && pnpm test:e2e

# Type checking
cd app/py/agentenv-api && uv run mypy src/
cd app/ts/client && pnpm type-check

# Linting
uv run ruff check app/py/agentenv-api/
cd app/ts/client && pnpm lint

# Start full stack
docker compose up -d
# Visit http://localhost:5173/workbench and test manually
```

**Success Criteria:** All backend and frontend tests pass, E2E tests cover critical user flows, live file updates work end-to-end, no performance regressions, documentation complete, feature ready for production.

---

## Execution Order

Execute phases in numerical order. Each phase must be fully validated before proceeding:

1. **Phase 1: Backend Foundation** - Establish models and security
2. **Phase 2: Backend API Endpoints** - Implement core API functionality
3. **Phase 3: Backend Docker Integration** - Deploy and test in Docker
4. **Phase 4: Frontend Foundation** - Build type-safe API layer
5. **Phase 5: Frontend UI Components** - Create user interface
6. **Phase 6: End-to-End Integration** - Complete integration and testing

## Dependency Graph

```
Phase 1 (Backend Foundation)
    ↓
Phase 2 (Backend API Endpoints)
    ↓
Phase 3 (Backend Docker Integration)
    ↓
Phase 4 (Frontend Foundation)
    ↓
Phase 5 (Frontend UI Components)
    ↓
Phase 6 (End-to-End Integration)
```

## Original Spec

The complete original specification is available in `00-original.md` for reference.

## Notes

### Technology Stack
- **Backend**: FastAPI, Pydantic, Python 3.11+
- **Frontend**: React 19, TypeScript 5.7, Material-UI v7, TanStack Query v5
- **Testing**: pytest (backend), Vitest + Playwright (frontend)
- **Code Quality**: mypy + ruff (backend), Biome (frontend)

### Key Design Decisions
1. **Manual API Client**: Using hand-written client instead of OpenAPI codegen for better control
2. **Zod Validation**: Runtime validation with Zod v4 for type safety and error detection
3. **TanStack Query**: Declarative data fetching with automatic caching and refetching
4. **Material-UI**: Consistent design language with existing application
5. **Read-Only Mounts**: Docker volumes mounted read-only for security
6. **Path Security**: Comprehensive validation to prevent directory traversal attacks

### Testing Strategy
- **Unit Tests**: Models, utilities, components in isolation
- **Integration Tests**: API endpoints, React hooks with MSW
- **E2E Tests**: Complete user workflows with Playwright
- **Security Tests**: Attack vectors for path validation

### Future Enhancements (Post-MVP)
- Full-text search across files
- Syntax highlighting for code files
- File editing capabilities (with authentication)
- Git integration (blame, history, diff)
- WebSocket for real-time file change notifications
- Archive downloads (ZIP entire directories)
- Pagination for large directories
