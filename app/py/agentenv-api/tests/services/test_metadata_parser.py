"""Unit tests for metadata parser module.

Comprehensive tests for YAML frontmatter parsing, validation, and file extraction.
Tests cover happy paths, error cases, and edge cases to ensure >80% coverage.
"""

from pathlib import Path
from tempfile import NamedTemporaryFile

import pytest
from agentenv_api.models.search import CommandMetadata, ReferenceMetadata, SpecMetadata
from agentenv_api.services.metadata_parser import (
    detect_metadata_type,
    extract_file_metadata,
    parse_frontmatter,
    validate_metadata,
)


# Test fixtures for reusable test data
@pytest.fixture
def valid_metadata_dict() -> dict:
    """Complete valid metadata dictionary matching METADATA-SPEC.md."""
    return {
        "title": "Test Document",
        "description": "Test description for unit testing",
        "type": "model-spec",
        "tags": ["test", "unit", "metadata"],
        "category": "testing",
        "subcategory": "unit",
        "version": "1.0",
        "last_updated": "2025-01-15",
        "status": "stable",
        "sources": [{"name": "Test Source", "url": "https://example.com"}],
        "related": ["path/to/related.md"],
        "author": "Test Author",
        "contributors": ["Contributor 1", "Contributor 2"],
    }


@pytest.fixture
def valid_markdown_content() -> str:
    """Complete markdown with valid frontmatter."""
    return """---
title: "Test Document"
description: "Test description for unit testing"
type: "model-spec"
tags: ["test", "unit", "metadata"]
category: "testing"
subcategory: "unit"
version: "1.0"
last_updated: "2025-01-15"
status: "stable"
sources:
  - name: "Test Source"
    url: "https://example.com"
related: ["path/to/related.md"]
author: "Test Author"
contributors: ["Contributor 1", "Contributor 2"]
---

# Test Content

This is the markdown content.
"""


@pytest.fixture
def partial_metadata_markdown() -> str:
    """Markdown with incomplete frontmatter (missing required fields)."""
    return """---
title: "Partial Document"
description: "Missing some fields"
type: "concept-guide"
---

# Content
"""


@pytest.fixture
def invalid_yaml_markdown() -> str:
    """Markdown with malformed YAML."""
    return """---
title: "Bad YAML"
description: [this is not: valid yaml
type: "model-spec
---

# Content
"""


@pytest.fixture
def markdown_without_frontmatter() -> str:
    """Plain markdown without any frontmatter."""
    return """# Regular Markdown

This file has no frontmatter block.

Just regular markdown content.
"""


@pytest.fixture
def empty_frontmatter_markdown() -> str:
    """Markdown with empty frontmatter block."""
    return """---
---

# Content
"""


# Tests for parse_frontmatter()
class TestParseFrontmatter:
    """Test YAML frontmatter parsing functionality."""

    @staticmethod
    def test_parse_valid_frontmatter(valid_markdown_content: str) -> None:
        """Parse complete valid frontmatter successfully."""
        metadata = parse_frontmatter(valid_markdown_content)

        assert metadata is not None
        assert metadata["title"] == "Test Document"
        assert metadata["description"] == "Test description for unit testing"
        assert metadata["type"] == "model-spec"
        assert "test" in metadata["tags"]
        assert metadata["category"] == "testing"
        assert metadata["status"] == "stable"

    @staticmethod
    def test_parse_partial_frontmatter(partial_metadata_markdown: str) -> None:
        """Parse partial frontmatter (extract what exists)."""
        metadata = parse_frontmatter(partial_metadata_markdown)

        assert metadata is not None
        assert metadata["title"] == "Partial Document"
        assert metadata["description"] == "Missing some fields"
        assert metadata["type"] == "concept-guide"
        # Missing fields simply won't be in the dict
        assert "category" not in metadata

    @staticmethod
    def test_parse_invalid_yaml(invalid_yaml_markdown: str) -> None:
        """Return None for malformed YAML."""
        metadata = parse_frontmatter(invalid_yaml_markdown)

        assert metadata is None

    @staticmethod
    def test_parse_missing_frontmatter(markdown_without_frontmatter: str) -> None:
        """Return None when no frontmatter present."""
        metadata = parse_frontmatter(markdown_without_frontmatter)

        assert metadata is None

    @staticmethod
    def test_parse_empty_frontmatter(empty_frontmatter_markdown: str) -> None:
        """Return None for empty frontmatter block."""
        metadata = parse_frontmatter(empty_frontmatter_markdown)

        # Empty frontmatter returns None (no metadata)
        assert metadata is None


