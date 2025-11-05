---
title: "Feature: Workbench Files API"
description: "Original blueprint for exposing .claude and specs directories through FastAPI endpoints with secure browsing and Docker integration."
type: "feature-spec"
tags: ["workbench", "fastapi", "pydantic", "filesystem", "api", "docker", "observability"]
category: "workbench"
subcategory: "backend"
version: "1.0"
last_updated: "2025-11-02"
status: "archived"
dependencies: []
phases: 3
---
# Feature: Workbench Files API

## Feature Description
Add REST API endpoints to the agentenv-api service that expose the `.claude/` and `specs/` folders as browsable documentation. This enables users and AI agents to programmatically discover, browse, and retrieve project specifications, references, and configuration files through a structured API interface. The feature provides live access to files mounted as Docker volumes, allowing real-time reflection of changes during development.

## User Story
As a developer or AI agent
I want to programmatically browse and read project documentation, specs, and references through the API
So that I can understand project structure, access reference materials, and reason over specifications without direct filesystem access

## Problem Statement
Currently, the `.claude/` folder (containing references, commands, and configuration) and `specs/` folder (containing feature specifications and documentation) are only accessible via direct filesystem access. This limits the ability of:
- Remote agents and services to discover and access project documentation
- Web-based tools and UIs to browse project structure
- Automated tooling to analyze and validate project specifications
- Future features that need programmatic access to project metadata

## Solution Statement
Implement a new FastAPI router that provides REST endpoints to list directories and retrieve file contents from the `.claude/` and `specs/` folders. The solution uses Docker volume mounts for live file access, Pydantic models for type-safe responses, comprehensive path validation for security, and follows existing project patterns for observability and testing.

## Relevant Files

### Existing Files
- `app/py/agentenv-api/src/agentenv_api/main.py` - Main FastAPI application where we'll register the new router
  - Current pattern: Uses `app.include_router()` to add routers with prefix and tags
  - We'll add: `app.include_router(workbench.router, prefix="/workbench-files", tags=["workbench"])`

- `app/py/agentenv-api/src/agentenv_api/routers/health.py` - Reference pattern for router structure
  - Pattern to follow: Pydantic response models, async handlers, comprehensive docstrings
  - Type annotations and error handling patterns

- `docker-compose.yml` - Docker compose configuration for volume mounts
  - Current mounts: Source code directories for hot-reload
  - We'll add: `.claude/` and `specs/` directories as read-only volumes

- `app/py/agentenv-api/Dockerfile` - Container build configuration
  - May need updates if we need to create `/app/workbench/` directory structure

- `app/py/agentenv-api/tests/test_health.py` - Reference pattern for testing routers
  - Pattern to follow: TestClient usage, async tests, response validation
  - We'll follow similar structure for testing workbench endpoints

- `.claude/references/python/fastapi/fastapi-framework-guide.md` - FastAPI best practices
  - Path parameters with `:path` converter for file paths
  - Query parameters for optional filtering
  - Custom exception handling for error responses

### New Files

- `app/py/agentenv-api/src/agentenv_api/routers/workbench.py` - New router implementation
  - Will contain all workbench-related endpoints and business logic
  - Pydantic models for request/response validation
  - Path security validation to prevent directory traversal

- `app/py/agentenv-api/tests/test_workbench.py` - Comprehensive test suite
  - Unit tests for path validation and security
  - Integration tests for all endpoints
  - Edge case testing (symlinks, missing files, large files)

## Implementation Plan

### Phase 1: Foundation
Create the basic router structure with Pydantic models and security utilities:
- Define response models for directory listings and file content
- Implement path validation utilities to prevent directory traversal attacks
- Set up router with base configuration following project patterns

### Phase 2: Core Implementation
Implement the three main API endpoints:
- Root endpoint: List available workbench directories
- Browse endpoint: Recursive directory listing with metadata
- Content endpoint: Retrieve raw file contents with proper MIME types

### Phase 3: Integration
Integrate with existing infrastructure:
- Register router in main.py
- Add Docker volume mounts for live file access
- Configure proper error handling and observability
- Create comprehensive test suite

## Step by Step Tasks

