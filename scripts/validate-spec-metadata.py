#!/usr/bin/env python3
"""Validate spec metadata in YAML frontmatter.

Checks that all specs have valid metadata conforming to SPEC-METADATA-SPEC.md.
Reports missing fields, invalid values, and validation errors.
"""

import logging
import sys
from datetime import UTC, datetime
from pathlib import Path

import frontmatter
import yaml

# Project root directory
PROJECT_ROOT = Path(__file__).parent.parent

# Specs directory
SPECS_DIR = PROJECT_ROOT / "specs"

# Valid values for enum fields
VALID_SPEC_TYPES = ["feature-spec", "defect-spec", "chore-spec", "spike-spec"]
VALID_SPEC_STATUSES = ["draft", "ready", "in-progress", "completed", "archived"]

# Required fields for spec metadata
REQUIRED_FIELDS = [
    "title",
    "description",
    "type",
    "tags",
    "category",
    "subcategory",
    "version",
    "last_updated",
    "status",
    "dependencies",
    "phases",
]

# Minimum recommended tags for discoverability
MIN_RECOMMENDED_TAGS = 3

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(message)s")
logger = logging.getLogger(__name__)


def validate_iso_date(date_str: str) -> bool:
    """Validate ISO date format (YYYY-MM-DD).

    Args:
        date_str: Date string to validate

    Returns:
        True if valid ISO date format, False otherwise

    """
    try:
        datetime.strptime(date_str, "%Y-%m-%d").replace(tzinfo=UTC)
    except (ValueError, TypeError):
        return False

    return True


def validate_title_prefix(title: str, spec_type: str) -> bool:
    """Validate title starts with appropriate prefix for spec type.

    Args:
        title: Title string to validate
        spec_type: Type of spec

    Returns:
        True if title has correct prefix, False otherwise

    """
    prefixes = {
        "feature-spec": "Feature:",
        "defect-spec": "Defect:",
        "chore-spec": "Chore:",
        "spike-spec": "Spike:",
    }
    expected_prefix = prefixes.get(spec_type)
    if not expected_prefix:
        return True  # Unknown type, skip prefix check
    return title.startswith(expected_prefix)


def validate_dependency_paths(file_path: Path, dependencies: list[str]) -> list[dict[str, str]]:
    """Validate dependency paths exist and are accessible.

    Args:
        file_path: Path to the spec file
        dependencies: List of dependency paths

    Returns:
        List of broken dependencies with details

    """
    broken = []

    for dep_path in dependencies:
        # Resolve relative to specs directory or project root
        if dep_path.startswith((".claude/", "specs/")):
            resolved = PROJECT_ROOT / dep_path
        else:
            # Relative to current file
            resolved = (file_path.parent / dep_path).resolve()

        # Check if path exists
        if not resolved.exists():
            broken.append({
                "dependency": dep_path,
                "error": "File not found",
                "resolved": str(resolved.relative_to(PROJECT_ROOT)),
            })
        elif not resolved.is_file():
            broken.append({
                "dependency": dep_path,
                "error": "Path is a directory, not a file",
                "resolved": str(resolved.relative_to(PROJECT_ROOT)),
            })

    return broken


def check_required_fields(metadata: dict, rel_path: str) -> list[dict[str, str]]:
    """Check for missing required fields.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file

    Returns:
        List of errors for missing fields

    """
    return [
        {
            "file": rel_path,
            "field": field,
            "error": f"Missing required field: {field}",
            "severity": "error",
        }
        for field in REQUIRED_FIELDS
        if field not in metadata
    ]


def validate_type_field(metadata: dict, rel_path: str) -> list[dict[str, str]]:
    """Validate type field.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file

    Returns:
        List of errors for type field

    """
    if "type" not in metadata:
        return []

    if metadata["type"] not in VALID_SPEC_TYPES:
        return [
            {
                "file": rel_path,
                "field": "type",
                "error": f"Invalid type '{metadata['type']}'. Must be one of: {', '.join(VALID_SPEC_TYPES)}",
                "severity": "error",
            }
        ]
    return []


def validate_status_field(metadata: dict, rel_path: str) -> list[dict[str, str]]:
    """Validate status field.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file

    Returns:
        List of errors for status field

    """
    if "status" not in metadata:
        return []

    if metadata["status"] not in VALID_SPEC_STATUSES:
        valid_statuses = ", ".join(VALID_SPEC_STATUSES)
        return [
            {
                "file": rel_path,
                "field": "status",
                "error": f"Invalid status '{metadata['status']}'. Must be one of: {valid_statuses}",
                "severity": "error",
            }
        ]
    return []


