---
title: "Feature: Phase 5 - Workbench Search Testing & Validation"
description: "Planned end-to-end validation for the workbench search experience, covering Playwright flows, coverage targets, and manual QA."
type: "feature-spec"
tags: ["workbench", "search", "testing", "playwright", "validation", "frontend", "backend"]
category: "workbench"
subcategory: "search-validation"
version: "1.0"
last_updated: "2025-11-02"
status: "in-progress"
dependencies:
  - "specs/workbench-search-api/archive/04-frontend-ui-components.md"
phases: 1
---
# Phase 5: Testing & Validation

## Phase Description
Comprehensive testing and validation phase to ensure the complete search feature works flawlessly with zero regressions. This phase adds E2E Playwright tests for the complete user workflow, validates all acceptance criteria, runs full test suites for both backend and frontend, and performs manual testing to ensure production readiness.

## Phase Dependencies
**Phase 4: Frontend UI Components & UX** (requires complete implementation of all features)

## Phase Goals
- Write comprehensive E2E Playwright tests for complete search workflow
- Run all backend tests with >80% coverage requirement
- Run all frontend tests with >90% coverage requirement
- Validate all acceptance criteria from original spec
- Perform manual testing checklist for UX validation
- Verify performance targets (<500ms queries, <5s index build)

## Relevant Files

### Files to Modify
None - This phase focuses on testing existing implementation

### New Files
- **`app/ts/client/src/test/e2e/workbench-search.spec.ts`** - Playwright E2E tests

### All Implementation Files (Testing Targets)
- Backend: search_index.py, metadata_parser.py, search.py, workbench.py
- Frontend: All search components, hooks, schemas, API client
- Routes: workbench/search.tsx

## Step by Step Tasks