### 1. Create Pydantic Models and Security Utilities
- Define `DirectoryEntry` model with name, path, type, size, modified timestamp
- Define `DirectoryListing` model with current path and list of entries
- Define `FileContent` model with path, content, size, mime_type
- Define `WorkbenchRoot` model listing available directories
- Implement `validate_safe_path()` utility to prevent directory traversal
- Implement `is_safe_path()` to check if path exists within allowed directories
- Add comprehensive type hints and docstrings

### 2. Implement Root Endpoint (`GET /workbench-files/`)
- Create async handler that returns available directories
- Return structured JSON with `.claude/` and `specs/` metadata
- Include directory statistics (file count, total size)
- Add comprehensive docstring and response model
- Handle errors gracefully with proper HTTP status codes

### 3. Implement Browse Endpoint (`GET /workbench-files/browse`)
- Create async handler with `path` query parameter (default: root)
- Validate path is within allowed directories (security)
- List directory contents with file/folder metadata
- Return structured JSON with entries array
- Support recursive flag to include subdirectories
- Handle missing directories with 404 responses
- Handle permission errors with 403 responses

### 4. Implement Content Endpoint (`GET /workbench-files/content`)
- Create async handler with `path` query parameter (required)
- Validate path points to a file (not directory)
- Read file contents asynchronously
- Detect MIME type based on file extension
- Return file content with proper content-type header
- Handle binary files appropriately
- Handle large files (consider size limits)
- Return 404 for missing files
- Return 400 for directories

### 5. Add Docker Volume Mounts
- Update `docker-compose.yml` agentenv-api service volumes
- Add `./.claude:/app/workbench/.claude:ro` mount
- Add `./specs:/app/workbench/specs:ro` mount
- Verify read-only (`:ro`) flag for security
- Test volume mounts work in development mode

### 6. Register Router in Main Application
- Import workbench router in `main.py`
- Add `app.include_router(workbench.router, prefix="/workbench-files", tags=["workbench"])`
- Verify router appears in OpenAPI schema
- Test endpoints via `/docs` Swagger UI

### 7. Create Comprehensive Test Suite
- Create `test_workbench.py` in tests directory
- Test root endpoint returns expected directories
- Test browse endpoint with valid paths
- Test browse endpoint with invalid paths (security)
- Test browse endpoint with missing directories (404)
- Test content endpoint with valid file paths
- Test content endpoint with invalid paths (security)
- Test content endpoint with missing files (404)
- Test content endpoint with directories (400)
- Test MIME type detection
- Test large file handling
- Use pytest fixtures for test data
- Follow existing test patterns with TestClient

### 8. Run Validation Commands
- Execute `cd app/py/agentenv-api && uv run pytest` - Verify all tests pass
- Execute `cd app/py/agentenv-api && uv run mypy src/` - Verify type checking passes
- Execute `uv run ruff check app/py/agentenv-api/` - Verify linting passes
- Execute `make format` - Format code consistently
- Execute `docker compose up -d agentenv-api` - Start service in Docker
- Execute `curl http://localhost:8000/workbench-files/` - Test root endpoint
- Execute `curl http://localhost:8000/workbench-files/browse?path=.claude` - Test browse
- Execute `curl http://localhost:8000/workbench-files/content?path=.claude/README.md` - Test content
- Verify live file changes reflect immediately via volume mounts
- Check `/docs` for proper API documentation

## Testing Strategy

### Unit Tests
- **Path Validation**: Test `validate_safe_path()` with various attack vectors
  - Path traversal attempts: `../../etc/passwd`, `./.ssh/id_rsa`
  - Absolute paths outside workbench: `/etc/passwd`, `~/secrets`
  - Symlink attacks (if applicable)
  - Valid relative paths within workbench

- **Model Validation**: Test Pydantic models serialize/deserialize correctly
  - DirectoryEntry with various file types
  - FileContent with different MIME types
  - Error responses match expected schema

### Integration Tests
- **Root Endpoint**: Returns correct directory list with metadata
- **Browse Endpoint**: Lists files and folders correctly
  - Empty directories
  - Nested directory structures
  - Files with various extensions
- **Content Endpoint**: Returns file contents correctly
  - Markdown files
  - JSON files
  - Binary files (images, PDFs)
  - Large files