def validate_date_field(metadata: dict, rel_path: str) -> list[dict[str, str]]:
    """Validate last_updated date field.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file

    Returns:
        List of errors for date field

    """
    if "last_updated" not in metadata:
        return []

    if not validate_iso_date(metadata["last_updated"]):
        return [
            {
                "file": rel_path,
                "field": "last_updated",
                "error": f"Invalid date format '{metadata['last_updated']}'. Must be YYYY-MM-DD",
                "severity": "error",
            }
        ]
    return []


def validate_title_field(metadata: dict, rel_path: str) -> list[dict[str, str]]:
    """Validate title field prefix.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file

    Returns:
        List of warnings for title field

    """
    if "title" not in metadata or "type" not in metadata:
        return []

    if not validate_title_prefix(metadata["title"], metadata["type"]):
        prefix_map = {
            "feature-spec": "Feature:",
            "defect-spec": "Defect:",
            "chore-spec": "Chore:",
            "spike-spec": "Spike:",
        }
        expected_prefix = prefix_map.get(metadata["type"])
        return [
            {
                "file": rel_path,
                "field": "title",
                "error": f"Title should start with '{expected_prefix}'",
                "severity": "warning",
            }
        ]
    return []


def validate_tags_field(metadata: dict, rel_path: str) -> list[dict[str, str]]:
    """Validate tags field.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file

    Returns:
        List of errors/warnings for tags field

    """
    if "tags" not in metadata:
        return []

    errors = []
    if not isinstance(metadata["tags"], list):
        errors.append({
            "file": rel_path,
            "field": "tags",
            "error": "Tags must be an array",
            "severity": "error",
        })
    elif len(metadata["tags"]) == 0:
        errors.append({
            "file": rel_path,
            "field": "tags",
            "error": "Tags array is empty (recommended to have at least 3-10 tags)",
            "severity": "warning",
        })
    elif len(metadata["tags"]) < MIN_RECOMMENDED_TAGS:
        tag_count = len(metadata["tags"])
        errors.append({
            "file": rel_path,
            "field": "tags",
            "error": f"Only {tag_count} tags (recommended 3-10 for better discoverability)",
            "severity": "info",
        })

    return errors


def validate_dependencies_field(metadata: dict, rel_path: str, file_path: Path) -> list[dict[str, str]]:
    """Validate dependencies field.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file
        file_path: Full path to the file

    Returns:
        List of errors for dependencies field

    """
    if "dependencies" not in metadata:
        return []

    errors = []
    if not isinstance(metadata["dependencies"], list):
        errors.append({
            "file": rel_path,
            "field": "dependencies",
            "error": "Dependencies must be an array",
            "severity": "error",
        })
    else:
        # Check if dependency files exist
        broken_deps = validate_dependency_paths(file_path, metadata["dependencies"])
        errors.extend([
            {
                "file": rel_path,
                "field": "dependencies",
                "error": f"{broken['dependency']}: {broken['error']} (resolved to {broken['resolved']})",
                "severity": "error",
            }
            for broken in broken_deps
        ])

    return errors


def validate_phases_field(metadata: dict, rel_path: str) -> list[dict[str, str]]:
    """Validate phases field.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file

    Returns:
        List of errors for phases field

    """
    if "phases" not in metadata:
        return []

    if not isinstance(metadata["phases"], int) or metadata["phases"] < 1:
        return [
            {
                "file": rel_path,
                "field": "phases",
                "error": f"Phases must be a positive integer (got {metadata['phases']})",
                "severity": "error",
            }
        ]
    return []


def validate_description_field(metadata: dict, rel_path: str) -> list[dict[str, str]]:
    """Validate description field is not empty.

    Args:
        metadata: Metadata dictionary
        rel_path: Relative path of the file

    Returns:
        List of warnings for description field

    """
    if "description" not in metadata:
        return []

    if not metadata["description"] or not metadata["description"].strip():
        return [
            {
                "file": rel_path,
                "field": "description",
                "error": "Description is empty",
                "severity": "warning",
            }
        ]
    return []


