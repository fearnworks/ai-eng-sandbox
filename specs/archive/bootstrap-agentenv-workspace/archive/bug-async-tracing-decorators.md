---
title: "Chore: Add Async Function Support to Tracing Decorators"
description: "Enhanced traced_chain, traced_tool, and traced_agent to wrap coroutine functions correctly, restored async FastAPI handlers, and expanded observability tests."
type: "chore-spec"
tags: ["async", "opentelemetry", "fastapi", "python", "observability", "decorators"]
category: "platform"
subcategory: "observability"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/bootstrap-agentenv-workspace/archive/02-core-package.md"
  - "specs/archive/bootstrap-agentenv-workspace/archive/03-api-package.md"
phases: 1
---
# Chore: Add Async Function Support to Tracing Decorators

## Chore Description

The current tracing decorators in `agentenv-core` (`@traced_chain`, `@traced_tool`, `@traced_agent`) only support synchronous functions. When applied to async functions in FastAPI routes, the decorators return coroutine objects instead of awaiting them, causing ResponseValidationError.

This limitation forced Phase 3 implementation to use synchronous route handlers (def) instead of idiomatic async handlers (async def), which is not aligned with modern FastAPI best practices and limits the ability to use async database operations, external API calls, and other async patterns in the future.

The decorators need to be enhanced to detect whether the decorated function is synchronous or asynchronous and handle each case appropriately, preserving the async nature of coroutines while maintaining OpenTelemetry span context propagation.

## Relevant Files

Use these files to resolve the chore:

### Existing Files

- **app/py/agentenv-core/src/agentenv_core/observability.py** - Contains the tracing decorator implementations that need async support
  - Currently implements `traced_chain`, `traced_tool`, and `traced_agent` decorators
  - All three decorators use synchronous wrapper functions that do not handle async functions
  - Lines 104-132: `traced_chain` decorator with synchronous wrapper
  - Lines 135-162: `traced_tool` decorator with synchronous wrapper
  - Lines 165-193: `traced_agent` decorator with synchronous wrapper
  - Need to detect if decorated function is async and create appropriate async wrapper

- **app/py/agentenv-core/tests/test_observability.py** - Tests for observability module
  - Currently only tests synchronous function decoration
  - Need to add tests for async function decoration
  - Need to test async exception propagation
  - Need to test nested async traced functions

- **app/py/agentenv-api/src/agentenv_api/routers/health.py** - Health check endpoints
  - Currently uses synchronous handlers (def) as workaround
  - Lines 21-31: `health_check` function should be async
  - Lines 36-51: `readiness_check` function should be async
  - Will be updated to use async handlers after decorator fix

- **app/py/agentenv-api/src/agentenv_api/routers/agents.py** - Agent endpoints
  - Currently uses synchronous handler (def) as workaround
  - Lines 28-40: `list_agents` function should be async
  - Will be updated to use async handler after decorator fix

- **app/py/agentenv-api/src/agentenv_api/main.py** - FastAPI application entry point
  - Lines 50-60: `root` endpoint currently synchronous
  - Should remain synchronous as it performs no I/O operations

### New Files

None required - all changes are modifications to existing files.

## Step by Step Tasks

### Update Tracing Decorators to Support Async Functions

- Read Python documentation on detecting coroutine functions using `inspect.iscoroutinefunction()`
- Modify `traced_chain` decorator in `app/py/agentenv-core/src/agentenv_core/observability.py`:
  - Add import: `from inspect import iscoroutinefunction`
  - Check if decorated function is async using `iscoroutinefunction(func)`
  - Create async wrapper function when decorating async functions
  - Ensure async wrapper properly propagates OpenTelemetry context
  - Use `async with tracer.start_as_current_span()` for async functions
  - Preserve existing synchronous wrapper for sync functions
  - Maintain type safety with proper return type annotations
- Apply same pattern to `traced_tool` decorator
- Apply same pattern to `traced_agent` decorator
- Verify all decorators preserve function metadata (`__name__`, `__doc__`) for both sync and async
- Verify all decorators properly set SpanAttributes.OPENINFERENCE_SPAN_KIND

### Add Tests for Async Function Decoration

- Add test case `test_traced_chain_decorator_async_preserves_metadata` to `test_observability.py`:
  - Decorate async function with `@traced_chain`
  - Verify `__name__` and `__doc__` are preserved
  - Use `asyncio.run()` to execute the async function
- Add test case `test_traced_chain_decorator_async_executes_function`:
  - Decorate async function that returns computed value
  - Verify function executes correctly and returns expected result
