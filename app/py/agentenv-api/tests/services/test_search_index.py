"""Unit tests for search index with BM25 ranking."""

import tempfile
from pathlib import Path

from agentenv_api.services.search_index import Document, SearchIndex


class TestDocument:
    """Tests for Document dataclass."""

    @staticmethod
    def test_document_creation() -> None:
        """Test creating a Document instance."""
        doc = Document(
            path=".claude/README.md",
            name="README.md",
            content="# Test Document\n\nThis is a test.",
            metadata=None,
            term_frequencies={"test": 2, "document": 1},
            doc_length=5,
            modified_time=1234567890.0,
            is_file=True,
        )

        assert doc.path == ".claude/README.md"
        assert doc.name == "README.md"
        assert doc.doc_length == 5
        assert doc.term_frequencies["test"] == 2


class TestSearchIndexInit:
    """Tests for SearchIndex initialization."""

    @staticmethod
    def test_init() -> None:
        """Test SearchIndex initialization."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(
                workbench_path=Path(tmpdir),
                allowed_dirs=[".claude", "specs"],
                k1=1.5,
                b=0.75,
            )

            assert index.workbench_path == Path(tmpdir)
            assert index.allowed_dirs == [".claude", "specs"]
            assert index.k1 == 1.5
            assert index.b == 0.75
            assert index.document_count == 0
            assert index.avgdl == 0.0
            assert len(index.inverted_index) == 0
            assert len(index.documents) == 0

    @staticmethod
    def test_init_with_custom_parameters() -> None:
        """Test SearchIndex with custom BM25 parameters."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(
                workbench_path=Path(tmpdir),
                allowed_dirs=[".claude"],
                k1=2.0,
                b=0.5,
            )

            assert index.k1 == 2.0
            assert index.b == 0.5


