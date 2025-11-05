---
title: "Feature: Initialize TypeScript Frontend Phase Index"
description: "Phase index summarizing the eight-stage rollout of the TypeScript frontend so teams can follow dependencies, validation gates, and execution order across tooling, UI, testing, API, and DevOps work."
type: "feature-spec"
tags: ["frontend", "project-planning", "typescript", "react", "vite", "pnpm", "devops"]
category: "frontend"
subcategory: "planning"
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
  - "specs/archive/init-typescript-frontend/08-development-workflow-integration.md"
phases: 8
---
# Initialize TypeScript Frontend - Phase Index

## Overview

This specification implements a production-ready TypeScript monorepo workspace with modern development tooling for the AgentEnv project. The frontend uses React 19, Vite 7, Material-UI v7, TanStack Query/Form, and comprehensive testing with Vitest and Playwright. The implementation integrates seamlessly with the existing Python FastAPI backend through auto-generated TypeScript API clients and maintains consistent development workflow patterns.

**Total Phases:** 8
**Estimated Total Time:** 16-24 hours (2-3 days)
**Complexity:** High

## Technology Stack

### Core Framework
- **pnpm v10.9+** - Fast package manager with workspace support
- **Vite 7** - Ultra-fast build tool with HMR
- **React 19** - UI framework with Actions and new hooks
- **TypeScript 5.7** - Type-safe development with strict mode
- **Material-UI v7** - Production-ready component library

### State & Data Management
- **TanStack Query v6** - Declarative data fetching with caching
- **TanStack Form v0.1.8** - Type-safe form management
- **Zod v4** - Runtime validation (14x faster than v3)

### Testing
- **Vitest 4** - Fast unit/integration testing
- **Playwright** - Cross-browser E2E testing with visual regression
- **Testing Library** - Component testing best practices
- **MSW** - API mocking for integration tests

### Code Quality
- **Biome v2.3** - Fast linting and formatting (35x faster than ESLint+Prettier)
- **TypeScript Strict Mode** - Maximum type safety

### DevOps
- **Docker** - Multi-stage builds (dev + prod)
- **Nginx** - Production static file serving
- **Docker Compose** - Multi-service orchestration

## Phase Breakdown

### Phase 1: Foundation & Workspace Setup
**File:** `01-foundation-workspace-setup.md`
**Dependencies:** None - Foundation Phase
**Duration:** 2-3 hours
**Goals:**
- Install and configure pnpm via Corepack
- Create pnpm workspace configuration
- Set up Biome v2.3 for linting and formatting
- Create client package structure
- Configure root-level build tooling

**Key Validation:**
```bash
pnpm -v                      # Shows 10.9+
pnpm list --depth=-1         # Shows workspace structure
pnpm --filter client list    # Shows client dependencies
```

**Success Criteria:**
- pnpm workspace configured with catalogs
- Biome linting/formatting works
- Client package structure created
- All dependencies installed

---

### Phase 2: React Application Core
**File:** `02-react-application-core.md`
**Dependencies:** Phase 1
**Duration:** 3-4 hours
**Goals:**
- Configure Vite 7 with React 19 plugin
- Create Material-UI v7 theme with global overrides
- Build React application entry point
- Set up TanStack Query for data fetching
- Implement error boundaries

**Key Validation:**
```bash
pnpm --filter client dev      # Starts dev server on :5173
pnpm --filter client build    # Builds production bundle
pnpm --filter client type-check  # TypeScript strict mode passes
```

**Success Criteria:**
- React 19 app renders with Material-UI
- Vite HMR works correctly
- Theme applied globally
- QueryClientProvider configured
- TypeScript strict mode passes

---

### Phase 3: Testing Infrastructure
**File:** `03-testing-infrastructure.md`
**Dependencies:** Phase 1, Phase 2
**Duration:** 2-3 hours
**Goals:**
- Configure Vitest 4 for unit/integration tests
- Set up Testing Library for component testing
- Configure Playwright for E2E testing
- Set up visual regression testing
- Create example tests for validation

**Key Validation:**
```bash
pnpm --filter client test           # Unit tests pass
pnpm --filter client test:coverage  # Coverage >80%
pnpm --filter client test:e2e       # E2E tests pass
```

**Success Criteria:**
- Vitest configured with jsdom
- Playwright configured with multi-browser support
- Example tests pass
- Coverage reporting works
- Visual regression captures screenshots

---

### Phase 4: API Integration & Data Fetching
**File:** `04-api-integration-data-fetching.md`
**Dependencies:** Phase 1, Phase 2
**Duration:** 3-4 hours
**Goals:**
- Generate TypeScript API client from FastAPI OpenAPI
- Configure environment variables with Zod validation
- Create TanStack Query hooks for data fetching
- Implement mutation hooks with optimistic updates
- Add error handling and retry logic

