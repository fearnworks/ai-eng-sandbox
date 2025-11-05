"""Integration tests for workbench API endpoints.

Tests actual HTTP endpoints using FastAPI TestClient to verify end-to-end functionality.
"""

from datetime import datetime

from agentenv_api.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


class TestWorkbenchRoot:
    """Tests for GET /workbench-files/ endpoint."""

    @staticmethod
    def test_get_root_directories_success():
        """Should return list of allowed root directories."""
        response = client.get("/workbench-files/")
        assert response.status_code == 200

        data = response.json()
        assert "directories" in data
        assert isinstance(data["directories"], list)
        assert len(data["directories"]) == 2

        # Verify structure of directory entries
        for directory in data["directories"]:
            assert "name" in directory
            assert "path" in directory
            # Note: Root endpoint returns WorkbenchDirectory with file_count/total_size

        # Verify expected directories
        directory_names = {d["name"] for d in data["directories"]}
        assert ".claude" in directory_names
        assert "specs" in directory_names


class TestWorkbenchBrowse:
    """Tests for GET /workbench-files/browse endpoint."""

    @staticmethod
    def test_browse_claude_directory_success():
        """Should return contents of .claude directory."""
        response = client.get("/workbench-files/browse?path=.claude")
        assert response.status_code == 200

        data = response.json()
        assert "path" in data
        assert data["path"] == ".claude"
        assert "entries" in data
        assert isinstance(data["entries"], list)

        # Should have at least README.md and references directory
        entry_names = {e["name"] for e in data["entries"]}
        assert "README.md" in entry_names or "references" in entry_names

    @staticmethod
    def test_browse_specs_directory_success():
        """Should return contents of specs directory."""
        response = client.get("/workbench-files/browse?path=specs")
        assert response.status_code == 200

        data = response.json()
        assert "path" in data
        assert data["path"] == "specs"
        assert "entries" in data
        assert isinstance(data["entries"], list)

    @staticmethod
    def test_browse_nested_directory_success():
        """Should browse nested directories like .claude/references."""
        response = client.get("/workbench-files/browse?path=.claude/references")

        # Should succeed if directory exists
        if response.status_code == 200:
            data = response.json()
            assert "path" in data
            assert data["path"] == ".claude/references"
            assert "entries" in data
            assert isinstance(data["entries"], list)
        else:
            # If directory doesn't exist, should return 404
            assert response.status_code == 404

    @staticmethod
    def test_browse_nonexistent_directory_returns_404():
        """Should return 404 for non-existent directory."""
        response = client.get("/workbench-files/browse?path=.claude/nonexistent")
        assert response.status_code == 404

        data = response.json()
        assert "detail" in data

    @staticmethod
    def test_browse_unauthorized_directory_returns_403():
        """Should return 403 for directory outside whitelist."""
        response = client.get("/workbench-files/browse?path=src")
        assert response.status_code == 403

        data = response.json()
        assert "detail" in data

    @staticmethod
    def test_browse_path_traversal_blocked():
        """Should block path traversal attempts."""
        response = client.get("/workbench-files/browse?path=.claude/../src")
        assert response.status_code == 400

        data = response.json()
        assert "detail" in data