### 1. Write E2E Playwright Tests
- Create new file `app/ts/client/src/test/e2e/workbench-search.spec.ts`
- Import Playwright test utilities:
```typescript
import { test, expect } from '@playwright/test';
```
- Write test suite:
```typescript
test.describe('Workbench Search', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to workbench page
    await page.goto('http://localhost:5173/workbench');
  });

  test('search bar is visible in file browser', async ({ page }) => {
    // Verify search bar is present
    const searchInput = page.getByPlaceholder('Search workbench files...');
    await expect(searchInput).toBeVisible();
  });

  test('basic search workflow', async ({ page }) => {
    // Enter search query
    const searchInput = page.getByPlaceholder('Search workbench files...');
    await searchInput.fill('docker');
    await searchInput.press('Enter');

    // Verify navigation to search results page
    await expect(page).toHaveURL(/\/workbench\/search\?q=docker/);

    // Verify results display
    await expect(page.getByText(/results found/i)).toBeVisible();

    // Verify result cards are present
    const resultCards = page.locator('[role="article"]').first();
    await expect(resultCards).toBeVisible();
  });

  test('search with no results', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search workbench files...');
    await searchInput.fill('xyznonexistentquery123');
    await searchInput.press('Enter');

    // Verify empty state
    await expect(page.getByText(/no results found/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /back to browse/i })).toBeVisible();
  });

  test('search result navigation', async ({ page }) => {
    // Perform search
    const searchInput = page.getByPlaceholder('Search workbench files...');
    await searchInput.fill('docker');
    await searchInput.press('Enter');

    // Wait for results
    await page.waitForSelector('[role="article"]');

    // Click on first result
    const firstResult = page.locator('[role="article"]').first();
    const resultLink = firstResult.getByRole('link').first();
    await resultLink.click();

    // Verify navigation to file viewer
    await expect(page).toHaveURL(/\/workbench\/.+/);
  });

  test('metadata filter - category', async ({ page }) => {
    // Navigate to search with query
    await page.goto('http://localhost:5173/workbench/search?q=deployment');

    // Wait for results
    await page.waitForSelector('[role="article"]');

    // Open category filter
    const categorySelect = page.getByLabel('Category');
    await categorySelect.click();

    // Select a category (e.g., "deployment")
    await page.getByRole('option', { name: 'deployment' }).click();

    // Verify URL updated with filter
    await expect(page).toHaveURL(/category=deployment/);

    // Verify filtered results
    await expect(page.getByText(/results found/i)).toBeVisible();
  });

  test('metadata filter - status', async ({ page }) => {
    await page.goto('http://localhost:5173/workbench/search?q=guide');

    await page.waitForSelector('[role="article"]');

    // Filter by stable status
    const statusSelect = page.getByLabel('Status');
    await statusSelect.click();
    await page.getByRole('option', { name: 'Stable' }).click();

    // Verify URL updated
    await expect(page).toHaveURL(/status=stable/);
  });

  test('clear filters', async ({ page }) => {
    // Navigate with filters
    await page.goto('http://localhost:5173/workbench/search?q=docker&category=deployment&status=stable');

    // Click clear filters button
    const clearButton = page.getByRole('button', { name: /clear all/i });
    await clearButton.click();

    // Verify filters cleared in URL
    await expect(page).toHaveURL(/^[^&]*\?q=docker$/);
  });

  test('infinite scroll pagination', async ({ page }) => {
    // Search with many results
    await page.goto('http://localhost:5173/workbench/search?q=the');

    // Wait for initial results
    await page.waitForSelector('[role="article"]');

    // Count initial results
    const initialCount = await page.locator('[role="article"]').count();

    // Scroll to bottom to trigger infinite scroll
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    // Wait for more results to load
    await page.waitForTimeout(1000);

    // Verify more results loaded
    const newCount = await page.locator('[role="article"]').count();
    expect(newCount).toBeGreaterThan(initialCount);
  });

  test('query highlighting in snippets', async ({ page }) => {
    await page.goto('http://localhost:5173/workbench/search?q=docker');

    await page.waitForSelector('[role="article"]');

    // Verify <mark> tags for highlighting
    const highlightedText = page.locator('mark').first();
    await expect(highlightedText).toBeVisible();
    await expect(highlightedText).toContainText(/docker/i);
  });

  test('search bar clear button', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search workbench files...');

    // Enter text
    await searchInput.fill('test query');

    // Verify clear button appears
    const clearButton = page.getByLabel('Clear search');
    await expect(clearButton).toBeVisible();

    // Click clear
    await clearButton.click();

    // Verify input cleared
    await expect(searchInput).toHaveValue('');
    await expect(clearButton).not.toBeVisible();
  });

  test('metadata chips display', async ({ page }) => {
    await page.goto('http://localhost:5173/workbench/search?q=deployment');

    await page.waitForSelector('[role="article"]');

    // Verify metadata chips are present
    const chips = page.locator('.MuiChip-root');
    const chipCount = await chips.count();
    expect(chipCount).toBeGreaterThan(0);

    // Verify chip content (tags, category, status)
    const firstChip = chips.first();
    await expect(firstChip).toBeVisible();
  });

  test('error state with retry', async ({ page }) => {
    // Mock API failure (requires MSW setup or backend down)
    // This test may need to be adapted based on your testing setup

    // For now, test that error UI exists
    // In production, you'd mock the API to return errors
  });

  test('loading state skeleton', async ({ page }) => {
    // Navigate and immediately check for skeleton
    const response = page.goto('http://localhost:5173/workbench/search?q=docker');

    // Check for skeleton loaders (may be fast, use network throttling if needed)
    const skeleton = page.locator('.MuiSkeleton-root').first();
    // This assertion may be flaky due to fast loading
    // Consider network throttling in CI or specific skeleton tests
  });
});
```
- Run E2E tests: `cd app/ts/client && pnpm test:browser:e2e:run`

### 2. Run All Backend Tests with Coverage
- Navigate to backend: `cd app/py/agentenv-api`
- Run all tests: `uv run pytest tests/ -v`
- Generate coverage report: `uv run pytest tests/ --cov=agentenv_api --cov-report=term-missing --cov-report=html`
- Open coverage report: `open htmlcov/index.html` (or `xdg-open` on Linux)
- Verify >80% coverage for:
  - `services/metadata_parser.py`
  - `services/search_index.py`
  - `routers/workbench.py` (search endpoint)
  - `models/search.py`
- If coverage <80%, add more tests for uncovered lines

### 3. Run All Frontend Tests with Coverage
- Navigate to frontend: `cd app/ts/client`
- Run unit tests with coverage: `pnpm vitest run --coverage`
- Verify >90% coverage for:
  - `components/workbench/SearchBar.tsx`
  - `components/workbench/SearchResults.tsx`
  - `components/workbench/SearchResultCard.tsx`
  - `components/workbench/SearchFilters.tsx`
  - `hooks/api/useWorkbenchSearch.ts`
  - `api/client.ts` (searchWorkbenchFiles function)
  - `schemas/search.schema.ts`
