"""Filesystem access tools for workbench agent.

This module provides Pydantic AI tools that enable agents to read, list, and search
files within the mounted workbench directories (.claude and specs). All file access
is validated to prevent path traversal attacks and limit access to whitelisted directories.

Security:
    - Path validation prevents directory traversal (../) attacks
    - Only .claude/ and specs/ directories are accessible
    - Read-only access via Docker volume mounts
    - File size limits prevent memory exhaustion (1MB max)
    - Binary files are rejected to avoid encoding errors
"""

from __future__ import annotations

import logging
import os
from datetime import UTC, datetime
from pathlib import Path
from typing import Annotated

from pydantic import Field

logger = logging.getLogger(__name__)

# Workbench configuration
WORKBENCH_BASE_PATH = os.getenv("WORKBENCH_BASE_PATH", "/app/workbench")
ALLOWED_DIRECTORIES = [".claude", "specs"]
MAX_FILE_SIZE = 1024 * 1024  # 1MB


class PathValidationError(ValueError):
    """Raised when a path fails validation checks."""


def _validate_workbench_path(path_str: str) -> Path:
    """Validate path is safe and within allowed workbench directories.

    Prevents directory traversal attacks (../, ../../, etc.), blocks absolute paths
    outside workbench, and validates against ALLOWED_DIRECTORIES whitelist.

    Args:
        path_str: Path string to validate (relative to workbench root)

    Returns:
        Resolved Path object if valid

    Raises:
        PathValidationError: If path contains invalid characters, traversal attempts,
            or is outside allowed directories

    Examples:
        >>> _validate_workbench_path(".claude/README.md")
        PosixPath('/app/workbench/.claude/README.md')

        >>> _validate_workbench_path("../etc/passwd")
        Traceback (most recent call last):
        ...
        PathValidationError: Directory traversal is not allowed

    """
    # Normalize empty path
    if not path_str or path_str == ".":
        path_str = ""

    # Reject absolute paths
    if path_str.startswith("/"):
        msg = "Absolute paths are not allowed. Use paths relative to workbench root."
        raise PathValidationError(msg)

    # Check for directory traversal attempts
    if ".." in path_str:
        msg = "Directory traversal is not allowed. Path cannot contain '..'."
        raise PathValidationError(msg)

    # Build full path
    base_path = Path(WORKBENCH_BASE_PATH)
    full_path = (base_path / path_str).resolve()

    # Verify path is within workbench base
    try:
        full_path.relative_to(base_path)
    except ValueError as exc:
        msg = f"Access denied: path '{path_str}' is outside workbench directory"
        raise PathValidationError(msg) from exc

    # Verify path starts with allowed directory
    if path_str:  # Allow empty path for root listing
        parts = Path(path_str).parts
        if not parts:
            msg = f"Path must start with one of: {', '.join(ALLOWED_DIRECTORIES)}"
            raise PathValidationError(msg)

        first_component = parts[0]
        if first_component not in ALLOWED_DIRECTORIES:
            msg = f"Access denied: only {', '.join(ALLOWED_DIRECTORIES)} directories are accessible"
            raise PathValidationError(msg)

    return full_path


def _list_root_directories() -> str:
    """List root workbench directories.

    Returns:
        Formatted string with available directories and file counts.

    """
    base_path = Path(WORKBENCH_BASE_PATH)
    entries = []
    for dir_name in ALLOWED_DIRECTORIES:
        dir_path = base_path / dir_name
        if dir_path.exists() and dir_path.is_dir():
            try:
                file_count = sum(1 for _ in dir_path.rglob("*") if _.is_file())
                entries.append(f"📁 {dir_name}/ ({file_count} files)")
            except OSError:
                entries.append(f"📁 {dir_name}/")

    if not entries:
        return "No workbench directories found. Expected .claude and specs directories."

    result = "Available workbench directories:\n" + "\n".join(entries)
    logger.info("Listed workbench root directories", extra={"count": len(entries)})
    return result


def _format_directory_entry(item: Path, base_path: Path) -> str | None:
    """Format a single directory entry for listing.

    Args:
        item: Path object for the file or directory to format.
        base_path: Workbench base path for creating relative paths.

    Returns:
        Formatted string with entry details, or None if entry cannot be accessed.

    """
    try:
        stat = item.stat()
        relative_path = str(item.relative_to(base_path))

        if item.is_dir():
            return f"📁 {item.name}/ - {relative_path}"

        size_kb = stat.st_size / 1024
        modified = datetime.fromtimestamp(stat.st_mtime, tz=UTC).strftime("%Y-%m-%d %H:%M")
        return f"📄 {item.name} ({size_kb:.1f}KB, {modified}) - {relative_path}"
    except OSError:
        return None


