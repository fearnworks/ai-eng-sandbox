"""Tests for configuration module."""

import pytest
from agentenv_core.config import Settings, get_settings
from pydantic import SecretStr, ValidationError


def test_settings_instantiation() -> None:
    """Test Settings can be instantiated."""
    settings = Settings(_env_file=None)
    assert settings.app_name is not None
    assert settings.environment in {"dev", "staging", "prod"}
    assert settings.log_level is not None
    assert settings.phoenix_endpoint is not None


def test_settings_override_with_params() -> None:
    """Test Settings with explicit parameters."""
    settings = Settings(
        _env_file=None,
        app_name="TestApp",
        environment="staging",
        log_level="DEBUG",
        phoenix_endpoint="http://phoenix.example.com:6006",
        phoenix_api_key="secret-key-123",
    )
    assert settings.app_name == "TestApp"
    assert settings.environment == "staging"
    assert settings.log_level == "DEBUG"
    assert settings.phoenix_endpoint == "http://phoenix.example.com:6006"
    assert settings.phoenix_api_key is not None
    assert isinstance(settings.phoenix_api_key, SecretStr)
    assert settings.phoenix_api_key.get_secret_value() == "secret-key-123"


def test_get_settings_caching() -> None:
    """Test get_settings() returns same instance (caching test)."""
    get_settings.cache_clear()

    settings1 = get_settings()
    settings2 = get_settings()

    # Should be the exact same instance due to lru_cache
    assert settings1 is settings2


def test_environment_field_validation_valid() -> None:
    """Test environment field validation with valid values."""
    for env in ["dev", "staging", "prod"]:
        settings = Settings(_env_file=None, environment=env)
        assert settings.environment == env


def test_environment_field_validation_invalid() -> None:
    """Test environment field validation rejects invalid values."""
    with pytest.raises(ValidationError) as exc_info:
        Settings(_env_file=None, environment="invalid")

    errors = exc_info.value.errors()
    assert len(errors) > 0
    assert errors[0]["type"] == "literal_error"


def test_phoenix_api_key_secret_str() -> None:
    """Test phoenix_api_key as SecretStr (verify str() doesn't expose value)."""
    settings = Settings(_env_file=None, phoenix_api_key="my-secret-key")

    # Verify it's a SecretStr
    assert isinstance(settings.phoenix_api_key, SecretStr)

    # Verify str() representation doesn't expose the value
    str_repr = str(settings.phoenix_api_key)
    assert "my-secret-key" not in str_repr
    assert "**********" in str_repr

    # Verify we can still get the actual value when needed
    assert settings.phoenix_api_key.get_secret_value() == "my-secret-key"


def test_settings_model_dump_excludes_secrets() -> None:
    """Test Settings.model_dump() handles secrets appropriately."""
    settings = Settings(_env_file=None, phoenix_api_key="my-secret-key")

    # Standard dump includes SecretStr object
    dump = settings.model_dump()
    assert "phoenix_api_key" in dump
    assert isinstance(dump["phoenix_api_key"], SecretStr)

    # Dump with mode='json' should convert SecretStr properly
    json_dump = settings.model_dump(mode="json")
    assert "phoenix_api_key" in json_dump
    # When serialized to JSON, the secret should not be plain text
    assert json_dump["phoenix_api_key"] != "my-secret-key"


def test_settings_extra_fields_ignored() -> None:
    """Test that extra fields are ignored per model_config."""
    # This should not raise an error even with extra field
    settings = Settings(_env_file=None, extra_field="ignored")
    assert settings.app_name is not None
    assert not hasattr(settings, "extra_field")


def test_settings_env_file_loading(tmp_path, monkeypatch) -> None:
    """Test Settings loads from .env file."""
    # Clear any existing env vars
    monkeypatch.delenv("APP_NAME", raising=False)
    monkeypatch.delenv("ENVIRONMENT", raising=False)

    # Create a temporary .env file
    env_file = tmp_path / ".env"
    env_file.write_text("APP_NAME=EnvFileApp\nENVIRONMENT=prod\n")

    # Load settings with explicit env file path
    settings = Settings(_env_file=str(env_file))
    assert settings.app_name == "EnvFileApp"
    assert settings.environment == "prod"
