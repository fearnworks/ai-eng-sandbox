"""Tests for OpenTelemetry configuration."""

from __future__ import annotations

import pytest
from agentenv_agents.telemetry import (
    get_last_otlp_endpoint,
    reset_telemetry,
    setup_telemetry,
)
from openinference.instrumentation.pydantic_ai import OpenInferenceSpanProcessor
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider


@pytest.fixture(autouse=True)
def _reset_telemetry_state() -> None:
    """Ensure each test starts with a clean telemetry configuration."""
    reset_telemetry()
    yield
    reset_telemetry()
    setup_telemetry()


def test_setup_telemetry_configures_tracer_provider() -> None:
    """setup_telemetry should register a global tracer provider with OpenInferenceSpanProcessor."""
    setup_telemetry()

    tracer_provider = trace.get_tracer_provider()
    assert isinstance(tracer_provider, TracerProvider)

    # Verify OpenInferenceSpanProcessor is configured
    span_processors = getattr(tracer_provider._active_span_processor, "_span_processors", [])  # noqa: SLF001
    assert any(isinstance(proc, OpenInferenceSpanProcessor) for proc in span_processors)


def test_telemetry_sets_service_name() -> None:
    """Telemetry configuration should set the service.name resource attribute."""
    setup_telemetry()
    tracer_provider = trace.get_tracer_provider()
    resource = getattr(tracer_provider, "resource", None)
    assert resource is not None
    assert resource.attributes.get("service.name") == "agentenv-agents"


def test_telemetry_uses_phoenix_endpoint_from_env(monkeypatch: pytest.MonkeyPatch) -> None:
    """Phoenix endpoint should drive the OTLP endpoint when explicit env not provided."""
    monkeypatch.delenv("OTEL_EXPORTER_OTLP_ENDPOINT", raising=False)
    monkeypatch.setenv("PHOENIX_ENDPOINT", "http://custom-phoenix:6006")

    setup_telemetry()
    assert get_last_otlp_endpoint() == "http://custom-phoenix:6006/v1/traces"