**Key Validation:**
```bash
make dev                          # Start backend
pnpm --filter client generate:api # Generate API client
pnpm --filter client dev          # Frontend fetches from backend
```

**Success Criteria:**
- API client auto-generates from OpenAPI
- Environment variables validated with Zod
- Query hooks fetch data successfully
- Mutation hooks update data
- Optimistic updates work

---

### Phase 5: Forms & Validation
**File:** `05-forms-validation.md`
**Dependencies:** Phase 1, Phase 2, Phase 4
**Duration:** 2-3 hours
**Goals:**
- Set up TanStack Form with Zod adapter
- Create reusable form components
- Build example forms (CreateAgent, EditAgent)
- Implement linked field validation
- Integrate forms with mutation hooks

**Key Validation:**
```bash
pnpm --filter client test  # Form tests pass
# Manual: Submit form, verify API call
```

**Success Criteria:**
- TanStack Form configured with Zod
- Form validates on change
- Validation errors display correctly
- Form submits to API successfully
- Optimistic UI updates work

---

### Phase 6: Component Library & UI
**File:** `06-component-library-ui.md`
**Dependencies:** Phase 1, Phase 2
**Duration:** 3-4 hours
**Goals:**
- Create component library structure
- Build common components (LoadingSpinner, ErrorAlert, etc.)
- Build layout components (AppLayout, PageHeader, Sidebar)
- Build data components (DataTable, DataCard, StatusBadge)
- Write comprehensive component tests

**Key Validation:**
```bash
pnpm --filter client test  # Component tests pass
pnpm --filter client dev   # Manual component verification
```

**Success Criteria:**
- Component library organized by function
- All common/layout/data components created
- Components integrate with theme
- Component tests pass
- Barrel exports work

---

### Phase 7: Docker Integration
**File:** `07-docker-integration.md`
**Dependencies:** Phase 1, Phase 2
**Duration:** 2-3 hours
**Goals:**
- Create multi-stage Dockerfile (dev + prod)
- Configure nginx for production SPA serving
- Set up Docker Compose profiles
- Implement volume mounting for HMR
- Add health checks and security headers

**Key Validation:**
```bash
docker build --target development -t frontend:dev .
docker build --target production -t frontend:prod .
docker compose --profile dev up      # Dev mode
docker compose --profile prod up     # Prod mode
```

**Success Criteria:**
- Dev Docker image supports HMR
- Prod Docker image serves optimized build
- Docker Compose profiles work
- Health checks pass
- Security headers configured
- Nginx routes SPA correctly

---

### Phase 8: Development Workflow Integration
**File:** `08-development-workflow-integration.md`
**Dependencies:** All previous phases (1-7)
**Duration:** 2-3 hours
**Goals:**
- Extend scripts/dev.sh with frontend commands
- Update Makefile with frontend targets
- Configure VS Code settings and extensions
- Create comprehensive documentation
- Write integration tests with MSW
- Run complete validation suite

**Key Validation:**
```bash
make client              # Uses dev.sh
./scripts/dev.sh client  # Direct script call
make client-test         # All tests pass
make client-lint         # Linting passes
docker compose --profile dev up   # Full stack works
```

**Success Criteria:**
- scripts/dev.sh handles frontend commands
- Makefile targets work
- VS Code configured optimally
- Documentation comprehensive
- Integration tests pass
- Full stack integration works

## Execution Order

Execute phases in numerical order. Each phase must be **fully implemented and validated** before proceeding to the next.

1. **Phase 1: Foundation & Workspace Setup** - Foundation (no dependencies)
2. **Phase 2: React Application Core** - Builds on Phase 1
3. **Phase 3: Testing Infrastructure** - Builds on Phases 1-2
4. **Phase 4: API Integration & Data Fetching** - Builds on Phases 1-2
5. **Phase 5: Forms & Validation** - Builds on Phases 1, 2, 4
6. **Phase 6: Component Library & UI** - Builds on Phases 1-2
7. **Phase 7: Docker Integration** - Builds on Phases 1-2
8. **Phase 8: Development Workflow Integration** - Integrates all phases (1-7)

### Parallel Execution Options

Some phases can be executed in parallel after their dependencies are met:

**After Phase 2:**
- Phase 3 (Testing) and Phase 4 (API) can run in parallel
- Phase 6 (Components) can run in parallel with Phases 3-4

**After Phases 1-2:**
- Phase 7 (Docker) can run in parallel with Phases 3-6

**Note:** Phase 8 must run last as it integrates everything.

## Dependency Graph

