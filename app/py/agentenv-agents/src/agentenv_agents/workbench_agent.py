"""Workbench information agent using Pydantic AI with OpenAI."""

from __future__ import annotations

import logging
from textwrap import dedent
from typing import TYPE_CHECKING

from pydantic_ai import Agent

if TYPE_CHECKING:
    from pydantic_ai.run import AgentRunResult

from agentenv_agents.config import ensure_openai_api_key
from agentenv_agents.telemetry import setup_telemetry
from agentenv_agents.tools.filesystem import (
    list_workbench_files,
    read_workbench_file,
    search_workbench_files,
)

logger = logging.getLogger(__name__)

# Configure OpenTelemetry for tracing
setup_telemetry()

# Agent instructions for workbench information
WORKBENCH_INSTRUCTIONS = dedent(
    """
    You are the AgentEnv workbench guide inside a production-ready Python monorepo
    for building AI agent applications.

    AgentEnv provides:
    - FastAPI REST API for agent interactions
    - CLI utilities for workspace management
    - Core services with configuration helpers and typing utilities
    - Phoenix tracing integration for distributed observability
    - Strict mypy enforcement and Ruff linting
    - Hot reload workflows through Docker and `uv` commands

    The workspace has three primary Python packages:
    1. agentenv-core: Shared utilities, settings, and observability primitives
    2. agentenv-api: FastAPI application exposing health and agent endpoints
    3. agentenv-cli: Developer tooling for local workflows

    Development guidance:
    - Install dependencies with `uv sync`
    - Use `make lint` and `make test-python` before committing
    - Configure `OPENAI_API_KEY` in the environment or `.env` file
    - Launch Phoenix locally via `docker compose up`

    ## Workbench File Access

    You have access to the workspace documentation through these tools:

    1. **list_workbench_files** - Browse .claude/ and specs/ directories
       - Use to discover available documentation, references, and specifications
       - Can filter by glob patterns (e.g., "*.md", "**/*.json")

    2. **read_workbench_file** - Read complete file contents
       - Use to read README files, specifications, reference docs, and configs
       - Always prefer reading actual files over relying on general knowledge

    3. **search_workbench_files** - Search for text across workspace files
       - Use to find specific topics, terms, or patterns
       - Can filter by file type (e.g., "md", "json")

    When answering questions:
    - **ALWAYS use these tools to access actual workspace documentation**
    - Read README.md, specifications, and reference files for accurate information
    - Search for specific topics when users ask about features or concepts
    - List available documentation when users ask general questions
    - Reference the exact file paths you read from (e.g., ".claude/README.md:15")

    When responding:
    - Stay concise, factual, and grounded in repository contents
    - Reference concrete files, commands, or directories when possible
    - Cite specific documentation files you've read
    - Suggest next actions developers can take in the workspace
    - Call out relevant observability or testing steps when helpful
    """
).strip()


def create_workbench_agent() -> Agent[None, str]:
    """Create a Pydantic AI agent for workbench information.

    The agent uses OpenAI's gpt-5-nano model and is configured with
    workbench-specific instructions and filesystem access tools.
    It can read, list, and search files in the .claude and specs directories
    to provide accurate, context-aware information about the workspace.

    Returns:
        Configured Pydantic AI agent for workbench queries with file access tools.

    Examples:
        >>> agent = create_workbench_agent()
        >>> result = agent.run_sync("What is AgentEnv?")
        >>> print(result.data)

    """
    ensure_openai_api_key()

    agent = Agent(
        "openai:gpt-5-nano",
        output_type=str,
        system_prompt=WORKBENCH_INSTRUCTIONS,
        tools=[list_workbench_files, read_workbench_file, search_workbench_files],
        instrument=True,
    )

    logger.info("Created workbench agent with OpenAI gpt-5-nano model and filesystem tools")
    return agent


async def query_workbench(query: str) -> str:
    """Query the workbench agent asynchronously.

    Args:
        query: User question about the AgentEnv workspace.

    Returns:
        Agent response as a string.

    Raises:
        ValueError: If the query is empty.
        RuntimeError: If agent execution fails.

    Examples:
        >>> response = await query_workbench("What packages are in AgentEnv?")
        >>> print(response)

    """
    if not query.strip():
        msg = "Workbench agent query must include text."
        logger.error("Empty query received for workbench agent")
        raise ValueError(msg)

    agent = create_workbench_agent()

    try:
        result: AgentRunResult[str] = await agent.run(query)
        logger.info("Workbench query successful", extra={"query": query})
    except Exception as exc:  # noqa: BLE001 - rewrap for caller context
        logger.exception("Workbench query failed", extra={"query": query})
        msg = "Workbench agent query failed."
        raise RuntimeError(msg) from exc

    output: str = result.output
    if not output.strip():
        msg = "Workbench agent returned an empty response."
        logger.error(msg, extra={"query": query})
        raise RuntimeError(msg)

    return output


def query_workbench_sync(query: str) -> str:
    """Query the workbench agent synchronously.

    Args:
        query: User question about the AgentEnv workspace.

    Returns:
        Agent response as a string.

    Raises:
        ValueError: If the query is empty.
        RuntimeError: If agent execution fails.

    Examples:
        >>> response = query_workbench_sync("How do I start the dev environment?")
        >>> print(response)

    """
    if not query.strip():
        msg = "Workbench agent query must include text."
        logger.error("Empty query received for workbench agent")
        raise ValueError(msg)

    agent = create_workbench_agent()

    try:
        result: AgentRunResult[str] = agent.run_sync(query)
        logger.info("Workbench query successful", extra={"query": query})
    except Exception as exc:  # noqa: BLE001 - rewrap for caller context
        logger.exception("Workbench query failed", extra={"query": query})
        msg = "Workbench agent query failed."
        raise RuntimeError(msg) from exc

    output: str = result.output
    if not output.strip():
        msg = "Workbench agent returned an empty response."
        logger.error(msg, extra={"query": query})
        raise RuntimeError(msg)

    return output
