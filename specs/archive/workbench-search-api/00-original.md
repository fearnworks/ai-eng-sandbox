---
title: "Feature: Workbench Search API"
description: "Original end-to-end search proposal covering metadata parsing, BM25 indexing, and a full-stack UI for discovering workbench documentation."
type: "feature-spec"
tags: ["workbench", "search", "fastapi", "bm25", "frontend", "metadata", "tanstack"]
category: "workbench"
subcategory: "search"
version: "1.0"
last_updated: "2025-11-02"
status: "archived"
dependencies: []
phases: 5
---
# Feature: Workbench Search API

## Feature Description
The Workbench Search API extends the existing workbench files API with comprehensive search capabilities, enabling users and AI agents to efficiently discover and retrieve project documentation through full-text content search and structured metadata queries. The implementation uses an in-memory inverted index for fast queries with TF-IDF relevance ranking, YAML frontmatter parsing for metadata extraction (tags, categories, status, etc.), and a modern infinite-scroll search results UI accessible from a global search bar.

## User Story
As a developer or AI agent working with the AgentEnv codebase
I want to search across all workbench documentation (`.claude/` and `specs/`) using keywords and metadata filters
So that I can quickly find relevant references, specifications, and guides without manually browsing directories

## Problem Statement
The current workbench files API provides excellent browsing and content retrieval capabilities, but lacks search functionality. Users must navigate directory hierarchies manually to find documentation, which is inefficient when:
- Looking for documents by topic (e.g., "all deployment guides")
- Searching for specific keywords across multiple files
- Filtering by metadata attributes (tags, categories, status)
- Discovering related documents

The metadata specification (`.claude/references/METADATA-SPEC.md`) defines rich structured data in YAML frontmatter, but this metadata is not indexed or searchable. This limits the value of the metadata system and makes it difficult to leverage the categorization, tagging, and relationship information.

## Solution Statement
Implement a comprehensive search system with three core components:

1. **Backend Search Index**: Build an in-memory inverted index on application startup that indexes both file content and parsed YAML frontmatter metadata. Use TF-IDF scoring for relevance ranking and support both keyword queries and structured metadata filters.

2. **Search API Endpoint**: Add `GET /workbench-files/search` with query parameters for search terms, metadata filters (tags, category, status, type), path scoping, and pagination (limit/offset for infinite scroll).

3. **Frontend Search UI**: Create a global search bar in the workbench file browser with a dedicated search results page (`/workbench/search`) featuring infinite scroll, result snippets with highlighted matches, metadata chips, and filter controls.

## Relevant Files

### Backend Files (Python)
- **`app/py/agentenv-api/src/agentenv_api/routers/workbench.py`** - Existing workbench router where search endpoint will be added. Contains path validation, directory browsing, and file content retrieval logic to build upon.

- **`app/py/agentenv-api/src/agentenv_api/main.py`** - FastAPI application initialization. Will need to trigger index building on startup.

- **`app/py/agentenv-api/pyproject.toml`** - Python dependencies managed by `uv`. Need to add `python-frontmatter` for YAML parsing.

- **`app/py/agentenv-api/tests/routers/test_workbench.py`** - Existing workbench router tests. Will add comprehensive search endpoint tests.

### Frontend Files (TypeScript/React)
- **`app/ts/client/src/routes/workbench/$.tsx`** - Current workbench splat route for browsing. Will add search bar component here.

- **`app/ts/client/src/components/data/FileBrowser.tsx`** - File browser component. Will integrate search bar into toolbar.

- **`app/ts/client/src/components/data/FileViewer.tsx`** - File viewer component. May reuse for search result previews.

- **`app/ts/client/src/hooks/api/useWorkbenchBrowse.ts`** - TanStack Query hook for directory browsing. Pattern to follow for search hook.

- **`app/ts/client/src/hooks/api/useWorkbenchContent.ts`** - TanStack Query hook for file content. Pattern to follow for search hook.

- **`app/ts/client/src/api/client.ts`** - API client functions. Will add `searchWorkbenchFiles` function.

- **`app/ts/client/src/schemas/workbench-search.schema.ts`** - Existing search params schema. Will extend with search query and filter parameters.

### Reference Files
- **`.claude/references/METADATA-SPEC.md`** - Metadata specification defining all YAML frontmatter fields. Defines the schema for metadata extraction and search filtering.

