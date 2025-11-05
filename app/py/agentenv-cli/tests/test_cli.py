"""Tests for CLI commands."""

from agentenv_cli.main import cli
from click.testing import CliRunner


def test_cli_help() -> None:
    """Test CLI help displays correctly."""
    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    assert "AgentEnv CLI" in result.output


def test_info_command() -> None:
    """Test info command executes without errors."""
    runner = CliRunner()
    result = runner.invoke(cli, ["info"])
    assert result.exit_code == 0
    assert "Python" in result.output


def test_info_command_output_contains_version_info() -> None:
    """Test info command output contains version information."""
    runner = CliRunner()
    result = runner.invoke(cli, ["info"])
    assert result.exit_code == 0
    assert "agentenv-core" in result.output
    assert "Environment" in result.output
    assert "Phoenix Endpoint" in result.output


def test_info_command_registered() -> None:
    """Test info command is registered in CLI group."""
    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    assert "info" in result.output
