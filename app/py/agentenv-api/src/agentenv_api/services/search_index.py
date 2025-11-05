"""Search index with BM25 ranking for workbench files.

This module implements an in-memory inverted index with BM25 (Best Matching 25)
relevance ranking for full-text search across workbench files. BM25 is the
industry-standard probabilistic ranking function, superior to TF-IDF due to
built-in length normalization and term frequency saturation.

BM25 Formula:
    score(D, Q) = Σ IDF(qi) × [(TF × (k1 + 1)) / (TF + k1 × (1 - b + b × |D| / avgdl))]

Where:
    - TF = term frequency in document
    - IDF = inverse document frequency (probabilistic formula)
    - |D| = document length in tokens
    - avgdl = average document length in corpus
    - k1 = term frequency saturation parameter (default 1.5)
    - b = length normalization parameter (default 0.75)
"""

import logging
import math
import re
import time
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import Literal, cast

from agentenv_api.models.search import (
    CommandMetadata,
    FileMetadata,
    SearchMatch,
    SearchResponse,
    SearchResult,
    SpecMetadata,
)
from agentenv_api.services.metadata_parser import extract_file_metadata

logger = logging.getLogger(__name__)


@dataclass
class Document:
    """Indexed document with metadata and term statistics for BM25 ranking.

    Attributes:
        path: Relative path from workbench root (e.g., ".claude/references/docker.md")
        name: File name (e.g., "docker.md")
        content: Full file content as string
        metadata: Parsed metadata from frontmatter (None if not markdown or no metadata)
        term_frequencies: Map of term to occurrence count in document
        doc_length: Document length in tokens (for BM25 length normalization)
        modified_time: File modification timestamp (Unix time)
        is_file: True for files, False for directories

    """

    path: str
    name: str
    content: str
    metadata: FileMetadata | None
    term_frequencies: dict[str, int]
    doc_length: int
    modified_time: float
    is_file: bool