- **`specs/workbench-files-api/00-index.md`** - Index of workbench API specs. Will reference this new search spec.

- **`specs/workbench-files-api/06-end-to-end-integration.md`** - Integration testing patterns to follow.

### New Files

#### Backend
- **`app/py/agentenv-api/src/agentenv_api/services/search_index.py`** - In-memory search index implementation with inverted index, TF-IDF scoring, and index building/updating logic.

- **`app/py/agentenv-api/src/agentenv_api/services/metadata_parser.py`** - YAML frontmatter parsing utilities to extract metadata from markdown files and validate against metadata spec.

- **`app/py/agentenv-api/src/agentenv_api/models/search.py`** - Pydantic models for search API (SearchQuery, SearchResult, SearchMatch, SearchResponse, FileMetadata).

- **`app/py/agentenv-api/tests/services/test_search_index.py`** - Unit tests for search index logic.

- **`app/py/agentenv-api/tests/services/test_metadata_parser.py`** - Unit tests for metadata parsing.

#### Frontend
- **`app/ts/client/src/routes/workbench/search.tsx`** - Dedicated search results page route with infinite scroll, filters, and result display.

- **`app/ts/client/src/components/workbench/SearchBar.tsx`** - Global search bar component with autocomplete/suggestions (future enhancement).

- **`app/ts/client/src/components/workbench/SearchResults.tsx`** - Search results list component with infinite scroll and result cards.

- **`app/ts/client/src/components/workbench/SearchFilters.tsx`** - Metadata filter controls (tags, category, status, type).

- **`app/ts/client/src/components/workbench/SearchResultCard.tsx`** - Individual search result card with snippet, metadata chips, and navigation.

- **`app/ts/client/src/hooks/api/useWorkbenchSearch.ts`** - TanStack Query infinite query hook for search.

- **`app/ts/client/src/schemas/search.schema.ts`** - Zod schemas for search API types (mirroring Python Pydantic models).

- **`app/ts/client/src/test/workbench/search.test.tsx`** - Component tests for search UI.

- **`app/ts/client/src/test/e2e/workbench-search.spec.ts`** - Playwright E2E tests for search workflow.

## Implementation Plan

### Phase 1: Backend Foundation
Set up the core search infrastructure with metadata parsing, index building, and the search API endpoint. This phase focuses on correctness and test coverage before frontend integration.

**Key deliverables**:
- YAML frontmatter parser with validation
- In-memory inverted index with TF-IDF ranking
- Search API endpoint with query and filter support
- Comprehensive test suite (>80% coverage)

### Phase 2: Core Implementation
Build the frontend search UI with TanStack Router integration, infinite scroll results, and type-safe API integration. Connect the search bar to the backend and display results.

**Key deliverables**:
- Search results page route
- TanStack Query infinite hook
- Search bar component
- Result display with snippets

### Phase 3: Integration and Enhancement
Polish the UX with metadata filters, result highlighting, loading states, empty states, and end-to-end testing. Validate the complete search workflow.

**Key deliverables**:
- Metadata filter UI
- Snippet highlighting
- Loading/error/empty states
- E2E test coverage
- Performance validation

## Step by Step Tasks

### 1. Add Python Dependencies
- Run `cd app/py/agentenv-api && uv add python-frontmatter` to add YAML frontmatter parsing library
- Verify dependency added to `pyproject.toml`

### 2. Create Metadata Parser Module
- Create `app/py/agentenv-api/src/agentenv_api/services/metadata_parser.py`
- Implement `parse_frontmatter(content: str) -> dict[str, Any] | None` to extract YAML frontmatter
- Implement `validate_metadata(metadata: dict) -> FileMetadata` to validate against metadata spec
- Define `FileMetadata` Pydantic model with all fields from METADATA-SPEC.md
- Handle parsing errors gracefully (return None for invalid/missing frontmatter)
- Write unit tests in `tests/services/test_metadata_parser.py`:
  - Test valid frontmatter extraction
  - Test invalid YAML handling
  - Test missing frontmatter (non-markdown files)
  - Test metadata validation (required fields, enum values)