# Tests for validate_metadata()
class TestValidateMetadata:
    """Test metadata validation against FileMetadata model."""

    @staticmethod
    def test_validate_complete_metadata(valid_metadata_dict: dict) -> None:
        """Validate complete metadata successfully."""
        file_metadata = validate_metadata(valid_metadata_dict)

        assert file_metadata is not None
        assert isinstance(file_metadata, ReferenceMetadata)
        assert file_metadata.title == "Test Document"
        assert file_metadata.type == "model-spec"
        assert file_metadata.status == "stable"
        assert len(file_metadata.tags) == 3
        assert len(file_metadata.sources) == 1
        assert file_metadata.sources[0].name == "Test Source"

    @staticmethod
    def test_validate_required_fields() -> None:
        """Validation fails when required fields missing."""
        incomplete_metadata = {
            "title": "Incomplete",
            "description": "Missing many fields",
            # Missing: type, tags, category, etc.
        }

        file_metadata = validate_metadata(incomplete_metadata)

        assert file_metadata is None

    @staticmethod
    def test_validate_type_enum() -> None:
        """Validate type field against allowed enum values."""
        # Valid type
        valid = {
            "title": "Test",
            "description": "Test",
            "type": "deployment-guide",  # Valid enum value
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-01-15",
            "status": "stable",
            "sources": [],
            "related": [],
            "author": "Test",
            "contributors": [],
        }

        file_metadata = validate_metadata(valid)
        assert file_metadata is not None
        assert file_metadata.type == "deployment-guide"

        # Invalid type
        invalid = valid.copy()
        invalid["type"] = "invalid-type"

        file_metadata_invalid = validate_metadata(invalid)
        assert file_metadata_invalid is None

    @staticmethod
    def test_validate_status_enum() -> None:
        """Validate status field against allowed enum values."""
        base = {
            "title": "Test",
            "description": "Test",
            "type": "model-spec",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-01-15",
            "sources": [],
            "related": [],
            "author": "Test",
            "contributors": [],
        }

        # Valid statuses
        for status in ["draft", "review", "stable", "deprecated", "archived"]:
            valid = base.copy()
            valid["status"] = status
            file_metadata = validate_metadata(valid)
            assert file_metadata is not None
            assert file_metadata.status == status

        # Invalid status
        invalid = base.copy()
        invalid["status"] = "invalid-status"
        file_metadata_invalid = validate_metadata(invalid)
        assert file_metadata_invalid is None

    @staticmethod
    def test_validate_date_format() -> None:
        """Validate last_updated accepts ISO date format."""
        base = {
            "title": "Test",
            "description": "Test",
            "type": "model-spec",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "status": "stable",
            "sources": [],
            "related": [],
            "author": "Test",
            "contributors": [],
        }

        # Valid ISO date format
        valid = base.copy()
        valid["last_updated"] = "2025-01-15"
        file_metadata = validate_metadata(valid)
        assert file_metadata is not None
        assert file_metadata.last_updated == "2025-01-15"

        # Note: Pydantic accepts strings, so invalid dates might pass
        # as strings. For stricter validation, add custom validator.
        # For now, testing that valid format is accepted.

    @staticmethod
    def test_validate_invalid_metadata() -> None:
        """Return None for completely invalid metadata structure."""
        invalid = {"random": "data", "not": "matching", "schema": True}

        file_metadata = validate_metadata(invalid)

        assert file_metadata is None

    @staticmethod
    def test_validate_empty_arrays() -> None:
        """Validate metadata with empty arrays for tags/contributors."""
        metadata = {
            "title": "Test",
            "description": "Test",
            "type": "model-spec",
            "tags": [],  # Empty array
            "category": "test",
            "subcategory": "none",
            "version": "1.0",
            "last_updated": "2025-01-15",
            "status": "stable",
            "sources": [],  # Empty array
            "related": [],  # Empty array
            "author": "unknown",
            "contributors": [],  # Empty array
        }

        file_metadata = validate_metadata(metadata)

        assert file_metadata is not None
        assert len(file_metadata.tags) == 0
        assert len(file_metadata.sources) == 0
        assert len(file_metadata.contributors) == 0


