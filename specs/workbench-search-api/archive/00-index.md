---
title: "Feature: Workbench Search API Phase Index"
description: "Phase index summarizing the five-stage rollout of full-text search across workbench docs, from metadata parsing to UX polish and validation."
type: "feature-spec"
tags: ["workbench", "search", "planning", "bm25", "metadata", "frontend", "fastapi"]
category: "workbench"
subcategory: "search"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/workbench-search-api/archive/01-backend-metadata-models-COMPLETED.md"
  - "specs/workbench-search-api/archive/02-backend-search-engine.md"
  - "specs/workbench-search-api/archive/03-frontend-api-integration.md"
  - "specs/workbench-search-api/archive/04-frontend-ui-components.md"
  - "specs/workbench-search-api/05-testing-validation.md"
phases: 5
---
# Workbench Search API - Phase Index

## Overview
The Workbench Search API extends the existing workbench files API with comprehensive search capabilities. This feature enables users and AI agents to efficiently discover project documentation through full-text content search and structured metadata queries. The implementation uses an in-memory inverted index with BM25 relevance ranking (industry-standard probabilistic ranking function), YAML frontmatter parsing for metadata extraction, and a modern infinite-scroll search UI with global search bar.

## Phase Breakdown

### Phase 1: Backend Foundation - Metadata & Models
**File:** `01-backend-metadata-models.md`
**Dependencies:** None - Foundation Phase
**Goals:**
- Add python-frontmatter dependency
- Implement YAML frontmatter parser with validation
- Define all Pydantic models for search API (FileMetadata, SearchResult, SearchMatch, SearchResponse)
- Create comprehensive unit tests for metadata parsing

**Validation:** `cd app/py/agentenv-api && uv run pytest tests/services/test_metadata_parser.py -v`

**Success Criteria:**
- python-frontmatter added to pyproject.toml
- Metadata parser extracts YAML frontmatter correctly
- All Pydantic models defined with proper validation
- Unit tests pass with >80% coverage

---

### Phase 2: Backend Search Engine
**File:** `02-backend-search-engine.md`
**Dependencies:** Phase 1 (requires Pydantic models)
**Goals:**
- Implement in-memory inverted index with BM25 scoring (k1=1.5, b=0.75)
- Create search endpoint at `GET /workbench-files/search`
- Integrate index building on application startup
- Add comprehensive search endpoint tests

**Validation:** `cd app/py/agentenv-api && uv run pytest tests/services/test_search_index.py tests/routers/test_workbench.py -v`

**Success Criteria:**
- Search index builds successfully from workbench files
- Search endpoint returns ranked results with snippets
- Metadata filtering works (tags, category, status)
- Path scoping and pagination implemented
- All backend tests pass with >80% coverage

---

### Phase 3: Frontend API Integration
**File:** `03-frontend-api-integration.md`
**Dependencies:** Phase 2 (requires search API endpoint)
**Goals:**
- Create Zod schemas mirroring Python Pydantic models
- Implement search API client function
- Build TanStack Query infinite hook for search
- Create search results page route
- Implement basic SearchBar component

**Validation:** `cd app/ts/client && pnpm type-check && pnpm vitest run search`

**Success Criteria:**
- All TypeScript types defined and validated with Zod
- Search API client successfully fetches results
- useWorkbenchSearch hook implements infinite scroll
- Search route navigates correctly with URL params
- SearchBar submits queries and navigates to results page
- TypeScript compilation succeeds with zero errors

---

### Phase 4: Frontend UI Components & UX
**File:** `04-frontend-ui-components.md`
**Dependencies:** Phase 3 (requires API client and search hook)
**Goals:**
- Implement SearchResults component with infinite scroll
- Create SearchResultCard with metadata display
- Build SearchFilters component for metadata filtering
- Integrate SearchBar into FileBrowser toolbar
- Add snippet highlighting with query term emphasis
- Implement loading, error, and empty states

**Validation:** `cd app/ts/client && pnpm vitest run && pnpm type-check`

**Success Criteria:**
- Search results display with infinite scroll
- Result cards show snippets with highlighted matches
- Metadata filters update search results
- SearchBar integrated into workbench file browser
- All loading/error/empty states render correctly
- Component unit tests pass

---

### Phase 5: Testing & Validation
**File:** `05-testing-validation.md`
**Dependencies:** Phase 4 (requires complete implementation)
**Goals:**
- Write comprehensive frontend component tests
- Implement E2E Playwright tests for complete search workflow
- Run all validation commands (backend + frontend)
- Perform manual testing of all features
- Verify performance and coverage targets

**Validation:** All commands in Validation Commands section

**Success Criteria:**
- Frontend unit tests achieve >90% coverage
- E2E tests pass for complete search workflow
- All linting and type checking passes (zero errors)
- Backend coverage >80%
- Manual testing checklist completed
- Performance targets met (<500ms search queries)
- Zero regressions in existing functionality

---

## Execution Order

Execute phases in numerical order:

1. **Phase 1: Backend Foundation - Metadata & Models** - Foundation phase establishing data models and metadata parsing
2. **Phase 2: Backend Search Engine** - Builds search index and API endpoint on Phase 1 models
3. **Phase 3: Frontend API Integration** - Creates type-safe frontend integration with Phase 2 API
4. **Phase 4: Frontend UI Components & UX** - Builds complete search UI using Phase 3 infrastructure
5. **Phase 5: Testing & Validation** - Validates complete implementation with comprehensive tests

Each phase must be fully implemented and validated before proceeding to the next phase.

## Original Spec

The complete original specification is available in `00-original.md` for reference.

## Notes

### Key Implementation Details
- **In-memory index**: Fast queries but requires rebuild on startup (~1-5s for <1000 files)
- **BM25 ranking**: Industry-standard probabilistic ranking with length normalization (superior to TF-IDF)
- **Infinite scroll**: Uses TanStack Query infinite queries for pagination
- **Type safety**: End-to-end type safety from Python Pydantic to TypeScript Zod

### Performance Targets
- Index build time: <5s for 1000 files
- Search query time: <500ms for typical queries
- Index memory usage: ~1-2MB per 100 markdown files

### Security
- Reuses existing `validate_safe_path()` for directory traversal prevention
- Read-only access to `.claude/` and `specs/` directories only
- No write operations, safe for Docker `:ro` mounts

### Future Enhancements (Out of Scope)
- Fuzzy search with typo tolerance
- Search suggestions/autocomplete
- Boolean operators (AND, OR, NOT)
- Semantic search with embeddings
- Incremental index updates (watch mode)
