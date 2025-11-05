"""AgentEnv Core - Configuration and observability utilities."""

__version__ = "0.1.0"

from agentenv_core.config import Settings, get_settings
from agentenv_core.observability import (
    get_tracer,
    setup_phoenix_tracing,
    traced_agent,
    traced_chain,
    traced_tool,
)

__all__ = [
    "Settings",
    "get_settings",
    "setup_phoenix_tracing",
    "get_tracer",
    "traced_chain",
    "traced_tool",
    "traced_agent",
]