### 3. Create Search Index Module
- Create `app/py/agentenv-api/src/agentenv_api/services/search_index.py`
- Implement `SearchIndex` class with:
  - `__init__(workbench_path: Path, allowed_dirs: list[str])` - Initialize index
  - `build_index() -> None` - Build inverted index from all files
  - `search(query: str, filters: dict, limit: int, offset: int) -> SearchResponse` - Execute search
  - `_tokenize(text: str) -> list[str]` - Tokenize text (lowercase, remove punctuation)
  - `_calculate_tf_idf(term: str, doc_id: str) -> float` - TF-IDF scoring
  - `_rank_results(matches: list, query_terms: list) -> list` - Sort by relevance
- Index structure:
  - `inverted_index: dict[str, set[str]]` - Term to document IDs
  - `documents: dict[str, Document]` - Document ID to Document metadata
  - `Document` dataclass: path, content, metadata, term_frequencies, modified_time
- Support metadata filtering (tags, category, status, type)
- Write unit tests in `tests/services/test_search_index.py`:
  - Test index building from directory
  - Test query matching (exact, partial)
  - Test TF-IDF ranking
  - Test metadata filtering (tags, category, status)
  - Test pagination (limit/offset)
  - Test empty query handling
  - Test path scoping

### 4. Create Search API Models
- Create `app/py/agentenv-api/src/agentenv_api/models/search.py`
- Define Pydantic models:
  - `FileMetadata` - All fields from METADATA-SPEC.md (title, description, type, tags, category, subcategory, version, last_updated, status, sources, related, author, contributors)
  - `SearchMatch` - line: int, column: int, length: int, context: str (snippet around match)
  - `SearchResult` - path: str, name: str, type: Literal["file", "directory"], score: float, snippet: str | None, metadata: FileMetadata | None, matches: list[SearchMatch]
  - `SearchResponse` - query: str, filters: dict[str, Any], total: int, results: list[SearchResult], took_ms: int, has_more: bool
- Include JSON schema examples for OpenAPI docs
- Add `model_config` with validation settings

### 5. Implement Search Endpoint
- Update `app/py/agentenv-api/src/agentenv_api/routers/workbench.py`
- Add search endpoint:
```python
@router.get("/search")
async def search_workbench(
    q: Annotated[str, Query(description="Search query", min_length=1)],
    path: Annotated[str, Query(description="Limit to directory")] = "",
    tag: Annotated[str | None, Query(description="Filter by tag")] = None,
    category: Annotated[str | None, Query(description="Filter by category")] = None,
    status: Annotated[str | None, Query(description="Filter by status")] = None,
    file_type: Annotated[str | None, Query(description="Filter by file type")] = None,
    limit: Annotated[int, Query(description="Max results", ge=1, le=100)] = 20,
    offset: Annotated[int, Query(description="Pagination offset", ge=0)] = 0,
) -> SearchResponse:
```
- Validate path with existing `validate_safe_path()` function
- Build filters dict from query params
- Execute search via `SearchIndex.search()`
- Return `SearchResponse` with results and pagination info
- Add comprehensive docstring with Args, Returns, Raises

### 6. Initialize Search Index on Startup
- Update `app/py/agentenv-api/src/agentenv_api/main.py`
- Create global `SearchIndex` instance
- Add startup event handler to build index:
```python
@app.on_event("startup")
async def startup_event():
    logger.info("Building workbench search index...")
    search_index.build_index()
    logger.info(f"Index built: {len(search_index.documents)} documents")
```
- Make search_index available to router via dependency injection or module-level variable

### 7. Write Backend Tests
- Update `app/py/agentenv-api/tests/routers/test_workbench.py`
- Add search endpoint tests:
  - Test basic keyword search
  - Test metadata filtering (tag, category, status)
  - Test path scoping
  - Test pagination (limit/offset)
  - Test empty results
  - Test invalid query (empty string)
  - Test result ranking (verify TF-IDF ordering)
  - Test snippet generation
  - Test cross-file search
- Run `cd app/py/agentenv-api && uv run pytest tests/routers/test_workbench.py -v` to validate
- Ensure >80% coverage: `uv run pytest --cov=agentenv_api --cov-report=term-missing`

### 8. Create Frontend Search Schemas
- Create `app/ts/client/src/schemas/search.schema.ts`
- Define Zod schemas mirroring Python models:
  - `FileMetadataSchema` - All metadata fields from METADATA-SPEC.md
  - `SearchMatchSchema` - line, column, length, context
  - `SearchResultSchema` - path, name, type, score, snippet, metadata, matches
  - `SearchResponseSchema` - query, filters, total, results, took_ms, has_more
  - `WorkbenchSearchQuerySchema` - q, path, tag, category, status, file_type, limit, offset
