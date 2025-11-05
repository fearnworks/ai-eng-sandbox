"""Main CLI application for AgentEnv workspace management."""

import platform

import click
from agentenv_core import __version__ as core_version
from agentenv_core.config import get_settings
from rich.console import Console
from rich.table import Table

console = Console()


@click.group()
def cli() -> None:
    """AgentEnv CLI - Application management tools."""


@cli.command()
def info() -> None:
    """Display workspace and environment information."""
    python_version = platform.python_version()
    settings = get_settings()

    table = Table(title="AgentEnv Workspace Info")
    table.add_column("Component", style="cyan")
    table.add_column("Value", style="green")

    table.add_row("Python", python_version)
    table.add_row("agentenv-core", core_version)
    table.add_row("Environment", settings.environment)
    table.add_row("Phoenix Endpoint", settings.phoenix_endpoint)

    console.print(table)


if __name__ == "__main__":
    cli()
