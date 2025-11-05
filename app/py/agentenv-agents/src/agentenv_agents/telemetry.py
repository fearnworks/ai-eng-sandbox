"""OpenTelemetry configuration for agentenv-agents.

This module centralizes tracing setup so that Pydantic AI spans are exported to
Arize Phoenix via OTLP. Uses OpenInferenceSpanProcessor to enrich spans with
Phoenix-compatible attributes. Agent instrumentation is enabled via instrument=True
on each Agent instance.
"""

from __future__ import annotations

import logging
import os
from typing import Final

from openinference.instrumentation.pydantic_ai import OpenInferenceSpanProcessor
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

logger = logging.getLogger(__name__)

_SERVICE_NAME: Final[str] = "agentenv-agents"
_TELEMETRY_CONFIGURED: bool = False
_LAST_OTLP_ENDPOINT: str | None = None


def _resolve_otlp_endpoint() -> tuple[str, str]:
    """Determine the OTLP endpoint/configuration source.

    Returns:
        Tuple containing the OTLP endpoint and the environment variable that supplied it.

    """
    env_endpoint = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT")
    if env_endpoint:
        return env_endpoint.rstrip("/"), "OTEL_EXPORTER_OTLP_ENDPOINT"

    phoenix_endpoint = os.getenv("PHOENIX_ENDPOINT", "http://localhost:6006").rstrip("/")
    return f"{phoenix_endpoint}/v1/traces", "PHOENIX_ENDPOINT"


def setup_telemetry() -> None:
    """Configure OpenTelemetry to export spans to Phoenix.

    Sets up the tracer provider with OpenInferenceSpanProcessor to enrich spans
    with Phoenix-compatible attributes. Agent instrumentation must be enabled by
    setting instrument=True on each Agent instance.

    The configuration is idempotent—subsequent calls are no-ops so modules can
    safely invoke this during import without double registration.
    """
    global _TELEMETRY_CONFIGURED, _LAST_OTLP_ENDPOINT  # noqa: PLW0603 - intentional module state
    if _TELEMETRY_CONFIGURED:
        return

    otlp_endpoint, endpoint_source = _resolve_otlp_endpoint()

    resource = Resource.create({"service.name": _SERVICE_NAME})
    tracer_provider = TracerProvider(resource=resource)
    trace.set_tracer_provider(tracer_provider)

    # Add OpenInference span processor for Phoenix-compatible attributes
    tracer_provider.add_span_processor(OpenInferenceSpanProcessor())

    # Export spans to Phoenix via OTLP
    exporter = OTLPSpanExporter(endpoint=otlp_endpoint)
    span_processor = BatchSpanProcessor(exporter)
    tracer_provider.add_span_processor(span_processor)

    _LAST_OTLP_ENDPOINT = otlp_endpoint
    _TELEMETRY_CONFIGURED = True

    logger.info(
        "OpenTelemetry configured",
        extra={
            "service_name": _SERVICE_NAME,
            "otlp_endpoint": otlp_endpoint,
            "endpoint_source": endpoint_source,
            "span_processors": ["OpenInferenceSpanProcessor", "BatchSpanProcessor"],
        },
    )


def reset_telemetry() -> None:
    """Reset telemetry configuration (primarily for testing)."""
    global _TELEMETRY_CONFIGURED, _LAST_OTLP_ENDPOINT  # noqa: PLW0603 - intentional module state
    _TELEMETRY_CONFIGURED = False
    _LAST_OTLP_ENDPOINT = None
    trace.set_tracer_provider(TracerProvider())


def get_last_otlp_endpoint() -> str | None:
    """Return the most recently configured OTLP endpoint.

    Returns:
        The OTLP endpoint most recently configured via :func:`setup_telemetry`.

    """
    return _LAST_OTLP_ENDPOINT


__all__ = [
    "get_last_otlp_endpoint",
    "reset_telemetry",
    "setup_telemetry",
]