### Edge Cases
- **Security**: Directory traversal attempts return 400/403
- **Missing Files**: Non-existent paths return 404
- **Permissions**: Unreadable files return 403
- **Large Files**: Files >10MB handled appropriately (stream or reject)
- **Special Characters**: Paths with spaces, unicode, special chars
- **Symlinks**: Followed symlinks stay within allowed directories
- **Binary Files**: Non-text files return proper MIME types
- **Empty Files**: Zero-byte files handled correctly
- **Concurrent Access**: Multiple simultaneous requests don't conflict

## Acceptance Criteria
- [ ] `GET /workbench-files/` returns list of available directories with metadata
- [ ] `GET /workbench-files/browse?path=.claude` returns directory contents
- [ ] `GET /workbench-files/content?path=.claude/README.md` returns file contents
- [ ] All endpoints have proper Pydantic response models
- [ ] Path traversal attempts are blocked with 400/403 responses
- [ ] Missing files return 404 with helpful error messages
- [ ] All endpoints appear in `/docs` Swagger UI with proper documentation
- [ ] Docker volume mounts work correctly with live file updates
- [ ] All existing tests continue to pass (zero regressions)
- [ ] New tests achieve >90% coverage of new code
- [ ] Type checking passes with strict mypy configuration
- [ ] Linting passes with ruff configuration
- [ ] API follows existing project patterns (async, observability, error handling)

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

```bash
# Run all tests with coverage
cd app/py/agentenv-api && uv run pytest --cov=agentenv_api --cov-report=term-missing

# Type checking
cd app/py/agentenv-api && uv run mypy src/

# Linting
uv run ruff check app/py/agentenv-api/

# Format check
make format-check

# Start services
docker compose up -d

# Wait for services to be healthy
sleep 10

# Test root endpoint
curl -s http://localhost:8000/workbench-files/ | python -m json.tool

# Test browse endpoint
curl -s "http://localhost:8000/workbench-files/browse?path=.claude" | python -m json.tool

# Test content endpoint
curl -s "http://localhost:8000/workbench-files/content?path=.claude/README.md"

# Test security - should fail
curl -s "http://localhost:8000/workbench-files/content?path=../../etc/passwd" | python -m json.tool

# Verify OpenAPI documentation
curl -s http://localhost:8000/openapi.json | python -m json.tool | grep workbench

# Check logs for errors
docker compose logs agentenv-api --tail=50
```

## Notes

### Dependencies
- No new dependencies required - all functionality uses Python stdlib and existing FastAPI features
- `pathlib.Path` for path manipulation
- `os.stat()` for file metadata
- `mimetypes` module for MIME type detection
- Consider `aiofiles` for async file I/O if needed (optional optimization)

### Security Considerations
- **Path Traversal**: All paths must be validated against allowed base directories
- **Read-Only Mounts**: Docker volumes must use `:ro` flag
- **File Size Limits**: Consider rejecting files >10MB to prevent memory issues
- **Rate Limiting**: Consider adding rate limiting for production deployments
- **Authentication**: Currently public, but designed for easy auth integration later

### Performance Considerations
- **Caching**: Consider caching directory listings for frequently accessed paths
- **Async I/O**: Use async file operations for large files
- **Streaming**: Consider streaming large files instead of loading into memory
- **Pagination**: Add pagination for directories with many files

### Future Enhancements
- **Search**: Full-text search across workbench files
- **Filtering**: Filter by file type, size, date modified
- **Compression**: Gzip compression for large responses
- **Caching Headers**: Add ETags and cache-control headers
- **WebSocket**: Real-time file change notifications
- **Write Operations**: Add endpoints to create/update/delete files (with auth)
- **Git Integration**: Show git status, blame, history for files
- **Syntax Highlighting**: Return HTML with syntax highlighting
- **Archive Downloads**: Download entire directories as ZIP files

### Related Files to Reference
- `.claude/references/python/fastapi/fastapi-framework-guide.md` - FastAPI patterns
- `app/py/agentenv-core/src/agentenv_core/config.py` - Configuration patterns
- `app/py/agentenv-core/src/agentenv_core/observability.py` - Tracing patterns
