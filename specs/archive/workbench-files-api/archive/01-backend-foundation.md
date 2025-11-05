---
title: "Feature: Phase 1 - Workbench Backend Foundation"
description: "Established the workbench router scaffolding, Pydantic models, and path validation utilities securing filesystem access."
type: "feature-spec"
tags: ["workbench", "fastapi", "pydantic", "security", "python", "uv"]
category: "workbench"
subcategory: "backend"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies: []
phases: 1
---
# Phase 1: Backend Foundation & Models

## Phase Description
Establish the foundational structure for the workbench files API by creating the FastAPI router, defining Pydantic models for all API responses, and implementing security utilities to prevent directory traversal attacks. This phase focuses on the data models and security layer without implementing the actual endpoints.

## Phase Dependencies
None - Foundation Phase

## Phase Goals
- Create `workbench.py` router module following existing agentenv-api patterns
- Define four Pydantic models with comprehensive validation and documentation
- Implement `validate_safe_path()` and `is_safe_path()` security utilities
- Write unit tests for security utilities covering attack vectors
- Achieve 100% type safety with strict mypy configuration

## Relevant Files

### Existing Files for Reference
- `app/py/agentenv-api/src/agentenv_api/routers/health.py` - Example router pattern with Pydantic models
- `app/py/agentenv-api/src/agentenv_api/main.py` - Main application (will register router in Phase 3)
- `app/py/agentenv-api/tests/test_health.py` - Example test structure

### New Files
- `app/py/agentenv-api/src/agentenv_api/routers/workbench.py` - New router module with models and utilities
- `app/py/agentenv-api/tests/test_workbench.py` - Test suite for workbench functionality

## Step by Step Tasks

### 1. Create Router Module Structure
Create `app/py/agentenv-api/src/agentenv_api/routers/workbench.py` with:
- Module docstring explaining the workbench files API purpose
- Import statements:
  ```python
  """Workbench files API endpoints for serving project documentation."""

  from datetime import UTC, datetime
  from pathlib import Path
  from typing import Literal

  from fastapi import APIRouter, HTTPException, Query
  from pydantic import BaseModel, Field
  ```
- Create APIRouter instance: `router = APIRouter()`
- Add `WORKBENCH_BASE_PATH` constant: `/app/workbench` (Docker path)
- Add `ALLOWED_DIRECTORIES` constant: `[".claude", "specs"]`

### 2. Define DirectoryEntry Pydantic Model
```python
class DirectoryEntry(BaseModel):
    """Represents a file or directory entry in the workbench."""

    name: str = Field(..., description="Name of the file or directory")
    path: str = Field(..., description="Relative path from workbench root")
    type: Literal["file", "directory"] = Field(..., description="Entry type")
    size: int | None = Field(None, description="File size in bytes (null for directories)")
    modified: str | None = Field(None, description="Last modified timestamp (ISO 8601)")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "README.md",
                "path": ".claude/README.md",
                "type": "file",
                "size": 1024,
                "modified": "2025-01-01T00:00:00Z",
            }
        }
```

### 3. Define DirectoryListing Pydantic Model
```python
class DirectoryListing(BaseModel):
    """Response model for directory browsing."""

    path: str = Field(..., description="Current directory path")
    entries: list[DirectoryEntry] = Field(..., description="List of directory entries")

    class Config:
        json_schema_extra = {
            "example": {
                "path": ".claude",
                "entries": [
                    {
                        "name": "README.md",
                        "path": ".claude/README.md",
                        "type": "file",
                        "size": 1024,
                        "modified": "2025-01-01T00:00:00Z",
                    }
                ],
            }
        }
```

### 4. Define FileContent Pydantic Model
```python
class FileContent(BaseModel):
    """Response model for file content retrieval."""

    path: str = Field(..., description="File path")
    content: str = Field(..., description="File contents as text")
    size: int = Field(..., description="File size in bytes")
    mime_type: str = Field(..., description="MIME type of the file")

    class Config:
        json_schema_extra = {
            "example": {
                "path": ".claude/README.md",
                "content": "# AgentEnv Documentation\n\n...",
                "size": 1024,
                "mime_type": "text/markdown",
            }
        }
```

### 5. Define WorkbenchRoot Pydantic Model
```python
class WorkbenchDirectory(BaseModel):
    """Metadata for a workbench directory."""

    name: str = Field(..., description="Directory name")
    path: str = Field(..., description="Relative path")
    file_count: int | None = Field(None, description="Number of files (recursive)")
    total_size: int | None = Field(None, description="Total size in bytes")


class WorkbenchRoot(BaseModel):
    """Response model for workbench root listing."""

    directories: list[WorkbenchDirectory] = Field(..., description="Available directories")

    class Config:
        json_schema_extra = {
            "example": {
                "directories": [
                    {
                        "name": ".claude",
                        "path": ".claude",
                        "file_count": 25,
                        "total_size": 102400,
                    },
                    {
                        "name": "specs",
                        "path": "specs",
                        "file_count": 10,
                        "total_size": 51200,
                    },
                ],
            }
        }
```