class TestTokenization:
    """Tests for text tokenization."""

    @staticmethod
    def test_tokenize_simple() -> None:
        """Test tokenization of simple text."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tokens = index._tokenize("Hello world")
            assert tokens == ["hello", "world"]

    @staticmethod
    def test_tokenize_punctuation() -> None:
        """Test tokenization removes punctuation."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tokens = index._tokenize("Hello, world! How are you?")
            assert tokens == ["hello", "world", "how", "are", "you"]

    @staticmethod
    def test_tokenize_case_insensitive() -> None:
        """Test tokenization converts to lowercase."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tokens = index._tokenize("Python PYTHON python")
            assert tokens == ["python", "python", "python"]

    @staticmethod
    def test_tokenize_special_characters() -> None:
        """Test tokenization handles special characters."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tokens = index._tokenize("docker-compose python_module test@example.com")
            assert "docker-compose" in tokens
            assert "python" in tokens
            assert "module" in tokens

    @staticmethod
    def test_tokenize_filters_short_tokens() -> None:
        """Test tokenization filters out single character tokens."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tokens = index._tokenize("a b cd ef ghi")
            assert "cd" in tokens
            assert "ef" in tokens
            assert "ghi" in tokens
            assert "a" not in tokens
            assert "b" not in tokens

    @staticmethod
    def test_tokenize_empty_string() -> None:
        """Test tokenization of empty string."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tokens = index._tokenize("")
            assert tokens == []

    @staticmethod
    def test_tokenize_whitespace_only() -> None:
        """Test tokenization of whitespace-only string."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tokens = index._tokenize("   \n\t  ")
            assert tokens == []


class TestTermFrequency:
    """Tests for term frequency calculation."""

    @staticmethod
    def test_calculate_term_frequency() -> None:
        """Test term frequency calculation."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tokens = ["python", "is", "python", "programming", "python"]
            tf = index._calculate_term_frequency(tokens)

            assert tf["python"] == 3
            assert tf["is"] == 1
            assert tf["programming"] == 1

    @staticmethod
    def test_calculate_term_frequency_empty() -> None:
        """Test term frequency with empty token list."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            tf = index._calculate_term_frequency([])
            assert tf == {}


class TestIndexBuilding:
    """Tests for building the search index."""

    @staticmethod
    def test_build_index_simple() -> None:
        """Test building index from sample files."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            # Create test files
            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc1.md").write_text("Python programming language")
            (claude_dir / "doc2.md").write_text("Python is used for data science")

            # Build index
            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            assert index.document_count == 2
            assert len(index.documents) == 2
            assert ".claude/doc1.md" in index.documents
            assert ".claude/doc2.md" in index.documents

    @staticmethod
    def test_build_index_calculates_avgdl() -> None:
        """Test that build_index calculates average document length."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            # Tokenizer filters tokens with length < 3
            (claude_dir / "short.md").write_text("short doc")  # 2 tokens: "short", "doc"
            (claude_dir / "long.md").write_text("this longer document")  # 3 tokens: "this", "longer", "document"

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            assert index.avgdl == 2.5

    @staticmethod
    def test_build_index_updates_inverted_index() -> None:
        """Test that build_index creates correct inverted index."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc1.md").write_text("python programming")
            (claude_dir / "doc2.md").write_text("python data science")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            # "python" appears in both documents
            assert len(index.inverted_index["python"]) == 2
            assert ".claude/doc1.md" in index.inverted_index["python"]
            assert ".claude/doc2.md" in index.inverted_index["python"]

            # "programming" appears in only doc1
            assert len(index.inverted_index["programming"]) == 1
            assert ".claude/doc1.md" in index.inverted_index["programming"]

    @staticmethod
    def test_build_index_empty_directory() -> None:
        """Test building index from empty workbench."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            assert index.document_count == 0
            assert index.avgdl == 0.0
            assert len(index.inverted_index) == 0

    @staticmethod
    def test_build_index_missing_directory() -> None:
        """Test building index when allowed directory doesn't exist."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            # Don't create .claude directory
            index = SearchIndex(workbench, [".claude", "specs"])
            index.build_index()

            assert index.document_count == 0

    @staticmethod
    def test_build_index_skips_subdirectories() -> None:
        """Test that build_index only indexes files, not directories."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            subdir = claude_dir / "subdir"
            subdir.mkdir()

            (claude_dir / "file.md").write_text("content")
            (subdir / "nested.md").write_text("nested content")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            # Should index both files
            assert index.document_count == 2
            assert ".claude/file.md" in index.documents
            assert ".claude/subdir/nested.md" in index.documents

    @staticmethod
    def test_build_index_with_encoding_error() -> None:
        """Test build_index skips files with encoding errors."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            # Create a valid UTF-8 file
            (claude_dir / "valid.md").write_text("valid content")

            # Create a binary file (not UTF-8)
            (claude_dir / "binary.bin").write_bytes(b"\x80\x81\x82\x83")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            # Should only index the valid file
            assert index.document_count == 1
            assert ".claude/valid.md" in index.documents
            assert ".claude/binary.bin" not in index.documents

    @staticmethod
    def test_build_index_multiple_directories() -> None:
        """Test building index from multiple allowed directories."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()
            (claude_dir / "ref.md").write_text("reference")

            specs_dir = workbench / "specs"
            specs_dir.mkdir()
            (specs_dir / "spec.md").write_text("specification")

            index = SearchIndex(workbench, [".claude", "specs"])
            index.build_index()

            assert index.document_count == 2
            assert ".claude/ref.md" in index.documents
            assert "specs/spec.md" in index.documents


class TestBM25Calculation:
    """Tests for BM25 scoring."""

    @staticmethod
    def test_calculate_idf() -> None:
        """Test IDF calculation with BM25 formula."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc1.md").write_text("python programming")
            (claude_dir / "doc2.md").write_text("python data")
            (claude_dir / "doc3.md").write_text("java programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            # "python" appears in 2 out of 3 docs
            # IDF = log((3 - 2 + 0.5) / (2 + 0.5) + 1.0) = log(1.5 / 2.5 + 1.0) = log(1.6)
            idf_python = index._calculate_idf("python")
            assert idf_python > 0

            # "programming" appears in 2 out of 3 docs
            idf_programming = index._calculate_idf("programming")
            assert idf_programming > 0

            # "java" appears in 1 out of 3 docs (rarer, higher IDF)
            # IDF = log((3 - 1 + 0.5) / (1 + 0.5) + 1.0) = log(2.5 / 1.5 + 1.0) = log(2.667)
            idf_java = index._calculate_idf("java")
            assert idf_java > idf_python  # Rarer term has higher IDF

    @staticmethod
    def test_calculate_idf_missing_term() -> None:
        """Test IDF for term not in corpus."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            idf = index._calculate_idf("nonexistent")
            assert idf == 0.0

    @staticmethod
    def test_calculate_bm25() -> None:
        """Test BM25 score calculation."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc1.md").write_text("python python python")
            (claude_dir / "doc2.md").write_text("python")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            # doc1 has more occurrences but BM25 should saturate
            score_doc1 = index._calculate_bm25("python", ".claude/doc1.md")
            score_doc2 = index._calculate_bm25("python", ".claude/doc2.md")

            # Score should be higher for doc1 (more occurrences)
            assert score_doc1 > score_doc2

            # But not 3x higher due to saturation
            assert score_doc1 < score_doc2 * 3

    @staticmethod
    def test_calculate_bm25_missing_term() -> None:
        """Test BM25 score for term not in document."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            score = index._calculate_bm25("nonexistent", ".claude/doc.md")
            assert score == 0.0

    @staticmethod
    def test_calculate_bm25_missing_document() -> None:
        """Test BM25 score for nonexistent document."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("python")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            score = index._calculate_bm25("python", "nonexistent.md")
            assert score == 0.0


