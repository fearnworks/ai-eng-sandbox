"""Workbench files API endpoints for serving project documentation.

This module provides REST API endpoints to serve `.claude/` and `specs/` directories
as browsable documentation. It enables users and AI agents to programmatically
discover, browse, and retrieve project specifications, references, and configuration files.

Security:
    - Path validation prevents directory traversal attacks
    - Only `.claude` and `specs` directories are accessible
    - Read-only access via Docker volume mounts
"""

import mimetypes
import os
from datetime import UTC, datetime
from pathlib import Path
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from agentenv_api.models.search import FileMetadata, SearchResponse
from agentenv_api.services.metadata_parser import extract_file_metadata
from agentenv_api.services.search_index import SearchIndex

router = APIRouter()

# Allow configuration for testing (defaults to Docker path)
WORKBENCH_BASE_PATH = os.getenv("WORKBENCH_BASE_PATH", "/app/workbench")
ALLOWED_DIRECTORIES = [".claude", "specs"]


class SearchParams(BaseModel):
    """Search query parameters for workbench search endpoint."""

    q: str = Field(..., min_length=1, description="Search query")
    path: str = Field("", description="Limit search to directory")
    tag: str | None = Field(None, description="Filter by tag")
    category: str | None = Field(None, description="Filter by category")
    status: str | None = Field(None, description="Filter by status")
    file_type: str | None = Field(None, description="Filter by file type (md, json, yaml)")
    limit: int = Field(20, ge=1, le=100, description="Max results to return")
    offset: int = Field(0, ge=0, description="Pagination offset")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "q": "authentication",
                    "path": ".claude",
                    "tag": "api",
                    "limit": 10,
                    "offset": 0,
                }
            ]
        }
    )


# Module-level search index (injected at startup)
search_index: SearchIndex | None = None


def set_search_index(index: SearchIndex) -> None:
    """Set the search index instance (called from main.py on startup).

    Args:
        index: SearchIndex instance to use for search queries

    """
    global search_index
    search_index = index


def get_search_params(
    q: Annotated[str, Query(description="Search query", min_length=1)],
    path: Annotated[str, Query(description="Limit search to directory")] = "",
    tag: Annotated[str | None, Query(description="Filter by tag")] = None,
    category: Annotated[str | None, Query(description="Filter by category")] = None,
    status: Annotated[str | None, Query(description="Filter by status")] = None,
    file_type: Annotated[str | None, Query(description="Filter by file type (md, json, yaml)")] = None,
    limit: Annotated[int, Query(description="Max results to return", ge=1, le=100)] = 20,
    offset: Annotated[int, Query(description="Pagination offset", ge=0)] = 0,
) -> SearchParams:
    """Dependency function to construct SearchParams from query parameters.

    This dependency function accepts individual query parameters and constructs
    a validated SearchParams model. It enables proper OpenAPI documentation while
    avoiding linting errors for too many function arguments in the endpoint.

    Args:
        q: Search query string (minimum 1 character)
        path: Limit search to directory (e.g., ".claude" or "specs/archive")
        tag: Filter by metadata tag
        category: Filter by metadata category
        status: Filter by metadata status (draft, review, stable, deprecated, archived)
        file_type: Filter by file extension (md, json, yaml, toml)
        limit: Maximum results to return (1-100)
        offset: Pagination offset for infinite scroll

    Returns:
        SearchParams: Validated search parameters model

    """
    return SearchParams(
        q=q,
        path=path,
        tag=tag,
        category=category,
        status=status,
        file_type=file_type,
        limit=limit,
        offset=offset,
    )


class DirectoryEntry(BaseModel):
    """Represents a file or directory entry in the workbench."""

    name: str = Field(..., description="Name of the file or directory")
    path: str = Field(..., description="Relative path from workbench root")
    type: Literal["file", "directory"] = Field(..., description="Entry type")
    size: int | None = Field(None, description="File size in bytes (null for directories)")
    modified: str | None = Field(None, description="Last modified timestamp (ISO 8601)")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "name": "README.md",
                    "path": ".claude/README.md",
                    "type": "file",
                    "size": 1024,
                    "modified": "2025-01-01T00:00:00Z",
                }
            ]
        }
    )


class DirectoryListing(BaseModel):
    """Response model for directory browsing."""

    path: str = Field(..., description="Current directory path")
    entries: list[DirectoryEntry] = Field(..., description="List of directory entries")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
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
            ]
        }
    )