def list_workbench_files(
    directory: Annotated[
        str, Field(description="Directory path relative to workbench root (e.g., '.claude', 'specs')")
    ] = "",
    pattern: Annotated[
        str | None, Field(description="Optional glob pattern to filter files (e.g., '*.md', '**/*.json')")
    ] = None,
) -> str:
    """List files and directories in the workbench.

    Returns a formatted list of files and subdirectories within the specified path.
    Useful for discovering available documentation, references, and specifications.

    Args:
        directory: Directory path relative to workbench root. Defaults to root listing.
        pattern: Optional glob pattern for filtering results.

    Returns:
        Formatted string with directory entries including names, types, sizes, and paths.
        Returns error message if path is invalid or directory cannot be accessed.

    Examples:
        Agent usage:
        - list_workbench_files() - List root directories (.claude, specs)
        - list_workbench_files(directory=".claude") - List .claude contents
        - list_workbench_files(directory=".claude/references", pattern="*.md") - Find markdown files

    """
    try:
        if not directory or directory == ".":
            return _list_root_directories()

        full_path = _validate_workbench_path(directory)

        if not full_path.exists():
            msg = f"Directory not found: {directory}"
            logger.warning(msg, extra={"directory": directory})
            return f"Error: {msg}"

        if not full_path.is_dir():
            msg = f"Path is not a directory: {directory}"
            logger.warning(msg, extra={"directory": directory})
            return f"Error: {msg}"

        base_path = Path(WORKBENCH_BASE_PATH)
        items = sorted(full_path.iterdir(), key=lambda x: (not x.is_dir(), x.name))
        entries = []

        for item in items:
            if pattern and not item.match(pattern):
                continue
            entry = _format_directory_entry(item, base_path)
            if entry:
                entries.append(entry)

        if not entries:
            result = f"Directory is empty: {directory}"
            if pattern:
                result += f" (filtered by pattern: {pattern})"
            logger.info("Empty directory listing", extra={"directory": directory, "pattern": pattern})
            return result

        result = f"Contents of {directory}:\n" + "\n".join(entries)
        logger.info(
            "Listed directory contents",
            extra={"directory": directory, "count": len(entries), "pattern": pattern},
        )
        return result

    except PathValidationError as e:
        msg = f"Path validation error: {e}"
        logger.warning(msg, extra={"directory": directory})
        return f"Error: {msg}"
    except OSError as e:
        msg = f"Failed to read directory: {e}"
        logger.exception(msg, extra={"directory": directory})
        return f"Error: {msg}"


def read_workbench_file(
    file_path: Annotated[str, Field(description="File path relative to workbench root (e.g., '.claude/README.md')")]
) -> str:
    """Read contents of a workbench file.

    Returns the complete text contents of the specified file. Useful for reading
    documentation, specifications, reference materials, and configuration files.

    Args:
        file_path: File path relative to workbench root.

    Returns:
        File contents as a string. Returns error message if file is invalid,
        too large, binary, or cannot be accessed.

    Examples:
        Agent usage:
        - read_workbench_file(file_path=".claude/README.md") - Read README
        - read_workbench_file(file_path="specs/feature-spec.md") - Read specification
        - read_workbench_file(file_path=".claude/CLAUDE.md") - Read workspace instructions

    """
    try:
        # Validate required parameter
        if not file_path:
            msg = "file_path parameter is required"
            logger.warning(msg)
            return f"Error: {msg}"

        # Validate path
        full_path = _validate_workbench_path(file_path)

        # Check if file exists
        if not full_path.exists():
            msg = f"File not found: {file_path}"
            logger.warning(msg, extra={"file_path": file_path})
            return f"Error: {msg}"

        # Check if path is a file
        if not full_path.is_file():
            msg = f"Path is not a file: {file_path}"
            logger.warning(msg, extra={"file_path": file_path})
            return f"Error: {msg}"

        # Check file size
        file_size = full_path.stat().st_size
        if file_size > MAX_FILE_SIZE:
            msg = f"File too large: {file_size / 1024 / 1024:.1f}MB (max {MAX_FILE_SIZE / 1024 / 1024:.0f}MB)"
            logger.warning(msg, extra={"file_path": file_path, "size": file_size})
            return f"Error: {msg}"

        # Read file contents
        try:
            content = full_path.read_text(encoding="utf-8")
            logger.info(
                "Read file successfully",
                extra={"file_path": file_path, "size": file_size, "lines": content.count("\n")},
            )
            return content
        except UnicodeDecodeError as e:
            msg = f"File is not a valid UTF-8 text file: {e}"
            logger.warning(msg, extra={"file_path": file_path})
            return f"Error: {msg}"

    except PathValidationError as e:
        msg = f"Path validation error: {e}"
        logger.warning(msg, extra={"file_path": file_path})
        return f"Error: {msg}"
    except OSError as e:
        msg = f"Failed to read file: {e}"
        logger.exception(msg, extra={"file_path": file_path})
        return f"Error: {msg}"


