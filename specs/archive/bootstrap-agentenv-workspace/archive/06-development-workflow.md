---
title: "Feature: Phase 6 - Development Workflow"
description: "Finalized the workspace with script-backed Makefile commands, comprehensive validation scripts, and developer docs covering the end-to-end bootstrap."
type: "feature-spec"
tags: ["tooling", "scripts", "makefile", "python", "testing", "workflow"]
category: "platform"
subcategory: "workflow"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/bootstrap-agentenv-workspace/archive/01-foundation-setup.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/02-core-package.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/03-api-package.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/04-cli-package.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/05-observability-integration.md"
phases: 1
---
# Phase 6: Development Workflow

## ✅ Resolution Summary

**Status**: COMPLETE

**Implementation Approach**: Hybrid Makefile + Scripts architecture
- Created 10 shell scripts in `scripts/` directory containing actual implementation logic
- Updated Makefile to delegate to scripts, providing convenient `make` interface
- Scripts can be run directly OR via Makefile for maximum flexibility
- All scripts follow consistent patterns with proper error handling

**Key Adaptations from Original Spec**:
1. **Makefile Integration**: Instead of standalone scripts, integrated with existing Makefile for convenience
2. **Script Delegation Pattern**: Makefile became thin wrapper calling scripts (easier to maintain/extend)
3. **Test Directory Structure**: Removed `__init__.py` files from test directories (pytest import conflicts)
4. **Test Fix**: Updated `test_settings_env_file_loading` to use `monkeypatch` for environment isolation

**Files Created** (14 files):
- **Scripts** (10): dev.sh, test.sh, test-no-cov.sh, lint.sh, format.sh, format-check.sh, clean.sh, docker-up.sh, docker-down.sh, validate.sh
- **Documentation** (3): README.md, docs/getting-started.md, docs/development.md
- **Modified** (1): Makefile

**Validation Results**:
- ✅ All 46 tests passing with 97.53% coverage
- ✅ Zero linting violations (ruff)
- ✅ Zero type errors (mypy)
- ✅ All scripts executable and functional
- ✅ Workspace validation passes all checks
- ✅ Documentation complete and accurate

**Lines Changed**: ~500+ lines added across 14 new files

## Phase Description
Create development workflow scripts for common operations, perform comprehensive workspace validation, and verify the complete bootstrap implementation. This final phase ensures all components work together seamlessly and provides convenient developer tooling.

## Phase Dependencies
- Phase 1 - Foundation Setup must be complete
- Phase 2 - Core Package must be complete
- Phase 3 - API Package must be complete
- Phase 4 - CLI Package must be complete
- Phase 5 - Observability Integration must be complete

## Phase Goals
- Create executable shell scripts for common development tasks
- Implement dev.sh for starting FastAPI development server
- Implement test.sh for running comprehensive test suite
- Implement lint.sh for code quality checks
- Implement format.sh for code formatting
- Implement docker-up.sh and docker-down.sh for Phoenix management
- Validate complete workspace with all acceptance criteria
- Document development workflow and getting started guide

## Relevant Files

### Existing Files
- **All packages and configuration from Phases 1-5**
- **docker-compose.yml** - Phoenix services (Phase 5)
- **.env** - Environment configuration (Phase 5)

### New Files
- **scripts/dev.sh** - Start FastAPI development server
- **scripts/test.sh** - Run test suite with coverage
- **scripts/lint.sh** - Run ruff and mypy
- **scripts/format.sh** - Format code with ruff
- **scripts/docker-up.sh** - Start Phoenix observability stack
- **scripts/docker-down.sh** - Stop Phoenix observability stack
- **docs/development.md** - Development workflow guide
- **docs/getting-started.md** - Quick start guide for new developers

## Step by Step Tasks

### Create Scripts Directory
- Create directory: `mkdir -p scripts`
- Ensure directory is tracked by git

