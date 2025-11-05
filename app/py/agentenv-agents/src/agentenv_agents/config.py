"""Settings management for agentenv-agents."""

from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path

import pydantic  # noqa: TC002
from pydantic_settings import BaseSettings, SettingsConfigDict


def _find_env_file() -> Path | None:
    """Find .env file by traversing up the directory tree.

    Returns:
        Path to .env file if found, None otherwise.

    """
    current = Path(__file__).resolve()
    # Try up to 10 parent directories to find .env
    for _ in range(10):
        current = current.parent
        env_path = current / ".env"
        if env_path.exists():
            return env_path
        # Stop at filesystem root
        if current.parent == current:
            break
    return None


_ENV_PATH = _find_env_file()
_MODEL_CONFIG = SettingsConfigDict(
    env_file=_ENV_PATH,
    env_file_encoding="utf-8",
    extra="ignore",
)


class AgentEnvAgentsSettings(BaseSettings):
    """Configuration for AgentEnv agents."""

    openai_api_key: pydantic.SecretStr | None = None

    model_config = _MODEL_CONFIG


@lru_cache(maxsize=1)
def get_settings() -> AgentEnvAgentsSettings:
    """Return the cached settings instance.

    Returns:
        Cached application settings.

    """
    return AgentEnvAgentsSettings()


def ensure_openai_api_key() -> str:
    """Ensure ``OPENAI_API_KEY`` is available and return it.

    Returns:
        Resolved OpenAI API key string.

    Raises:
        RuntimeError: If the OpenAI API key is not configured.

    """
    settings = get_settings()
    env_value = os.getenv("OPENAI_API_KEY")

    if settings.openai_api_key is not None:
        key = settings.openai_api_key.get_secret_value()
        if not env_value:
            os.environ["OPENAI_API_KEY"] = key
            return key
        return env_value

    if env_value:
        return env_value

    msg = "OPENAI_API_KEY is not configured. Set it in the environment or provide it via the project .env file."
    raise RuntimeError(msg)


def reset_settings_cache() -> None:
    """Clear the cached settings instance (primarily for testing)."""
    get_settings.cache_clear()


__all__ = [
    "AgentEnvAgentsSettings",
    "ensure_openai_api_key",
    "get_settings",
    "reset_settings_cache",
]