### 6. Implement Path Security Utilities
```python
def validate_safe_path(path_str: str) -> Path:
    """Validate path is safe and within allowed directories.

    Args:
        path_str: Path string to validate

    Returns:
        Resolved Path object if valid

    Raises:
        HTTPException: 400 if path contains invalid characters or traversal attempts
        HTTPException: 403 if path is outside allowed directories

    Security:
        - Prevents directory traversal attacks (../, ../../, etc.)
        - Blocks absolute paths outside workbench
        - Validates against ALLOWED_DIRECTORIES whitelist
    """
    # Check for empty path
    if not path_str:
        path_str = ""

    # Reject absolute paths
    if path_str.startswith("/"):
        raise HTTPException(
            status_code=400,
            detail="Absolute paths are not allowed",
        )

    # Check for directory traversal attempts
    if ".." in path_str:
        raise HTTPException(
            status_code=400,
            detail="Directory traversal is not allowed",
        )

    # Build full path
    base_path = Path(WORKBENCH_BASE_PATH)
    full_path = (base_path / path_str).resolve()

    # Verify path is within workbench base
    try:
        full_path.relative_to(base_path)
    except ValueError:
        raise HTTPException(
            status_code=403,
            detail="Access denied: path is outside workbench directory",
        )

    # Verify path starts with allowed directory
    if path_str:  # Allow empty path for root listing
        first_component = Path(path_str).parts[0]
        if first_component not in ALLOWED_DIRECTORIES:
            raise HTTPException(
                status_code=403,
                detail=f"Access denied: only {', '.join(ALLOWED_DIRECTORIES)} directories are accessible",
            )

    return full_path


def is_safe_path(path: Path) -> bool:
    """Check if resolved path is safe without raising exceptions.

    Args:
        path: Path object to check

    Returns:
        True if path is safe, False otherwise
    """
    base_path = Path(WORKBENCH_BASE_PATH).resolve()
    try:
        path.resolve().relative_to(base_path)
        return True
    except ValueError:
        return False
```

### 7. Create Test Suite Structure
Create `app/py/agentenv-api/tests/test_workbench.py`:
```python
"""Tests for workbench files API."""

import pytest
from fastapi import HTTPException

from agentenv_api.routers.workbench import (
    ALLOWED_DIRECTORIES,
    WORKBENCH_BASE_PATH,
    validate_safe_path,
    is_safe_path,
)


class TestPathValidation:
    """Test path security validation utilities."""

    def test_empty_path_allowed(self):
        """Empty path should be allowed for root listing."""
        path = validate_safe_path("")
        assert path.name == "workbench"

    def test_valid_claude_path(self):
        """Valid .claude path should be accepted."""
        path = validate_safe_path(".claude/README.md")
        assert ".claude" in str(path)
        assert "README.md" in str(path)

    def test_valid_specs_path(self):
        """Valid specs path should be accepted."""
        path = validate_safe_path("specs/feature.md")
        assert "specs" in str(path)
        assert "feature.md" in str(path)

    def test_reject_absolute_path(self):
        """Absolute paths should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path("/etc/passwd")
        assert exc_info.value.status_code == 400
        assert "absolute" in exc_info.value.detail.lower()

    def test_reject_parent_directory_traversal(self):
        """Parent directory traversal should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path("../../../etc/passwd")
        assert exc_info.value.status_code == 400
        assert "traversal" in exc_info.value.detail.lower()

    def test_reject_hidden_traversal(self):
        """Hidden traversal attempts should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path(".claude/../../../etc/passwd")
        assert exc_info.value.status_code == 400

    def test_reject_disallowed_directory(self):
        """Paths to disallowed directories should be rejected."""
        with pytest.raises(HTTPException) as exc_info:
            validate_safe_path("app/py/secrets.py")
        assert exc_info.value.status_code == 403
        assert "accessible" in exc_info.value.detail.lower()

    def test_nested_paths_allowed(self):
        """Nested paths within allowed directories should work."""
        path = validate_safe_path(".claude/references/python/README.md")
        assert ".claude" in str(path)
        assert "references" in str(path)

    def test_is_safe_path_helper(self):
        """is_safe_path should return boolean without exceptions."""
        from pathlib import Path

        safe_path = Path(WORKBENCH_BASE_PATH) / ".claude" / "README.md"
        assert is_safe_path(safe_path) is True

        unsafe_path = Path("/etc/passwd")
        assert is_safe_path(unsafe_path) is False
```