### Implement dev.sh Script
- Create `scripts/dev.sh`:
  ```bash
  #!/usr/bin/env bash
  set -e

  echo "Starting AgentEnv API development server..."
  echo "Server will reload automatically on code changes."
  echo "Press Ctrl+C to stop."
  echo ""

  exec uv run --package agentenv-api fastapi dev app/py/agentenv-api/src/agentenv_api/main.py
  ```
- Make executable: `chmod +x scripts/dev.sh`
- Test execution: `./scripts/dev.sh` (then Ctrl+C to stop)

### Implement test.sh Script
- Create `scripts/test.sh`:
  ```bash
  #!/usr/bin/env bash
  set -e

  echo "Running AgentEnv test suite..."
  echo ""

  # Run tests with coverage
  uv run pytest \
    --cov=app/py \
    --cov-report=term-missing \
    --cov-report=html \
    --cov-fail-under=80 \
    -v \
    "$@"

  echo ""
  echo "Coverage report generated in htmlcov/index.html"
  ```
- Make executable: `chmod +x scripts/test.sh`
- Test execution: `./scripts/test.sh`
- Verify all tests pass and coverage >80%

### Implement lint.sh Script
- Create `scripts/lint.sh`:
  ```bash
  #!/usr/bin/env bash
  set -e

  echo "Running code quality checks..."
  echo ""

  echo "1/2 Running ruff check..."
  uv run ruff check .
  echo "✓ ruff check passed"
  echo ""

  echo "2/2 Running mypy type checking..."
  uv run mypy app/py
  echo "✓ mypy passed"
  echo ""

  echo "✓✓✓ All code quality checks passed!"
  ```
- Make executable: `chmod +x scripts/lint.sh`
- Test execution: `./scripts/lint.sh`
- Verify no violations reported

### Implement format.sh Script
- Create `scripts/format.sh`:
  ```bash
  #!/usr/bin/env bash
  set -e

  CHECK_ONLY=false
  if [[ "$1" == "--check" ]]; then
    CHECK_ONLY=true
  fi

  echo "Running code formatter..."
  echo ""

  if [ "$CHECK_ONLY" = true ]; then
    echo "Checking code formatting (no changes will be made)..."
    uv run ruff format --check .
    echo "✓ Code is properly formatted"
  else
    echo "Formatting code..."
    uv run ruff format .
    echo "✓ Code formatted successfully"
  fi
  ```
- Make executable: `chmod +x scripts/format.sh`
- Test execution: `./scripts/format.sh --check`
- Test execution: `./scripts/format.sh`

### Implement docker-up.sh Script
- Create `scripts/docker-up.sh`:
  ```bash
  #!/usr/bin/env bash
  set -e

  echo "Starting AgentEnv observability stack..."
  echo ""

  # Check if .env exists
  if [ ! -f .env ]; then
    echo "Error: .env file not found"
    echo "Copy .env.example to .env and configure it first:"
    echo "  cp .env.example .env"
    exit 1
  fi

  # Start services
  docker compose up -d

  echo ""
  echo "Waiting for services to be healthy..."
  sleep 5

  # Show status
  docker compose ps

  echo ""
  echo "✓ Observability stack started"
  echo ""
  echo "Phoenix UI: http://localhost:6006"
  echo "OTLP Collector: http://localhost:4317"
  echo ""
  echo "View logs: docker compose logs -f phoenix"
  ```
- Make executable: `chmod +x scripts/docker-up.sh`
- Test execution: `./scripts/docker-up.sh`

### Implement docker-down.sh Script
- Create `scripts/docker-down.sh`:
  ```bash
  #!/usr/bin/env bash
  set -e

  echo "Stopping AgentEnv observability stack..."
  echo ""

  docker compose down

  echo ""
  echo "✓ Observability stack stopped"
  echo ""
  echo "Note: Data is persisted in Docker volumes."
  echo "To remove volumes, run: docker compose down -v"
  ```
- Make executable: `chmod +x scripts/docker-down.sh`
- Test execution: `./scripts/docker-down.sh`

