---
title: "Feature: Bootstrap AgentEnv Workspace Phase Index"
description: "Phase index outlining the six-step python workspace rollout with goals, validations, and critical dependencies for the AgentEnv platform."
type: "feature-spec"
tags: ["python", "uv", "workspace", "fastapi", "phoenix", "planning", "tooling"]
category: "platform"
subcategory: "planning"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/bootstrap-agentenv-workspace/archive/01-foundation-setup.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/02-core-package.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/03-api-package.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/04-cli-package.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/05-observability-integration.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/06-development-workflow.md"
phases: 6
---
# Bootstrap AgentEnv Workspace - Phase Index

## Overview
This specification bootstraps a production-ready Python monorepo workspace for the 'agentenv' AI engineering environment. The workspace includes three packages (core, api, cli) with modern Python tooling (ruff, mypy, pytest), a FastAPI server with observability via Arize Phoenix, and a complete development workflow.

The original large specification has been split into 6 incrementally verifiable phases. Each phase builds on the previous phases and can be validated independently before moving forward.

## Phase Breakdown

### Phase 1: Foundation Setup
**File:** `01-foundation-setup.md`
**Dependencies:** None - Foundation Phase
**Goals:**
- Initialize uv workspace with bare project structure
- Pin Python 3.13 across the workspace
- Configure ruff, mypy, and pytest with workspace-wide defaults
- Create environment configuration templates
- Establish git hygiene with proper ignores

**Validation:** Workspace root exists with valid pyproject.toml, .python-version, .gitignore, .env.example; dev tools (ruff, mypy, pytest) are installed and executable

**Key Deliverables:**
- pyproject.toml with [tool.uv.workspace] and tool configurations
- .python-version pinning Python 3.13
- .gitignore with Python/uv patterns
- .env.example with variable templates

---

### Phase 2: Core Package
**File:** `02-core-package.md`
**Dependencies:** Phase 1
**Goals:**
- Create agentenv-core package with proper src-layout structure
- Implement Pydantic-based configuration management with environment variables
- Implement Phoenix observability setup with OpenTelemetry integration
- Write comprehensive unit tests for config and observability modules
- Validate package is installable and importable in workspace

**Validation:** agentenv-core package exists with config.py and observability.py; tests pass with >80% coverage; package imports work across workspace

**Key Deliverables:**
- app/py/agentenv-core/src/agentenv_core/config.py (Settings with Pydantic)
- app/py/agentenv-core/src/agentenv_core/observability.py (Phoenix tracing)
- Comprehensive test suite with >80% coverage
- Package README with usage examples

---

### Phase 3: API Package
**File:** `03-api-package.md`
**Dependencies:** Phase 1, Phase 2
**Goals:**
- Create agentenv-api package with workspace dependency on agentenv-core
- Implement FastAPI application with proper initialization and lifecycle events
- Create health router with /health and /health/ready endpoints
- Create agents router with placeholder endpoints for future agent orchestration
- Integrate Phoenix tracing using agentenv-core observability utilities
- Write comprehensive tests using TestClient for API validation

**Validation:** agentenv-api package exists with FastAPI app; health and agents routers functional; tests pass with >80% coverage; cross-package imports from agentenv-core work

**Key Deliverables:**
- app/py/agentenv-api/src/agentenv_api/main.py (FastAPI app)
- app/py/agentenv-api/src/agentenv_api/routers/health.py (health endpoints)
- app/py/agentenv-api/src/agentenv_api/routers/agents.py (placeholder)
- TestClient-based test suite

---

### Phase 4: CLI Package
**File:** `04-cli-package.md`
**Dependencies:** Phase 1, Phase 2
**Goals:**
- Create agentenv-cli package with workspace dependency on agentenv-core
- Implement Typer-based CLI application with rich formatting
- Create info command to display workspace and environment information
- Create dev, test, lint, and format commands for development workflow
- Configure CLI entry point via project.scripts
- Write comprehensive tests for CLI commands using CliRunner

**Validation:** agentenv-cli package exists with Typer app; all commands (info, dev, test, lint, format) registered and functional; tests pass with >80% coverage; `uv run agentenv --help` works

