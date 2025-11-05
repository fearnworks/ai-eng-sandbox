"""Tests for observability module."""

import asyncio
import os
from typing import Never

import pytest
from agentenv_core.observability import (
    get_tracer,
    setup_phoenix_tracing,
    traced_agent,
    traced_chain,
    traced_tool,
)
from opentelemetry.sdk.trace import TracerProvider


def test_setup_phoenix_tracing_returns_tracer_provider() -> None:
    """Test setup_phoenix_tracing() returns TracerProvider."""
    result = setup_phoenix_tracing(project_name="test-project")
    assert isinstance(result, TracerProvider)


def test_setup_phoenix_tracing_sets_endpoint() -> None:
    """Test OTEL_EXPORTER_OTLP_ENDPOINT environment variable is set correctly."""
    # Save original value
    original = os.environ.get("OTEL_EXPORTER_OTLP_ENDPOINT")

    setup_phoenix_tracing(project_name="test-project")

    # Verify endpoint was set (value depends on .env file)
    assert "OTEL_EXPORTER_OTLP_ENDPOINT" in os.environ
    assert os.environ["OTEL_EXPORTER_OTLP_ENDPOINT"].startswith("http://")

    # Restore original if it existed
    if original:
        os.environ["OTEL_EXPORTER_OTLP_ENDPOINT"] = original


def test_get_tracer_returns_tracer_instance() -> None:
    """Test get_tracer() returns Tracer instance."""
    result = get_tracer("test_module")
    assert result is not None
    assert hasattr(result, "start_as_current_span")


def test_traced_chain_decorator_preserves_metadata() -> None:
    """Test traced_chain decorator preserves function metadata."""

    @traced_chain
    def sample_chain(x: int) -> int:
        """Sample chain function."""
        return x + 1

    assert sample_chain.__name__ == "sample_chain"
    assert sample_chain.__doc__ == "Sample chain function."


def test_traced_tool_decorator_preserves_metadata() -> None:
    """Test traced_tool decorator preserves function metadata."""

    @traced_tool
    def sample_tool(x: int) -> int:
        """Sample tool function."""
        return x * 2

    assert sample_tool.__name__ == "sample_tool"
    assert sample_tool.__doc__ == "Sample tool function."


def test_traced_agent_decorator_preserves_metadata() -> None:
    """Test traced_agent decorator preserves function metadata."""

    @traced_agent
    def sample_agent(x: int) -> int:
        """Sample agent function."""
        return x**2

    assert sample_agent.__name__ == "sample_agent"
    assert sample_agent.__doc__ == "Sample agent function."


def test_traced_chain_decorator_executes_function() -> None:
    """Test traced_chain decorator executes function correctly."""

    @traced_chain
    def sample_chain(x: int) -> int:
        return x + 1

    result = sample_chain(5)
    assert result == 6


def test_traced_tool_decorator_executes_function() -> None:
    """Test traced_tool decorator executes function correctly."""

    @traced_tool
    def sample_tool(x: int) -> int:
        return x * 2

    result = sample_tool(5)
    assert result == 10


def test_traced_agent_decorator_executes_function() -> None:
    """Test traced_agent decorator executes function correctly."""

    @traced_agent
    def sample_agent(x: int) -> int:
        return x**2

    result = sample_agent(5)
    assert result == 25


def test_traced_decorators_handle_exceptions() -> None:
    """Test traced decorators properly propagate exceptions."""

    @traced_chain
    def failing_chain() -> Never:
        msg = "Test error"
        raise ValueError(msg)

    with pytest.raises(ValueError, match="Test error"):
        failing_chain()


def test_nested_traced_functions() -> None:
    """Test that nested traced functions execute correctly."""

    @traced_tool
    def inner_tool(x: int) -> int:
        return x * 2

    @traced_chain
    def outer_chain(x: int) -> int:
        return inner_tool(x) + 1

    result = outer_chain(5)
    assert result == 11


def test_traced_chain_decorator_async_preserves_metadata() -> None:
    """Test traced_chain decorator preserves async function metadata."""

    @traced_chain
    async def async_chain(x: int) -> int:
        """Async chain function."""
        return x + 1

    assert async_chain.__name__ == "async_chain"
    assert async_chain.__doc__ == "Async chain function."


def test_traced_chain_decorator_async_executes_function() -> None:
    """Test traced_chain decorator executes async function correctly."""

    @traced_chain
    async def async_chain(x: int) -> int:
        return x + 1

    result = asyncio.run(async_chain(5))
    assert result == 6


def test_traced_tool_decorator_async_preserves_metadata() -> None:
    """Test traced_tool decorator preserves async function metadata."""

    @traced_tool
    async def async_tool(x: int) -> int:
        """Async tool function."""
        return x * 2

    assert async_tool.__name__ == "async_tool"
    assert async_tool.__doc__ == "Async tool function."


def test_traced_tool_decorator_async_executes_function() -> None:
    """Test traced_tool decorator executes async function correctly."""

    @traced_tool
    async def async_tool(x: int) -> int:
        return x * 2

    result = asyncio.run(async_tool(5))
    assert result == 10


def test_traced_agent_decorator_async_preserves_metadata() -> None:
    """Test traced_agent decorator preserves async function metadata."""

    @traced_agent
    async def async_agent(x: int) -> int:
        """Async agent function."""
        return x**2

    assert async_agent.__name__ == "async_agent"
    assert async_agent.__doc__ == "Async agent function."


def test_traced_agent_decorator_async_executes_function() -> None:
    """Test traced_agent decorator executes async function correctly."""

    @traced_agent
    async def async_agent(x: int) -> int:
        return x**2

    result = asyncio.run(async_agent(5))
    assert result == 25


def test_traced_decorators_handle_async_exceptions() -> None:
    """Test traced decorators properly propagate async exceptions."""

    @traced_chain
    async def failing_async_chain() -> Never:
        msg = "Async test error"
        raise ValueError(msg)

    with pytest.raises(ValueError, match="Async test error"):
        asyncio.run(failing_async_chain())


def test_nested_async_traced_functions() -> None:
    """Test that nested async traced functions execute correctly."""

    @traced_tool
    async def async_inner_tool(x: int) -> int:
        return x * 2

    @traced_chain
    async def async_outer_chain(x: int) -> int:
        result = await async_inner_tool(x)
        return result + 1

    result = asyncio.run(async_outer_chain(5))
    assert result == 11


def test_mixed_sync_async_traced_functions() -> None:
    """Test async function calling sync traced function."""

    @traced_tool
    def sync_tool(x: int) -> int:
        return x * 2

    @traced_chain
    async def async_chain_calling_sync(x: int) -> int:
        result = sync_tool(x)
        return result + 1

    result = asyncio.run(async_chain_calling_sync(5))
    assert result == 11
