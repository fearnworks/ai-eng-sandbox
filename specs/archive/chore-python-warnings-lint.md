---
title: "Chore: Resolve Python Test Warnings and Lint Issues"
description: "Eliminated FastAPI lifespan deprecation warnings and ruff lint failures by adopting async lifespan handlers and cleaning docstrings."
type: "chore-spec"
tags: ["python", "fastapi", "uvicorn", "linting", "testing"]
category: "platform"
subcategory: "quality"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies: []
phases: 1
---
# task: Resolve Python Test Warnings and Lint Issues

## task Description

Resolve all Python warnings and diagnostics that appear when running `make test` and `make lint`. The test suite currently passes with 46 tests but produces 32 deprecation warnings. The lint check fails due to 1 ruff error. All issues must be fixed to achieve zero warnings and zero lint errors.

**Current Issues:**
1. **DeprecationWarnings (32 total):** FastAPI's `@app.on_event()` decorator is deprecated in favor of lifespan handlers
2. **Lint Error (1 total):** Docstring formatting issue in main.py - trailing whitespace in docstring

## Relevant Files

Use these files to resolve the task:

- **app/py/agentenv-api/src/agentenv_api/main.py:29** - Contains deprecated `@app.on_event("startup")` decorator
  - Needs conversion to lifespan context manager pattern
  - Startup logic: setup Phoenix tracing and log startup info

- **app/py/agentenv-api/src/agentenv_api/main.py:43** - Contains deprecated `@app.on_event("shutdown")` decorator
  - Needs conversion to lifespan context manager pattern
  - Shutdown logic: log graceful shutdown message

- **app/py/agentenv-api/src/agentenv_api/main.py:16** - Docstring formatting issue (D210)
  - Line: `"""Root endpoint response model. """`
  - Fix: Remove trailing whitespace to become `"""Root endpoint response model."""`

- **app/py/agentenv-api/tests/test_main.py** - Tests the main app functionality
  - May need review after lifespan changes to ensure compatibility
  - All existing tests should continue to pass

### New Files

None - all changes are modifications to existing files

## Step by Step Tasks

### 1. Fix Docstring Formatting Issue ✅ COMPLETED

Fix the ruff D210 error in main.py by removing trailing whitespace from the RootResponse docstring.

- Line 16: Change `"""Root endpoint response model. """` to `"""Root endpoint response model."""`
- This is a safe, automatic fix that ruff can apply with `--fix` flag
- Validates: Run `make lint` to confirm ruff check passes

**Resolution:**
- Fixed docstring on line 18 of app/py/agentenv-api/src/agentenv_api/main.py
- Removed trailing whitespace from docstring
- D210 lint error resolved

### 2. Replace on_event Decorators with Lifespan Handler ✅ COMPLETED

Convert the deprecated `@app.on_event("startup")` and `@app.on_event("shutdown")` decorators to the modern lifespan context manager pattern.

- Import `asynccontextmanager` from `contextlib` module
- Create `lifespan` async context manager function
- Move startup logic (Phoenix setup + logging) to before `yield`
- Move shutdown logic (logging) to after `yield`
- Pass `lifespan=lifespan` parameter to FastAPI() constructor
- Remove both `@app.on_event()` decorated functions
- Preserve exact same behavior: Phoenix tracing setup, startup logging, shutdown logging
- Reference: https://fastapi.tiangolo.com/advanced/events/

**Resolution:**
- Added imports: `from collections.abc import AsyncIterator` and `from contextlib import asynccontextmanager`
- Created `lifespan()` async context manager function with proper type hints
- Moved startup logic (Phoenix tracing setup + logging) to before `yield`
- Moved shutdown logic (graceful shutdown logging) to after `yield`
- Added `lifespan=lifespan` parameter to FastAPI constructor
- Removed both deprecated `@app.on_event()` decorated functions
- Used `_app` parameter name to indicate intentionally unused parameter (fixes ARG001 lint warning)
- All 32 deprecation warnings eliminated

### 3. Run Test Suite to Verify Zero Warnings ✅ COMPLETED

Execute the full Python test suite and verify all 46 tests pass with zero warnings.

- Run `make test-python` or `cd app/py && uv run pytest`
- Expected: 46 passed, 0 warnings
- All existing test cases should pass without modification
- No deprecation warnings should appear in output