### 8. Run Validation Commands
Execute to verify phase completion:
```bash
# Run path validation tests
cd app/py/agentenv-api && uv run pytest tests/test_workbench.py::TestPathValidation -v

# Type checking
cd app/py/agentenv-api && uv run mypy src/agentenv_api/routers/workbench.py

# Linting
uv run ruff check app/py/agentenv-api/src/agentenv_api/routers/workbench.py

# Format check
uv run ruff format --check app/py/agentenv-api/src/agentenv_api/routers/workbench.py
```

## Testing Strategy

### Unit Tests
- **Empty Path**: Allow empty path for root directory listing
- **Valid Paths**: Test allowed directories (.claude, specs) with nested paths
- **Absolute Paths**: Reject any path starting with /
- **Directory Traversal**: Reject paths containing ..
- **Hidden Traversal**: Reject traversal attempts like `.claude/../../../etc/passwd`
- **Disallowed Directories**: Reject paths outside ALLOWED_DIRECTORIES
- **Boolean Helper**: Test is_safe_path returns correct boolean values

### Edge Cases
- Paths with special characters (spaces, unicode)
- Very long paths (>255 characters)
- Windows-style paths (should be rejected)
- Symlink resolution (future consideration)

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.

```bash
# Run all workbench tests
cd app/py/agentenv-api && uv run pytest tests/test_workbench.py -v

# Type checking with strict mypy
cd app/py/agentenv-api && uv run mypy src/agentenv_api/routers/workbench.py

# Linting
uv run ruff check app/py/agentenv-api/src/agentenv_api/routers/workbench.py

# Format check
uv run ruff format --check app/py/agentenv-api/src/agentenv_api/routers/workbench.py

# Ensure existing tests still pass (zero regressions)
cd app/py/agentenv-api && uv run pytest tests/test_health.py tests/test_main.py
```

## Success Criteria
- [ ] `workbench.py` router module created with all imports
- [ ] Four Pydantic models defined with comprehensive Field descriptions
- [ ] Pydantic models include example JSON in Config
- [ ] `validate_safe_path()` function implemented with security checks
- [ ] `is_safe_path()` helper function implemented
- [ ] Test suite created with 9+ security test cases
- [ ] All path validation tests pass
- [ ] Type checking passes with strict mypy (no errors)
- [ ] Linting passes with ruff (no violations)
- [ ] Code formatted according to project standards
- [ ] No regressions in existing tests

## Notes

### Security Considerations
This phase establishes the security foundation for the entire workbench API. The `validate_safe_path()` function must be comprehensive and tested against:
- Directory traversal attacks (`../`, `../../`)
- Absolute path attacks (`/etc/passwd`, `/root/.ssh/id_rsa`)
- Hidden traversal (`.claude/../../../etc/passwd`)
- Whitelist bypass attempts

### Type Safety
All models use modern Python type hints:
- `str | None` instead of `Optional[str]`
- `list[DirectoryEntry]` instead of `List[DirectoryEntry]`
- `Literal["file", "directory"]` for enum-like fields

### Pydantic Best Practices
- Use `Field()` with description for documentation
- Provide `json_schema_extra` examples for OpenAPI docs
- Use descriptive model docstrings
- Leverage Pydantic validation automatically

### Testing Philosophy
Write tests first for security-critical code. Every attack vector should have a corresponding test case that verifies the attack is blocked.

### Next Phase
Phase 2 will implement the actual endpoint handlers using these models and security utilities.

---

## RESOLUTION

**Status**: ✅ COMPLETED
**Completion Date**: 2025-08-16
**Implementation Time**: ~45 minutes

### Summary
Successfully implemented Phase 1 with all success criteria met. Created secure foundation with Pydantic v2 models and comprehensive path validation. All validation tests pass with zero regressions.

### Files Created
1. **`app/py/agentenv-api/src/agentenv_api/routers/workbench.py`** (211 lines)
   - 5 Pydantic v2 models with `model_config = ConfigDict()`
   - 2 security functions with attack vector protection
   - Module constants and APIRouter setup

2. **`app/py/agentenv-api/tests/test_workbench.py`** (99 lines)
   - 12 static test methods in TestPathValidation class
   - Comprehensive security coverage

**Total**: 310 lines of production code

### Major Changes from Spec

#### 1. Pydantic v2 Syntax (REQUIRED)
**Original Spec**: Used Pydantic v1 `class Config:` syntax
**Implemented**: Pydantic v2 `model_config = ConfigDict()` syntax
**Reason**: Codebase uses Pydantic 2.12.3 which deprecated v1 syntax