def validate_spec_metadata(file_path: Path) -> list[dict[str, str]]:
    """Validate metadata in a spec file.

    Args:
        file_path: Path to the spec file

    Returns:
        List of validation errors with severity levels

    """
    errors = []
    rel_path = str(file_path.relative_to(PROJECT_ROOT))

    try:
        # Parse frontmatter
        with file_path.open(encoding="utf-8") as f:
            content = f.read()

        # Check if file has frontmatter
        if not content.startswith("---"):
            return [
                {
                    "file": rel_path,
                    "field": "frontmatter",
                    "error": "Missing YAML frontmatter block",
                    "severity": "error",
                }
            ]

        post = frontmatter.load(file_path)
        metadata = post.metadata

        # Validate all fields
        errors.extend(check_required_fields(metadata, rel_path))
        errors.extend(validate_type_field(metadata, rel_path))
        errors.extend(validate_status_field(metadata, rel_path))
        errors.extend(validate_date_field(metadata, rel_path))
        errors.extend(validate_title_field(metadata, rel_path))
        errors.extend(validate_tags_field(metadata, rel_path))
        errors.extend(validate_dependencies_field(metadata, rel_path, file_path))
        errors.extend(validate_phases_field(metadata, rel_path))
        errors.extend(validate_description_field(metadata, rel_path))

    except yaml.YAMLError as e:
        errors.append({
            "file": rel_path,
            "field": "yaml",
            "error": f"Invalid YAML syntax: {e!s}",
            "severity": "error",
        })
    except OSError as e:
        errors.append({
            "file": rel_path,
            "field": "parse",
            "error": f"Parse error: {e!s}",
            "severity": "error",
        })

    return errors


def print_errors_by_severity(errors_by_severity: dict[str, list[dict[str, str]]]) -> None:
    """Print errors grouped by severity.

    Args:
        errors_by_severity: Dictionary mapping severity to list of errors

    """
    # Print errors
    if errors_by_severity["error"]:
        logger.error("❌ Found %d errors:\n", len(errors_by_severity["error"]))
        for error in errors_by_severity["error"]:
            logger.error("  File: %s", error["file"])
            logger.error("  Field: %s", error["field"])
            logger.error("  Error: %s", error["error"])
            logger.error("")

    # Print warnings
    if errors_by_severity["warning"]:
        logger.warning("⚠️  Found %d warnings:\n", len(errors_by_severity["warning"]))
        for warning in errors_by_severity["warning"]:
            logger.warning("  File: %s", warning["file"])
            logger.warning("  Field: %s", warning["field"])
            logger.warning("  Warning: %s", warning["error"])
            logger.warning("")

    # Print info
    if errors_by_severity["info"]:
        logger.info("ℹ️  Found %d suggestions:\n", len(errors_by_severity["info"]))
        for info in errors_by_severity["info"]:
            logger.info("  File: %s", info["file"])
            logger.info("  Field: %s", info["field"])
            logger.info("  Info: %s", info["error"])
            logger.info("")


def main() -> int:
    """Execute metadata validation for all spec files.

    Returns:
        Exit code (0 for success, 1 if errors found)

    """
    logger.info("🔍 Validating spec metadata...")

    # Find all spec markdown files
    if not SPECS_DIR.exists():
        logger.error("Specs directory not found: %s", SPECS_DIR)
        return 1

    spec_files = list(SPECS_DIR.rglob("*.md"))

    # Validate each spec
    all_errors = []
    error_count = 0
    warning_count = 0
    info_count = 0

    for file_path in sorted(spec_files):
        errors = validate_spec_metadata(file_path)
        all_errors.extend(errors)

        for error in errors:
            if error["severity"] == "error":
                error_count += 1
            elif error["severity"] == "warning":
                warning_count += 1
            elif error["severity"] == "info":
                info_count += 1

    # Report results
    if not all_errors:
        logger.info("✅ All spec metadata is valid!")
        logger.info("\nTotal specs checked: %d", len(spec_files))
        return 0

    # Group errors by severity
    errors_by_severity: dict[str, list[dict[str, str]]] = {
        "error": [],
        "warning": [],
        "info": [],
    }
    for error in all_errors:
        errors_by_severity[error["severity"]].append(error)

    # Print all errors
    print_errors_by_severity(errors_by_severity)

    # Summary
    logger.info("Total specs checked: %d", len(spec_files))
    logger.info("Errors: %d", error_count)
    logger.info("Warnings: %d", warning_count)
    logger.info("Info: %d", info_count)

    # Return non-zero exit code if errors found
    return 1 if error_count > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