MAX_DISPLAY_LINE_LENGTH = 100


def _truncate_match_line(line: str, query_lower: str) -> str:
    """Truncate long matching line with context around query.

    Args:
        line: The matching line from file content.
        query_lower: Lowercase version of the search query for positioning.

    Returns:
        Truncated line with ellipsis if too long, otherwise original line.

    """
    display_line = line.strip()
    if len(display_line) <= MAX_DISPLAY_LINE_LENGTH:
        return display_line

    pos = display_line.lower().find(query_lower)
    start = max(0, pos - 40)
    end = min(len(display_line), pos + 60)
    return "..." + display_line[start:end] + "..."


def _search_file_for_query(
    file_path: Path, base_path: Path, query_lower: str, limit: int, current_results: int
) -> list[str]:
    """Search a single file for query matches.

    Args:
        file_path: Path to file to search.
        base_path: Workbench base path for creating relative paths.
        query_lower: Lowercase search query.
        limit: Maximum total results allowed.
        current_results: Number of results already found.

    Returns:
        List of formatted match strings with file path, line number, and content.

    """
    results = []
    try:
        content = file_path.read_text(encoding="utf-8")
        lines = content.splitlines()

        for line_num, line in enumerate(lines, start=1):
            if query_lower in line.lower():
                relative_path = str(file_path.relative_to(base_path))
                display_line = _truncate_match_line(line, query_lower)
                results.append(f"{relative_path}:{line_num} | {display_line}")

                if len(results) + current_results >= limit:
                    break
    except (UnicodeDecodeError, OSError):
        pass

    return results


def search_workbench_files(
    query: Annotated[str, Field(description="Search term or phrase to find in file contents")],
    file_type: Annotated[str | None, Field(description="Optional file extension filter (e.g., 'md', 'json')")] = None,
    limit: Annotated[int, Field(description="Maximum number of results to return", ge=1, le=50)] = 10,
) -> str:
    """Search for text across workbench files.

    Performs case-insensitive text search across all files in .claude and specs
    directories. Returns matching lines with file paths and line numbers.

    Args:
        query: Search term or phrase to find.
        file_type: Optional file extension filter (without dot).
        limit: Maximum number of results to return (1-50).

    Returns:
        Formatted string with search results showing file paths, line numbers,
        and matching content. Returns error message if search fails.

    Examples:
        Agent usage:
        - search_workbench_files(query="authentication") - Find all mentions
        - search_workbench_files(query="FastAPI", file_type="md") - Search markdown docs
        - search_workbench_files(query="OPENAI_API_KEY", limit=5) - Find API key references

    """
    try:
        if not query.strip():
            msg = "query parameter is required and cannot be empty"
            logger.warning(msg)
            return f"Error: {msg}"

        base_path = Path(WORKBENCH_BASE_PATH)
        results: list[str] = []
        files_searched = 0
        query_lower = query.lower()

        for dir_name in ALLOWED_DIRECTORIES:
            dir_path = base_path / dir_name
            if not dir_path.exists():
                continue

            for file_path in dir_path.rglob("*"):
                if not file_path.is_file():
                    continue

                if file_type and not file_path.suffix.endswith(file_type.lstrip(".")):
                    continue

                try:
                    if file_path.stat().st_size > MAX_FILE_SIZE:
                        continue
                except OSError:
                    continue

                files_searched += 1
                file_results = _search_file_for_query(file_path, base_path, query_lower, limit, len(results))
                results.extend(file_results)

                if len(results) >= limit:
                    break

            if len(results) >= limit:
                break

        if not results:
            msg = f"No matches found for '{query}'"
            if file_type:
                msg += f" in *.{file_type} files"
            logger.info(msg, extra={"query": query, "file_type": file_type, "files_searched": files_searched})
            return msg

        result_text = f"Found {len(results)} match(es) for '{query}' (searched {files_searched} files):\n\n"
        result_text += "\n".join(results)

        if len(results) >= limit:
            result_text += f"\n\n(Limited to {limit} results. Use higher limit to see more.)"

        logger.info(
            "Search completed",
            extra={
                "query": query,
                "file_type": file_type,
                "results": len(results),
                "files_searched": files_searched,
            },
        )
        return result_text

    except Exception as e:
        msg = f"Search failed: {e}"
        logger.exception(msg, extra={"query": query})
        return f"Error: {msg}"
