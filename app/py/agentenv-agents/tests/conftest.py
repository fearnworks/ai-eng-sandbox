"""Shared pytest fixtures for agentenv-agents tests."""

from __future__ import annotations

import pytest
from agentenv_agents.config import ensure_openai_api_key, reset_settings_cache


@pytest.fixture(scope="session", autouse=True)
def _configure_openai_key() -> None:
    """Ensure the repository-provided OpenAI key is loaded for integration tests."""
    reset_settings_cache()
    try:
        ensure_openai_api_key()
    except RuntimeError as exc:  # pragma: no cover - repository should provide key
        pytest.fail(f"OPENAI_API_KEY not configured: {exc}")
