"""Tests for the agentenv-agents workbench agent."""

from __future__ import annotations

import os

import pytest
from agentenv_agents import create_workbench_agent, query_workbench, query_workbench_sync
from agentenv_agents.config import ensure_openai_api_key, reset_settings_cache
from agentenv_agents.workbench_agent import WORKBENCH_INSTRUCTIONS
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel


def test_create_workbench_agent():
    """Agent factory should configure the OpenAI model and system instructions."""
    agent = create_workbench_agent()

    assert isinstance(agent, Agent)
    assert isinstance(agent.model, OpenAIChatModel)

    system_prompts = tuple(getattr(agent, "_system_prompts", ()))
    assert WORKBENCH_INSTRUCTIONS in system_prompts


def test_query_workbench_sync() -> None:
    """Synchronous helper should return a non-empty response."""
    response = query_workbench_sync("What is AgentEnv?")
    assert isinstance(response, str)
    assert response.strip()


@pytest.mark.asyncio
async def test_query_workbench_async() -> None:
    """Async helper should return a non-empty response from OpenAI."""
    response = await query_workbench("What packages are part of AgentEnv?")
    assert isinstance(response, str)
    assert response.strip()


def test_query_with_empty_string() -> None:
    """Empty queries should raise a helpful validation error."""
    message = "Workbench agent query must include text."
    with pytest.raises(ValueError, match=message):
        query_workbench_sync("")


def test_ensure_openai_api_key_prefers_env(monkeypatch: pytest.MonkeyPatch) -> None:
    """ensure_openai_api_key should honor explicit environment overrides."""
    reset_settings_cache()
    monkeypatch.setenv("OPENAI_API_KEY", "unit-test-key")

    resolved = ensure_openai_api_key()

    assert resolved == "unit-test-key"
    assert os.getenv("OPENAI_API_KEY") == "unit-test-key"
    reset_settings_cache()