class TestRanking:
    """Tests for result ranking."""

    @staticmethod
    def test_rank_results() -> None:
        """Test ranking documents by BM25 score."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc1.md").write_text("python python python")
            (claude_dir / "doc2.md").write_text("python programming")
            (claude_dir / "doc3.md").write_text("java programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            results = index._rank_results(
                [".claude/doc1.md", ".claude/doc2.md", ".claude/doc3.md"],
                ["python"],
            )

            # doc1 should rank highest (most "python" occurrences)
            assert results[0][0] == ".claude/doc1.md"
            assert results[0][1] > results[1][1]  # Higher score

    @staticmethod
    def test_rank_results_multiple_terms() -> None:
        """Test ranking with multiple query terms."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc1.md").write_text("python programming language")
            (claude_dir / "doc2.md").write_text("python data science")
            (claude_dir / "doc3.md").write_text("java programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            results = index._rank_results(
                [".claude/doc1.md", ".claude/doc2.md", ".claude/doc3.md"],
                ["python", "programming"],
            )

            # doc1 has both terms
            assert results[0][0] == ".claude/doc1.md"

    @staticmethod
    def test_rank_results_with_metadata_boost() -> None:
        """Test that metadata matches get bonus scores."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            # Create markdown file with complete valid metadata
            content_with_metadata = """---
title: "Python Programming Guide"
description: "Learn Python programming"
type: model-spec
tags: ["python", "tutorial"]
category: "python"
subcategory: "programming"
version: "1.0.0"
last_updated: "2025-01-01"
status: draft
sources: []
related: []
author: Test Author
contributors: []
---

# Guide

Some content about programming.
"""

            content_without_metadata = """# Guide

