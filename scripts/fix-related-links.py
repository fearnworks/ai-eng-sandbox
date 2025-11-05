#!/usr/bin/env python3
"""Fix broken related document links in markdown frontmatter.

This script fixes common patterns of broken links:
1. Links like "arize/file.md" when "file.md" is in the same directory
2. Links like "pydantic-ai/file.md" when "file.md" is in the same directory
3. Other simple patterns
"""

import logging
import sys
from pathlib import Path

import frontmatter

PROJECT_ROOT = Path(__file__).parent.parent

# Configure logging to output to console
logging.basicConfig(level=logging.INFO, format="%(message)s")
logger = logging.getLogger(__name__)


def fix_link(source_file: Path, link: str) -> str:
    """Fix a broken link based on common patterns.

    Args:
        source_file: Path to the source markdown file
        link: The link to potentially fix

    Returns:
        The fixed link or the original if no fix is needed

    """
    # Pattern 1: "dirname/file.md" where dirname is the current directory name
    current_dir_name = source_file.parent.name
    if link.startswith(f"{current_dir_name}/"):
        # Remove the redundant directory prefix
        return link.split("/", 1)[1]

    # Pattern 2: Links with subdirectory that matches a pattern in path
    # For example: "sbom/cyclonedx_1_6.md" from .claude/references/sbom/
    # should be just "cyclonedx_1_6.md"
    parts = link.split("/")
    parts_with_subdirectory = 2
    if len(parts) == parts_with_subdirectory:
        dirname, filename = parts
        # Check if current directory or parent contains this dirname
        if any(p.name == dirname for p in source_file.parents):
            return filename

    return link


def fix_file_links(file_path: Path) -> tuple[bool, list[tuple[str, str]]]:
    """Fix links in a markdown file.

    Args:
        file_path: Path to the markdown file to fix

    Returns:
        Tuple of (changed, list of (old_link, new_link) pairs)

    """
    try:
        with Path(file_path).open(encoding="utf-8") as f:
            post = frontmatter.load(f)

        related = post.metadata.get("related", [])
        if not related:
            return False, []

        # Fix each link
        fixes = []
        new_related = []
        changed = False

        for link in related:
            fixed = fix_link(file_path, link)
            new_related.append(fixed)
            if fixed != link:
                fixes.append((link, fixed))
                changed = True

        if not changed:
            return False, []

        # Update metadata
        post.metadata["related"] = new_related

        # Write back
        with Path(file_path).open("w", encoding="utf-8") as f:
            f.write(frontmatter.dumps(post))

    except OSError:
        logger.exception("Error processing %s", file_path)
        return False, []

    return changed, fixes


def main() -> int:
    """Execute the link fixing process for all markdown files.

    Returns:
        Exit code (0 for success, 1 for errors found)

    """
    logger.info("🔧 Fixing related document links...")

    # Find all markdown files
    files = []
    for root in [".claude", "specs"]:
        root_path = PROJECT_ROOT / root
        if root_path.exists():
            files.extend(root_path.rglob("*.md"))

    logger.info("Checking %d markdown files\n", len(files))

    total_fixes = 0
    fixed_files = []

    for file_path in files:
        changed, fixes = fix_file_links(file_path)
        if changed:
            fixed_files.append(file_path)
            rel_path = file_path.relative_to(PROJECT_ROOT)
            logger.info("✓ Fixed %s:", rel_path)
            for old, new in fixes:
                logger.info("    %s → %s", old, new)
                total_fixes += 1
            logger.info("")

    if total_fixes == 0:
        logger.info("✅ No automatic fixes applied")
        return 0

    logger.info("✅ Fixed %d links in %d files", total_fixes, len(fixed_files))
    return 0


if __name__ == "__main__":
    sys.exit(main())