- If coverage <90%, add more component tests

### 4. Run Type Checking (Zero Errors)
- Backend: `cd app/py/agentenv-api && uv run mypy src/`
- Frontend: `cd app/ts/client && pnpm type-check`
- Fix any type errors before proceeding

### 5. Run Linting (Zero Errors)
- Backend: `cd app/py/agentenv-api && uv run ruff check src/ && uv run ruff format --check src/`
- Frontend: `cd app/ts/client && pnpm biome check src/`
- Fix any linting errors

### 6. Validate Performance Targets
- Test search query performance:
  - Start backend: `docker compose up -d agentenv-api`
  - Check index build time in logs: `docker compose logs agentenv-api | grep "Search index built"`
  - Expected: <5s for typical workbench (<1000 files)
- Test search query speed:
  - Manual test: Open browser devtools Network tab
  - Perform search query
  - Check response time for search API call
  - Expected: <500ms for typical queries
- If performance doesn't meet targets:
  - Profile slow code with cProfile (Python) or Chrome DevTools (TypeScript)
  - Optimize tokenization, TF-IDF calculation, or rendering
  - Consider caching or memoization

### 7. Manual Testing Checklist
Execute each step manually and verify expected behavior:

#### Basic Search
- [ ] Navigate to http://localhost:5173/workbench
- [ ] SearchBar visible in FileBrowser toolbar
- [ ] Enter query "docker" and press Enter
- [ ] Navigate to /workbench/search?q=docker
- [ ] Results display with cards showing file name, path, score
- [ ] Query terms highlighted in snippets with yellow background
- [ ] Results sorted by relevance (highest score first)

#### Metadata Display
- [ ] Metadata chips visible on result cards (tags, category, status)
- [ ] Tags displayed as outlined chips
- [ ] Category displayed as primary colored chip
- [ ] Status chip color-coded (stable=green, deprecated=red)
- [ ] Limit of 5 tags shown per card

#### Filtering
- [ ] Open filters sidebar
- [ ] Select a tag filter
- [ ] URL updates with ?tag=... parameter
- [ ] Results update to show only files with that tag
- [ ] Select category filter
- [ ] URL updates with &category=... parameter
- [ ] Results update accordingly
- [ ] Select status filter (stable)
- [ ] URL updates with &status=stable
- [ ] Results show only stable documents
- [ ] Click "Clear All" button
- [ ] All filters reset, URL shows only ?q=...

#### Pagination
- [ ] Search query with many results (e.g., "the")
- [ ] Initial 20 results displayed
- [ ] Scroll to bottom of page
- [ ] "Load More" button or automatic infinite scroll triggers
- [ ] Next 20 results load and append to list
- [ ] No duplicate results
- [ ] Can scroll and load multiple pages

#### Navigation
- [ ] Click on a search result card
- [ ] Navigate to file viewer page
- [ ] File content displays correctly
- [ ] Use browser back button
- [ ] Return to search results
- [ ] Scroll position preserved (or acceptable UX)

#### Edge Cases
- [ ] Search with empty query (should prevent submit or show validation)
- [ ] Search with special characters (e.g., "docker-compose")
- [ ] Search with query that has no results
- [ ] Empty state displays with helpful message
- [ ] "Back to Browse" button returns to /workbench
- [ ] Search with very long query (>100 characters)
- [ ] Search with unicode characters
- [ ] Apply filters with no matching results

#### Error Handling
- [ ] Stop backend (docker compose down agentenv-api)
- [ ] Perform search
- [ ] Error state displays with error message
- [ ] Retry button visible
- [ ] Click retry
- [ ] (Start backend again)
- [ ] Search succeeds after backend restart

#### Responsive Design
- [ ] Resize browser to mobile width (<768px)
- [ ] SearchBar full width
- [ ] Filters collapse or move to accordion
- [ ] Result cards stack vertically
- [ ] All interactive elements have adequate tap targets
- [ ] Resize to tablet width (768-1024px)
- [ ] Verify layout adapts appropriately
- [ ] Resize to desktop width (>1024px)
- [ ] Filters sidebar visible
- [ ] SearchBar fixed width (~600px)

#### Accessibility
- [ ] Tab through search interface with keyboard only
- [ ] SearchBar receives focus
- [ ] Can submit search with Enter key
- [ ] Can navigate filters with Tab/Arrow keys
- [ ] Result cards receive focus and show focus indicator
- [ ] Can activate result links with Enter key
- [ ] Use screen reader (NVDA, JAWS, or VoiceOver)
- [ ] Verify meaningful announcements for results count
- [ ] Verify ARIA labels on interactive elements