# Tests for extract_file_metadata()
class TestExtractFileMetadata:
    """Test complete file metadata extraction workflow."""

    @staticmethod
    def test_extract_from_valid_file(valid_markdown_content: str) -> None:
        """Extract metadata from file successfully."""
        with NamedTemporaryFile(mode="w", suffix=".md", delete=False) as tmp:
            tmp.write(valid_markdown_content)
            tmp_path = Path(tmp.name)

        try:
            file_metadata = extract_file_metadata(tmp_path)

            assert file_metadata is not None
            assert isinstance(file_metadata, ReferenceMetadata)
            assert file_metadata.title == "Test Document"
            assert file_metadata.type == "model-spec"
            assert file_metadata.category == "testing"
        finally:
            tmp_path.unlink()

    @staticmethod
    def test_extract_from_file_without_metadata(markdown_without_frontmatter: str) -> None:
        """Return None for files without metadata."""
        with NamedTemporaryFile(mode="w", suffix=".md", delete=False) as tmp:
            tmp.write(markdown_without_frontmatter)
            tmp_path = Path(tmp.name)

        try:
            file_metadata = extract_file_metadata(tmp_path)

            assert file_metadata is None
        finally:
            tmp_path.unlink()

    @staticmethod
    def test_extract_from_nonexistent_file(tmp_path: Path) -> None:
        """Handle missing file gracefully."""
        nonexistent_path = tmp_path / "nonexistent_file_12345.md"

        file_metadata = extract_file_metadata(nonexistent_path)

        assert file_metadata is None

    @staticmethod
    def test_extract_from_non_utf8_file() -> None:
        """Handle encoding errors gracefully."""
        # Create file with non-UTF-8 encoding
        with NamedTemporaryFile(mode="wb", suffix=".md", delete=False) as tmp:
            # Write some invalid UTF-8 bytes
            tmp.write(b"\xff\xfe---\ntitle: test\n---")
            tmp_path = Path(tmp.name)

        try:
            file_metadata = extract_file_metadata(tmp_path)

            # Should return None due to encoding error
            assert file_metadata is None
        finally:
            tmp_path.unlink()


# Edge case tests
class TestEdgeCases:
    """Test edge cases and special scenarios."""

    @staticmethod
    def test_metadata_with_special_characters() -> None:
        """Handle special characters in metadata values."""
        content = """---
title: "Test: with colon & ampersand"
description: "Special chars: @#$%^&*()"
type: "model-spec"
tags: ["test", "special-chars"]
category: "testing"
subcategory: "edge-cases"
version: "1.0"
last_updated: "2025-01-15"
status: "stable"
sources: []
related: []
author: "Test Author"
contributors: []
---

# Content
"""
        metadata = parse_frontmatter(content)

        assert metadata is not None
        assert "colon & ampersand" in metadata["title"]
        assert "@#$%^&*()" in metadata["description"]

        file_metadata = validate_metadata(metadata)
        assert file_metadata is not None

    @staticmethod
    def test_metadata_with_multiline_description() -> None:
        """Handle multiline YAML values."""
        content = """---
title: "Multiline Test"
description: |
  This is a multiline
  description that spans
  multiple lines
type: "concept-guide"
tags: ["multiline"]
category: "test"
subcategory: "test"
version: "1.0"
last_updated: "2025-01-15"
status: "draft"
sources: []
related: []
author: "Test"
contributors: []
---

# Content
"""
        metadata = parse_frontmatter(content)

        assert metadata is not None
        assert "multiline" in metadata["description"]
        assert "multiple lines" in metadata["description"]

    @staticmethod
    def test_metadata_with_missing_closing_delimiter() -> None:
        """Handle incomplete frontmatter block gracefully."""
        content = """---
title: "Incomplete"
description: "Missing closing delimiter"
type: "model-spec"

# Content starts without closing ---
"""
        # Depending on frontmatter library behavior, this might parse
        # or might fail. Test that we handle it gracefully.
        metadata = parse_frontmatter(content)

        # Either parses successfully or returns None
        # Both are acceptable (graceful handling)
        if metadata is not None:
            assert "title" in metadata

    @staticmethod
    def test_all_document_types() -> None:
        """Validate all allowed document type enum values."""
        valid_types = [
            "model-spec",
            "api-reference",
            "config-reference",
            "deployment-guide",
            "standard-spec",
            "concept-guide",
            "pattern-reference",
            "tool-reference",
            "framework-guide",
            "integration-guide",
            "meta",
        ]

        base = {
            "title": "Test",
            "description": "Test",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-01-15",
            "status": "stable",
            "sources": [],
            "related": [],
            "author": "Test",
            "contributors": [],
        }

        for doc_type in valid_types:
            metadata = base.copy()
            metadata["type"] = doc_type
            file_metadata = validate_metadata(metadata)
            assert file_metadata is not None, f"Failed to validate type: {doc_type}"
            assert file_metadata.type == doc_type