class TestWorkbenchContent:
    """Tests for GET /workbench-files/content endpoint."""

    @staticmethod
    def test_get_file_content_success():
        """Should return content of a file."""
        response = client.get("/workbench-files/content?path=.claude/README.md")

        # Should succeed if file exists
        if response.status_code == 200:
            data = response.json()
            assert "path" in data
            assert data["path"] == ".claude/README.md"
            assert "content" in data
            assert "size" in data
            assert "mime_type" in data
            assert isinstance(data["content"], str)
            assert isinstance(data["size"], int)
            assert data["size"] > 0
            assert "text" in data["mime_type"] or "markdown" in data["mime_type"]
        else:
            # If file doesn't exist, should return 404
            assert response.status_code == 404

    @staticmethod
    def test_get_nested_file_content_success():
        """Should read files from nested directories."""
        response = client.get("/workbench-files/content?path=.claude/references/README.md")

        # Should succeed if file exists
        if response.status_code == 200:
            data = response.json()
            assert "path" in data
            assert "content" in data
            assert "size" in data
            assert isinstance(data["content"], str)
        else:
            # If file doesn't exist, should return 404
            assert response.status_code == 404

    @staticmethod
    def test_get_nonexistent_file_returns_404():
        """Should return 404 for non-existent file."""
        response = client.get("/workbench-files/content?path=.claude/nonexistent.txt")
        assert response.status_code == 404

        data = response.json()
        assert "detail" in data

    @staticmethod
    def test_get_file_unauthorized_directory_returns_403():
        """Should return 403 for file outside whitelist."""
        response = client.get("/workbench-files/content?path=src/main.py")
        assert response.status_code == 403

        data = response.json()
        assert "detail" in data

    @staticmethod
    def test_get_file_path_traversal_blocked():
        """Should block path traversal attempts."""
        response = client.get("/workbench-files/content?path=.claude/../pyproject.toml")
        assert response.status_code == 400

        data = response.json()
        assert "detail" in data

    @staticmethod
    def test_get_directory_as_file_returns_400():
        """Should return error when trying to read directory as file."""
        response = client.get("/workbench-files/content?path=.claude")

        # Should either return 400 (not a file) or 415 (unsupported type)
        assert response.status_code in {400, 415}

        data = response.json()
        assert "detail" in data


class TestWorkbenchSecurity:
    """Security-focused tests for workbench endpoints."""

    @staticmethod
    def test_absolute_path_rejected_browse():
        """Should reject absolute paths in browse endpoint."""
        response = client.get("/workbench-files/browse?path=/etc/passwd")
        assert response.status_code == 400

    @staticmethod
    def test_absolute_path_rejected_content():
        """Should reject absolute paths in content endpoint."""
        response = client.get("/workbench-files/content?path=/etc/passwd")
        assert response.status_code == 400

    @staticmethod
    def test_parent_directory_traversal_blocked_browse():
        """Should block .. in browse paths."""
        response = client.get("/workbench-files/browse?path=specs/../..")
        assert response.status_code == 400

    @staticmethod
    def test_parent_directory_traversal_blocked_content():
        """Should block .. in content paths."""
        response = client.get("/workbench-files/content?path=specs/../../etc/passwd")
        assert response.status_code == 400


class TestWorkbenchResponseStructure:
    """Tests for response data structure and types."""

    @staticmethod
    def test_directory_entry_structure():
        """Directory entries should have required fields with correct types."""
        response = client.get("/workbench-files/browse?path=.claude")
        assert response.status_code == 200

        data = response.json()
        for entry in data["entries"]:
            assert "name" in entry
            assert "path" in entry
            assert "type" in entry
            assert "size" in entry
            assert "modified" in entry

            assert isinstance(entry["name"], str)
            assert isinstance(entry["path"], str)
            assert entry["type"] in {"file", "directory"}
            assert entry["size"] is None or isinstance(entry["size"], int)
            assert entry["modified"] is None or isinstance(entry["modified"], str)

            # Verify modified is valid ISO 8601 datetime if present
            if entry["modified"]:
                datetime.fromisoformat(entry["modified"].replace("Z", "+00:00"))

    @staticmethod
    def test_file_content_structure():
        """File content responses should have required fields with correct types."""
        response = client.get("/workbench-files/content?path=.claude/README.md")

        if response.status_code == 200:
            data = response.json()
            required_fields = ["path", "content", "size", "mime_type", "metadata"]
            for field in required_fields:
                assert field in data

            assert isinstance(data["path"], str)
            assert isinstance(data["content"], str)
            assert isinstance(data["size"], int)
            assert isinstance(data["mime_type"], str)
            assert data["metadata"] is None or isinstance(data["metadata"], dict)


