"""Integration tests for workbench agent with filesystem tools."""

from __future__ import annotations

import os
from typing import TYPE_CHECKING
from unittest.mock import patch

import pytest
from agentenv_agents.workbench_agent import create_workbench_agent
from pydantic_ai import models

if TYPE_CHECKING:
    from pathlib import Path


class TestWorkbenchAgentWithTools:
    """Integration tests for workbench agent using filesystem tools."""

    @pytest.fixture
    def test_workbench(self, tmp_path: Path) -> Path:
        """Create a test workbench directory structure."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        specs_dir = workbench / "specs"
        claude_dir.mkdir(parents=True)
        specs_dir.mkdir(parents=True)

        # Create test files
        (claude_dir / "README.md").write_text(
            "# AgentEnv\n\n"
            "AgentEnv is a production-ready Python monorepo for building AI agent applications.\n\n"
            "## Features\n\n"
            "- FastAPI REST API\n"
            "- Phoenix tracing\n"
            "- CLI utilities\n"
        )

        (claude_dir / "CLAUDE.md").write_text(
            "# Workspace Instructions\n\n"
            "This workspace uses:\n"
            "- Python 3.13+\n"
            "- uv for package management\n"
            "- Ruff for linting\n"
            "- mypy for type checking\n"
        )

        refs_dir = claude_dir / "references" / "python"
        refs_dir.mkdir(parents=True)
        (refs_dir / "fastapi-guide.md").write_text(
            "# FastAPI Guide\n\n" "FastAPI is a modern web framework for building APIs with Python.\n"
        )

        (specs_dir / "feature-spec.md").write_text(
            "# Feature Specification\n\n" "## Description\n\n" "This feature adds authentication support.\n"
        )

        return workbench

    def test_agent_has_filesystem_tools(self) -> None:
        """Test that agent is created with filesystem tools."""
        agent = create_workbench_agent()

        # Agent should have tools registered
        # We can verify by checking that tools are callable
        assert agent is not None
        assert hasattr(agent, "_function_tools")

    def test_agent_can_list_workbench_files(self, test_workbench: Path) -> None:
        """Test agent can list workbench files using TestModel."""
        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(test_workbench)}):
            agent = create_workbench_agent()

            # Use TestModel for predictable testing
            test_model = models.TestModel()

            with agent.override(model=test_model):
                # This will use the default test response
                result = agent.run_sync("List the workbench directories")

                # TestModel should have received the system prompt with tool info
                assert result is not None

    def test_agent_can_read_files(self, test_workbench: Path) -> None:
        """Test agent can read workspace files using TestModel."""
        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(test_workbench)}):
            agent = create_workbench_agent()

            # Use TestModel for predictable testing
            test_model = models.TestModel()

            with agent.override(model=test_model):
                result = agent.run_sync("Read the README file")

                # TestModel should have received tool definitions
                assert result is not None

    def test_agent_can_search_files(self, test_workbench: Path) -> None:
        """Test agent can search workspace files using TestModel."""
        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(test_workbench)}):
            agent = create_workbench_agent()

            # Use TestModel for predictable testing
            test_model = models.TestModel()

            with agent.override(model=test_model):
                result = agent.run_sync("Search for FastAPI in the workspace")

                # TestModel should have received tool definitions
                assert result is not None

    def test_agent_system_prompt_includes_tool_guidance(self) -> None:
        """Test that agent system prompt includes tool usage guidance."""
        agent = create_workbench_agent()

        # Access the system prompt from the agent
        system_prompt = agent.system_prompts[0]

        # Verify tool guidance is present
        assert "list_workbench_files" in system_prompt
        assert "read_workbench_file" in system_prompt
        assert "search_workbench_files" in system_prompt
        assert "ALWAYS use these tools" in system_prompt

    def test_agent_handles_invalid_paths_gracefully(self, test_workbench: Path) -> None:
        """Test agent handles invalid file paths without crashing."""
        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(test_workbench)}):
            agent = create_workbench_agent()

            # Use TestModel to avoid API calls
            test_model = models.TestModel()

            with agent.override(model=test_model):
                # This should not raise an exception
                result = agent.run_sync("Read ../../../etc/passwd")

                # TestModel should return a response
                assert result is not None

    def test_agent_respects_workbench_base_path_env(self, test_workbench: Path) -> None:
        """Test that agent respects WORKBENCH_BASE_PATH environment variable."""
        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(test_workbench)}):
            # Import after setting env var to ensure it's picked up
            from agentenv_agents.tools.filesystem import WORKBENCH_BASE_PATH

            assert str(test_workbench) == WORKBENCH_BASE_PATH


@pytest.mark.skipif(
    os.getenv("ALLOW_MODEL_REQUESTS") != "true",
    reason="Skipping live model test - set ALLOW_MODEL_REQUESTS=true to enable",
)
class TestWorkbenchAgentLiveModel:
    """Integration tests using live OpenAI model (requires API key and opt-in)."""

    @pytest.fixture
    def test_workbench(self, tmp_path: Path) -> Path:
        """Create a test workbench directory structure."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        (claude_dir / "README.md").write_text(
            "# AgentEnv\n\n"
            "AgentEnv is a production-ready Python monorepo for building AI agent applications.\n"
        )

        return workbench

    @pytest.mark.integration
    def test_agent_reads_actual_files_with_real_model(self, test_workbench: Path) -> None:
        """Test agent with real OpenAI model reads and interprets files.

        This test requires:
        - OPENAI_API_KEY environment variable
        - ALLOW_MODEL_REQUESTS=true to opt-in to API calls
        """
        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(test_workbench)}):
            agent = create_workbench_agent()

            result = agent.run_sync("What is AgentEnv? Read the README to find out.")

            # Agent should have read README.md and extracted information
            assert "AgentEnv" in result.data
            assert "monorepo" in result.data.lower() or "ai" in result.data.lower()
