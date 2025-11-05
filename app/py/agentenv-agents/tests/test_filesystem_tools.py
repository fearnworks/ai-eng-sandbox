"""Unit tests for workbench filesystem access tools."""

from __future__ import annotations

import os
from typing import TYPE_CHECKING
from unittest.mock import patch

import pytest
from agentenv_agents.tools.filesystem import (
    MAX_FILE_SIZE,
    PathValidationError,
    _validate_workbench_path,  # Test private path validation for security
    list_workbench_files,
    read_workbench_file,
    search_workbench_files,
)

if TYPE_CHECKING:
    from pathlib import Path


class TestPathValidation:
    """Test path validation security checks."""

    @patch.dict(os.environ, {"WORKBENCH_BASE_PATH": "/app/workbench"})
    def test_validate_absolute_path_rejected(self) -> None:
        """Test that absolute paths are rejected."""
        with pytest.raises(PathValidationError, match="Absolute paths are not allowed"):
            _validate_workbench_path("/etc/passwd")

    @patch.dict(os.environ, {"WORKBENCH_BASE_PATH": "/app/workbench"})
    def test_validate_traversal_rejected(self) -> None:
        """Test that directory traversal is rejected."""
        with pytest.raises(PathValidationError, match="Directory traversal is not allowed"):
            _validate_workbench_path(".claude/../../../etc/passwd")

        with pytest.raises(PathValidationError, match="Directory traversal is not allowed"):
            _validate_workbench_path("specs/../../secrets")

    @patch.dict(os.environ, {"WORKBENCH_BASE_PATH": "/app/workbench"})
    def test_validate_disallowed_directory_rejected(self) -> None:
        """Test that only .claude and specs directories are allowed."""
        with pytest.raises(PathValidationError, match="only .claude, specs directories are accessible"):
            _validate_workbench_path("app/config.py")

        with pytest.raises(PathValidationError, match="only .claude, specs directories are accessible"):
            _validate_workbench_path("secrets/api_keys.txt")

    @patch.dict(os.environ, {"WORKBENCH_BASE_PATH": "/app/workbench"})
    def test_validate_allowed_paths_accepted(self) -> None:
        """Test that valid paths in allowed directories are accepted."""
        # These should not raise exceptions
        path1 = _validate_workbench_path(".claude/README.md")
        assert ".claude/README.md" in str(path1)

        path2 = _validate_workbench_path("specs/feature.md")
        assert "specs/feature.md" in str(path2)

        path3 = _validate_workbench_path(".claude/references/python/guide.md")
        assert ".claude/references/python/guide.md" in str(path3)

    @patch.dict(os.environ, {"WORKBENCH_BASE_PATH": "/app/workbench"})
    def test_validate_empty_path_accepted(self) -> None:
        """Test that empty path (root listing) is accepted."""
        # Empty path should be allowed for root listing
        path = _validate_workbench_path("")
        assert "/app/workbench" in str(path)

        path = _validate_workbench_path(".")
        assert "/app/workbench" in str(path)