- Export TypeScript types: `export type FileMetadata = z.infer<typeof FileMetadataSchema>`
- Add Zod refinements for validation (min_length, enums, etc.)

### 9. Create Search API Client
- Update `app/ts/client/src/api/client.ts`
- Add `searchWorkbenchFiles` function:
```typescript
export async function searchWorkbenchFiles(params: WorkbenchSearchQuery): Promise<SearchResponse> {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const response = await fetch(`${API_BASE_URL}/workbench-files/search?${searchParams}`);
  if (!response.ok) throw new Error(`Search failed: ${response.statusText}`);

  const data = await response.json();
  return SearchResponseSchema.parse(data);
}
```
- Handle error responses (400, 403, 500)
- Validate response with Zod schema

### 10. Create Search Hook
- Create `app/ts/client/src/hooks/api/useWorkbenchSearch.ts`
- Implement TanStack Query infinite query hook:
```typescript
export function useWorkbenchSearch(
  query: string,
  filters?: Partial<WorkbenchSearchQuery>,
  options?: UseInfiniteQueryOptions
) {
  return useInfiniteQuery({
    queryKey: ["workbench", "search", query, filters],
    queryFn: ({ pageParam = 0 }) =>
      searchWorkbenchFiles({
        q: query,
        ...filters,
        offset: pageParam
      }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.has_more
        ? allPages.reduce((sum, p) => sum + p.results.length, 0)
        : undefined,
    enabled: query.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}
```
- Export hook with JSDoc documentation

### 11. Create Search Results Page Route
- Create `app/ts/client/src/routes/workbench/search.tsx`
- Define route with search params validation:
```typescript
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

const searchParamsSchema = z.object({
  q: z.string().min(1),
  tag: z.string().optional(),
  category: z.string().optional(),
  status: z.string().optional(),
  path: z.string().optional(),
});

export const Route = createFileRoute('/workbench/search')({
  validateSearch: searchParamsSchema,
  component: WorkbenchSearchPage,
});
```
- Implement `WorkbenchSearchPage` component with:
  - Search query from URL params
  - Filter controls
  - Results list with infinite scroll
  - Loading/error/empty states

### 12. Create SearchBar Component
- Create `app/ts/client/src/components/workbench/SearchBar.tsx`
- Implement search input with:
  - Controlled input with local state
  - Submit on Enter key or search button click
  - Navigation to `/workbench/search?q=...` on submit
  - Clear button to reset input
  - Placeholder text: "Search workbench files..."
  - Icon: SearchIcon from @mui/icons-material
- Props interface:
```typescript
interface SearchBarProps {
  initialQuery?: string;
  onSearch?: (query: string) => void;
}
```
- Use Material-UI TextField with InputAdornment

### 13. Create SearchResults Component
- Create `app/ts/client/src/components/workbench/SearchResults.tsx`
- Implement infinite scroll results list:
  - Use `useWorkbenchSearch` hook
  - Render `SearchResultCard` for each result
  - Intersection Observer for infinite scroll trigger
  - "Load more" button as fallback
  - Show total results count
  - Show search time (took_ms)
- Props interface:
```typescript
interface SearchResultsProps {
  query: string;
  filters?: Partial<WorkbenchSearchQuery>;
}
```
- Use Material-UI List/Stack for layout

### 14. Create SearchResultCard Component
- Create `app/ts/client/src/components/workbench/SearchResultCard.tsx`
- Implement result card with:
  - File icon based on type (markdown, JSON, etc.)
  - File name as clickable link to file viewer
  - Metadata chips (tags, category, status) if available
  - Snippet with highlighted query terms
  - File path breadcrumb
  - Relevance score indicator (optional)
- Props interface:
```typescript
interface SearchResultCardProps {
  result: SearchResult;
  query: string;
}
```
- Use Material-UI Card, CardContent, Chip, Typography
- Implement snippet highlighting with `<mark>` tags

### 15. Create SearchFilters Component
- Create `app/ts/client/src/components/workbench/SearchFilters.tsx`
- Implement filter controls:
  - Tag autocomplete/select (multi-select)
  - Category dropdown
  - Status dropdown
  - File type dropdown
  - Path scope input
  - Clear filters button