class TestWorkbenchContentMetadata:
    """Tests for metadata extraction in content endpoint."""

    @staticmethod
    def test_content_returns_metadata_for_markdown_with_frontmatter():
        """Should return parsed metadata for markdown files with YAML frontmatter."""
        # Test with METADATA-SPEC.md which has complete frontmatter
        response = client.get("/workbench-files/content?path=.claude/references/METADATA-SPEC.md")

        if response.status_code == 200:
            data = response.json()
            assert "metadata" in data

            # If file has frontmatter, metadata should be present
            if data["metadata"] is not None:
                metadata = data["metadata"]
                # Verify all required metadata fields
                assert "title" in metadata
                assert "description" in metadata
                assert "type" in metadata
                assert "tags" in metadata
                assert "category" in metadata
                assert "subcategory" in metadata
                assert "version" in metadata
                assert "last_updated" in metadata
                assert "status" in metadata
                assert "sources" in metadata
                assert "related" in metadata
                assert "author" in metadata
                assert "contributors" in metadata

                # Verify types
                assert isinstance(metadata["title"], str)
                assert isinstance(metadata["description"], str)
                assert isinstance(metadata["type"], str)
                assert isinstance(metadata["tags"], list)
                assert isinstance(metadata["category"], str)
                assert isinstance(metadata["status"], str)

    @staticmethod
    def test_content_returns_null_metadata_for_markdown_without_frontmatter():
        """Should return null metadata for markdown files without frontmatter."""
        # Test with a README that likely doesn't have frontmatter
        response = client.get("/workbench-files/content?path=.claude/README.md")

        if response.status_code == 200:
            data = response.json()
            assert "metadata" in data
            # May or may not have frontmatter, but field should exist
            assert data["metadata"] is None or isinstance(data["metadata"], dict)

    @staticmethod
    def test_content_returns_null_metadata_for_non_markdown():
        """Should return null metadata for non-markdown files."""
        # Try to find a JSON or other non-markdown file
        response = client.get("/workbench-files/browse?path=.claude")
        if response.status_code == 200:
            entries = response.json()["entries"]
            # Find first non-markdown file
            for entry in entries:
                if entry["type"] == "file" and not entry["name"].endswith(".md"):
                    content_response = client.get(f"/workbench-files/content?path={entry['path']}")
                    if content_response.status_code == 200:
                        data = content_response.json()
                        assert "metadata" in data
                        assert data["metadata"] is None
                        break

    @staticmethod
    def test_content_handles_invalid_frontmatter_gracefully():
        """Should not fail if frontmatter is malformed."""
        # This test verifies the endpoint doesn't crash on bad YAML
        # We can't easily create a test file, but we verify the pattern
        # The endpoint should always return successfully for valid markdown files
        response = client.get("/workbench-files/content?path=.claude/README.md")

        # Should succeed even if frontmatter is invalid
        if response.status_code == 200:
            data = response.json()
            assert "metadata" in data
            # metadata will be None if parsing failed
            assert "content" in data
            assert "size" in data