class TestListWorkbenchFiles:
    """Test list_workbench_files tool."""

    def test_list_root_directories(self, tmp_path: Path) -> None:
        """Test listing root workbench directories."""
        # Create test workbench structure
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        specs_dir = workbench / "specs"
        claude_dir.mkdir(parents=True)
        specs_dir.mkdir(parents=True)

        # Create some files
        (claude_dir / "README.md").write_text("# Claude\n")
        (specs_dir / "spec1.md").write_text("# Spec 1\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = list_workbench_files()

            assert "Available workbench directories:" in result
            assert ".claude" in result
            assert "specs" in result

    def test_list_directory_contents(self, tmp_path: Path) -> None:
        """Test listing directory contents."""
        # Create test workbench structure
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        # Create test files
        (claude_dir / "README.md").write_text("# README\n")
        (claude_dir / "guide.md").write_text("# Guide\n")
        subdir = claude_dir / "references"
        subdir.mkdir()
        (subdir / "ref.md").write_text("# Reference\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = list_workbench_files(directory=".claude")

            assert "Contents of .claude:" in result
            assert "README.md" in result
            assert "guide.md" in result
            assert "references/" in result

    def test_list_nonexistent_directory(self, tmp_path: Path) -> None:
        """Test listing nonexistent directory returns error."""
        workbench = tmp_path / "workbench"
        workbench.mkdir(parents=True)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = list_workbench_files(directory=".claude/nonexistent")

            assert "Error:" in result
            assert "Directory not found" in result

    def test_list_file_instead_of_directory(self, tmp_path: Path) -> None:
        """Test listing a file path returns error."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)
        (claude_dir / "README.md").write_text("# README\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = list_workbench_files(directory=".claude/README.md")

            assert "Error:" in result
            assert "not a directory" in result

    def test_list_with_pattern_filter(self, tmp_path: Path) -> None:
        """Test listing with glob pattern filtering."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        # Create mixed file types
        (claude_dir / "README.md").write_text("# README\n")
        (claude_dir / "config.json").write_text("{}\n")
        (claude_dir / "guide.md").write_text("# Guide\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = list_workbench_files(directory=".claude", pattern="*.md")

            assert "README.md" in result
            assert "guide.md" in result
            assert "config.json" not in result

    def test_list_invalid_path(self, tmp_path: Path) -> None:
        """Test listing with invalid path returns error."""
        workbench = tmp_path / "workbench"
        workbench.mkdir(parents=True)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = list_workbench_files(directory="../../../etc")

            assert "Error:" in result
            assert "Path validation error" in result


class TestReadWorkbenchFile:
    """Test read_workbench_file tool."""

    def test_read_file_success(self, tmp_path: Path) -> None:
        """Test successfully reading a file."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        content = "# AgentEnv\n\nThis is the README.\n"
        (claude_dir / "README.md").write_text(content)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = read_workbench_file(file_path=".claude/README.md")

            assert result == content

    def test_read_nonexistent_file(self, tmp_path: Path) -> None:
        """Test reading nonexistent file returns error."""
        workbench = tmp_path / "workbench"
        workbench.mkdir(parents=True)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = read_workbench_file(file_path=".claude/nonexistent.md")

            assert "Error:" in result
            assert "File not found" in result

    def test_read_directory_instead_of_file(self, tmp_path: Path) -> None:
        """Test reading a directory path returns error."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = read_workbench_file(file_path=".claude")

            assert "Error:" in result
            assert "not a file" in result

    def test_read_empty_file_path(self, tmp_path: Path) -> None:
        """Test reading with empty file path returns error."""
        workbench = tmp_path / "workbench"
        workbench.mkdir(parents=True)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = read_workbench_file(file_path="")

            assert "Error:" in result
            assert "file_path parameter is required" in result

    def test_read_oversized_file(self, tmp_path: Path) -> None:
        """Test reading file larger than MAX_FILE_SIZE returns error."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        # Create file larger than 1MB
        large_content = "x" * (MAX_FILE_SIZE + 1000)
        (claude_dir / "large.txt").write_text(large_content)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = read_workbench_file(file_path=".claude/large.txt")

            assert "Error:" in result
            assert "File too large" in result

    def test_read_binary_file(self, tmp_path: Path) -> None:
        """Test reading binary file returns encoding error."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        # Create binary file
        (claude_dir / "binary.bin").write_bytes(b"\x00\x01\x02\xFF\xFE")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = read_workbench_file(file_path=".claude/binary.bin")

            assert "Error:" in result
            assert "not a valid UTF-8 text file" in result

    def test_read_invalid_path(self, tmp_path: Path) -> None:
        """Test reading with invalid path returns error."""
        workbench = tmp_path / "workbench"
        workbench.mkdir(parents=True)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = read_workbench_file(file_path="../../etc/passwd")

            assert "Error:" in result
            assert "Path validation error" in result


class TestSearchWorkbenchFiles:
    """Test search_workbench_files tool."""

    def test_search_finds_matches(self, tmp_path: Path) -> None:
        """Test search successfully finds matches."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        (claude_dir / "README.md").write_text("# AgentEnv\n\nThis project uses FastAPI.\n")
        (claude_dir / "guide.md").write_text("# Guide\n\nFastAPI is awesome.\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = search_workbench_files(query="FastAPI")

            assert "Found 2 match(es)" in result
            assert ".claude/README.md" in result
            assert ".claude/guide.md" in result
            assert "FastAPI" in result

    def test_search_case_insensitive(self, tmp_path: Path) -> None:
        """Test search is case-insensitive."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        (claude_dir / "README.md").write_text("# AgentEnv\n\nThis uses fastapi.\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = search_workbench_files(query="FASTAPI")

            assert "Found 1 match(es)" in result
            assert "fastapi" in result

    def test_search_with_file_type_filter(self, tmp_path: Path) -> None:
        """Test search with file type filtering."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        (claude_dir / "README.md").write_text("# AgentEnv\n\nFastAPI docs.\n")
        (claude_dir / "config.json").write_text('{"framework": "FastAPI"}\n')

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = search_workbench_files(query="FastAPI", file_type="md")

            assert "Found 1 match(es)" in result
            assert ".claude/README.md" in result
            assert "config.json" not in result

    def test_search_no_matches(self, tmp_path: Path) -> None:
        """Test search with no matches."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        (claude_dir / "README.md").write_text("# AgentEnv\n\nThis is a README.\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = search_workbench_files(query="nonexistent")

            assert "No matches found" in result

    def test_search_respects_limit(self, tmp_path: Path) -> None:
        """Test search respects result limit."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        # Create multiple files with matches
        for i in range(10):
            (claude_dir / f"file{i}.md").write_text(f"# File {i}\n\nFastAPI content.\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = search_workbench_files(query="FastAPI", limit=3)

            assert "Found 3 match(es)" in result
            assert "(Limited to 3 results" in result

    def test_search_empty_query(self, tmp_path: Path) -> None:
        """Test search with empty query returns error."""
        workbench = tmp_path / "workbench"
        workbench.mkdir(parents=True)

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = search_workbench_files(query="")

            assert "Error:" in result
            assert "query parameter is required" in result

    def test_search_truncates_long_lines(self, tmp_path: Path) -> None:
        """Test search truncates very long matching lines."""
        workbench = tmp_path / "workbench"
        claude_dir = workbench / ".claude"
        claude_dir.mkdir(parents=True)

        # Create file with very long line
        long_line = "x" * 50 + "FastAPI" + "y" * 200
        (claude_dir / "README.md").write_text(f"# AgentEnv\n\n{long_line}\n")

        with patch.dict(os.environ, {"WORKBENCH_BASE_PATH": str(workbench)}):
            result = search_workbench_files(query="FastAPI")

            assert "Found 1 match(es)" in result
            assert "..." in result  # Should show truncation markers