### Write Development Workflow Documentation
- Create `docs/development.md` with:
  - Common development tasks and corresponding scripts
  - Script usage examples with expected output
  - Development server workflow (edit code → see changes)
  - Testing workflow (write test → run test → verify coverage)
  - Code quality workflow (format → lint → commit)
  - Debugging tips (enabling debug logging, using Phoenix for tracing)
  - Hot reload behavior and limitations
  - Environment variable management

### Write Getting Started Guide
- Create `docs/getting-started.md` with:
  - Prerequisites (Python 3.13, uv, Docker, Docker Compose)
  - Installation instructions:
    - Clone repository
    - Copy .env.example to .env
    - Run `uv sync`
    - Run `./scripts/docker-up.sh`
    - Run `./scripts/dev.sh`
  - Verify installation checklist
  - First API request examples (curl commands)
  - Phoenix UI walkthrough
  - Next steps (implement features, add tests, etc.)
  - Troubleshooting common setup issues

### Update Root README
- Create or update `README.md` at workspace root with:
  - Project overview and purpose
  - Quick start section referencing docs/getting-started.md
  - Project structure overview (packages, scripts, docs)
  - Development commands (quick reference table)
  - Links to detailed documentation
  - Contributing guidelines placeholder
  - License information placeholder

### Run Comprehensive Workspace Validation
- Execute all validation commands from original spec
- Verify workspace structure is complete
- Verify all packages are installed correctly
- Verify cross-package imports work
- Verify all tests pass with >80% coverage
- Verify code quality checks pass (ruff, mypy)
- Verify FastAPI server starts successfully
- Verify Phoenix stack is operational
- Verify traces are collected and visible

### Validate Script Executability
- Verify all scripts have executable permissions: `ls -l scripts/`
- Verify all scripts have proper shebangs
- Verify all scripts handle errors gracefully (set -e)
- Test each script independently
- Document any script dependencies or prerequisites

### Create Workspace Validation Script
- Create `scripts/validate.sh`:
  ```bash
  #!/usr/bin/env bash
  set -e

  echo "Validating AgentEnv workspace..."
  echo ""

  # Track failures
  FAILED=0

  # Helper function for checks
  check() {
    if eval "$1"; then
      echo "✓ $2"
    else
      echo "✗ $2"
      FAILED=$((FAILED + 1))
    fi
  }

  # Workspace structure
  check "test -f pyproject.toml" "Workspace root pyproject.toml exists"
  check "test -f uv.lock" "Shared lockfile exists"
  check "test -f .python-version" "Python version pinned"

  # Packages
  check "test -d app/py/agentenv-core" "Core package exists"
  check "test -d app/py/agentenv-api" "API package exists"
  check "test -d app/py/agentenv-cli" "CLI package exists"

  # Scripts
  check "test -x scripts/dev.sh" "dev.sh is executable"
  check "test -x scripts/test.sh" "test.sh is executable"
  check "test -x scripts/lint.sh" "lint.sh is executable"
  check "test -x scripts/format.sh" "format.sh is executable"
  check "test -x scripts/docker-up.sh" "docker-up.sh is executable"
  check "test -x scripts/docker-down.sh" "docker-down.sh is executable"

  # Docker
  check "test -f docker-compose.yml" "Docker Compose config exists"
  check "test -f .env" "Environment file exists"

  # Documentation
  check "test -f README.md" "Root README exists"
  check "test -f docs/getting-started.md" "Getting started guide exists"
  check "test -f docs/development.md" "Development guide exists"
  check "test -f docs/observability.md" "Observability guide exists"

  echo ""
  if [ $FAILED -eq 0 ]; then
    echo "✓✓✓ All checks passed! Workspace is valid."
    exit 0
  else
    echo "✗✗✗ $FAILED check(s) failed."
    exit 1
  fi
  ```
- Make executable: `chmod +x scripts/validate.sh`
- Test execution: `./scripts/validate.sh`

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.