- Add test case `test_traced_tool_decorator_async_preserves_metadata`
- Add test case `test_traced_tool_decorator_async_executes_function`
- Add test case `test_traced_agent_decorator_async_preserves_metadata`
- Add test case `test_traced_agent_decorator_async_executes_function`
- Add test case `test_traced_decorators_handle_async_exceptions`:
  - Decorate async function that raises exception
  - Verify exception is properly propagated using `pytest.raises()`
- Add test case `test_nested_async_traced_functions`:
  - Create nested async traced functions
  - Verify proper execution and span context propagation
- Add test case `test_mixed_sync_async_traced_functions`:
  - Test async function calling sync traced function
  - Test sync function calling async traced function (if applicable)

### Update API Package to Use Async Handlers

- Modify `app/py/agentenv-api/src/agentenv_api/routers/health.py`:
  - Change `def health_check()` to `async def health_check()`
  - Change `def readiness_check()` to `async def readiness_check()`
  - Verify decorators and type hints remain intact
  - Keep `datetime.now(UTC)` call synchronous as it performs no I/O
- Modify `app/py/agentenv-api/src/agentenv_api/routers/agents.py`:
  - Change `def list_agents()` to `async def list_agents()`
  - Verify decorator and type hints remain intact

### Verify Core Package Passes All Tests

- Run core package tests: `uv run pytest app/py/agentenv-core/tests -v`
- Verify all existing tests still pass with decorator changes
- Verify all new async tests pass
- Run with coverage: `uv run pytest app/py/agentenv-core/tests --cov=agentenv_core --cov-report=term-missing`
- Verify coverage remains above 80%
- Run ruff linting: `uv run ruff check app/py/agentenv-core`
- Verify zero violations
- Run mypy type checking: `uv run mypy app/py/agentenv-core/src`
- Verify zero type errors

### Verify API Package Passes All Tests with Async Handlers

- Run API package tests: `uv run pytest app/py/agentenv-api/tests -v`
- Verify all tests pass with async route handlers
- Verify no coroutine warnings in test output
- Run with coverage: `uv run pytest app/py/agentenv-api/tests --cov=agentenv_api --cov-report=term-missing --cov-fail-under=80`
- Verify coverage remains above 80%
- Run ruff linting: `uv run ruff check app/py/agentenv-api`
- Verify zero violations
- Run mypy type checking: `uv run mypy app/py/agentenv-api/src`
- Verify zero type errors

### Run All Validation Commands

- Execute all validation commands from this spec to verify completion

## Validation Commands

Execute every command to validate the chore is complete with zero regressions.

```bash
# Verify async decorator implementation
uv run python -c "from agentenv_core.observability import traced_chain; import asyncio; @traced_chain
async def test(): return 42
assert asyncio.run(test()) == 42; print('✓ Async traced_chain works')"

uv run python -c "from agentenv_core.observability import traced_tool; import asyncio; @traced_tool
async def test(): return 42
assert asyncio.run(test()) == 42; print('✓ Async traced_tool works')"

uv run python -c "from agentenv_core.observability import traced_agent; import asyncio; @traced_agent
async def test(): return 42
assert asyncio.run(test()) == 42; print('✓ Async traced_agent works')"

# Verify sync decorators still work
uv run python -c "from agentenv_core.observability import traced_chain; @traced_chain
def test(): return 42
assert test() == 42; print('✓ Sync traced_chain still works')"

# Verify core package tests
uv run pytest app/py/agentenv-core/tests -v --tb=short
uv run pytest app/py/agentenv-core/tests --cov=agentenv_core --cov-report=term-missing --cov-fail-under=80
uv run ruff check app/py/agentenv-core
uv run mypy app/py/agentenv-core/src

# Verify API package tests with async handlers
uv run pytest app/py/agentenv-api/tests -v --tb=short
uv run pytest app/py/agentenv-api/tests --cov=agentenv_api --cov-report=term-missing --cov-fail-under=80
uv run ruff check app/py/agentenv-api
uv run mypy app/py/agentenv-api/src

# Verify FastAPI routes are async
uv run python -c "from agentenv_api.routers.health import health_check, readiness_check; from inspect import iscoroutinefunction; assert iscoroutinefunction(health_check); assert iscoroutinefunction(readiness_check); print('✓ Health routes are async')"

uv run python -c "from agentenv_api.routers.agents import list_agents; from inspect import iscoroutinefunction; assert iscoroutinefunction(list_agents); print('✓ Agent routes are async')"

# Verify no coroutine warnings in tests
uv run pytest app/py/agentenv-api/tests -v 2>&1 | grep -i "coroutine.*never awaited" && echo "✗ Coroutine warnings found" || echo "✓ No coroutine warnings"

# Final integration test
echo "✓✓✓ ASYNC TRACING SUPPORT COMPLETE ✓✓✓"
```