**Key Deliverables:**
- app/py/agentenv-cli/src/agentenv_cli/main.py (Typer app with commands)
- project.scripts entry point configuration
- CliRunner-based test suite
- Rich console formatted output

---

### Phase 5: Observability Integration
**File:** `05-observability-integration.md`
**Dependencies:** Phase 1, Phase 2, Phase 3
**Goals:**
- Create Docker Compose configuration for Phoenix and PostgreSQL
- Configure environment variables for Phoenix authentication and connection
- Start Phoenix observability stack and verify service health
- Validate OpenTelemetry traces are collected from FastAPI application
- Test trace visualization in Phoenix UI
- Document observability architecture and troubleshooting

**Validation:** docker-compose.yml exists; Phoenix and PostgreSQL containers running and healthy; Phoenix UI accessible at http://localhost:6006; traces from FastAPI app visible in Phoenix UI; documentation complete

**Key Deliverables:**
- docker-compose.yml (Phoenix + PostgreSQL services)
- .env file with secure secrets
- docs/observability.md (architecture and troubleshooting)
- Working trace collection pipeline

---

### Phase 6: Development Workflow
**File:** `06-development-workflow.md`
**Dependencies:** Phase 1, Phase 2, Phase 3, Phase 4, Phase 5
**Goals:**
- Create executable shell scripts for common development tasks
- Implement dev.sh for starting FastAPI development server
- Implement test.sh for running comprehensive test suite
- Implement lint.sh for code quality checks
- Implement format.sh for code formatting
- Implement docker-up.sh and docker-down.sh for Phoenix management
- Validate complete workspace with all acceptance criteria
- Document development workflow and getting started guide

**Validation:** All scripts (dev, test, lint, format, docker-up, docker-down, validate) exist and are executable; documentation complete (README.md, getting-started.md, development.md); all validation commands from original spec pass; complete end-to-end integration verified

**Key Deliverables:**
- scripts/dev.sh, test.sh, lint.sh, format.sh, docker-up.sh, docker-down.sh, validate.sh
- README.md with project overview
- docs/getting-started.md (quickstart guide)
- docs/development.md (workflow guide)
- Complete workspace validation

---

## Execution Order

Execute phases in numerical order. Each phase must be fully completed and validated before proceeding to the next:

1. **Phase 1: Foundation Setup** - Workspace initialization and tooling config
2. **Phase 2: Core Package** - Shared configuration and observability utilities
3. **Phase 3: API Package** - FastAPI server with routers (depends on Core)
4. **Phase 4: CLI Package** - Command-line tools (depends on Core)
5. **Phase 5: Observability Integration** - Phoenix stack and trace collection (depends on Core + API)
6. **Phase 6: Development Workflow** - Scripts and final validation (depends on all previous phases)

**Critical Path:**
- Phases 3 and 4 can theoretically be executed in parallel (both depend only on Phases 1 and 2)
- Phase 5 requires Phase 3 (API) to generate traces
- Phase 6 requires all previous phases to be complete

**Recommended Order:** Sequential (1 → 2 → 3 → 4 → 5 → 6) for simplicity and clear validation checkpoints.

## Original Spec

The complete original specification is available in `00-original.md` for reference. It contains:
- Complete feature description, user story, problem/solution statements
- Full implementation plan with 15 detailed step-by-step tasks
- Comprehensive testing strategy (unit, integration, edge cases)
- Complete acceptance criteria (16 points)
- Full validation command suite (30+ commands)
- Detailed notes on dependencies, future considerations, and alignment with event vision

## Validation Strategy

Each phase includes:
1. **Phase-specific validation commands** - Verify only that phase's deliverables
2. **Success criteria** - Clear checklist for phase completion
3. **Integration checks** - Verify compatibility with previous phases

After completing all phases, run the comprehensive validation from Phase 6 which includes:
- All validation commands from the original spec
- Complete workspace structure verification
- Cross-package import tests
- Full test suite with >80% coverage
- Code quality checks (ruff, mypy)
- End-to-end integration (FastAPI + Phoenix + CLI)

## Phase Size and Complexity

