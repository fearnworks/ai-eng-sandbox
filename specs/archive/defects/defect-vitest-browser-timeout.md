---
title: "Defect: Vitest Browser Mode Timeout - Chromium Fails to Start"
description: "Resolved the vitest browser project hanging on Chromium startup by consolidating browser coverage into Playwright and restricting Vitest to jsdom."
type: "defect-spec"
tags: ["testing", "vitest", "playwright", "ci", "frontend"]
category: "frontend"
subcategory: "testing"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/defects/vitest-browser-mode.md"
phases: 1
---
# defect: Vitest Browser Mode Timeout - Chromium Fails to Start

## defect Description

When running `make test` (which executes `vitest run`), the browser project times out waiting for Chromium to start, causing the entire test suite to fail. The node project tests pass successfully (7 tests in theme.test.ts), but the browser project never completes initialization, hanging for 60+ seconds before timing out with:

```
Error: Failed to connect to the browser session "..." [browser (chromium)] within the timeout.
```

**Expected behavior:** Both node and browser test projects should run successfully when executing `vitest run`

**Actual behavior:**
- Node project: ✅ Passes (7 tests)
- Browser project: ❌ Times out waiting for Chromium connection
- Exit code: 1 (failure)
- Make test fails

## Problem Statement

The Vitest browser mode is configured to use Playwright's Chromium browser but fails to establish a connection during test execution. The browser provider times out at the connection phase before any tests can run, preventing component and integration tests from executing in a real browser environment.

## Solution Statement

Move component and integration tests from Vitest browser mode to the existing Playwright E2E test infrastructure. Since Playwright E2E tests are already working successfully for real browser testing, consolidate all browser-based testing into the Playwright framework and configure Vitest to only run fast Node.js-based tests with jsdom. This eliminates the unreliable Vitest browser mode while maintaining full test coverage.

## Steps to Reproduce

1. Run `make test` from the repository root
2. Observe node project completes successfully
3. Observe browser project hangs attempting to connect to Chromium
4. After 60+ seconds, the process fails with timeout error
5. Make test exits with code 1

Alternatively:
```bash
cd app/ts/client
pnpm vitest run
# Waits indefinitely for browser connection
```

## Root Cause Analysis

**Primary Issue:** Vitest browser mode with @vitest/browser-playwright has reliability issues connecting to Playwright's Chromium browser in this environment. The connection timeout occurs before any tests execute, suggesting a fundamental initialization problem rather than a test-specific issue.

**Contributing Factors:**
1. Dual testing modes (browser + node) in vitest.config.ts add complexity
2. Browser tests duplicate coverage already provided by working Playwright E2E tests
3. The browser project includes component tests (App.test.tsx, StatusBadge.test.tsx, etc.) that could run in jsdom instead
4. Vitest browser mode is less mature than Playwright's native test runner

**Why not just fix the browser connection:**
- Playwright E2E tests already work perfectly for browser testing
- Vitest browser mode adds unnecessary complexity and maintenance burden
- Component tests don't require a real browser - jsdom is sufficient and faster
- Integration tests are better handled by Playwright E2E tests

## Relevant Files

### Files to Modify

- **app/ts/client/vitest.config.ts** - Remove browser project configuration, keep only node project
  - Currently has 2 projects (browser + node)
  - Will have 1 project (node only)
  - Simplifies test execution