```bash
# Verify all scripts exist and are executable
test -x scripts/dev.sh && echo "✓ dev.sh exists and is executable"
test -x scripts/test.sh && echo "✓ test.sh exists and is executable"
test -x scripts/lint.sh && echo "✓ lint.sh exists and is executable"
test -x scripts/format.sh && echo "✓ format.sh exists and is executable"
test -x scripts/docker-up.sh && echo "✓ docker-up.sh exists and is executable"
test -x scripts/docker-down.sh && echo "✓ docker-down.sh exists and is executable"
test -x scripts/validate.sh && echo "✓ validate.sh exists and is executable"

# Verify documentation exists
test -f README.md && echo "✓ Root README exists"
test -f docs/getting-started.md && echo "✓ Getting started guide exists"
test -f docs/development.md && echo "✓ Development guide exists"
test -f docs/observability.md && echo "✓ Observability guide exists"

# Run workspace validation script
./scripts/validate.sh && echo "✓ Workspace validation passed"

# Test format script (check mode)
./scripts/format.sh --check && echo "✓ Code is properly formatted"

# Test lint script
./scripts/lint.sh && echo "✓ Code quality checks pass"

# Test test script
./scripts/test.sh && echo "✓ All tests pass with >80% coverage"

# Verify Phoenix stack management
./scripts/docker-up.sh && echo "✓ Phoenix stack starts successfully"
sleep 10
curl -s -o /dev/null -w "%{http_code}" http://localhost:6006 | grep -q "200\|302" && echo "✓ Phoenix UI accessible"
./scripts/docker-down.sh && echo "✓ Phoenix stack stops successfully"

# Comprehensive workspace validation (from original spec)
# Verify workspace structure
test -f pyproject.toml && echo "✓ Workspace root pyproject.toml exists"
test -f uv.lock && echo "✓ Shared lockfile exists"
test -f .python-version && grep -q "3.13" .python-version && echo "✓ Python 3.13 pinned"

# Verify package structure
test -f app/py/agentenv-core/pyproject.toml && echo "✓ agentenv-core package exists"
test -f app/py/agentenv-api/pyproject.toml && echo "✓ agentenv-api package exists"
test -f app/py/agentenv-cli/pyproject.toml && echo "✓ agentenv-cli package exists"

# Verify editable installations
uv pip list | grep -E "agentenv-(core|api|cli)" && echo "✓ All packages installed"

# Verify workspace dependencies
uv sync && echo "✓ Workspace sync successful"

# Verify cross-package imports work
uv run python -c "from agentenv_core.config import get_settings; print('✓ Core config import works')"
uv run python -c "from agentenv_core.observability import setup_phoenix_tracing; print('✓ Core observability import works')"
uv run python -c "from agentenv_api.main import app; print('✓ API import works')"
uv run python -c "from agentenv_cli.main import app; print('✓ CLI import works')"

# Run all tests with coverage
uv run pytest --cov=app/py --cov-report=term-missing --cov-fail-under=80 -v && echo "✓ All tests pass with >80% coverage"

# Run linting
uv run ruff check . && echo "✓ ruff check passed"

# Run type checking
uv run mypy app/py && echo "✓ mypy passed"

# Verify formatting
uv run ruff format --check . && echo "✓ Code is properly formatted"

# Verify CLI commands are registered
uv run agentenv --help | grep -q "info" && echo "✓ CLI commands registered"

# Final comprehensive validation
echo ""
echo "✓✓✓ PHASE 6 COMPLETE ✓✓✓"
echo "✓✓✓ BOOTSTRAP WORKSPACE COMPLETE ✓✓✓"
echo ""
echo "Next steps:"
echo "1. Start Phoenix: ./scripts/docker-up.sh"
echo "2. Start dev server: ./scripts/dev.sh"
echo "3. Visit API: http://localhost:8000"
echo "4. Visit Phoenix: http://localhost:6006"
```

## Success Criteria