| Phase | Lines | Complexity | Estimated Time |
|-------|-------|------------|----------------|
| Phase 1 | ~150 | Low | 30-45 min |
| Phase 2 | ~180 | Medium | 60-90 min |
| Phase 3 | ~200 | Medium | 60-90 min |
| Phase 4 | ~170 | Medium | 45-60 min |
| Phase 5 | ~190 | Medium | 60-90 min |
| Phase 6 | ~220 | High | 60-90 min |
| **Total** | ~1110 | - | **5-8 hours** |

Estimated times include:
- Reading and understanding the phase spec
- Implementing all tasks
- Running validation commands
- Debugging any issues
- Reviewing and verifying completion

## Notes

### Design Decisions

**Why 6 phases?**
- Each phase represents a logical unit of work
- Each phase can be validated independently
- Phases 3 and 4 are parallel-safe but kept sequential for simplicity
- Phase 5 requires complete API (Phase 3) for meaningful validation
- Phase 6 ties everything together with workflow automation

**Why this dependency structure?**
- Phase 1 (Foundation) has no dependencies - pure setup
- Phase 2 (Core) depends only on foundation - shared utilities
- Phases 3 and 4 both depend on Core - consume shared utilities
- Phase 5 depends on API to generate traces for validation
- Phase 6 depends on everything - validates complete integration

**Why separate observability integration (Phase 5)?**
- Docker Compose setup is distinct from package creation
- Observability can be validated independently
- Clear checkpoint for "services are running"
- Allows packages to be developed/tested without Phoenix running

### Common Pitfalls

**Phase 1:**
- Forgetting to run `uv sync` after configuration changes
- Invalid TOML syntax in pyproject.toml
- Python 3.13 not installed on system

**Phase 2:**
- Missing workspace dependency configuration ([tool.uv.sources])
- Import errors due to incorrect package naming
- Test failures due to missing mocks for Phoenix

**Phase 3:**
- Circular imports between main.py and routers
- TestClient not handling lifespan events correctly
- Missing workspace dependency on agentenv-core

**Phase 4:**
- Subprocess commands failing due to incorrect paths
- CliRunner not capturing output correctly
- Entry point not configured in project.scripts

**Phase 5:**
- Docker Compose environment variable interpolation issues
- Phoenix not starting due to insufficient PHOENIX_SECRET length
- Port conflicts (6006, 4317, 5432 already in use)
- Traces not appearing due to incorrect OTLP endpoint

**Phase 6:**
- Scripts not executable (missing chmod +x)
- Scripts executed from wrong directory
- Validation failing due to incomplete previous phases

### Troubleshooting

**If a phase validation fails:**
1. Read the error message carefully
2. Check the phase's validation commands output
3. Review the step-by-step tasks in the phase spec
4. Verify all previous phases are complete
5. Check the original spec (00-original.md) for additional context
6. Run `uv sync` to ensure dependencies are current
7. Check file permissions and paths

**If cross-package imports fail:**
1. Verify workspace dependency in pyproject.toml ([tool.uv.sources])
2. Run `uv lock` to update lockfile
3. Run `uv sync` to reinstall packages
4. Check package is installed: `uv pip list | grep agentenv`

**If tests fail:**
1. Run tests with `-v` flag for verbose output
2. Check test file imports are correct
3. Verify test fixtures and mocks are set up
4. Run single test file: `uv run pytest path/to/test_file.py -v`
5. Check for missing test dependencies

### Next Steps After Bootstrap

Once all 6 phases are complete, you're ready to:
- Implement agent orchestration features (Pydantic-AI)
- Add memory management (Mem0)
- Create A2A (Agent-to-Agent) communication
- Integrate Playwright MCP for browser tools
- Build React 19 frontend
- Add authentication and authorization
- Implement production deployment (Docker images, K8s)
- Set up CI/CD pipeline

The bootstrap workspace provides the foundation for all future development with:
- ✅ Clean architecture (separation of concerns)
- ✅ Type safety (mypy strict mode)
- ✅ Code quality (ruff linting and formatting)
- ✅ Test coverage (>80% requirement)
- ✅ Observability (Phoenix tracing)
- ✅ Developer experience (CLI tools, hot reload, scripts)