```python
# Spec showed (v1):
class Config:
    json_schema_extra = {"example": {...}}

# Implemented (v2):
model_config = ConfigDict(
    json_schema_extra={"examples": [{...}]}  # Note: "examples" plural
)
```

#### 2. Enhanced Docstrings (REQUIRED)
**Original Spec**: Basic docstrings
**Implemented**: Google-style docstrings with Args/Returns/Raises/blank lines
**Reason**: Ruff rule D413 requires blank line after last docstring section

#### 3. Static Test Methods (REQUIRED)
**Original Spec**: Instance methods (`def test_...(self)`)
**Implemented**: Static methods (`@staticmethod def test_...()`)
**Reason**: Ruff rule PLR6301 requires static methods when `self` is unused

#### 4. Security Function Try/Except Pattern (REQUIRED)
**Original Spec**: Simple try/except with return in try block
**Implemented**: Try/except/else pattern for `is_safe_path()`
**Reason**: Ruff rule TRY300 requires moving return to else block

#### 5. Additional Test Cases
**Original Spec**: 9+ test cases suggested
**Implemented**: 12 test cases
**Added Tests**:
- `test_reject_single_dot_traversal` - Ensures .. anywhere in path is rejected
- `test_nested_specs_path` - Validates nested specs directory paths
- Split `test_is_safe_path_helper` into safe/unsafe variants

### Validation Results

#### Type Checking
```bash
cd app/py/agentenv-api && uv run mypy src/agentenv_api/routers/workbench.py
# ✅ Success: no issues found in 1 source file
```

#### Linting
```bash
uv run ruff check app/py/agentenv-api/src/agentenv_api/routers/workbench.py
uv run ruff check app/py/agentenv-api/tests/test_workbench.py
# ✅ All checks passed!
```

#### Formatting
```bash
uv run ruff format app/py/agentenv-api/src/agentenv_api/routers/workbench.py
uv run ruff format app/py/agentenv-api/tests/test_workbench.py
# ✅ 2 files left unchanged
```

#### Unit Tests
```bash
cd app/py/agentenv-api && uv run pytest tests/test_workbench.py::TestPathValidation -v
# ✅ 12 passed in 0.25s
```

#### Regression Tests
```bash
cd app/py/agentenv-api && uv run pytest tests/test_health.py tests/test_main.py -v
# ✅ 13 passed in 0.32s
```

### Success Criteria Checklist
- [x] `workbench.py` router module created with all imports
- [x] Five Pydantic models defined (DirectoryEntry, DirectoryListing, FileContent, WorkbenchDirectory, WorkbenchRoot)
- [x] Pydantic models include examples in `model_config` (Pydantic v2 syntax)
- [x] `validate_safe_path()` function implemented with comprehensive security checks
- [x] `is_safe_path()` helper function implemented
- [x] Test suite created with 12 security test cases (exceeds 9+ requirement)
- [x] All path validation tests pass (12/12)
- [x] Type checking passes with strict mypy (0 errors)
- [x] Linting passes with ruff (0 violations)
- [x] Code formatted according to project standards (120-char lines)
- [x] No regressions in existing tests (13/13 pass)

### Security Testing Coverage
All attack vectors tested and blocked:
- ✅ Absolute paths (`/etc/passwd`)
- ✅ Parent directory traversal (`../../../etc/passwd`)
- ✅ Hidden traversal (`.claude/../../../etc/passwd`)
- ✅ Mid-path traversal (`specs/../.claude/file`)
- ✅ Disallowed directories (`app/py/secrets.py`)
- ✅ Whitelist validation (only `.claude` and `specs` allowed)

### Technical Highlights
- **Modern Python**: Used 3.11+ syntax (`str | None`, `list[Type]`)
- **Type Safety**: 100% type coverage with strict mypy
- **Code Quality**: Zero linting violations with comprehensive ruff rules
- **Security First**: All security utilities tested before endpoint implementation
- **Pydantic v2**: Properly adapted to current codebase version

### Lessons Learned
1. **Check Framework Versions Early**: The Pydantic v1 vs v2 syntax required immediate adaptation
2. **Respect Linting Rules**: Our rules are not suggestions - @staticmethod is required when appropriate
3. **Enhanced Docstrings**: Google-style with proper sections is non-negotiable
4. **Test Coverage**: 12 tests vs 9+ spec ensures comprehensive security validation

### Next Steps
Ready to proceed with **Phase 2: Backend API Endpoints** which will:
- Implement three REST endpoints using these models
- Add comprehensive error handling (404, 403, 400)
- Create integration tests with TestClient
- Achieve 100% endpoint test coverage
