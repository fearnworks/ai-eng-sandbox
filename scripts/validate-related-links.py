#!/usr/bin/env python3
"""Validate related document links in markdown frontmatter.

Checks that all links in the 'related' field of YAML frontmatter
resolve to actual files and don't have path traversal issues.
"""

import logging
import sys
from pathlib import Path

import frontmatter
import yaml

# Project root directory
PROJECT_ROOT = Path(__file__).parent.parent

# Valid root directories for links
VALID_ROOTS = [".claude", "specs"]

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(message)s")
logger = logging.getLogger(__name__)


def find_markdown_files() -> list[Path]:
    """Find all markdown files in valid directories.

    Returns:
        List of Path objects for all markdown files found

    """
    files = []
    for root in VALID_ROOTS:
        root_path = PROJECT_ROOT / root
        if root_path.exists():
            files.extend(root_path.rglob("*.md"))
    return files


def resolve_relative_path(current_file: Path, relative_path: str) -> Path | None:
    """Resolve a relative path to an absolute path.

    Mirrors the TypeScript logic in MetadataCard.tsx (corrected version).

    Args:
        current_file: Path to the current file
        relative_path: Relative path string to resolve

    Returns:
        Resolved Path object or None if invalid

    """
    # Check if already absolute
    if relative_path.startswith((".claude/", "specs/")):
        return PROJECT_ROOT / relative_path

    # Get current file's directory
    current_dir = current_file.parent

    # Resolve relative path (handles ../ and ./ automatically with pathlib)
    try:
        resolved = (current_dir / relative_path).resolve()

        # Check if resolved path is within PROJECT_ROOT
        resolved_str = str(resolved)
        project_root_str = str(PROJECT_ROOT.resolve())
        if not resolved_str.startswith(project_root_str):
            return None  # Path traversal detected

    except OSError:
        return None

    return resolved


def validate_file_links(file_path: Path) -> list[dict[str, str]]:
    """Validate all related links in a markdown file.

    Args:
        file_path: Path to the markdown file to validate

    Returns:
        List of broken links with details

    """
    broken_links = []

    try:
        # Parse frontmatter
        with Path(file_path).open(encoding="utf-8") as f:
            post = frontmatter.load(f)

        # Extract related field
        related = post.metadata.get("related", [])
        if not related:
            return []

        # Validate each link
        for related_path in related:
            resolved = resolve_relative_path(file_path, related_path)

            if resolved is None:
                broken_links.append({
                    "source": str(file_path.relative_to(PROJECT_ROOT)),
                    "link": related_path,
                    "error": "Invalid path or path traversal detected",
                })
            elif not resolved.exists():
                broken_links.append({
                    "source": str(file_path.relative_to(PROJECT_ROOT)),
                    "link": related_path,
                    "resolved": str(resolved.relative_to(PROJECT_ROOT)),
                    "error": "File not found",
                })
            elif not resolved.is_file():
                broken_links.append({
                    "source": str(file_path.relative_to(PROJECT_ROOT)),
                    "link": related_path,
                    "resolved": str(resolved.relative_to(PROJECT_ROOT)),
                    "error": "Path is a directory, not a file",
                })

    except yaml.YAMLError:
        # Invalid YAML, skip
        logger.debug("Invalid YAML in %s", file_path)
    except OSError as e:
        broken_links.append({
            "source": str(file_path.relative_to(PROJECT_ROOT)),
            "link": "N/A",
            "error": f"Parse error: {e!s}",
        })

    return broken_links


def main() -> int:
    """Execute link validation for all markdown files.

    Returns:
        Exit code (0 for success, 1 for broken links found)

    """
    logger.info("🔍 Validating related document links...")

    # Find all markdown files
    markdown_files = find_markdown_files()
    logger.info("Found %d markdown files\n", len(markdown_files))

    # Validate links
    all_broken_links = []
    total_links = 0

    for file_path in markdown_files:
        broken = validate_file_links(file_path)
        all_broken_links.extend(broken)

        # Count total links for statistics
        try:
            with Path(file_path).open(encoding="utf-8") as f:
                post = frontmatter.load(f)
                total_links += len(post.metadata.get("related", []))
        except (OSError, yaml.YAMLError):
            logger.debug("Could not count links in %s", file_path)

    # Report results
    if not all_broken_links:
        logger.info("✅ All related links are valid!")
        logger.info("\nTotal links checked: %d", total_links)
        return 0

    logger.error("❌ Found %d broken links:\n", len(all_broken_links))
    for broken in all_broken_links:
        logger.error("  Source: %s", broken["source"])
        logger.error("  Link: %s", broken["link"])
        if "resolved" in broken:
            logger.error("  Resolved to: %s", broken["resolved"])
        logger.error("  Error: %s", broken["error"])
        logger.error("")

    logger.info("Total links checked: %d", total_links)
    logger.info("Broken links: %d (%.1f%%)", len(all_broken_links), len(all_broken_links) / total_links * 100)

    return 1


if __name__ == "__main__":
    sys.exit(main())
