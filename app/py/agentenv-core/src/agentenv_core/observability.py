"""Phoenix observability setup with OpenTelemetry integration.

This module provides utilities for integrating Arize Phoenix tracing into LLM applications.
It includes setup functions for Phoenix tracing and semantic decorators for different span kinds.

The decorators provide semantic span kinds aligned with Phoenix conventions:
- @traced_chain: High-level orchestration logic, workflow entry points
- @traced_tool: External function/API calls, tool invocations
- @traced_agent: Multi-step reasoning workflows with tool usage

Example:
    Basic setup and usage:

    >>> from agentenv_core.observability import setup_phoenix_tracing, traced_chain
    >>>
    >>> # Initialize Phoenix tracing
    >>> setup_phoenix_tracing(project_name="my-agent")
    >>>
    >>> # Trace a chain function
    >>> @traced_chain
    >>> def process_query(query: str) -> str:
    ...     return f"Processed: {query}"

    Using different span kinds:

    >>> @traced_agent
    >>> def agent_workflow(task: str) -> str:
    ...     result = call_tool(task)
    ...     return result
    >>>
    >>> @traced_tool
    >>> def call_tool(input: str) -> str:
    ...     return f"Tool result: {input}"

"""

import os
from collections.abc import Callable
from functools import wraps
from inspect import iscoroutinefunction
from typing import ParamSpec, TypeVar

from openinference.semconv.trace import SpanAttributes
from opentelemetry import trace
from opentelemetry.trace import Tracer, TracerProvider
from phoenix.otel import register

from agentenv_core.config import get_settings

P = ParamSpec("P")
R = TypeVar("R")


def setup_phoenix_tracing(project_name: str = "agentenv") -> TracerProvider:
    """Set up Phoenix tracing with OpenTelemetry.

    This function initializes Phoenix tracing by:
    1. Loading configuration from Settings
    2. Setting OTEL_EXPORTER_OTLP_ENDPOINT environment variable
    3. Registering Phoenix OTEL integration

    Args:
        project_name: Name of the project for Phoenix tracking

    Returns:
        TracerProvider: The configured tracer provider

    Example:
        >>> tracer_provider = setup_phoenix_tracing(project_name="my-agent")
        >>> print(f"Phoenix tracing enabled for: my-agent")

    """
    settings = get_settings()

    # Set OpenTelemetry endpoint from settings
    os.environ["OTEL_EXPORTER_OTLP_ENDPOINT"] = settings.phoenix_endpoint

    # Register Phoenix OTEL with auto-instrumentation disabled
    # We use explicit tracing decorators for better control
    return register(project_name=project_name, auto_instrument=False)


def get_tracer(name: str = __name__) -> Tracer:
    """Get an OpenTelemetry tracer instance.

    Args:
        name: Name of the tracer, typically __name__ of the calling module

    Returns:
        Tracer: The tracer instance for creating spans

    Example:
        >>> tracer = get_tracer(__name__)
        >>> with tracer.start_as_current_span("my-operation"):
        ...     # Perform traced operation
        ...     pass

    """
    return trace.get_tracer(name)


def traced_chain[**P, R](func: Callable[P, R]) -> Callable[P, R]:
    """Trace chain functions with CHAIN span kind.

    Use this decorator for high-level orchestration logic and workflow entry points.
    Chains typically coordinate multiple steps or call other traced functions.

    Args:
        func: The function to trace

    Returns:
        The wrapped function with tracing enabled

    Example:
        >>> @traced_chain
        >>> def process_document(doc: str) -> str:
        ...     chunks = split_document(doc)
        ...     summaries = [summarize(chunk) for chunk in chunks]
        ...     return combine_summaries(summaries)

    """
    if iscoroutinefunction(func):

        @wraps(func)
        async def async_wrapper(*args: P.args, **kwargs: P.kwargs) -> R:  # type: ignore[misc]
            tracer = get_tracer(func.__module__)
            with tracer.start_as_current_span(
                func.__name__, attributes={SpanAttributes.OPENINFERENCE_SPAN_KIND: "CHAIN"}
            ):
                return await func(*args, **kwargs)  # type: ignore[no-any-return]

        return async_wrapper  # type: ignore[return-value]

    @wraps(func)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        tracer = get_tracer(func.__module__)
        with tracer.start_as_current_span(func.__name__, attributes={SpanAttributes.OPENINFERENCE_SPAN_KIND: "CHAIN"}):
            return func(*args, **kwargs)

    return wrapper


def traced_tool[**P, R](func: Callable[P, R]) -> Callable[P, R]:
    """Trace tool functions with TOOL span kind.

    Use this decorator for external function calls, API invocations, and tool usage.
    Tools are typically atomic operations that perform specific tasks.

    Args:
        func: The function to trace

    Returns:
        The wrapped function with tracing enabled

    Example:
        >>> @traced_tool
        >>> def fetch_weather(city: str) -> dict:
        ...     response = requests.get(f"api.weather.com/{city}")
        ...     return response.json()

    """
    if iscoroutinefunction(func):

        @wraps(func)
        async def async_wrapper(*args: P.args, **kwargs: P.kwargs) -> R:  # type: ignore[misc]
            tracer = get_tracer(func.__module__)
            with tracer.start_as_current_span(
                func.__name__, attributes={SpanAttributes.OPENINFERENCE_SPAN_KIND: "TOOL"}
            ):
                return await func(*args, **kwargs)  # type: ignore[no-any-return]

        return async_wrapper  # type: ignore[return-value]

    @wraps(func)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        tracer = get_tracer(func.__module__)
        with tracer.start_as_current_span(func.__name__, attributes={SpanAttributes.OPENINFERENCE_SPAN_KIND: "TOOL"}):
            return func(*args, **kwargs)

    return wrapper


def traced_agent[**P, R](func: Callable[P, R]) -> Callable[P, R]:
    """Trace agent functions with AGENT span kind.

    Use this decorator for multi-step reasoning workflows that use tools and make decisions.
    Agents typically implement complex logic with multiple tool calls and reasoning steps.

    Args:
        func: The function to trace

    Returns:
        The wrapped function with tracing enabled

    Example:
        >>> @traced_agent
        >>> def research_agent(query: str) -> str:
        ...     sources = search_tool(query)
        ...     analysis = analyze_tool(sources)
        ...     return synthesize_tool(analysis)

    """
    if iscoroutinefunction(func):

        @wraps(func)
        async def async_wrapper(*args: P.args, **kwargs: P.kwargs) -> R:  # type: ignore[misc]
            tracer = get_tracer(func.__module__)
            with tracer.start_as_current_span(
                func.__name__, attributes={SpanAttributes.OPENINFERENCE_SPAN_KIND: "AGENT"}
            ):
                return await func(*args, **kwargs)  # type: ignore[no-any-return]

        return async_wrapper  # type: ignore[return-value]

    @wraps(func)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        tracer = get_tracer(func.__module__)
        with tracer.start_as_current_span(func.__name__, attributes={SpanAttributes.OPENINFERENCE_SPAN_KIND: "AGENT"}):
            return func(*args, **kwargs)

    return wrapper
