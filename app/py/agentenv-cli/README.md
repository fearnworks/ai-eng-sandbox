# agentenv-cli

Command-line tools for AgentEnv application management.

## Description

The agentenv-cli package provides a command-line interface for application-specific tasks like displaying workspace information and managing agents. Development workflow tasks (test, lint, format, dev server) are handled by the workspace Makefile for better separation of concerns.

## Installation

This package is installed as part of the AgentEnv workspace:

```bash
cd /path/to/agentenv-workspace
uv sync
```

## Usage

### Display Workspace Information

Show Python version, uv version, package versions, and environment configuration:

```bash
agentenv info
```

## Development Workflow

Development tasks are managed via Makefile at the workspace root:

```bash
make dev          # Start development server
make test         # Run tests with coverage
make lint         # Check code quality
make format       # Format code
make clean        # Remove generated files
make help         # Show all available targets
```

## Command Reference

- **agentenv info** - Display workspace and environment information

## Future Commands

Planned application-specific commands:
- **agentenv agents list** - List active agents
- **agentenv agents create** - Create new agent
- **agentenv phoenix up/down** - Manage Phoenix Docker Compose
- **agentenv phoenix status** - Show Phoenix connection status
- **agentenv logs** - Tail application logs

## Development

### Running Tests

```bash
uv run pytest app/py/agentenv-cli/tests -v
```

With coverage:

```bash
uv run pytest app/py/agentenv-cli/tests --cov=agentenv_cli --cov-report=term-missing
```

### Code Quality

```bash
uv run ruff check app/py/agentenv-cli
uv run mypy app/py/agentenv-cli/src
```

Or use the Makefile:

```bash
make lint
make format
```

## Dependencies

- **click** - Command-line interface framework
- **rich** - Rich terminal formatting
- **agentenv-core** - Core workspace package (workspace dependency)

## Architecture

This CLI focuses on **application logic** (workspace info, agent management). Build tooling (test, lint, format, dev server) is intentionally handled by Makefile + shell scripts for:
- Better separation of concerns
- Avoiding unnecessary subprocess calls
- Standard Unix tooling patterns
- Improved security and maintainability

## License

MIT