# Test fixtures for spec metadata
@pytest.fixture
def valid_spec_metadata_dict() -> dict:
    """Complete valid spec metadata dictionary matching SPEC-METADATA-SPEC.md."""
    return {
        "title": "Feature: Test Feature",
        "description": "Test feature spec for unit testing",
        "type": "feature-spec",
        "tags": ["test", "feature", "spec"],
        "category": "testing",
        "subcategory": "unit",
        "version": "1.0",
        "last_updated": "2025-11-03",
        "status": "completed",
        "dependencies": ["dep1.md", "dep2.md"],
        "phases": 3,
    }


@pytest.fixture
def valid_command_metadata_dict() -> dict:
    """Complete valid command metadata dictionary matching COMMAND-METADATA-SPEC.md."""
    return {
        "title": "Test Command",
        "description": "Test command for unit testing",
        "type": "command",
        "tags": ["test", "command"],
        "category": "testing",
        "subcategory": "unit",
        "version": "1.0",
        "last_updated": "2025-11-03",
        "status": "stable",
        "allowed_tools": ["Bash", "Read", "Write"],
        "requires_args": True,
        "argument_hint": "[arg1] [optional-arg2]",
        "usage_examples": ["/test-command arg1", "/test-command arg1 arg2"],
    }


# Tests for detect_metadata_type()
class TestDetectMetadataType:
    """Test metadata type detection logic."""

    @staticmethod
    def test_detect_reference_types() -> None:
        """Detect reference metadata types correctly."""
        reference_types = [
            "model-spec",
            "api-reference",
            "config-reference",
            "deployment-guide",
            "standard-spec",
            "concept-guide",
            "pattern-reference",
            "tool-reference",
            "framework-guide",
            "integration-guide",
            "meta",
        ]

        for ref_type in reference_types:
            metadata = {"type": ref_type}
            detected_type = detect_metadata_type(metadata)
            assert detected_type == "reference", f"Failed to detect {ref_type} as reference"

    @staticmethod
    def test_detect_spec_types() -> None:
        """Detect spec metadata types correctly."""
        spec_types = ["feature-spec", "defect-spec", "chore-spec", "spike-spec"]

        for spec_type in spec_types:
            metadata = {"type": spec_type}
            detected_type = detect_metadata_type(metadata)
            assert detected_type == "spec", f"Failed to detect {spec_type} as spec"

    @staticmethod
    def test_detect_command_type() -> None:
        """Detect command metadata type correctly."""
        metadata = {"type": "command"}
        detected_type = detect_metadata_type(metadata)
        assert detected_type == "command"

    @staticmethod
    def test_detect_unknown_type() -> None:
        """Detect unknown metadata type."""
        metadata = {"type": "unknown-type"}
        detected_type = detect_metadata_type(metadata)
        assert detected_type == "unknown"

    @staticmethod
    def test_detect_missing_type() -> None:
        """Handle missing type field."""
        metadata = {"title": "No type field"}
        detected_type = detect_metadata_type(metadata)
        assert detected_type == "unknown"

    @staticmethod
    def test_detect_non_string_type() -> None:
        """Handle non-string type field."""
        metadata = {"type": 123}
        detected_type = detect_metadata_type(metadata)
        assert detected_type == "unknown"


