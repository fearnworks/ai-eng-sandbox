---
title: "Feature: Phase 1 - Foundation Setup"
description: "Completed uv workspace initialization with Python 3.13, shared tooling configuration, env templates, and repo hygiene for AgentEnv."
type: "feature-spec"
tags: ["python", "uv", "workspace", "tooling", "ruff", "mypy"]
category: "platform"
subcategory: "workspace"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies: []
phases: 1
---
# Phase 1: Foundation Setup

## Phase Description
Establish the uv workspace foundation with Python 3.13, create root configuration files, and configure development tools (ruff, mypy, pytest) that will be inherited by all workspace packages. This phase creates the structural foundation without implementing any packages.

## Phase Dependencies
None - Foundation Phase

## Phase Goals
- Initialize uv workspace with bare project structure
- Pin Python 3.13 across the workspace
- Configure ruff, mypy, and pytest with workspace-wide defaults
- Create environment configuration templates
- Establish git hygiene with proper ignores

## Relevant Files

### Existing Files
- **.claude/references/python/dev-tools/astral/uv/uv-workspaces-reference.md** - uv workspace initialization patterns

### New Files
- **pyproject.toml** - Workspace root configuration with [tool.uv.workspace] and tool settings
- **.python-version** - Pin Python 3.13
- **.gitignore** - Python, uv, and IDE-specific patterns
- **.env.example** - Environment variable template

## Step by Step Tasks

### Initialize Workspace Root Structure
- Verify current working directory is `/ai-eng-sandbox`
- Initialize bare uv project: `uv init --bare`
- Verify `pyproject.toml` was created at workspace root

### Pin Python Version
- Create `.python-version` file containing: `3.13`
- Verify uv recognizes Python version: `uv python pin 3.13`

### Configure Workspace Root pyproject.toml
- Open generated `pyproject.toml` for editing
- Define `[project]` section:
  - name = "agentenv"
  - version = "0.1.0"
  - requires-python = ">=3.13"
  - description = "AI Engineering Environment - Agent Workbench"
- Add `[tool.uv.workspace]` section:
  - members = ["app/py/*"]
- Add `[tool.uv]` section:
  - dev-dependencies = ["ruff", "mypy", "pytest", "pytest-cov", "pytest-asyncio"]

### Configure Ruff Linter and Formatter
- Add `[tool.ruff]` section to pyproject.toml:
  - line-length = 88
  - target-version = "py313"
- Add `[tool.ruff.lint]` section:
  - select = ["E", "F", "I", "B", "UP", "C90", "N"]
  - ignore = ["E501"]
- Add `[tool.ruff.format]` section:
  - quote-style = "double"
  - indent-style = "space"

### Configure mypy Type Checker
- Add `[tool.mypy]` section to pyproject.toml:
  - python_version = "3.13"
  - warn_return_any = true
  - warn_unused_configs = true
  - disallow_untyped_defs = true
  - disallow_any_generics = true
  - check_untyped_defs = true
  - no_implicit_optional = true
  - warn_redundant_casts = true
  - warn_unused_ignores = true
  - warn_no_return = true
  - strict_equality = true

### Configure pytest Test Runner
- Add `[tool.pytest.ini_options]` section to pyproject.toml:
  - asyncio_mode = "auto"
  - testpaths = ["app/py/*/tests"]
  - python_files = ["test_*.py"]
  - python_classes = ["Test*"]
  - python_functions = ["test_*"]
  - addopts = "-v --strict-markers"

### Configure Coverage Reporting
- Add `[tool.coverage.run]` section to pyproject.toml:
  - source = ["app/py"]
  - omit = ["*/tests/*", "*/__pycache__/*"]
- Add `[tool.coverage.report]` section:
  - precision = 2
  - show_missing = true
  - skip_covered = false

### Create Environment Template
- Create `.env.example` file with template content:
  ```
  # Application Settings
  APP_NAME=AgentEnv
  ENVIRONMENT=dev
  LOG_LEVEL=INFO

  # Phoenix Observability
  PHOENIX_ENDPOINT=http://localhost:16006
  PHOENIX_API_KEY=

  # PostgreSQL Database
  POSTGRES_PASSWORD=changeme

  # Phoenix Secret (minimum 32 characters)
  PHOENIX_SECRET=change-me-to-a-secure-random-32-char-minimum-secret
  ```

### Create .gitignore
- Create `.gitignore` file with standard Python patterns:
  ```
  # Python
  __pycache__/
  *.py[cod]
  *$py.class
  *.so
  .Python

  # Virtual Environments
  .venv/
  venv/
  ENV/
  env/

  # uv
  .uv/
  uv.lock

  # Testing
  .pytest_cache/
  .coverage
  htmlcov/
  .tox/

  # IDEs
  .vscode/
  .idea/
  *.swp
  *.swo
  *~

  # OS
  .DS_Store
  Thumbs.db

  # Environment
  .env
  .env.local

  # Build artifacts
  dist/
  build/
  *.egg-info/

  # Logs
  *.log
  ```

### Install Workspace Dev Dependencies
- Run `uv sync` to install dev dependencies (ruff, mypy, pytest)
- Verify installation: `uv run ruff --version`
- Verify installation: `uv run mypy --version`
- Verify installation: `uv run pytest --version`

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.