- Props interface:
```typescript
interface SearchFiltersProps {
  filters: Partial<WorkbenchSearchQuery>;
  onFiltersChange: (filters: Partial<WorkbenchSearchQuery>) => void;
  availableTags?: string[];
  availableCategories?: string[];
}
```
- Use Material-UI Autocomplete, Select, TextField
- Update URL params on filter change

### 16. Integrate Search Bar into FileBrowser
- Update `app/ts/client/src/components/data/FileBrowser.tsx`
- Add `SearchBar` component to toolbar (above file list)
- Pass current path as default path filter
- Use responsive layout (full width on mobile, inline on desktop)

### 17. Implement Snippet Highlighting
- Update `app/ts/client/src/components/workbench/SearchResultCard.tsx`
- Implement `highlightMatches(text: string, query: string) => ReactNode`:
  - Split text by query terms (case-insensitive)
  - Wrap matches in `<mark>` tags with theme-aware styling
  - Preserve original text casing
- Use `useMemo` for performance
- Style `<mark>` with theme colors:
```typescript
sx={{
  mark: {
    backgroundColor: theme.palette.warning.light,
    color: theme.palette.warning.contrastText,
    fontWeight: 'bold',
  }
}}
```

### 18. Add Loading and Error States
- Update `app/ts/client/src/routes/workbench/search.tsx`
- Add loading state:
  - Show skeleton cards while fetching
  - Use Material-UI Skeleton component
  - Display "Searching..." message
- Add error state:
  - Use existing ErrorAlert component
  - Show error message with retry button
  - Handle network errors, API errors
- Add empty state:
  - "No results found for '{query}'" message
  - Suggestions: "Try different keywords or filters"
  - Link back to browse

### 19. Write Frontend Unit Tests
- Create `app/ts/client/src/test/workbench/search.test.tsx`
- Test components with React Testing Library:
  - SearchBar: input, submit, clear
  - SearchResults: infinite scroll, loading, error, empty
  - SearchResultCard: rendering, highlighting, metadata chips
  - SearchFilters: filter selection, clear
- Mock TanStack Query responses with MSW
- Test hook: `useWorkbenchSearch` with mock data
- Run tests: `cd app/ts/client && pnpm vitest run`

### 20. Write E2E Tests
- Create `app/ts/client/src/test/e2e/workbench-search.spec.ts`
- Test complete search workflow with Playwright:
  - Navigate to workbench
  - Enter search query in search bar
  - Verify results page navigation
  - Verify results display
  - Click on result to view file
  - Apply metadata filters
  - Verify filtered results
  - Scroll to trigger infinite scroll
  - Verify more results loaded
- Run E2E tests: `pnpm test:browser:e2e:run`

### 21. Run All Validation Commands
- Ensure zero errors from all validation commands (see Validation Commands section)
- Fix any linting, type checking, or test failures
- Verify >80% backend coverage, >90% frontend coverage
- Manually test search workflow in browser

## Testing Strategy

### Unit Tests

**Backend (pytest)**:
- **Metadata Parser Tests** (`tests/services/test_metadata_parser.py`):
  - Valid YAML frontmatter extraction from markdown
  - Invalid YAML handling (malformed, missing closing ---)
  - Non-markdown files (no frontmatter)
  - Metadata validation (required fields, enum values, date format)
  - Edge cases: empty frontmatter, partial metadata

- **Search Index Tests** (`tests/services/test_search_index.py`):
  - Index building from test directory
  - Query matching (single term, multi-term, phrase)
  - TF-IDF ranking correctness
  - Metadata filtering (tag, category, status, combinations)
  - Pagination (limit/offset, has_more flag)
  - Path scoping (limit search to subdirectory)
  - Empty query/no results handling
  - Special characters in query

- **Search Endpoint Tests** (`tests/routers/test_workbench.py`):
  - Basic search with results
  - Search with metadata filters
  - Search with path scope
  - Pagination (multiple pages)
  - Invalid query (empty, too short)
  - Invalid filters (invalid status value)
  - No results scenario
  - Performance test (large result set)

**Frontend (Vitest + React Testing Library)**:
- **SearchBar Component** (`test/workbench/search.test.tsx`):
  - Render with initial query
  - Input change updates state
  - Submit triggers navigation
  - Clear button resets input
  - Enter key submits