# Tests for spec metadata validation
class TestSpecMetadataValidation:
    """Test spec metadata validation."""

    @staticmethod
    def test_validate_feature_spec(valid_spec_metadata_dict: dict) -> None:
        """Validate feature-spec metadata successfully."""
        file_metadata = validate_metadata(valid_spec_metadata_dict)

        assert file_metadata is not None
        assert isinstance(file_metadata, SpecMetadata)
        assert file_metadata.title == "Feature: Test Feature"
        assert file_metadata.type == "feature-spec"
        assert file_metadata.status == "completed"
        assert file_metadata.dependencies == ["dep1.md", "dep2.md"]
        assert file_metadata.phases == 3

    @staticmethod
    def test_validate_all_spec_types() -> None:
        """Validate all spec type enum values."""
        spec_types = ["feature-spec", "defect-spec", "chore-spec", "spike-spec"]

        base = {
            "title": "Test Spec",
            "description": "Test",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "draft",
            "dependencies": [],
            "phases": 1,
        }

        for spec_type in spec_types:
            metadata = base.copy()
            metadata["type"] = spec_type
            file_metadata = validate_metadata(metadata)
            assert file_metadata is not None, f"Failed to validate spec type: {spec_type}"
            assert isinstance(file_metadata, SpecMetadata)
            assert file_metadata.type == spec_type

    @staticmethod
    def test_validate_spec_status_enum() -> None:
        """Validate spec status field against allowed enum values."""
        base = {
            "title": "Test",
            "description": "Test",
            "type": "feature-spec",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "dependencies": [],
            "phases": 1,
        }

        # Valid statuses for specs
        for status in ["draft", "ready", "in-progress", "completed", "archived"]:
            metadata = base.copy()
            metadata["status"] = status
            file_metadata = validate_metadata(metadata)
            assert file_metadata is not None
            assert isinstance(file_metadata, SpecMetadata)
            assert file_metadata.status == status

        # Invalid status
        invalid = base.copy()
        invalid["status"] = "invalid-status"
        file_metadata = validate_metadata(invalid)
        assert file_metadata is None

    @staticmethod
    def test_validate_spec_with_empty_dependencies() -> None:
        """Validate spec with empty dependencies array."""
        metadata = {
            "title": "Test",
            "description": "Test",
            "type": "feature-spec",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "draft",
            "dependencies": [],
            "phases": 1,
        }

        file_metadata = validate_metadata(metadata)
        assert file_metadata is not None
        assert isinstance(file_metadata, SpecMetadata)
        assert file_metadata.dependencies == []

    @staticmethod
    def test_validate_spec_phases_minimum() -> None:
        """Validate phases field has minimum value of 1."""
        base = {
            "title": "Test",
            "description": "Test",
            "type": "feature-spec",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "draft",
            "dependencies": [],
        }

        valid = base.copy()
        valid["phases"] = 1
        file_metadata = validate_metadata(valid)
        assert file_metadata is not None
        assert isinstance(file_metadata, SpecMetadata)

        invalid = base.copy()
        invalid["phases"] = 0
        file_metadata = validate_metadata(invalid)
        assert file_metadata is None