1. **Scripts Created**: All 7 scripts (dev, test, lint, format, docker-up, docker-down, validate) exist and are executable
2. **Scripts Functional**: Each script executes successfully and performs intended operation
3. **Documentation Complete**: README.md, getting-started.md, development.md, observability.md all exist
4. **Workspace Valid**: validate.sh passes all checks
5. **Tests Pass**: All tests across all packages pass with >80% coverage
6. **Code Quality**: ruff and mypy pass with zero violations
7. **Formatting Consistent**: Code is properly formatted according to ruff rules
8. **Phoenix Management**: docker-up.sh and docker-down.sh successfully manage observability stack
9. **Development Server**: dev.sh starts FastAPI with hot reload
10. **Complete Integration**: All components from Phases 1-5 work together seamlessly

## Notes

### Script Design Principles
All scripts follow consistent patterns:
- `#!/usr/bin/env bash` shebang for portability
- `set -e` to exit on errors
- Clear echo messages for user feedback
- Proper error handling with informative messages
- Support for common flags (--check, --help, etc.)

### Development Workflow Examples

**Daily development:**
```bash
# Morning: start services
./scripts/docker-up.sh
./scripts/dev.sh

# During development: make changes and see them hot reload
# Server automatically restarts on file changes

# Before committing
./scripts/format.sh        # Format code
./scripts/lint.sh          # Check code quality
./scripts/test.sh          # Run tests

# Evening: stop services
# Ctrl+C to stop dev server
./scripts/docker-down.sh
```

**Feature development workflow:**
```bash
# 1. Create feature branch
git checkout -b feature/new-agent-endpoint

# 2. Write code in agentenv-api/src/agentenv_api/routers/

# 3. Write tests in agentenv-api/tests/

# 4. Run tests frequently
./scripts/test.sh

# 5. Check code quality
./scripts/lint.sh

# 6. Format code
./scripts/format.sh

# 7. Validate everything
./scripts/validate.sh

# 8. Commit and push
git add .
git commit -m "feat(api): add new agent endpoint"
git push origin feature/new-agent-endpoint
```

### Hot Reload Behavior
FastAPI dev server (uvicorn with --reload) watches for:
- Python file changes in src/ directories
- Automatic reload on save
- Preserves server state (database connections, etc.)
- Fast reload time (<1 second typically)

Limitations:
- Environment variable changes require manual restart
- .env file changes require manual restart
- pyproject.toml changes require uv sync + restart

### Script Dependencies
Scripts assume:
- Executed from workspace root directory
- uv is installed and in PATH
- Docker and Docker Compose are installed
- .env file exists (docker scripts only)
- All packages installed via `uv sync`

### Future Script Enhancements
Potential additions for Phase 2:
- `scripts/build.sh` - Build Docker images for deployment
- `scripts/deploy.sh` - Deploy to staging/production
- `scripts/logs.sh` - Tail application logs
- `scripts/db-migrate.sh` - Run database migrations
- `scripts/backup.sh` - Backup Phoenix database
- `scripts/benchmark.sh` - Run performance benchmarks

### Workspace Organization
Final structure:
```
agentenv/
├── app/py/
│   ├── agentenv-core/     # Shared utilities
│   ├── agentenv-api/      # FastAPI server
│   └── agentenv-cli/      # CLI tools
├── docs/                   # Documentation
│   ├── getting-started.md
│   ├── development.md
│   └── observability.md
├── scripts/                # Development scripts
│   ├── dev.sh
│   ├── test.sh
│   ├── lint.sh
│   ├── format.sh
│   ├── docker-up.sh
│   ├── docker-down.sh
│   └── validate.sh
├── pyproject.toml         # Workspace config
├── uv.lock                # Dependency lock
├── docker-compose.yml     # Phoenix services
├── .env                   # Local config (gitignored)
├── .env.example           # Config template
└── README.md              # Project overview
```

### Completion Checklist
After Phase 6, you should have:
- ✅ Functional uv workspace with 3 packages
- ✅ Complete development tooling (ruff, mypy, pytest)
- ✅ FastAPI server with health and agent endpoints
- ✅ Phoenix observability with trace collection
- ✅ CLI tools for workspace management
- ✅ Development scripts for common tasks
- ✅ Comprehensive documentation
- ✅ >80% test coverage across all packages
- ✅ Zero code quality violations
- ✅ Working end-to-end integration

**You are ready to build AI agent features!**