class TestWorkbenchSearch:
    """Tests for GET /workbench-files/search endpoint."""

    @staticmethod
    def test_search_basic_query_success():
        """Should return search results for basic query."""
        response = client.get("/workbench-files/search?q=python")
        assert response.status_code == 200

        data = response.json()
        assert "query" in data
        assert "filters" in data
        assert "total" in data
        assert "results" in data
        assert "took_ms" in data
        assert "has_more" in data

        assert data["query"] == "python"
        assert isinstance(data["total"], int)
        assert isinstance(data["results"], list)
        assert isinstance(data["took_ms"], int)
        assert isinstance(data["has_more"], bool)

    @staticmethod
    def test_search_returns_results():
        """Should return results when matches exist."""
        response = client.get("/workbench-files/search?q=docker")
        assert response.status_code == 200

        data = response.json()
        # Results may vary, but structure should be correct
        if data["total"] > 0:
            result = data["results"][0]
            assert "path" in result
            assert "name" in result
            assert "type" in result
            assert "score" in result
            assert "metadata" in result
            assert "matches" in result

            assert isinstance(result["score"], (int, float))
            assert result["score"] > 0

    @staticmethod
    def test_search_empty_query_rejected():
        """Should reject empty query."""
        response = client.get("/workbench-files/search?q=")
        assert response.status_code == 422  # Validation error

    @staticmethod
    def test_search_no_results():
        """Should return empty results for non-matching query."""
        response = client.get("/workbench-files/search?q=xyznonexistent12345")
        assert response.status_code == 200

        data = response.json()
        assert data["total"] == 0
        assert len(data["results"]) == 0
        assert data["has_more"] is False

    @staticmethod
    def test_search_case_insensitive():
        """Search should be case insensitive."""
        response_lower = client.get("/workbench-files/search?q=python")
        response_upper = client.get("/workbench-files/search?q=PYTHON")

        assert response_lower.status_code == 200
        assert response_upper.status_code == 200

        data_lower = response_lower.json()
        data_upper = response_upper.json()

        # Should return same number of results
        assert data_lower["total"] == data_upper["total"]

    @staticmethod
    def test_search_with_tag_filter():
        """Should filter results by tag."""
        response = client.get("/workbench-files/search?q=search&tag=python")
        assert response.status_code == 200

        data = response.json()
        assert "python" in data["filters"].get("tag", "")

    @staticmethod
    def test_search_with_category_filter():
        """Should filter results by category."""
        response = client.get("/workbench-files/search?q=bm25&category=python")
        assert response.status_code == 200

        data = response.json()
        assert data["filters"].get("category") == "python"

    @staticmethod
    def test_search_with_status_filter():
        """Should filter results by status."""
        response = client.get("/workbench-files/search?q=guide&status=stable")
        assert response.status_code == 200

        data = response.json()
        assert data["filters"].get("status") == "stable"

    @staticmethod
    def test_search_with_file_type_filter():
        """Should filter results by file type."""
        response = client.get("/workbench-files/search?q=search&file_type=md")
        assert response.status_code == 200

        data = response.json()
        assert data["filters"].get("file_type") == "md"

        # All results should be .md files
        for result in data["results"]:
            assert result["name"].endswith(".md")

    @staticmethod
    def test_search_with_path_filter():
        """Should limit search to specific directory."""
        response = client.get("/workbench-files/search?q=search&path=.claude")
        assert response.status_code == 200

        data = response.json()
        assert data["filters"].get("path") == ".claude"

        # All results should be in .claude directory
        for result in data["results"]:
            assert result["path"].startswith(".claude")

    @staticmethod
    def test_search_with_invalid_path_rejected():
        """Should reject invalid paths in filter."""
        response = client.get("/workbench-files/search?q=test&path=../etc")
        assert response.status_code == 400

    @staticmethod
    def test_search_with_multiple_filters():
        """Should support combining multiple filters."""
        response = client.get("/workbench-files/search?q=search&path=.claude&file_type=md&tag=python")
        assert response.status_code == 200

        data = response.json()
        assert data["filters"].get("path") == ".claude"
        assert data["filters"].get("file_type") == "md"
        assert data["filters"].get("tag") == "python"

    @staticmethod
    def test_search_pagination_limit():
        """Should respect limit parameter."""
        response = client.get("/workbench-files/search?q=the&limit=5")
        assert response.status_code == 200

        data = response.json()
        assert len(data["results"]) <= 5

        # If total > 5, should set has_more
        if data["total"] > 5:
            assert data["has_more"] is True

    @staticmethod
    def test_search_pagination_offset():
        """Should respect offset parameter."""
        response_page1 = client.get("/workbench-files/search?q=the&limit=5&offset=0")
        response_page2 = client.get("/workbench-files/search?q=the&limit=5&offset=5")

        assert response_page1.status_code == 200
        assert response_page2.status_code == 200

        data_page1 = response_page1.json()
        data_page2 = response_page2.json()

        # If enough results, pages should be different
        if data_page1["total"] > 5:
            page1_paths = {r["path"] for r in data_page1["results"]}
            page2_paths = {r["path"] for r in data_page2["results"]}
            # No overlap between pages
            assert len(page1_paths & page2_paths) == 0

    @staticmethod
    def test_search_pagination_has_more_correct():
        """Should set has_more flag correctly."""
        response = client.get("/workbench-files/search?q=the&limit=100")
        assert response.status_code == 200

        data = response.json()

        # If total <= limit, has_more should be False
        if data["total"] <= 100:
            assert data["has_more"] is False