# Tests for command metadata validation
class TestCommandMetadataValidation:
    """Test command metadata validation."""

    @staticmethod
    def test_validate_command(valid_command_metadata_dict: dict) -> None:
        """Validate command metadata successfully."""
        file_metadata = validate_metadata(valid_command_metadata_dict)

        assert file_metadata is not None
        assert isinstance(file_metadata, CommandMetadata)
        assert file_metadata.title == "Test Command"
        assert file_metadata.type == "command"
        assert file_metadata.status == "stable"
        assert file_metadata.allowed_tools == ["Bash", "Read", "Write"]
        assert file_metadata.requires_args is True
        assert file_metadata.argument_hint == "[arg1] [optional-arg2]"
        assert len(file_metadata.usage_examples) == 2

    @staticmethod
    def test_validate_command_status_enum() -> None:
        """Validate command status field against allowed enum values."""
        base = {
            "title": "Test",
            "description": "Test",
            "type": "command",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "allowed_tools": [],
            "requires_args": False,
            "usage_examples": [],
        }

        # Valid statuses for commands
        for status in ["draft", "stable", "deprecated", "archived"]:
            metadata = base.copy()
            metadata["status"] = status
            file_metadata = validate_metadata(metadata)
            assert file_metadata is not None
            assert isinstance(file_metadata, CommandMetadata)
            assert file_metadata.status == status

        # Invalid status
        invalid = base.copy()
        invalid["status"] = "invalid-status"
        file_metadata = validate_metadata(invalid)
        assert file_metadata is None

    @staticmethod
    def test_validate_command_requires_args_boolean() -> None:
        """Validate requires_args is boolean."""
        base = {
            "title": "Test",
            "description": "Test",
            "type": "command",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "stable",
            "allowed_tools": [],
            "usage_examples": [],
        }

        true_case = base.copy()
        true_case["requires_args"] = True
        file_metadata = validate_metadata(true_case)
        assert file_metadata is not None
        assert isinstance(file_metadata, CommandMetadata)
        assert file_metadata.requires_args is True

        false_case = base.copy()
        false_case["requires_args"] = False
        file_metadata = validate_metadata(false_case)
        assert file_metadata is not None
        assert isinstance(file_metadata, CommandMetadata)
        assert file_metadata.requires_args is False

    @staticmethod
    def test_validate_command_optional_argument_hint() -> None:
        """Validate argument_hint is optional."""
        base = {
            "title": "Test",
            "description": "Test",
            "type": "command",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "stable",
            "allowed_tools": [],
            "requires_args": False,
            "usage_examples": [],
        }

        # Without argument_hint
        metadata = base.copy()
        file_metadata = validate_metadata(metadata)
        assert file_metadata is not None
        assert isinstance(file_metadata, CommandMetadata)
        assert file_metadata.argument_hint is None

        # With argument_hint
        with_hint = base.copy()
        with_hint["argument_hint"] = "[topic]"
        file_metadata = validate_metadata(with_hint)
        assert file_metadata is not None
        assert isinstance(file_metadata, CommandMetadata)
        assert file_metadata.argument_hint == "[topic]"

    @staticmethod
    def test_validate_command_with_empty_tools() -> None:
        """Validate command with empty allowed_tools array."""
        metadata = {
            "title": "Test",
            "description": "Test",
            "type": "command",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "stable",
            "allowed_tools": [],
            "requires_args": False,
            "usage_examples": [],
        }

        file_metadata = validate_metadata(metadata)
        assert file_metadata is not None
        assert isinstance(file_metadata, CommandMetadata)
        assert file_metadata.allowed_tools == []


# Integration tests for all metadata types
class TestMetadataTypeIntegration:
    """Integration tests for all metadata types together."""

    @staticmethod
    def test_validate_returns_correct_type() -> None:
        """Ensure validate_metadata returns the correct metadata type instance."""
        # Reference metadata
        ref_metadata = {
            "title": "Test",
            "description": "Test",
            "type": "model-spec",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "stable",
            "sources": [],
            "related": [],
            "author": "Test",
            "contributors": [],
        }
        result = validate_metadata(ref_metadata)
        assert result is not None
        assert isinstance(result, ReferenceMetadata)

        # Spec metadata
        spec_metadata = {
            "title": "Test",
            "description": "Test",
            "type": "feature-spec",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "draft",
            "dependencies": [],
            "phases": 1,
        }
        result = validate_metadata(spec_metadata)
        assert result is not None
        assert isinstance(result, SpecMetadata)

        # Command metadata
        cmd_metadata = {
            "title": "Test",
            "description": "Test",
            "type": "command",
            "tags": [],
            "category": "test",
            "subcategory": "test",
            "version": "1.0",
            "last_updated": "2025-11-03",
            "status": "stable",
            "allowed_tools": [],
            "requires_args": False,
            "usage_examples": [],
        }
        result = validate_metadata(cmd_metadata)
        assert result is not None
        assert isinstance(result, CommandMetadata)
