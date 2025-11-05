"""Configuration management with Pydantic settings.

This module provides centralized configuration management using Pydantic settings.
Configuration values are loaded from multiple sources in the following priority order:
1. Environment variables (highest priority)
2. .env file (if present)
3. Default values (lowest priority)

The configuration follows the Twelve-Factor App methodology for externalized configuration.

Example:
    Basic usage with default values:

    >>> from agentenv_core.config import get_settings
    >>> settings = get_settings()
    >>> print(settings.app_name)
    AgentEnv

    Using environment variables:

    >>> import os
    >>> os.environ["APP_NAME"] = "MyAgent"
    >>> settings = get_settings()
    >>> print(settings.app_name)
    MyAgent

"""

from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env file.

    Attributes:
        app_name: Name of the application
        environment: Deployment environment (dev, staging, or prod)
        log_level: Logging level for application output
        phoenix_endpoint: URL endpoint for Phoenix observability server
        phoenix_api_key: Optional API key for Phoenix authentication

    """

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )

    app_name: str = Field(default="AgentEnv", description="Application name")
    environment: Literal["dev", "staging", "prod"] = Field(default="dev", description="Deployment environment")
    log_level: str = Field(default="INFO", description="Logging level")
    phoenix_endpoint: str = Field(default="http://localhost:6006", description="Phoenix observability endpoint")
    phoenix_api_key: SecretStr | None = Field(default=None, description="Phoenix API key for authentication")

    @field_validator("environment")
    @classmethod
    def validate_environment(cls, v: str) -> str:
        """Validate environment is one of the allowed values.

        Args:
            v: The environment value to validate

        Returns:
            str: The validated environment value

        Raises:
            ValueError: If environment is not one of the allowed values

        """
        allowed = ["dev", "staging", "prod"]
        if v not in allowed:
            msg = f"environment must be one of {allowed}, got {v}"
            raise ValueError(msg)
        return v


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance.

    This function uses lru_cache to ensure only one Settings instance is created
    and reused throughout the application lifecycle.

    Returns:
        Settings: The cached settings instance

    """
    return Settings()