```
Phase 1 (Foundation)
    ↓
Phase 2 (React Core)
    ↓
    ├─→ Phase 3 (Testing) ─────────┐
    ├─→ Phase 4 (API) ──────────┐  │
    │       ↓                    │  │
    │   Phase 5 (Forms) ─────────┤  │
    ├─→ Phase 6 (Components) ────┤  │
    └─→ Phase 7 (Docker) ────────┤  │
                                 ↓  ↓
                        Phase 8 (Integration)
```

## Original Spec

The complete original specification is available in `00-original.md` for reference.

## Phase Completion Checklist

Use this checklist to track progress:

- [ ] Phase 1: Foundation & Workspace Setup
  - [ ] pnpm installed and workspace configured
  - [ ] Biome configured and working
  - [ ] Client package structure created
  - [ ] Dependencies installed
  - [ ] Validation commands pass

- [ ] Phase 2: React Application Core
  - [ ] Vite 7 configured
  - [ ] React 19 app renders
  - [ ] Material-UI theme applied
  - [ ] TanStack Query configured
  - [ ] HMR works
  - [ ] Validation commands pass

- [ ] Phase 3: Testing Infrastructure
  - [ ] Vitest configured
  - [ ] Playwright configured
  - [ ] Example tests pass
  - [ ] Coverage reporting works
  - [ ] Validation commands pass

- [ ] Phase 4: API Integration & Data Fetching
  - [ ] API client generated
  - [ ] Environment variables validated
  - [ ] Query hooks work
  - [ ] Mutation hooks work
  - [ ] Validation commands pass

- [ ] Phase 5: Forms & Validation
  - [ ] TanStack Form configured
  - [ ] Form components created
  - [ ] Validation works with Zod
  - [ ] Form submission works
  - [ ] Validation commands pass

- [ ] Phase 6: Component Library & UI
  - [ ] Component structure organized
  - [ ] All components created
  - [ ] Component tests pass
  - [ ] Theme integration works
  - [ ] Validation commands pass

- [ ] Phase 7: Docker Integration
  - [ ] Dockerfile created (multi-stage)
  - [ ] Nginx configured
  - [ ] Docker Compose updated
  - [ ] Dev mode works with HMR
  - [ ] Prod mode serves static files
  - [ ] Validation commands pass

- [ ] Phase 8: Development Workflow Integration
  - [ ] scripts/dev.sh extended
  - [ ] Makefile updated
  - [ ] VS Code configured
  - [ ] Documentation complete
  - [ ] Integration tests pass
  - [ ] Full stack validation passes
  - [ ] All validation commands pass

## Final Validation

After completing all 8 phases, run this complete validation suite:

### TypeScript & Code Quality
```bash
pnpm --filter client type-check      # Strict mode passes
pnpm --filter client lint            # Biome linting passes
pnpm --filter client format:check    # Formatting correct
```

### Testing
```bash
pnpm --filter client test            # Unit tests pass
pnpm --filter client test:coverage   # Coverage >80%
pnpm --filter client test:e2e        # E2E tests pass
```

### Build & Development
```bash
pnpm --filter client build           # Production build succeeds
make client                          # Dev server starts
make client-test                     # Tests via Makefile
make generate-api                    # API client generates
```

### Docker
```bash
docker compose --profile dev up --build    # Dev stack works
docker compose --profile prod up --build   # Prod stack works
```

### Full Stack Integration
```bash
# Terminal 1: Start backend
make dev

# Terminal 2: Start frontend
make client

# Verify:
# - Frontend at http://localhost:5173
# - Backend at http://localhost:8000
# - Phoenix at http://localhost:6006
# - Frontend fetches from backend
# - No CORS errors
# - Phoenix shows traces from both
```

### Backend Regression Check
```bash
make test                 # Python tests pass
make lint                 # Python linting passes
make format-check         # Python formatting correct
```

## Success Metrics

The TypeScript frontend initialization is complete when:

- ✅ All 8 phases implemented and validated
- ✅ All validation commands pass with zero errors
- ✅ Full stack runs locally (Python + TypeScript)
- ✅ Full stack runs in Docker (dev + prod modes)
- ✅ Test coverage >80% across all packages
- ✅ TypeScript strict mode passes
- ✅ Biome linting passes
- ✅ Documentation complete and accurate
- ✅ No regressions in Python backend
- ✅ Developer experience is excellent

## Key Files & Directories

### Configuration Files (Root)
- `pnpm-workspace.yaml` - Workspace configuration
- `package.json` - Root package with catalogs
- `biome.json` - Code quality configuration
- `.npmrc` - pnpm settings

### Client Package
- `app/ts/client/` - Frontend application
- `app/ts/client/package.json` - Dependencies and scripts
- `app/ts/client/vite.config.ts` - Build configuration
- `app/ts/client/vitest.config.ts` - Test configuration
- `app/ts/client/playwright.config.ts` - E2E test configuration