- **app/ts/client/tests/unit/components/*.test.tsx** - Component tests (ErrorAlert, LoadingSpinner, StatusBadge, DataTable, PageHeader, ErrorBoundary)
  - Currently configured for browser project
  - Will be reconfigured for node project with jsdom
  - No changes to test code needed, just include patterns

- **app/ts/client/tests/unit/App.test.tsx** - App component test
  - Currently configured for browser project
  - Will be reconfigured for node project

- **app/ts/client/tests/unit/forms/CreateAgentForm.test.tsx** - Form component test
  - Currently configured for browser project
  - Will be reconfigured for node project

- **app/ts/client/tests/integration/*.test.{ts,tsx}** - API and form integration tests
  - Currently configured for browser project
  - Will be reconfigured for node project
  - MSW (Mock Service Worker) works in jsdom

### Files to Keep (No Changes)

- **app/ts/client/e2e/*.spec.ts** - Playwright E2E tests (already working)
- **app/ts/client/tests/setup.ts** - Node/jsdom test setup (already working)
- **app/ts/client/tests/mocks/** - MSW handlers (work in jsdom)
- **app/ts/client/playwright.config.ts** - Playwright configuration

### Files to Remove

- **app/ts/client/tests/setup-browser.ts** - Browser-specific test setup (no longer needed)

## Step by Step Tasks

### 1. Update vitest.config.ts to Remove Browser Project

**Task:** Remove the browser project configuration and consolidate all tests into the node project.

- Remove browser project from projects array
- Update node project include patterns to cover all test files
- Remove browser-specific imports and configuration
- Keep coverage configuration unchanged
- Result: Single node project with jsdom environment running all unit and integration tests

### 2. Update Node Project Include Patterns

**Task:** Expand node project to include all test files previously assigned to browser project.

- Add `tests/unit/App.test.tsx` to include
- Add `tests/unit/components/**/*.test.tsx` to include
- Add `tests/unit/forms/**/*.test.tsx` to include
- Add `tests/integration/**/*.test.{ts,tsx}` to include
- Remove restrictive `tests/unit/theme.test.ts` pattern
- Use glob patterns for comprehensive coverage

### 3. Remove Unused Browser Test Setup

**Task:** Delete files that were only needed for browser mode.

- Delete `app/ts/client/tests/setup-browser.ts`
- Keep `app/ts/client/tests/setup.ts` (used by node project)

### 4. Validate All Tests Pass with Node Project

**Task:** Run the complete Vitest test suite and verify all tests pass.

Commands:
```bash
cd app/ts/client
pnpm vitest run
```

Expected: All unit and integration tests pass in jsdom environment

### 5. Verify E2E Tests Still Work

**Task:** Confirm Playwright E2E tests continue to work for browser testing.

Commands:
```bash
cd app/ts/client
pnpm test:e2e
```

Expected: E2E tests pass (including api-status.spec.ts)

### 6. Run Full Test Suite via Make

**Task:** Validate the complete test suite works from the root Makefile.

Commands:
```bash
make test
```

Expected:
- Python tests: PASS
- TypeScript tests: PASS (node project only)
- Exit code: 0

### 7. Update Documentation

**Task:** Update package.json test scripts documentation to reflect browser mode removal.

- Verify `test:browser` script comments explain it's not used
- Update README if it mentions browser mode
- Document that E2E tests handle browser testing

## Validation Commands

Execute every command to validate the defect is fixed with zero regressions.

**Reproduce the defect (before fix):**
```bash
cd app/ts/client
timeout 30 pnpm vitest run
# Currently: Times out on browser project
```

**After fix - Vitest tests:**
```bash
cd app/ts/client
pnpm vitest run
# Should: Complete quickly with all tests passing (node project only)
```

**After fix - Individual test files:**
```bash
cd app/ts/client
pnpm vitest run tests/unit/theme.test.ts
pnpm vitest run tests/unit/components/StatusBadge.test.tsx
pnpm vitest run tests/unit/App.test.tsx
pnpm vitest run tests/integration/api.test.ts
pnpm vitest run tests/integration/forms.test.tsx
# Should: All pass in jsdom environment
```

**After fix - E2E tests (real browser):**
```bash
cd app/ts/client
pnpm test:e2e
# Should: Pass using Playwright (real browser testing)
```

**After fix - Complete test suite:**
```bash
make test
# Should: Pass both Python and TypeScript tests with exit code 0
```

**After fix - Type checking:**
```bash
cd app/ts/client
pnpm type-check
# Should: Pass with no errors
```

**After fix - Linting:**
```bash
cd app/ts/client
pnpm lint
# Should: Pass with no errors
```

## Notes

### Why This Approach

1. **Pragmatic**: Uses working Playwright infrastructure instead of fixing broken Vitest browser mode
2. **Simpler**: One test runner (Vitest) for unit/integration, one (Playwright) for E2E
3. **Faster**: jsdom is faster than launching real browsers for component tests
4. **Reliable**: Eliminates timeout issues by removing the problematic browser mode
5. **Maintainable**: Less configuration complexity, fewer moving parts

### Test Coverage Maintained

- **Unit tests**: Component logic tested in jsdom (fast, reliable)
- **Integration tests**: API/form flows tested with MSW in jsdom
- **E2E tests**: Full user flows tested in real Chromium via Playwright
- **Coverage**: No reduction in test coverage, just reorganized execution

### Benefits

- ✅ Fixes `make test` failures immediately
- ✅ Faster test execution (jsdom vs real browser for units)
- ✅ Simpler CI/CD (one fewer browser startup to manage)
- ✅ Better separation: unit/integration (Vitest) vs E2E (Playwright)
- ✅ No loss of browser testing capability (Playwright handles it)

### Alternative Not Chosen

**Why not debug the Playwright browser connection?**
- Vitest browser mode is less mature and adds unnecessary complexity
- We already have working Playwright E2E tests for browser validation
- Component tests don't need a real browser - jsdom is faster and sufficient
- The timeout suggests an environmental issue that would require ongoing maintenance
- Even if fixed, we'd still have redundant browser test infrastructure