### 8. Validate All Acceptance Criteria
Go through each acceptance criterion from original spec and verify:

1. ✅ Search Endpoint: `GET /workbench-files/search` returns relevant results with TF-IDF ranking
2. ✅ Metadata Filtering: Can filter by tags, category, status, file type
3. ✅ Path Scoping: Can limit search to specific directory
4. ✅ Pagination: Supports limit/offset with has_more flag
5. ✅ YAML Parsing: Extracts and validates metadata from markdown frontmatter
6. ✅ Snippet Generation: Returns context snippet around matches
7. ✅ Global Search Bar: Visible in workbench file browser toolbar
8. ✅ Search Results Page: Dedicated route at /workbench/search?q=...
9. ✅ Infinite Scroll: Auto-loads more results on scroll to bottom
10. ✅ Result Highlighting: Query terms highlighted in snippets
11. ✅ Metadata Display: Tags, category, status shown as chips
12. ✅ Filter UI: Controls for all metadata filters
13. ✅ Loading States: Skeleton loaders during fetch
14. ✅ Error Handling: Error alerts with retry
15. ✅ Empty States: Helpful message when no results found
16. ✅ Type Safety: Full TypeScript types, Zod validation, Pydantic models
17. ✅ Test Coverage: >80% backend, >90% frontend
18. ✅ Performance: Search returns in <500ms
19. ✅ Security: Proper path validation, no directory traversal
20. ✅ Documentation: OpenAPI docs auto-generated

### 9. Cross-Browser Testing (Optional but Recommended)
Test in multiple browsers:
- [ ] Chrome/Chromium (primary)
- [ ] Firefox
- [ ] Safari (macOS)
- [ ] Edge

Verify:
- [ ] All features work consistently across browsers
- [ ] No layout issues or CSS bugs
- [ ] JavaScript features supported (Intersection Observer, Fetch API)
- [ ] Performance acceptable in all browsers

### 10. Generate Final Test Report
- Run all validation commands and save output
- Generate test coverage reports (HTML)
- Create summary document with:
  - Total test count (backend + frontend + E2E)
  - Test pass rate (should be 100%)
  - Code coverage percentages
  - Performance benchmarks (index build time, query speed)
  - Manual testing results (checklist completion)
  - Known issues or limitations
  - Screenshots of key features

## Validation Commands

Execute every command to validate the complete feature works correctly with zero regressions.

### Backend Validation
```bash
cd app/py/agentenv-api

# Run all backend tests with verbose output
uv run pytest tests/ -v

# Generate coverage report (>80% required)
uv run pytest tests/ --cov=agentenv_api --cov-report=term-missing --cov-report=html

# Run only search-related tests
uv run pytest tests/routers/test_workbench.py::test_search -v
uv run pytest tests/services/test_search_index.py -v
uv run pytest tests/services/test_metadata_parser.py -v

# Type checking (mypy strict mode - zero errors)
uv run mypy src/

# Linting (ruff - zero errors)
uv run ruff check src/

# Formatting check (zero changes needed)
uv run ruff format --check src/

# Start backend and verify index builds
docker compose up -d agentenv-api
docker compose logs agentenv-api | grep "Search index built"

# Performance test (query speed)
# Requires httpie: brew install httpie
time http GET "http://localhost:8000/api/v1/workbench-files/search?q=docker&limit=20"
# Expected: <500ms response time
```

### Frontend Validation
```bash
cd app/ts/client

# Run all frontend unit tests
pnpm vitest run

# Run with coverage (>90% required)
pnpm vitest run --coverage

# Run only search-related tests
pnpm vitest run search

# Run E2E tests
pnpm test:browser:e2e:run

# Run specific E2E test file
pnpm test:browser:e2e:run workbench-search.spec.ts

# Type checking (zero errors)
pnpm type-check

# Linting (zero errors)
pnpm biome check src/

# Build (must succeed)
pnpm build

# Start dev server
pnpm dev
# Navigate to http://localhost:5173/workbench
# Execute manual testing checklist
```