### Docker
- `docker/frontend/Dockerfile` - Multi-stage build
- `docker/frontend/nginx.conf` - Production server config
- `docker-compose.yml` - Updated with frontend services

### Scripts & Build
- `scripts/dev.sh` - Extended with frontend commands
- `Makefile` - Updated with frontend targets

### Documentation
- `app/ts/client/README.md` - Client package documentation
- `app/ts/client/CONTRIBUTING.md` - Development guidelines
- `docker/frontend/README.md` - Docker documentation

## Common Issues & Solutions

### pnpm Installation
**Issue:** pnpm not found
**Solution:** Enable Corepack: `corepack enable && corepack prepare pnpm@latest-10 --activate`

### TypeScript Errors
**Issue:** Cannot find module '@/...'
**Solution:** Check tsconfig.json has correct path mappings and restart TypeScript server

### HMR Not Working
**Issue:** Changes don't reflect in browser
**Solution:** Check Vite config has `--host 0.0.0.0`, clear `.vite` cache, restart dev server

### Docker Build Fails
**Issue:** Docker build fails with dependency errors
**Solution:** Clear Docker cache: `docker builder prune`, ensure pnpm-lock.yaml committed

### API Client Generation Fails
**Issue:** generate:api fails
**Solution:** Ensure backend is running on port 8000, check OpenAPI endpoint accessible

### Tests Fail
**Issue:** Tests fail with module resolution errors
**Solution:** Check vitest.config.ts has correct aliases, clear coverage cache

## Tips for Success

### Phase Execution
- Complete each phase fully before moving to next
- Run validation commands after each major step
- Don't skip validation even if it seems to work
- Keep notes of any issues encountered

### Testing
- Write tests as you build features, not after
- Test user behavior, not implementation
- Use Testing Library queries (getByRole, getByText)
- Mock external dependencies (API, localStorage, etc.)

### Code Quality
- Enable format on save in VS Code
- Run linting before committing
- Use TypeScript strict mode from the start
- No `any` types - use `unknown` if needed

### Docker
- Test both dev and prod modes regularly
- Use profiles to isolate frontend/backend
- Check logs when things don't work
- Clear volumes if data seems stale

### Documentation
- Update docs as you build, not after
- Include examples in READMEs
- Document non-obvious decisions
- Keep command lists up to date

## Next Steps After Completion

Once all 8 phases are complete and validated:

1. **Add Features:**
   - Implement actual pages (Dashboard, Agent List, Agent Detail)
   - Add authentication/authorization
   - Integrate with Pydantic-AI agents from backend

2. **Enhance Testing:**
   - Add Storybook for component documentation
   - Set up Chromatic for visual regression in CI
   - Add accessibility tests with axe-core

3. **Optimize Performance:**
   - Implement code splitting with lazy loading
   - Add bundle analysis
   - Optimize images and assets
   - Set up CDN for static files

4. **CI/CD Integration:**
   - Add GitHub Actions workflows
   - Run tests on every PR
   - Deploy to staging automatically
   - Implement blue-green deployments

5. **Monitoring & Observability:**
   - Integrate frontend tracing with Phoenix
   - Add error tracking (Sentry)
   - Set up performance monitoring
   - Add analytics

6. **Developer Experience:**
   - Add pre-commit hooks
   - Set up automated dependency updates
   - Create development guides
   - Record demo videos

## Support & Resources

### Reference Documentation
All TypeScript reference docs are in `.claude/references/ts/`:
- `pnpm/` - Workspace management
- `vite/` - Build configuration
- `react/` - React 19 features
- `biome/` - Linting and formatting
- `playwright/` - E2E testing
- `material-ui/` - Component library
- `tanstack/query/` - Data fetching
- `tanstack/form/` - Form management
- `zod/` - Validation

### External Resources
- [pnpm Docs](https://pnpm.io/)
- [Vite Docs](https://vite.dev/)
- [React 19 Docs](https://react.dev/)
- [Material-UI Docs](https://mui.com/)
- [TanStack Query Docs](https://tanstack.com/query/)
- [Biome Docs](https://biomejs.dev/)
- [Playwright Docs](https://playwright.dev/)

### Getting Help
- Check phase-specific validation commands
- Review reference documentation in `.claude/references/ts/`
- Check Docker logs: `docker compose logs [service]`
- Use `pnpm why [package]` to debug dependency issues
- Check browser console for runtime errors
- Use VS Code debugger for troubleshooting

## Version History

**v1.0.0** - Initial specification split into 8 phases
- Phase 1: Foundation & Workspace Setup
- Phase 2: React Application Core
- Phase 3: Testing Infrastructure
- Phase 4: API Integration & Data Fetching
- Phase 5: Forms & Validation
- Phase 6: Component Library & UI
- Phase 7: Docker Integration
- Phase 8: Development Workflow Integration

## License

[Add your license information here]
