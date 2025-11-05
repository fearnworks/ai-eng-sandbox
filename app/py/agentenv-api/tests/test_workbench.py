"""Tests for workbench files API."""

from pathlib import Path

import pytest
from agentenv_api.routers.workbench import (
    WORKBENCH_BASE_PATH,
    is_safe_path,
    validate_safe_path,
)
from fastapi import HTTPException


class TestPathValidation:
    """Test path security validation utilities."""

    @staticmethod
    def test_empty_path_allowed() -> None:
        """Empty path should be allowed for root listing."""
        path = validate_safe_path("")
        # Path should be the base path (configured via env in tests)
        assert path.exists()
        assert path.is_dir()

    @staticmethod
    def test_valid_claude_path() -> None:
        """Valid .claude path should be accepted."""
        path = validate_safe_path(".claude/README.md")
        assert ".claude" in str(path)
        assert "README.md" in str(path)

    @staticmethod
    def test_valid_specs_path() -> None:
        """Valid specs path should be accepted."""
        path = validate_safe_path("specs/feature.md")
        assert "specs" in str(path)
        assert "feature.md" in str(path)

    @staticmethod
    def test_reject_absolute_path() -> None:
        """Absolute paths should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path("/etc/passwd")
        assert exc_info.value.status_code == 400
        assert "absolute" in exc_info.value.detail.lower()

    @staticmethod
    def test_reject_parent_directory_traversal() -> None:
        """Parent directory traversal should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path("../../../etc/passwd")
        assert exc_info.value.status_code == 400
        assert "traversal" in exc_info.value.detail.lower()

    @staticmethod
    def test_reject_hidden_traversal() -> None:
        """Hidden traversal attempts should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path(".claude/../../../etc/passwd")
        assert exc_info.value.status_code == 400

    @staticmethod
    def test_reject_disallowed_directory() -> None:
        """Paths to disallowed directories should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path("app/py/secrets.py")
        assert exc_info.value.status_code == 403
        assert "accessible" in exc_info.value.detail.lower()

    @staticmethod
    def test_nested_paths_allowed() -> None:
        """Nested paths within allowed directories should work."""
        path = validate_safe_path(".claude/references/python/README.md")
        assert ".claude" in str(path)
        assert "references" in str(path)

    @staticmethod
    def test_is_safe_path_helper_safe() -> None:
        """is_safe_path should return True for safe paths."""
        safe_path = Path(WORKBENCH_BASE_PATH) / ".claude" / "README.md"
        assert is_safe_path(safe_path) is True

    @staticmethod
    def test_is_safe_path_helper_unsafe() -> None:
        """is_safe_path should return False for unsafe paths."""
        unsafe_path = Path("/etc/passwd")
        assert is_safe_path(unsafe_path) is False

    @staticmethod
    def test_reject_single_dot_traversal() -> None:
        """Paths containing .. anywhere should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path("specs/../.claude/README.md")
        assert exc_info.value.status_code == 400

    @staticmethod
    def test_nested_specs_path() -> None:
        """Nested paths in specs directory should work."""
        path = validate_safe_path("specs/workbench-files-api/00-index.md")
        assert "specs" in str(path)
        assert "workbench-files-api" in str(path)