class FileContent(BaseModel):
    """Response model for file content retrieval."""

    path: str = Field(..., description="File path")
    content: str = Field(..., description="File contents as text")
    size: int = Field(..., description="File size in bytes")
    mime_type: str = Field(..., description="MIME type of the file")
    metadata: FileMetadata | None = Field(
        None,
        description="Parsed metadata from YAML frontmatter (markdown files only)",
    )

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "path": ".claude/README.md",
                    "content": "# AgentEnv Documentation\n\n...",
                    "size": 1024,
                    "mime_type": "text/markdown",
                    "metadata": None,
                }
            ]
        }
    )


class WorkbenchDirectory(BaseModel):
    """Metadata for a workbench directory."""

    name: str = Field(..., description="Directory name")
    path: str = Field(..., description="Relative path")
    file_count: int | None = Field(None, description="Number of files (recursive)")
    total_size: int | None = Field(None, description="Total size in bytes")


class WorkbenchRoot(BaseModel):
    """Response model for workbench root listing."""

    directories: list[WorkbenchDirectory] = Field(..., description="Available directories")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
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
            ]
        }
    )


def validate_safe_path(path_str: str) -> Path:
    """Validate path is safe and within allowed directories.

    Prevents directory traversal attacks (../, ../../, etc.), blocks absolute paths
    outside workbench, and validates against ALLOWED_DIRECTORIES whitelist.

    Args:
        path_str: Path string to validate

    Returns:
        Resolved Path object if valid

    Raises:
        HTTPException: 400 if path contains invalid characters or traversal attempts
        HTTPException: 403 if path is outside allowed directories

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
        ) from None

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
    except ValueError:
        return False
    else:
        return True


@router.get("/")
async def get_workbench_root() -> WorkbenchRoot:
    """Get list of available workbench directories.

    Returns the root-level directories (.claude, specs) with metadata including
    file counts and total sizes.

    Returns:
        WorkbenchRoot: List of available directories with metadata

    Raises:
        HTTPException: 500 if directories cannot be accessed

    """
    base_path = Path(WORKBENCH_BASE_PATH)
    directories = []

    for dir_name in ALLOWED_DIRECTORIES:
        dir_path = base_path / dir_name
        if not dir_path.exists():
            continue

        # Calculate file count and total size
        file_count = 0
        total_size = 0
        try:
            for item in dir_path.rglob("*"):
                if item.is_file():
                    file_count += 1
                    total_size += item.stat().st_size
        except OSError as e:
            raise HTTPException(
                status_code=500,
                detail=f"Failed to read directory {dir_name}: {str(e)}",
            ) from e

        directories.append(
            WorkbenchDirectory(
                name=dir_name,
                path=dir_name,
                file_count=file_count,
                total_size=total_size,
            )
        )

    return WorkbenchRoot(directories=directories)


@router.get("/browse")
async def browse_directory(
    path: Annotated[str, Query(description="Directory path to browse")] = "",
) -> DirectoryListing:
    """Browse contents of a workbench directory.

    List all files and subdirectories within the specified path. Returns metadata
    for each entry including size and modification time.

    Args:
        path: Directory path relative to workbench root (e.g., ".claude", "specs/archive")

    Returns:
        DirectoryListing: List of files and directories with metadata

    Raises:
        HTTPException: 400 if path is invalid or contains traversal attempts
        HTTPException: 403 if path is outside allowed directories
        HTTPException: 404 if directory does not exist
        HTTPException: 500 if directory cannot be read

    """
    # Validate path
    full_path = validate_safe_path(path)

    # Check if directory exists
    if not full_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Directory not found: {path}",
        )

    # Check if path is a directory
    if not full_path.is_dir():
        raise HTTPException(
            status_code=400,
            detail=f"Path is not a directory: {path}",
        )

    # Read directory contents
    entries = []
    try:
        for item in sorted(full_path.iterdir(), key=lambda x: (not x.is_dir(), x.name)):
            try:
                stat = item.stat()
                entry_type: Literal["file", "directory"] = "directory" if item.is_dir() else "file"

                # Build relative path from workbench root
                base_path = Path(WORKBENCH_BASE_PATH)
                relative_path = str(item.relative_to(base_path))

                entries.append(
                    DirectoryEntry(
                        name=item.name,
                        path=relative_path,
                        type=entry_type,
                        size=stat.st_size if item.is_file() else None,
                        modified=datetime.fromtimestamp(stat.st_mtime, tz=UTC).strftime("%Y-%m-%dT%H:%M:%SZ"),
                    )
                )
            except OSError:
                # Skip entries we can't stat (permissions, broken symlinks, etc.)
                continue
    except OSError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to read directory: {str(e)}",
        ) from e

    return DirectoryListing(path=path, entries=entries)


@router.get("/content")
async def get_file_content(
    path: Annotated[str, Query(description="File path to retrieve")],
) -> FileContent:
    """Retrieve contents of a workbench file.

    Returns the file contents as text along with metadata including size and MIME type.
    Only text-based files are supported.

    Args:
        path: File path relative to workbench root (e.g., ".claude/README.md")

    Returns:
        FileContent: File contents and metadata

    Raises:
        HTTPException: 400 if path is invalid, missing, or not a file
        HTTPException: 403 if path is outside allowed directories
        HTTPException: 404 if file does not exist
        HTTPException: 415 if file is not a text file
        HTTPException: 500 if file cannot be read

    """
    # Validate path
    if not path:
        raise HTTPException(
            status_code=400,
            detail="Path parameter is required",
        )

    full_path = validate_safe_path(path)

    # Check if file exists
    if not full_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"File not found: {path}",
        )

    # Check if path is a file
    if not full_path.is_file():
        raise HTTPException(
            status_code=400,
            detail=f"Path is not a file: {path}",
        )

    # Determine MIME type
    mime_type, _ = mimetypes.guess_type(str(full_path))
    if mime_type is None:
        mime_type = "text/plain"

    # Only allow text files
    if not mime_type.startswith("text/") and mime_type not in {
        "application/json",
        "application/xml",
        "application/yaml",
        "application/toml",
    }:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported media type: {mime_type}. Only text files are supported.",
        )

    # Read file contents
    try:
        content = full_path.read_text(encoding="utf-8")
        size = full_path.stat().st_size
    except UnicodeDecodeError as e:
        raise HTTPException(
            status_code=415,
            detail="File is not a valid UTF-8 text file",
        ) from e
    except OSError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to read file: {str(e)}",
        ) from e

    # Extract metadata for markdown files
    metadata = None
    if mime_type == "text/markdown":
        metadata = extract_file_metadata(full_path)

    return FileContent(
        path=path,
        content=content,
        size=size,
        mime_type=mime_type,
        metadata=metadata,
    )


@router.get("/search")
async def search_workbench(
    params: Annotated[SearchParams, Depends(get_search_params)],
) -> SearchResponse:
    """Search workbench files by content and metadata.

    Performs full-text search across .claude/ and specs/ directories with BM25
    relevance ranking. Supports metadata filtering, path scoping, and pagination.

    BM25 (Best Matching 25) is the industry-standard probabilistic ranking function
    that provides superior relevance scoring compared to TF-IDF through:
    - Length normalization: Prevents longer documents from dominating rankings
    - Term frequency saturation: Provides diminishing returns for repeated terms
    - Tunable parameters: k1=1.5 (saturation), b=0.75 (length normalization)

    Metadata boost scores:
    - Title match: +10.0
    - Tag match: +5.0
    - Description match: +3.0
    - Category match: +2.0

    Args:
        params: Search parameters injected via dependency injection, including:
            - q: Search query string (minimum 1 character)
            - path: Limit search to directory (e.g., ".claude" or "specs/archive")
            - tag: Filter by metadata tag
            - category: Filter by metadata category
            - status: Filter by metadata status (draft, review, stable, deprecated, archived)
            - file_type: Filter by file extension (md, json, yaml, toml)
            - limit: Maximum results to return (1-100)
            - offset: Pagination offset for infinite scroll

    Returns:
        SearchResponse with results, total count, query time, and pagination info

    Raises:
        HTTPException: With status 400 for invalid query or parameters,
            403 for paths outside allowed directories,
            or 500 if search index not initialized or search fails

    """
    if search_index is None:
        raise HTTPException(
            status_code=500,
            detail="Search index not initialized",
        )

    # Validate path if provided
    if params.path:
        validate_safe_path(params.path)

    # Build filters dict
    filters = {}
    if params.path:
        filters["path"] = params.path
    if params.tag:
        filters["tag"] = params.tag
    if params.category:
        filters["category"] = params.category
    if params.status:
        filters["status"] = params.status
    if params.file_type:
        filters["file_type"] = params.file_type

    # Execute search
    try:
        return search_index.search(
            query=params.q,
            filters=filters,
            limit=params.limit,
            offset=params.offset,
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Search failed: {str(e)}",
        ) from e