### Integration Validation
```bash
# Start full stack
docker compose up -d

# Wait for services
docker compose ps

# Check all services healthy
docker compose logs agentenv-api | tail -20
docker compose logs agentenv-client | tail -20

# Run validation script (if exists)
./scripts/validate.sh

# Manual end-to-end test
# 1. Navigate to http://localhost:5173/workbench
# 2. Enter search query "docker"
# 3. Verify results display
# 4. Apply filters
# 5. Test infinite scroll
# 6. Click result to view file
# 7. Use browser back
# 8. Try different queries

# Performance validation
# Check index build time (should be <5s)
docker compose logs agentenv-api | grep "took"

# Check search query time in browser DevTools Network tab
# Should be <500ms for typical queries
```

## Success Criteria

1. ✅ All E2E Playwright tests pass (10+ test cases)
2. ✅ All backend unit tests pass (40+ test cases)
3. ✅ All frontend unit tests pass (20+ test cases)
4. ✅ Backend test coverage >80% for all search modules
5. ✅ Frontend test coverage >90% for all search components
6. ✅ TypeScript compilation succeeds (zero errors)
7. ✅ mypy type checking passes (zero errors)
8. ✅ Backend linting passes with ruff (zero errors)
9. ✅ Frontend linting passes with biome (zero errors)
10. ✅ Search index builds in <5s for typical workbench
11. ✅ Search queries return in <500ms
12. ✅ Manual testing checklist 100% complete
13. ✅ All 20 acceptance criteria validated
14. ✅ Zero regressions in existing workbench functionality
15. ✅ Cross-browser testing complete (optional)
16. ✅ Accessibility testing complete (keyboard, screen reader)
17. ✅ Error handling validated (network errors, empty states)
18. ✅ Performance targets met
19. ✅ OpenAPI documentation generated and accurate
20. ✅ Ready for production deployment

## Notes

### Test Coverage Targets
- **Backend**: >80% line coverage (pytest --cov)
- **Frontend**: >90% line coverage (vitest --coverage)
- Focus on critical paths: search query, filtering, pagination
- Edge cases: empty query, no results, errors, special characters

### E2E Testing Best Practices
- Use data-testid attributes for stable selectors (optional)
- Test user workflows, not implementation details
- Keep tests independent (no shared state)
- Use page object model for reusable selectors
- Run E2E tests in CI/CD pipeline
- Consider visual regression testing (Percy, Chromatic)

### Performance Profiling
If performance targets not met:
- **Backend**: Use cProfile or line_profiler
  - `python -m cProfile -o profile.stats -m pytest tests/services/test_search_index.py`
  - `snakeviz profile.stats` to visualize
- **Frontend**: Use Chrome DevTools Performance tab
  - Record rendering performance
  - Identify slow components or re-renders
  - Use React DevTools Profiler

### Common Issues and Solutions
- **Flaky E2E tests**: Add explicit waits, increase timeouts
- **Low coverage**: Add tests for error paths, edge cases
- **Slow tests**: Use mocks instead of real file I/O where possible
- **Type errors**: Ensure Zod schemas match Pydantic models exactly
- **Linting errors**: Run auto-fix: `ruff check --fix`, `biome check --write`

### CI/CD Integration
Add to CI pipeline:
```yaml
# .github/workflows/test.yml
jobs:
  backend-tests:
    - run: cd app/py/agentenv-api && uv run pytest --cov --cov-fail-under=80

  frontend-tests:
    - run: cd app/ts/client && pnpm vitest run --coverage --coverage.lines=90

  e2e-tests:
    - run: cd app/ts/client && pnpm test:browser:e2e:run
```

### Documentation Updates
After validation, update documentation:
- Add search feature to README.md
- Document search query syntax
- Add examples of metadata filtering
- Update API documentation
- Add troubleshooting guide

### Production Deployment Checklist
Before deploying to production:
- [ ] All tests pass in CI/CD
- [ ] Code reviewed by team member
- [ ] Database migrations completed (if any)
- [ ] Environment variables configured
- [ ] Monitoring and alerting configured
- [ ] Performance benchmarks documented
- [ ] Rollback plan prepared
- [ ] Feature flag configured (optional, for gradual rollout)

### Future Improvements
After Phase 5 completion, consider:
- Search analytics (track popular queries)
- Fuzzy search with typo tolerance
- Boolean operators (AND, OR, NOT)
- Search history and saved searches
- Export search results to CSV/JSON
- Semantic search with embeddings
- Real-time index updates (watch mode)

## Completion
Upon successful completion of all success criteria, the Workbench Search API is production-ready. Celebrate the achievement, document lessons learned, and plan for future enhancements based on user feedback.