class SearchIndex:
    """In-memory search index with BM25 ranking.

    Builds an inverted index mapping terms to document IDs, calculates BM25
    relevance scores, supports metadata filtering, path scoping, and pagination.

    The index is built on initialization and can be rebuilt at any time.
    Search queries are executed against the in-memory index for fast retrieval.

    BM25 Parameters:
        k1 (default 1.5): Controls term frequency saturation
            - Lower values (1.0-1.2): Faster saturation, good for short docs
            - Higher values (1.5-2.0): Slower saturation, good for long docs
        b (default 0.75): Controls length normalization strength
            - Lower values (0.3-0.5): Less length penalty, good for short docs
            - Higher values (0.75-0.9): More length penalty, good for long docs

    Metadata Boost Scores:
        - Title match: +10.0
        - Tag match: +5.0
        - Description match: +3.0
        - Category match: +2.0
        - Dependencies match (specs): +3.0
        - Allowed tools match (commands): +3.0
    """

    def __init__(
        self,
        workbench_path: Path,
        allowed_dirs: list[str],
        k1: float = 1.5,
        b: float = 0.75,
    ) -> None:
        """Initialize search index with workbench path and BM25 parameters.

        Args:
            workbench_path: Base path for workbench files (e.g., /app/workbench)
            allowed_dirs: List of allowed directory names (e.g., [".claude", "specs"])
            k1: BM25 term frequency saturation parameter (1.2-2.0, default 1.5)
            b: BM25 length normalization parameter (0.0-1.0, default 0.75)

        """
        self.workbench_path = workbench_path
        self.allowed_dirs = allowed_dirs
        self.k1 = k1
        self.b = b

        # Inverted index: term -> set of document IDs
        self.inverted_index: dict[str, set[str]] = defaultdict(set)

        # Document storage: document ID -> Document
        self.documents: dict[str, Document] = {}

        # BM25 statistics
        self.document_count: int = 0
        self.avgdl: float = 0.0  # Average document length

    def build_index(self) -> None:
        """Build search index from workbench files.

        Crawls all allowed directories, tokenizes file contents, extracts metadata,
        builds inverted index, and calculates BM25 statistics (avgdl).

        Skips files with encoding errors or read failures (logs warnings).
        """
        start_time = time.time()
        logger.info("Building search index from workbench: %s", self.workbench_path)

        # Clear existing index
        self.inverted_index.clear()
        self.documents.clear()
        self.document_count = 0
        self.avgdl = 0.0

        total_length = 0

        # Index files from each allowed directory
        for allowed_dir in self.allowed_dirs:
            dir_path = self.workbench_path / allowed_dir
            if not dir_path.exists():
                logger.warning("Allowed directory not found: %s at %s", allowed_dir, dir_path)
                continue

            # Recursively index all files
            for file_path in dir_path.rglob("*"):
                if not file_path.is_file():
                    continue

                doc_length = self._index_single_file(file_path)
                if doc_length > 0:
                    total_length += doc_length

        # Calculate average document length for BM25
        if self.document_count > 0:
            self.avgdl = total_length / self.document_count
        else:
            self.avgdl = 0.0

        build_time = time.time() - start_time
        logger.info(
            "Search index built: %d documents, %d unique terms, avgdl=%.1f, took %.2fs",
            self.document_count,
            len(self.inverted_index),
            self.avgdl,
            build_time,
        )

    def _index_single_file(self, file_path: Path) -> int:
        """Index a single file and return its document length.

        Args:
            file_path: Path to file to index

        Returns:
            Document length in tokens, or 0 if file could not be indexed

        """
        try:
            # Read file content
            content = file_path.read_text(encoding="utf-8")

            # Extract metadata (for markdown files)
            metadata = None
            if file_path.suffix == ".md":
                try:
                    metadata = extract_file_metadata(file_path)
                except (ValueError, KeyError, OSError) as e:
                    logger.debug("Failed to extract metadata from %s: %s", file_path, e)

            # Tokenize and calculate term frequencies
            tokens = self._tokenize(content)
            term_frequencies = self._calculate_term_frequency(tokens)
            doc_length = len(tokens)

            # Create document ID (relative path from workbench root)
            doc_id = str(file_path.relative_to(self.workbench_path))

            # Store document
            doc = Document(
                path=doc_id,
                name=file_path.name,
                content=content,
                metadata=metadata,
                term_frequencies=term_frequencies,
                doc_length=doc_length,
                modified_time=file_path.stat().st_mtime,
                is_file=True,
            )
            self.documents[doc_id] = doc

            # Update inverted index
            for term in term_frequencies:
                self.inverted_index[term].add(doc_id)

            # Update count
            self.document_count += 1

        except UnicodeDecodeError:
            logger.warning("Skipping file with encoding error: %s", file_path)
            return 0
        except (OSError, ValueError) as e:
            logger.warning("Failed to index file %s: %s", file_path, e)
            return 0
        else:
            return doc_length

    def search(
        self,
        query: str,
        filters: dict[str, str],
        limit: int = 20,
        offset: int = 0,
    ) -> SearchResponse:
        """Execute search query with BM25 ranking and filtering.

        Args:
            query: Search query string
            filters: Filter dictionary with optional keys:
                - path: Limit search to directory (e.g., ".claude")
                - tag: Filter by metadata tag
                - category: Filter by metadata category
                - status: Filter by metadata status
                - file_type: Filter by file extension (md, json, yaml, toml)
            limit: Maximum number of results to return (1-100)
            offset: Pagination offset for infinite scroll

        Returns:
            SearchResponse with ranked results, total count, query time, pagination info

        """
        start_time = time.time()

        # Tokenize query
        query_terms = self._tokenize(query)
        if not query_terms:
            return SearchResponse(
                query=query,
                filters=cast("dict[str, str | list[str]]", filters),
                total=0,
                results=[],
                took_ms=int((time.time() - start_time) * 1000),
                has_more=False,
            )

        # Find matching documents (documents containing at least one query term)
        matching_doc_ids: set[str] = set()
        for term in query_terms:
            if term in self.inverted_index:
                matching_doc_ids.update(self.inverted_index[term])

        # Apply filters
        filtered_doc_ids = self._apply_filters(matching_doc_ids, filters)

        # Rank results by BM25 score
        ranked_results = self._rank_results(list(filtered_doc_ids), query_terms)

        # Total before pagination
        total = len(ranked_results)

        # Apply pagination
        paginated_results = ranked_results[offset : offset + limit]

        # Generate search results with snippets
        search_results: list[SearchResult] = []
        for doc_id, score in paginated_results:
            doc = self.documents[doc_id]
            snippet, matches = self._generate_snippet(doc, query_terms)

            # Determine file type (must be Literal["file", "directory"])
            entry_type: Literal["file", "directory"] = "file"

            search_results.append(
                SearchResult(
                    path=doc.path,
                    name=doc.name,
                    type=entry_type,
                    score=score,
                    snippet=snippet,
                    metadata=doc.metadata,
                    matches=matches,
                )
            )

        # Calculate query time
        took_ms = int((time.time() - start_time) * 1000)

        return SearchResponse(
            query=query,
            filters=cast("dict[str, str | list[str]]", filters),
            total=total,
            results=search_results,
            took_ms=took_ms,
            has_more=offset + limit < total,
        )

    @staticmethod
    def _tokenize(text: str) -> list[str]:
        """Tokenize text into searchable terms.

        Converts to lowercase, removes punctuation (keeps alphanumeric and hyphens),
        splits on whitespace, filters empty strings and single characters.

        Args:
            text: Input text to tokenize

        Returns:
            List of tokens (lowercase, alphanumeric, length > 1)

        """
        # Lowercase
        text = text.lower()

        # Remove punctuation, keep alphanumeric and hyphens
        text = re.sub(r"[^a-z0-9\s\-]", " ", text)

        # Split on whitespace and filter short tokens (length > 1)
        return [t for t in text.split() if len(t) > 1]

    @staticmethod
    def _calculate_term_frequency(tokens: list[str]) -> dict[str, int]:
        """Calculate term frequency map from token list.

        Args:
            tokens: List of tokens

        Returns:
            Dictionary mapping term to occurrence count

        """
        return dict(Counter(tokens))

    def _calculate_idf(self, term: str) -> float:
        """Calculate BM25 IDF (Inverse Document Frequency) for term.

        Uses probabilistic BM25 IDF formula:
            IDF = log((N - df + 0.5) / (df + 0.5) + 1.0)

        Where N is total documents, df is document frequency (docs containing term).

        Args:
            term: Search term

        Returns:
            BM25 IDF score

        """
        df = len(self.inverted_index.get(term, set()))
        n = self.document_count

        if n == 0 or df == 0:
            return 0.0

        return math.log((n - df + 0.5) / (df + 0.5) + 1.0)

    def _calculate_bm25(self, term: str, doc_id: str) -> float:
        """Calculate BM25 score for term in document.

        BM25 formula:
            score = IDF × [(TF × (k1 + 1)) / (TF + k1 × (1 - b + b × doc_length / avgdl))]

        Args:
            term: Search term
            doc_id: Document ID

        Returns:
            BM25 score for term in document

        """
        doc = self.documents.get(doc_id)
        if doc is None:
            return 0.0

        # Get term frequency in document
        tf = doc.term_frequencies.get(term, 0)
        if tf == 0:
            return 0.0

        # Calculate IDF
        idf = self._calculate_idf(term)

        # BM25 formula
        numerator = tf * (self.k1 + 1)
        denominator = tf + self.k1 * (1 - self.b + self.b * doc.doc_length / self.avgdl)

        return idf * (numerator / denominator)

    @staticmethod
    def _calculate_base_metadata_boost(term: str, metadata: FileMetadata) -> float:
        """Calculate metadata boost for base fields common to all metadata types.

        Args:
            term: Query term to match
            metadata: Document metadata

        Returns:
            Boost score for base metadata fields

        """
        boost = 0.0
        if term in (metadata.title or "").lower():
            boost += 10.0
        if any(term in tag.lower() for tag in metadata.tags):
            boost += 5.0
        if term in (metadata.description or "").lower():
            boost += 3.0
        if term in (metadata.category or "").lower():
            boost += 2.0
        return boost

    @staticmethod
    def _calculate_type_specific_boost(term: str, metadata: FileMetadata) -> float:
        """Calculate metadata boost for type-specific fields.

        Args:
            term: Query term to match
            metadata: Document metadata

        Returns:
            Boost score for type-specific metadata fields

        """
        if isinstance(metadata, SpecMetadata):
            if any(term in dep.lower() for dep in metadata.dependencies):
                return 3.0
        elif isinstance(metadata, CommandMetadata):
            boost = 0.0
            if any(term in tool.lower() for tool in metadata.allowed_tools):
                boost += 3.0
            if any(term in example.lower() for example in metadata.usage_examples):
                boost += 2.0
            return boost
        return 0.0

    def _rank_results(self, doc_ids: list[str], query_terms: list[str]) -> list[tuple[str, float]]:
        """Rank documents by BM25 score with metadata boost.

        Sums BM25 scores for all query terms in each document. Adds bonus scores
        for metadata matches (base fields + type-specific fields).

        Args:
            doc_ids: List of document IDs to rank
            query_terms: List of query terms

        Returns:
            List of (doc_id, score) tuples sorted by score descending

        """
        scored_docs: list[tuple[str, float]] = []

        for doc_id in doc_ids:
            doc = self.documents[doc_id]
            bm25_score = sum(self._calculate_bm25(term, doc_id) for term in query_terms)

            metadata_boost = 0.0
            if doc.metadata:
                for term in query_terms:
                    metadata_boost += self._calculate_base_metadata_boost(term, doc.metadata)
                    metadata_boost += self._calculate_type_specific_boost(term, doc.metadata)

            total_score = bm25_score + metadata_boost
            scored_docs.append((doc_id, total_score))

        scored_docs.sort(key=lambda x: x[1], reverse=True)
        return scored_docs

    def _apply_filters(self, doc_ids: set[str], filters: dict[str, str]) -> set[str]:
        """Apply metadata and path filters to document set.

        Args:
            doc_ids: Set of document IDs to filter
            filters: Filter dictionary with optional keys (path, tag, category, status, file_type)

        Returns:
            Filtered set of document IDs

        """
        filtered = set(doc_ids)

        for doc_id in list(filtered):
            doc = self.documents[doc_id]
            if self._should_filter_document(doc, filters):
                filtered.discard(doc_id)

        return filtered

    @staticmethod
    def _should_filter_document(doc: Document, filters: dict[str, str]) -> bool:
        """Check if document should be filtered out.

        Args:
            doc: Document to check
            filters: Active filters

        Returns:
            True if document should be filtered out, False otherwise

        """
        # Path scoping
        if "path" in filters and filters["path"] and not doc.path.startswith(filters["path"]):
            return True

        # File type filter
        if "file_type" in filters and filters["file_type"]:
            file_type = Path(doc.name).suffix.lstrip(".")
            if file_type != filters["file_type"]:
                return True

        # Metadata filters (only apply if document has metadata)
        if doc.metadata:
            # Check if any metadata filter fails
            tag_filter_fails = "tag" in filters and filters["tag"] and filters["tag"] not in doc.metadata.tags
            category_filter_fails = (
                "category" in filters and filters["category"] and doc.metadata.category != filters["category"]
            )
            status_filter_fails = "status" in filters and filters["status"] and doc.metadata.status != filters["status"]

            if tag_filter_fails or category_filter_fails or status_filter_fails:
                return True
        # If document has no metadata, it won't match metadata filters
        elif any(k in filters and filters[k] for k in ["tag", "category", "status"]):
            return True

        return False

    def _generate_snippet(
        self,
        doc: Document,
        query_terms: list[str],
        max_lines: int = 5,
    ) -> tuple[str | None, list[SearchMatch]]:
        """Generate snippet with context around best match.

        Finds all matches of query terms in document, selects best match region
        (highest density of query terms), extracts surrounding context.

        Args:
            doc: Document to generate snippet from
            query_terms: List of query terms to highlight
            max_lines: Maximum lines of context around match

        Returns:
            Tuple of (snippet text, list of SearchMatch objects)

        """
        matches = self._find_matches(doc.content, query_terms)

        if not matches:
            return None, []

        # Find best match region (highest density of query terms)
        lines = doc.content.split("\n")
        best_line = matches[0][0]  # Default to first match

        # Count matches per line to find best region
        line_match_counts: dict[int, int] = defaultdict(int)
        for line_num, _, _ in matches:
            line_match_counts[line_num] += 1

        if line_match_counts:
            best_line = max(line_match_counts.items(), key=lambda x: x[1])[0]

        # Extract context around best match
        start_line = max(0, best_line - max_lines // 2)
        end_line = min(len(lines), best_line + max_lines // 2 + 1)

        snippet_lines = lines[start_line:end_line]
        snippet = "\n".join(snippet_lines)

        # Create SearchMatch objects for matches in snippet region
        search_matches: list[SearchMatch] = []
        for line_num, col_num, term in matches:
            if start_line <= line_num < end_line:
                # Get context (full line)
                context = lines[line_num] if line_num < len(lines) else ""

                search_matches.append(
                    SearchMatch(
                        line=line_num + 1,  # 1-indexed for display
                        column=col_num,  # 0-indexed as per spec
                        length=len(term),
                        context=context,
                    )
                )

        return snippet, search_matches

    @staticmethod
    def _find_matches(content: str, query_terms: list[str]) -> list[tuple[int, int, str]]:
        """Find all matches of query terms in content.

        Uses case-insensitive regex matching to find all occurrences.

        Args:
            content: Document content to search
            query_terms: List of query terms to find

        Returns:
            List of (line_number, column_number, term) tuples (0-indexed)

        """
        matches: list[tuple[int, int, str]] = []
        lines = content.split("\n")

        for line_num, line in enumerate(lines):
            line_lower = line.lower()
            for term in query_terms:
                # Find all occurrences of term in line
                start = 0
                while True:
                    pos = line_lower.find(term, start)
                    if pos == -1:
                        break
                    matches.append((line_num, pos, term))
                    start = pos + 1

        return matches