- **SearchResults Component**:
  - Render results from hook
  - Loading state shows skeletons
  - Error state shows ErrorAlert
  - Empty state shows message
  - Infinite scroll triggers fetch

- **SearchResultCard Component**:
  - Render result with metadata
  - Highlight query matches
  - Metadata chips display correctly
  - Click navigates to file

- **SearchFilters Component**:
  - Filter selection updates state
  - Clear filters resets all
  - Multi-select tags
  - Dropdown selections

- **useWorkbenchSearch Hook**:
  - Initial fetch with query
  - Infinite scroll pagination
  - Filter changes refetch
  - Empty query disabled
  - Error handling

### Integration Tests

**Backend Integration**:
- **Full Search Workflow** (`tests/routers/test_workbench.py`):
  - Create test workbench directory with sample files
  - Build search index
  - Execute search queries
  - Verify results match expectations
  - Test cross-file search
  - Test metadata-only matches (tag but not content)

**Frontend Integration**:
- **Search Page Integration** (`test/workbench/search-integration.test.tsx`):
  - Mock API with MSW
  - Render search page with query
  - Verify hook fetches data
  - Verify results render
  - Verify infinite scroll fetches next page
  - Verify filter changes trigger refetch

### Edge Cases

1. **Empty Search Query**: Should show validation error or disable search
2. **No Results**: Display helpful empty state with suggestions
3. **Very Long Query**: Handle gracefully (truncate or error)
4. **Special Characters**: Ensure proper escaping in query
5. **Large Result Set**: Test pagination, infinite scroll performance
6. **Malformed Metadata**: Index files even if frontmatter invalid
7. **Binary Files**: Skip non-text files, don't crash
8. **Symlinks**: Handle safely, prevent infinite loops
9. **Permission Errors**: Graceful failure if file unreadable
10. **Concurrent Searches**: Ensure index thread-safe (if needed)
11. **Search While Index Building**: Handle startup race condition
12. **Network Errors**: Retry logic, offline handling
13. **Stale Results**: Proper cache invalidation
14. **URL Encoding**: Special characters in query params
15. **Very Long File Content**: Snippet extraction performance

## Acceptance Criteria

1. ✅ **Search Endpoint**: `GET /workbench-files/search` returns relevant results with TF-IDF ranking
2. ✅ **Metadata Filtering**: Can filter by tags, category, status, file type
3. ✅ **Path Scoping**: Can limit search to specific directory (e.g., only `.claude/`)
4. ✅ **Pagination**: Supports limit/offset with `has_more` flag for infinite scroll
5. ✅ **YAML Parsing**: Extracts and validates metadata from markdown frontmatter
6. ✅ **Snippet Generation**: Returns context snippet around matches (3-5 lines)
7. ✅ **Global Search Bar**: Visible in workbench file browser toolbar
8. ✅ **Search Results Page**: Dedicated route at `/workbench/search?q=...`
9. ✅ **Infinite Scroll**: Auto-loads more results on scroll to bottom
10. ✅ **Result Highlighting**: Query terms highlighted in snippets
11. ✅ **Metadata Display**: Tags, category, status shown as chips on results
12. ✅ **Filter UI**: Controls for all metadata filters with multi-select tags
13. ✅ **Loading States**: Skeleton loaders during fetch
14. ✅ **Error Handling**: Error alerts with retry, graceful degradation
15. ✅ **Empty States**: Helpful message when no results found
16. ✅ **Type Safety**: Full TypeScript types, Zod validation, Pydantic models
17. ✅ **Test Coverage**: >80% backend, >90% frontend coverage
18. ✅ **Performance**: Search returns in <500ms for typical queries (<1000 files)
19. ✅ **Security**: Proper path validation, no directory traversal vulnerabilities
20. ✅ **Documentation**: OpenAPI docs auto-generated, JSDoc comments on public APIs

## Validation Commands

Execute every command to validate the feature works correctly with zero regressions.

**Backend Validation**:
```bash
# Run all backend tests with coverage
cd app/py/agentenv-api && uv run pytest tests/ -v --cov=agentenv_api --cov-report=term-missing

# Run only search-related tests
cd app/py/agentenv-api && uv run pytest tests/routers/test_workbench.py::test_search_workbench -v
cd app/py/agentenv-api && uv run pytest tests/services/test_search_index.py -v
cd app/py/agentenv-api && uv run pytest tests/services/test_metadata_parser.py -v

# Type checking (mypy strict mode)
cd app/py/agentenv-api && uv run mypy src/

# Linting and formatting
cd app/py/agentenv-api && uv run ruff check src/
cd app/py/agentenv-api && uv run ruff format --check src/
```