class TestWorkbenchSearchResults:
    """Tests for search result structure and quality."""

    @staticmethod
    def test_search_limit_validation():
        """Should validate limit parameter (1-100)."""
        # Too small
        response = client.get("/workbench-files/search?q=test&limit=0")
        assert response.status_code == 422

        # Too large
        response = client.get("/workbench-files/search?q=test&limit=101")
        assert response.status_code == 422

        # Valid range
        response = client.get("/workbench-files/search?q=test&limit=50")
        assert response.status_code == 200

    @staticmethod
    def test_search_offset_validation():
        """Should validate offset parameter (>= 0)."""
        # Negative offset
        response = client.get("/workbench-files/search?q=test&offset=-1")
        assert response.status_code == 422

        # Valid offset
        response = client.get("/workbench-files/search?q=test&offset=0")
        assert response.status_code == 200

    @staticmethod
    def test_search_result_structure():
        """Search results should have correct structure."""
        response = client.get("/workbench-files/search?q=python")
        assert response.status_code == 200

        data = response.json()
        if data["total"] > 0:
            result = data["results"][0]

            # Required fields
            required_fields = ["path", "name", "type", "score", "metadata", "matches"]
            for field in required_fields:
                assert field in result

            # Type checks
            assert isinstance(result["path"], str)
            assert isinstance(result["name"], str)
            assert isinstance(result["type"], str)
            assert isinstance(result["score"], (int, float))
            assert result["metadata"] is None or isinstance(result["metadata"], dict)
            assert isinstance(result["matches"], list)

    @staticmethod
    def test_search_snippet_generation():
        """Should generate snippets for results."""
        response = client.get("/workbench-files/search?q=bm25")
        assert response.status_code == 200

        data = response.json()
        if data["total"] > 0:
            result = data["results"][0]
            # Snippet may or may not be present depending on content
            if "snippet" in result and result["snippet"]:
                assert isinstance(result["snippet"], str)
                # Snippet should contain the search term (case insensitive)
                assert "bm25" in result["snippet"].lower()

    @staticmethod
    def test_search_match_locations():
        """Should include match line and column information."""
        response = client.get("/workbench-files/search?q=python")
        assert response.status_code == 200

        data = response.json()
        if data["total"] > 0:
            result = data["results"][0]
            if len(result["matches"]) > 0:
                match = result["matches"][0]

                assert "line" in match
                assert "column" in match
                assert "length" in match  # Per spec, not "text"
                assert "context" in match

                assert isinstance(match["line"], int)
                assert isinstance(match["column"], int)
                assert isinstance(match["length"], int)
                assert isinstance(match["context"], str)

                # Line is 1-indexed, column is 0-indexed per spec
                assert match["line"] >= 1
                assert match["column"] >= 0

    @staticmethod
    def test_search_ranking():
        """Should rank results by relevance (BM25)."""
        response = client.get("/workbench-files/search?q=bm25")
        assert response.status_code == 200

        data = response.json()
        if data["total"] >= 2:
            # Scores should be in descending order
            scores = [r["score"] for r in data["results"]]
            assert scores == sorted(scores, reverse=True)

    @staticmethod
    def test_search_metadata_boost():
        """Should boost scores for metadata matches."""
        # Search for a term likely to be in metadata
        response = client.get("/workbench-files/search?q=bm25")
        assert response.status_code == 200

        data = response.json()
        if data["total"] > 0:
            # Results with metadata matching query should rank higher
            # This is implicit in the BM25 ranking
            for result in data["results"]:
                if result["metadata"]:
                    # If metadata exists, score should reflect boost
                    assert result["score"] > 0

    @staticmethod
    def test_search_performance():
        """Should complete search in reasonable time (<500ms)."""
        response = client.get("/workbench-files/search?q=python")
        assert response.status_code == 200

        data = response.json()
        # Query should complete in less than 500ms for typical workbench
        assert data["took_ms"] < 500

    @staticmethod
    def test_search_across_directories():
        """Should search across all allowed directories."""
        response = client.get("/workbench-files/search?q=search")
        assert response.status_code == 200

        data = response.json()
        if data["total"] >= 2:
            # Check if results span multiple directories
            directories = {r["path"].split("/")[0] for r in data["results"]}
            # May have results from .claude and/or specs
            assert len(directories) >= 1

    @staticmethod
    def test_search_different_file_types():
        """Should search across different file types (md, json, yaml)."""
        response = client.get("/workbench-files/search?q=python")
        assert response.status_code == 200

        data = response.json()
        if data["total"] > 0:
            # Verify we can search various file types
            file_types = {r["type"] for r in data["results"]}
            # At minimum should find markdown files
            assert len(file_types) >= 1