Python python python python python programming.
"""

            (claude_dir / "with_meta.md").write_text(content_with_metadata)
            (claude_dir / "without_meta.md").write_text(content_without_metadata)

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            results = index._rank_results(
                [".claude/with_meta.md", ".claude/without_meta.md"],
                ["python"],
            )

            # with_meta should rank higher due to metadata boost
            # (title, tag, description, category all match "python")
            assert results[0][0] == ".claude/with_meta.md"


class TestSearchExecution:
    """Tests for search query execution."""

    @staticmethod
    def test_search_single_term() -> None:
        """Test search with single term."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc1.md").write_text("Python programming")
            (claude_dir / "doc2.md").write_text("Java programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={})

            assert response.total == 1
            assert len(response.results) == 1
            assert response.results[0].name == "doc1.md"

    @staticmethod
    def test_search_multiple_terms() -> None:
        """Test search with multiple terms."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc1.md").write_text("Python programming language")
            (claude_dir / "doc2.md").write_text("Python data science")
            (claude_dir / "doc3.md").write_text("Java programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python programming", filters={})

            # Should find doc1 (has both terms)
            assert response.total >= 1
            assert any(r.name == "doc1.md" for r in response.results)

    @staticmethod
    def test_search_no_results() -> None:
        """Test search with no matching documents."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("Python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="nonexistent", filters={})

            assert response.total == 0
            assert len(response.results) == 0
            assert not response.has_more

    @staticmethod
    def test_search_case_insensitive() -> None:
        """Test search is case insensitive."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("Python Programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="PYTHON", filters={})

            assert response.total == 1

    @staticmethod
    def test_search_empty_query() -> None:
        """Test search with empty query returns no results."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("Python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="", filters={})

            assert response.total == 0
            assert len(response.results) == 0

    @staticmethod
    def test_search_returns_query_time() -> None:
        """Test search response includes query time."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("Python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={})

            assert response.took_ms >= 0


class TestFiltering:
    """Tests for metadata and path filtering."""

    @staticmethod
    def _complete_metadata(title: str = "Test", **overrides: str | list[str]) -> str:
        """Generate complete valid metadata for testing.

        Args:
            title: Document title
            **overrides: Override specific fields (tags, category, status, etc.)

        Returns:
            Complete YAML frontmatter block as string

        """
        defaults = {
            "title": title,
            "description": "Test document",
            "type": "model-spec",
            "tags": '["test"]',
            "category": "test",
            "subcategory": "testing",
            "version": "1.0.0",
            "last_updated": '"2025-01-01"',
            "status": "draft",
            "sources": "[]",
            "related": "[]",
            "author": "Test Author",
            "contributors": "[]",
        }
        defaults.update(overrides)

        return f"""---
title: "{defaults["title"]}"
description: "{defaults["description"]}"
type: {defaults["type"]}
tags: {defaults["tags"]}
category: {defaults["category"]}
subcategory: {defaults["subcategory"]}
version: {defaults["version"]}
last_updated: {defaults["last_updated"]}
status: {defaults["status"]}
sources: {defaults["sources"]}
related: {defaults["related"]}
author: {defaults["author"]}
contributors: {defaults["contributors"]}
---