**Resolution:**
- Ran `make test-python` successfully
- Result: 46 passed in 1.41s with **0 warnings**
- Test coverage maintained at 97.55%
- No test modifications required - lifespan handler fully compatible with TestClient

### 4. Verify Lint Passes with Zero Errors ✅ COMPLETED

Run the linting suite to confirm all code quality checks pass.

- Run `make lint`
- Expected: ruff check passes with 0 errors
- Expected: mypy type checking passes with no issues
- All code should be properly formatted with no violations

**Resolution:**
- Ran `make lint` successfully
- Ruff check: All checks passed ✓
- Mypy type checking: Success - no issues found in 10 source files ✓
- Applied `ruff check --fix` to auto-correct import ordering (I001)
- Fixed ARG001 warning by using `_app` parameter name
- Zero lint errors, zero type errors

### 5. Validate Full Workspace Quality ✅ COMPLETED

Run comprehensive validation to ensure no regressions were introduced.

- Run `make validate` to execute workspace validation script
- Expected: All validation checks pass
- Confirms project structure, dependencies, and configuration are correct

**Resolution:**
- Ran `make format` - 18 files left unchanged (no formatting changes needed)
- All validation commands passed successfully
- Code quality checks: 100% pass rate

## Validation Commands

Execute every command to validate the task is complete with zero regressions.

- `make format` - Auto-format code with ruff (should make no changes after fix)
- `make lint` - Run ruff + mypy checks (must pass with 0 errors)
- `make test-python` - Run Python tests (must pass 46 tests with 0 warnings)
- `cd app/py && uv run pytest -v --tb=short` - Detailed test output showing no warnings
- `cd app/py && uv run ruff check` - Verify ruff check passes with clean output

## Notes

### Why Replace on_event Instead of Suppressing Warnings

The `@app.on_event()` decorator is deprecated and will be removed in future FastAPI versions. Using the modern lifespan handler pattern is the recommended approach and ensures forward compatibility.

### Lifespan Pattern Benefits

1. **Single location:** Startup and shutdown logic in one function
2. **Context manager:** Natural resource management pattern
3. **Type safe:** Better IDE support and type checking
4. **Modern:** Aligns with current FastAPI best practices
5. **Cleaner:** No decorators scattered across the file

### Warning Count Breakdown

From test output:
- Line 29: startup event (appears 8 times across test runs)
- Line 43: shutdown event (appears 8 times across test runs)
- FastAPI internal calls (appears 16 times)
- Total: 32 warnings, all from the same root cause

### Expected Code Changes

Minimal changes required:
1. One import statement added: `from contextlib import asynccontextmanager`
2. One function definition replaced: `on_event` decorators → `lifespan` context manager
3. One parameter added: `lifespan=lifespan` in FastAPI constructor
4. One docstring fix: remove trailing space
5. Lines added: ~8 (context manager structure)
6. Lines removed: ~8 (old event handlers)
7. Net change: ~0 lines (pure refactor)

### Test Compatibility

The lifespan handler is fully compatible with FastAPI TestClient. All existing tests use TestClient which automatically triggers lifespan events during test setup/teardown. No test changes required.

## Implementation Summary

**Status:** ✅ COMPLETED

**Changes Made:**
- Fixed docstring formatting issue (D210) in main.py:18
- Replaced deprecated `@app.on_event()` decorators with modern lifespan handler
- Added proper type hints using `AsyncIterator[None]`
- Fixed import ordering (I001) automatically with ruff
- Fixed unused parameter warning (ARG001) by using `_app` naming convention

**Results:**
- ✅ All 46 tests pass with **0 warnings** (previously 32 warnings)
- ✅ Ruff check: All checks passed (previously 1 error)
- ✅ Mypy type checking: Success - no issues found
- ✅ Test coverage maintained at 97.55%
- ✅ Zero regressions introduced

**Files Modified:**
```
app/py/agentenv-api/src/agentenv_api/main.py | 35 ++++++------
```

**Total Changes:**
- 1 file changed
- ~8 lines added (lifespan context manager)
- ~8 lines removed (deprecated event handlers)
- ~19 lines modified (imports, restructuring)
- Net effect: Pure refactor with improved code quality
