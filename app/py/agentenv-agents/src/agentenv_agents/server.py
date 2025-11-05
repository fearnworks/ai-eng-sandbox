"""FastA2A server exposing the workbench agent via the A2A protocol."""

from __future__ import annotations

import logging
import os
from importlib import metadata
from typing import Final

from fasta2a import FastA2A, Skill
from fasta2a.broker import InMemoryBroker
from fasta2a.storage import InMemoryStorage

from agentenv_agents.workbench_agent import create_workbench_agent

logger = logging.getLogger(__name__)

try:
    _PACKAGE_VERSION = metadata.version("agentenv-agents")
except metadata.PackageNotFoundError:  # pragma: no cover - fallback for editable installs
    _PACKAGE_VERSION = "0.1.0"

_DEFAULT_A2A_URL: Final[str] = "http://localhost:8001"
_DEFAULT_A2A_NAME: Final[str] = "AgentEnv Workbench Assistant"
_DEFAULT_A2A_DESCRIPTION: Final[str] = (
    "AI assistant for AgentEnv workspace information, development workflows, and project structure guidance."
)

WORKBENCH_SKILLS: Final[tuple[dict[str, object], ...]] = (
    {
        "id": "workbench-info",
        "name": "Workbench Information",
        "description": "Provides information about the AgentEnv workspace, packages, and development workflows.",
        "tags": ["workspace", "documentation", "development", "agentenv"],
        "examples": [
            "What is AgentEnv?",
            "What packages are available in the workspace?",
            "How do I start the development environment?",
            "What is the project structure?",
            "How does Phoenix tracing work?",
        ],
        "input_modes": ["application/json"],
        "output_modes": ["application/json"],
    },
)


def create_a2a_app() -> FastA2A:
    """Create the FastA2A application exposing the workbench agent.

    Returns:
        FastA2A ASGI application ready for deployment with uvicorn or similar.

    """
    storage = InMemoryStorage()
    broker = InMemoryBroker()
    agent = create_workbench_agent()

    url = os.getenv("AGENTENV_A2A_URL", _DEFAULT_A2A_URL)
    name = os.getenv("AGENTENV_A2A_NAME", _DEFAULT_A2A_NAME)
    description = os.getenv("AGENTENV_A2A_DESCRIPTION", _DEFAULT_A2A_DESCRIPTION)
    version = os.getenv("AGENTENV_A2A_VERSION", _PACKAGE_VERSION)
    debug = os.getenv("AGENTENV_A2A_DEBUG", "false").lower() in {
        "1",
        "true",
        "yes",
        "on",
    }

    skills = [Skill(**config) for config in WORKBENCH_SKILLS]

    app = agent.to_a2a(
        storage=storage,
        broker=broker,
        name=name,
        url=url,
        version=version,
        description=description,
        skills=skills,
        debug=debug,
    )

    logger.info(
        "Created FastA2A application for workbench agent",
        extra={
            "url": url,
            "version": version,
            "skills": [config["id"] for config in WORKBENCH_SKILLS],
            "debug": debug,
        },
    )

    return app


app: FastA2A = create_a2a_app()

__all__ = [
    "WORKBENCH_SKILLS",
    "app",
    "create_a2a_app",
]