"""

    @staticmethod
    def test_filter_by_path() -> None:
        """Test path scoping filter."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()
            (claude_dir / "doc.md").write_text("Python programming")

            specs_dir = workbench / "specs"
            specs_dir.mkdir()
            (specs_dir / "spec.md").write_text("Python programming")

            index = SearchIndex(workbench, [".claude", "specs"])
            index.build_index()

            response = index.search(query="python", filters={"path": ".claude"})

            assert response.total == 1
            assert response.results[0].path.startswith(".claude")

    @staticmethod
    def test_filter_by_file_type() -> None:
        """Test file type filter."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("Python programming")
            (claude_dir / "config.json").write_text('{"lang": "python"}')

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={"file_type": "md"})

            assert response.total == 1
            assert response.results[0].name == "doc.md"

    @staticmethod
    def test_filter_by_tag() -> None:
        """Test tag filter."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            content_with_tag = TestFiltering._complete_metadata(tags='["python", "tutorial"]') + "Python content\n"
            content_without_tag = "Python content"

            (claude_dir / "with_tag.md").write_text(content_with_tag)
            (claude_dir / "without_tag.md").write_text(content_without_tag)

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={"tag": "tutorial"})

            assert response.total == 1
            assert response.results[0].name == "with_tag.md"

    @staticmethod
    def test_filter_by_category() -> None:
        """Test category filter."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            content = TestFiltering._complete_metadata(category="python") + "Content\n"

            (claude_dir / "doc.md").write_text(content)

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="content", filters={"category": "python"})
            assert response.total == 1

            response = index.search(query="content", filters={"category": "java"})
            assert response.total == 0

    @staticmethod
    def test_filter_by_status() -> None:
        """Test status filter."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            content = TestFiltering._complete_metadata(status="stable") + "Content\n"

            (claude_dir / "doc.md").write_text(content)

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="content", filters={"status": "stable"})
            assert response.total == 1

            response = index.search(query="content", filters={"status": "draft"})
            assert response.total == 0

    @staticmethod
    def test_filter_multiple() -> None:
        """Test combining multiple filters."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            content = (
                TestFiltering._complete_metadata(
                    tags='["python"]',
                    category="python",
                    status="stable",
                )
                + "Python content\n"
            )

            (claude_dir / "doc.md").write_text(content)

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(
                query="python",
                filters={
                    "tag": "python",
                    "category": "python",
                    "status": "stable",
                },
            )

            assert response.total == 1


class TestPagination:
    """Tests for pagination."""

    @staticmethod
    def test_pagination_limit() -> None:
        """Test limit parameter."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            for i in range(10):
                (claude_dir / f"doc{i}.md").write_text("Python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={}, limit=5)

            assert response.total == 10
            assert len(response.results) == 5
            assert response.has_more is True

    @staticmethod
    def test_pagination_offset() -> None:
        """Test offset parameter."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            for i in range(10):
                (claude_dir / f"doc{i}.md").write_text("Python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response_page1 = index.search(query="python", filters={}, limit=5, offset=0)
            response_page2 = index.search(query="python", filters={}, limit=5, offset=5)

            # Should return different results
            assert len(response_page1.results) == 5
            assert len(response_page2.results) == 5

            # First result of page 2 should not be in page 1
            page2_first = response_page2.results[0].path
            page1_paths = [r.path for r in response_page1.results]
            assert page2_first not in page1_paths

    @staticmethod
    def test_pagination_has_more_true() -> None:
        """Test has_more flag is True when more results exist."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            for i in range(10):
                (claude_dir / f"doc{i}.md").write_text("Python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={}, limit=5, offset=0)

            assert response.has_more is True

    @staticmethod
    def test_pagination_has_more_false() -> None:
        """Test has_more flag is False when no more results."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            for i in range(5):
                (claude_dir / f"doc{i}.md").write_text("Python programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={}, limit=10, offset=0)

            assert response.has_more is False


class TestSnippetGeneration:
    """Tests for snippet generation."""

    @staticmethod
    def test_generate_snippet() -> None:
        """Test snippet generation around match."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            content = """Line 1
Line 2
Line 3 with Python keyword
Line 4
Line 5"""

            (claude_dir / "doc.md").write_text(content)

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={})

            assert response.results[0].snippet is not None
            assert "python" in response.results[0].snippet.lower()

    @staticmethod
    def test_generate_snippet_with_matches() -> None:
        """Test snippet includes match locations."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("Python programming language")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={})

            assert len(response.results[0].matches) > 0
            match = response.results[0].matches[0]
            assert match.line >= 1
            assert match.column >= 0  # Column is 0-indexed per spec
            assert match.length == 6  # "python" has length 6

    @staticmethod
    def test_generate_snippet_no_matches() -> None:
        """Test snippet is None when no matches found."""
        with tempfile.TemporaryDirectory() as tmpdir:
            workbench = Path(tmpdir)

            claude_dir = workbench / ".claude"
            claude_dir.mkdir()

            (claude_dir / "doc.md").write_text("Java programming")

            index = SearchIndex(workbench, [".claude"])
            index.build_index()

            response = index.search(query="python", filters={})

            assert response.total == 0


class TestFindMatches:
    """Tests for match finding."""

    @staticmethod
    def test_find_matches() -> None:
        """Test finding matches in content."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            content = "Python is great\nPython programming"
            matches = index._find_matches(content, ["python"])

            assert len(matches) == 2
            assert matches[0] == (0, 0, "python")  # Line 0, column 0
            assert matches[1] == (1, 0, "python")  # Line 1, column 0

    @staticmethod
    def test_find_matches_multiple_terms() -> None:
        """Test finding multiple term matches."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            content = "Python programming language"
            matches = index._find_matches(content, ["python", "programming"])

            assert len(matches) == 2

    @staticmethod
    def test_find_matches_case_insensitive() -> None:
        """Test match finding is case insensitive."""
        with tempfile.TemporaryDirectory() as tmpdir:
            index = SearchIndex(Path(tmpdir), [".claude"])

            content = "PYTHON Programming PyThOn"
            matches = index._find_matches(content, ["python"])

            # Should find "PYTHON" and "PyThOn" (2 matches, not 3)
            assert len(matches) == 2