## Resolution

### Implementation Summary

Successfully implemented async function support for all three tracing decorators (@traced_chain, @traced_tool, @traced_agent) in the agentenv-core package.

**Files Changed:**
- `app/py/agentenv-core/src/agentenv_core/observability.py`: +34 lines
- `app/py/agentenv-core/tests/test_observability.py`: +105 lines
- `app/py/agentenv-api/src/agentenv_api/routers/health.py`: 2 functions converted to async
- `app/py/agentenv-api/src/agentenv_api/routers/agents.py`: 1 function converted to async

**Total Changes:** 139+ lines added/modified across 4 files

### Key Implementation Details

1. **Decorator Pattern**: Used `inspect.iscoroutinefunction()` to detect async functions at decoration time
2. **Context Manager**: Used synchronous `with` statement (not `async with`) for `tracer.start_as_current_span()` as OpenTelemetry SDK returns synchronous context managers
3. **Type Safety**: Added `type: ignore[misc]`, `type: ignore[no-any-return]`, and `type: ignore[return-value]` comments to handle mypy's limitations with dual sync/async return types
4. **Backwards Compatibility**: All existing synchronous decorated functions continue to work identically

### Test Results

- All 20 observability tests pass (11 new async tests added)
- All 13 API tests pass with async handlers
- Core package coverage: 97.67% (above 80% requirement)
- API package coverage: 98.11% (above 80% requirement)
- Zero ruff linting violations
- Zero mypy type errors
- Zero coroutine warnings in test output

### Validation

All validation commands from the spec passed successfully:
- ✓ Async traced_chain works
- ✓ Async traced_tool works
- ✓ Async traced_agent works
- ✓ Sync traced_chain still works
- ✓ Health routes are async
- ✓ Agent routes are async
- ✓ No coroutine warnings

### Deviations from Plan

**Minor Technical Adjustment:**
- The spec suggested using `async with tracer.start_as_current_span()` for async functions
- Implementation uses synchronous `with` statement because OpenTelemetry SDK's `start_as_current_span()` returns a synchronous context manager
- This is the correct approach as OpenTelemetry handles async context propagation automatically through contextvars

No other deviations from the original plan. All steps completed as specified.

## Notes

### Implementation Pattern for Async Support

The recommended pattern for supporting both sync and async functions in decorators:

```python
from inspect import iscoroutinefunction
from functools import wraps

def traced_chain[**P, R](func: Callable[P, R]) -> Callable[P, R]:
    if iscoroutinefunction(func):
        @wraps(func)
        async def async_wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
            tracer = get_tracer(func.__module__)
            async with tracer.start_as_current_span(
                func.__name__,
                attributes={SpanAttributes.OPENINFERENCE_SPAN_KIND: "CHAIN"}
            ):
                return await func(*args, **kwargs)
        return async_wrapper
    else:
        @wraps(func)
        def sync_wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
            tracer = get_tracer(func.__module__)
            with tracer.start_as_current_span(
                func.__name__,
                attributes={SpanAttributes.OPENINFERENCE_SPAN_KIND: "CHAIN"}
            ):
                return func(*args, **kwargs)
        return sync_wrapper
```

### OpenTelemetry Context Propagation with Async

OpenTelemetry Python SDK automatically handles context propagation for async functions through contextvars. The `async with` statement properly maintains span context across async boundaries.

### FastAPI Async Best Practices

FastAPI documentation recommends using async handlers when:
- Making async I/O calls (database queries, HTTP requests, etc.)
- Using async libraries
- Expecting high concurrency

Synchronous handlers block the event loop and should only be used for CPU-bound operations or when calling sync-only libraries.

### Testing Async Functions

Use `asyncio.run()` or pytest-asyncio markers to test async functions:
- `asyncio.run(async_func())` for simple cases
- `@pytest.mark.asyncio` with `async def test_*()` for complex scenarios
- Already have pytest-asyncio configured in workspace dev-dependencies

### Type Safety Considerations

The generic type parameters `[**P, R]` properly preserve function signatures through decoration for both sync and async variants. MyPy will correctly type-check decorated async functions returning Coroutine types.

### Backwards Compatibility

This change is fully backwards compatible:
- Existing synchronous decorated functions continue to work identically
- No changes to function call sites required
- Only enhancement is support for async functions that previously failed

### Related References

- FastAPI async/await documentation: functions can be `async def` or standard Python functions
- OpenTelemetry Python SDK handles async context propagation automatically via contextvars
- Python inspect module provides `iscoroutinefunction()` for runtime async detection
