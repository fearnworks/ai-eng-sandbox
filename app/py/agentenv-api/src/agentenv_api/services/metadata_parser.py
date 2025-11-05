"""Metadata parser for extracting YAML frontmatter from markdown files.

This module provides utilities to parse and validate YAML frontmatter from
markdown files according to the METADATA-SPEC.md, SPEC-METADATA-SPEC.md, and
COMMAND-METADATA-SPEC.md specifications. All functions handle errors gracefully
by returning None rather than raising exceptions.
"""

import logging
from pathlib import Path
from typing import Literal, cast

import frontmatter  # type: ignore[import-untyped]
import yaml
from pydantic import ValidationError

from agentenv_api.models.search import (
    CommandMetadata,
    FileMetadata,
    ReferenceMetadata,
    SpecMetadata,
)

logger = logging.getLogger(__name__)

# Type literals for metadata type detection
REFERENCE_TYPES = {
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
}
SPEC_TYPES = {"feature-spec", "defect-spec", "chore-spec", "spike-spec"}
COMMAND_TYPE = "command"


def parse_frontmatter(content: str) -> dict[str, str | list[str] | list[dict[str, str]]] | None:
    """Parse YAML frontmatter from markdown content.

    Extracts metadata from the YAML frontmatter block at the beginning of
    markdown files. Handles both --- and +++ delimiters.

    Args:
        content: The complete markdown file content as a string.

    Returns:
        Dictionary containing the parsed metadata, or None if:
        - No frontmatter block is present
        - YAML parsing fails
        - Frontmatter is empty

    Examples:
        >>> content = '''---
        ... title: "Example"
        ... description: "Test"
        ... ---
        ... # Content
        ... '''
        >>> metadata = parse_frontmatter(content)
        >>> metadata['title']
        'Example'

    """
    try:
        post = frontmatter.loads(content)

        # Return None if no metadata found
        if not post.metadata:
            return None

        # Cast to expected type for mypy
        return cast("dict[str, str | list[str] | list[dict[str, str]]]", post.metadata)

    except yaml.YAMLError as e:
        logger.warning("YAML parsing error: %s", e)
        return None


def detect_metadata_type(
    metadata: dict[str, str | list[str] | list[dict[str, str]]],
) -> Literal["reference", "spec", "command", "unknown"]:
    """Detect metadata type based on the 'type' field.

    Determines which metadata schema to use based on the document type field.

    Args:
        metadata: Raw metadata dictionary parsed from YAML frontmatter.

    Returns:
        The detected metadata type: "reference", "spec", "command", or "unknown".

    Examples:
        >>> metadata = {"type": "model-spec", ...}
        >>> detect_metadata_type(metadata)
        'reference'

        >>> metadata = {"type": "feature-spec", ...}
        >>> detect_metadata_type(metadata)
        'spec'

        >>> metadata = {"type": "command", ...}
        >>> detect_metadata_type(metadata)
        'command'

    """
    doc_type = metadata.get("type")

    if not isinstance(doc_type, str):
        return "unknown"

    if doc_type in REFERENCE_TYPES:
        return "reference"
    if doc_type in SPEC_TYPES:
        return "spec"
    if doc_type == COMMAND_TYPE:
        return "command"
    return "unknown"


def validate_metadata(metadata: dict[str, str | list[str] | list[dict[str, str]]]) -> FileMetadata | None:
    """Validate metadata dictionary against appropriate metadata model.

    Converts a raw metadata dictionary into a validated FileMetadata Pydantic
    model (ReferenceMetadata, SpecMetadata, or CommandMetadata). The appropriate
    model is selected based on type detection. All validation errors are logged
    and None is returned for invalid data.

    Args:
        metadata: Raw metadata dictionary parsed from YAML frontmatter.

    Returns:
        Validated FileMetadata instance (union of Reference/Spec/Command), or
        None if validation fails due to:
        - Missing required fields
        - Invalid enum values (type, status)
        - Invalid date format
        - Invalid field types
        - Unknown metadata type

    Examples:
        >>> metadata = {
        ...     "title": "Test",
        ...     "description": "Test doc",
        ...     "type": "model-spec",
        ...     # ... all required reference fields ...
        ... }
        >>> file_metadata = validate_metadata(metadata)
        >>> isinstance(file_metadata, ReferenceMetadata)
        True

        >>> metadata = {
        ...     "title": "Feature: Test",
        ...     "type": "feature-spec",
        ...     # ... all required spec fields ...
        ... }
        >>> file_metadata = validate_metadata(metadata)
        >>> isinstance(file_metadata, SpecMetadata)
        True

    """
    try:
        # Detect metadata type
        metadata_type = detect_metadata_type(metadata)

        # Validate based on detected type
        if metadata_type == "reference":
            return ReferenceMetadata(**metadata)  # type: ignore[arg-type]
        if metadata_type == "spec":
            return SpecMetadata(**metadata)  # type: ignore[arg-type]
        if metadata_type == "command":
            return CommandMetadata(**metadata)  # type: ignore[arg-type]

        # Unknown metadata type
        logger.warning("Unknown metadata type: %s", metadata.get("type"))

    except ValidationError as e:
        logger.warning("Metadata validation failed: %s", e)

    return None


def extract_file_metadata(file_path: Path) -> FileMetadata | None:
    """Extract and validate metadata from a markdown file.

    Reads a markdown file, parses its YAML frontmatter, and validates the
    metadata against the FileMetadata model. This is the main entry point
    for metadata extraction.

    Args:
        file_path: Path to the markdown file to process.

    Returns:
        Validated FileMetadata instance, or None if:
        - File doesn't exist or cannot be read
        - File encoding is not UTF-8
        - No frontmatter is present
        - Frontmatter is invalid or incomplete

    Examples:
        >>> from pathlib import Path
        >>> file_path = Path(".claude/references/models/example.md")
        >>> metadata = extract_file_metadata(file_path)
        >>> if metadata:
        ...     print(metadata.title)

    """
    try:
        content = file_path.read_text(encoding="utf-8")
    except FileNotFoundError:
        logger.warning("File not found: %s", file_path)
        return None
    except UnicodeDecodeError:
        logger.warning("UTF-8 decoding error for file: %s", file_path)
        return None
    except OSError as e:
        logger.warning("Error reading file %s: %s", file_path, e)
        return None

    # Parse frontmatter
    metadata_dict = parse_frontmatter(content)
    if metadata_dict is None:
        return None

    # Validate and return
    return validate_metadata(metadata_dict)