**Frontend Validation**:
```bash
# Run all frontend unit tests
cd app/ts/client && pnpm vitest run

# Run only search-related tests
cd app/ts/client && pnpm vitest run search

# Run E2E tests
cd app/ts/client && pnpm test:browser:e2e:run

# Type checking
cd app/ts/client && pnpm type-check

# Linting
cd app/ts/client && pnpm biome check src/
```

**Integration Validation**:
```bash
# Start full stack in Docker
docker compose up -d

# Wait for services to be healthy
docker compose ps

# Manual testing:
# 1. Navigate to http://localhost:5173/workbench
# 2. Enter search query in search bar
# 3. Verify results page loads at /workbench/search?q=...
# 4. Verify results display with snippets and metadata
# 5. Apply tag filter, verify results update
# 6. Scroll to bottom, verify infinite scroll loads more
# 7. Click result, verify file viewer opens
# 8. Search for tag:"react", verify metadata-only results
# 9. Search with path filter, verify scoped results
# 10. Empty query, verify validation/empty state

# Run validation script (if exists)
./scripts/validate.sh
```

**Performance Validation**:
```bash
# Benchmark search endpoint (requires httpie or curl + time)
cd app/py/agentenv-api
uv run pytest tests/routers/test_workbench.py::test_search_performance -v

# Check index build time (should be in startup logs)
docker compose logs agentenv-api | grep "Index built"

# Expected: <1s for ~100 files, <5s for ~1000 files
```

## Notes

### Dependencies Added
- **Backend**: `python-frontmatter` (0.5.0 or latest) - YAML frontmatter parsing
  - Install: `cd app/py/agentenv-api && uv add python-frontmatter`

### Performance Considerations
- **Index Size**: In-memory index will use ~1-2MB per 100 markdown files (estimate)
- **Build Time**: Index building on startup adds ~1-5s for typical repos (<1000 files)
- **Query Time**: TF-IDF search should complete in <100ms for most queries
- **Memory**: Index stored in memory, consider disk cache for very large repos (future)

### Future Enhancements (Out of Scope)
1. **Fuzzy Search**: Typo tolerance with edit distance (Levenshtein)
2. **Search Suggestions**: Autocomplete based on indexed terms
3. **Stemming/Lemmatization**: Linguistic normalization (e.g., "running" matches "run")
4. **Boolean Operators**: Support `AND`, `OR`, `NOT` in queries
5. **Phrase Search**: Exact phrase matching with quotes `"exact phrase"`
6. **Semantic Search**: Embedding-based similarity search (vector DB)
7. **Search Analytics**: Track popular queries, click-through rates
8. **Index Updates**: Incremental index updates on file changes (watch mode)
9. **Export Results**: Download search results as CSV/JSON
10. **Saved Searches**: Save frequent queries for quick access

### Related Specs
- **`specs/workbench-files-api/00-index.md`** - Index of workbench API specs
- **`specs/workbench-files-api/06-end-to-end-integration.md`** - Integration testing patterns
- **`specs/workbench-files-api/07-route-params-navigation.md`** - TanStack Router navigation patterns
- **`.claude/references/METADATA-SPEC.md`** - Metadata field definitions

### Security Considerations
- **Path Validation**: Reuse existing `validate_safe_path()` to prevent directory traversal
- **Query Sanitization**: No SQL injection risk (in-memory, no SQL), but validate query length
- **Rate Limiting**: Consider adding rate limiting if search is expensive (future)
- **Read-Only Access**: Search only reads files, never writes (safe for Docker `:ro` mounts)

### Accessibility
- **Keyboard Navigation**: Search bar accessible via Tab, submit via Enter
- **Screen Readers**: ARIA labels on search input, results, filters
- **Focus Management**: Maintain focus on search input after submit
- **Skip Links**: Allow skipping to results or filters

### Browser Compatibility
- **Modern Browsers**: Chrome/Edge 90+, Firefox 88+, Safari 14+ (ES2020 features)
- **Intersection Observer**: Required for infinite scroll (widely supported)
- **Fetch API**: Required for API calls (polyfill not needed for target browsers)