```bash
# Verify workspace root files exist
test -f pyproject.toml && echo "✓ Workspace root pyproject.toml exists"
test -f .python-version && grep -q "3.13" .python-version && echo "✓ Python 3.13 pinned"
test -f .gitignore && echo "✓ .gitignore exists"
test -f .env.example && echo "✓ .env.example exists"

# Verify workspace configuration
grep -q '\[tool.uv.workspace\]' pyproject.toml && echo "✓ Workspace configuration exists"
grep -q 'members = \["app/py/\*"\]' pyproject.toml && echo "✓ Workspace members configured"

# Verify tool configurations
grep -q '\[tool.ruff\]' pyproject.toml && echo "✓ Ruff configured"
grep -q '\[tool.mypy\]' pyproject.toml && echo "✓ mypy configured"
grep -q '\[tool.pytest.ini_options\]' pyproject.toml && echo "✓ pytest configured"
grep -q '\[tool.coverage.run\]' pyproject.toml && echo "✓ Coverage configured"

# Verify Python version
uv python pin 3.13 && echo "✓ Python 3.13 available"

# Verify dev tools are installed
uv run ruff --version && echo "✓ ruff installed"
uv run mypy --version && echo "✓ mypy installed"
uv run pytest --version && echo "✓ pytest installed"

# Verify workspace structure is valid
uv sync && echo "✓ Workspace sync successful"

# Final validation
echo "✓✓✓ PHASE 1 COMPLETE ✓✓✓"
```

## Success Criteria

1. **Workspace Initialized**: pyproject.toml exists at project root with [tool.uv.workspace] configuration
2. **Python Pinned**: .python-version file contains "3.13" and uv recognizes it
3. **Tools Configured**: ruff, mypy, pytest, and coverage have configuration in root pyproject.toml
4. **Environment Template**: .env.example exists with all required variable placeholders
5. **Git Hygiene**: .gitignore exists with Python, uv, and IDE patterns
6. **Dev Tools Installed**: uv sync completes successfully and tools are executable
7. **No Packages Yet**: app/py/ directory does not exist (packages created in later phases)

## Notes

### Configuration Philosophy
- **Strict by default**: mypy configured with strict type checking to catch issues early
- **Consistent formatting**: ruff format with opinionated defaults (88 char lines, double quotes)
- **Async-first testing**: pytest-asyncio configured for FastAPI and async code
- **Coverage tracking**: Code coverage configured to identify untested code paths

### Workspace Members Pattern
Using `members = ["app/py/*"]` allows automatic discovery of packages as they're created in later phases. This glob pattern will match:
- app/py/agentenv-core (Phase 2)
- app/py/agentenv-api (Phase 3)
- app/py/agentenv-cli (Phase 4)

### Python 3.13 Rationale
Python 3.13 provides:
- Improved performance with JIT compiler progress
- Better error messages and debugging
- Enhanced type system features
- Latest security patches and stdlib improvements

### Next Phase
Phase 2 will create the agentenv-core package with configuration management and observability utilities that other packages will depend on.

---

## Implementation Resolution

### Completed: 2025-11-01

**Status**: ✓ All tasks completed successfully

### Implementation Summary

All foundation setup tasks were executed according to the specification:

1. **Workspace Initialization**: pyproject.toml already existed from previous initialization, verified workspace structure
2. **Python Version Pinning**: Created .python-version with Python 3.13, verified with `uv python pin`
3. **Configuration Files**: Created comprehensive pyproject.toml with all required tool configurations
4. **Environment Template**: Created .env.example with all required variables (Phoenix, PostgreSQL, app settings)
5. **Git Hygiene**: Enhanced existing .gitignore with comprehensive Python, uv, IDE, and build artifact patterns
6. **Dev Dependencies**: Successfully installed ruff (0.14.3), mypy (1.18.2), pytest (8.4.2), pytest-cov, and pytest-asyncio
7. **Validation**: All validation checks passed ✓✓✓

### Changes from Original Plan

**Minor deviation**: An empty `app/py/server` directory existed from previous work. Removed the empty directory structure to match the spec's requirement that "app/py/ directory does not exist" in Phase 1. This ensures clean workspace state for Phase 2 package creation.

### Files Changed

```
.gitignore     | 48 ++++++++++++++++++++++++++++++++++++++++++++++-
pyproject.toml | 59 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
2 files changed, 106 insertions(+), 1 deletion(-)
```

### New Files Created
- `.python-version` - Python 3.13 pin
- `.env.example` - Environment variable template

### Tools Installed
- ruff 0.14.3 (linter & formatter)
- mypy 1.18.2 (type checker)
- pytest 8.4.2 (test runner)
- pytest-cov 7.0.0 (coverage reporting)
- pytest-asyncio 1.2.0 (async test support)

### Validation Results
All 15 validation checks passed:
- ✓ Workspace root pyproject.toml exists
- ✓ Python 3.13 pinned
- ✓ .gitignore exists
- ✓ .env.example exists
- ✓ Workspace configuration exists
- ✓ Workspace members configured
- ✓ Ruff configured
- ✓ mypy configured
- ✓ pytest configured
- ✓ Coverage configured
- ✓ Python 3.13 available
- ✓ ruff installed
- ✓ mypy installed
- ✓ pytest installed
- ✓ Workspace sync successful
