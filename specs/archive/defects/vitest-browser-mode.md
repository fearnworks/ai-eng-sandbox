---
title: "Feature: Vitest Browser Mode with Playwright Integration"
description: "Original plan to migrate component tests to Vitest browser mode with Playwright provider before the strategy was superseded."
type: "feature-spec"
tags: ["testing", "vitest", "playwright", "frontend", "browser"]
category: "frontend"
subcategory: "testing"
version: "1.0"
last_updated: "2025-11-02"
status: "archived"
dependencies: []
phases: 3
---
# Feature: Vitest Browser Mode with Playwright Integration

## Feature Description

Upgrade the TypeScript client test suite from jsdom-based testing to Vitest browser mode with Playwright integration. This feature enables running component and integration tests in real browsers instead of simulated DOM environments, providing higher fidelity testing with access to native browser APIs, genuine rendering engines, and authentic user interaction patterns.

The implementation will:
- Configure Vitest 4 browser mode with Playwright provider for Chromium
- Migrate all 14 existing test files from jsdom to browser environment
- Setup MSW browser worker for authentic API mocking in browser context
- Maintain separate E2E test suite with Playwright Test runner
- Enable headless mode for CI with screenshot capture on failures
- Provide workspace configuration for flexibility between Node and browser test environments

## User Story

As a **frontend developer**
I want to **run component tests in real browsers using Vitest browser mode**
So that **I can catch browser-specific issues early, test authentic user interactions, and have confidence that components work correctly in production environments**

## Problem Statement

The current test suite uses jsdom to simulate browser environments in Node.js. While fast, this approach has several limitations:

1. **Simulated DOM behavior** - jsdom is not a real browser and has incomplete/different implementations of web APIs
2. **Missing browser features** - Service workers, WebGL, Canvas, Web Components, and modern browser APIs are not supported
3. **Layout and rendering** - No actual layout engine, making it impossible to test visual rendering, CSS, or responsive behavior
4. **User interaction simulation** - `@testing-library/user-event` simulates events but doesn't trigger real browser event propagation
5. **False confidence** - Tests may pass in jsdom but fail in real browsers due to behavior differences
6. **Debug difficulty** - Cannot visually inspect component rendering or use browser DevTools during test debugging

These limitations create a gap between test environment and production reality, leading to bugs that pass tests but fail in production.

## Solution Statement

Implement Vitest browser mode with Playwright provider to run tests in real Chromium browsers. This solution:

1. **Uses real browser engine** - Tests run in actual Chromium, ensuring authentic DOM, layout, and JavaScript behavior
2. **Provides browser DevTools** - Enable headed mode for visual debugging with Chrome DevTools integration
3. **Captures screenshots/traces** - Automatically save visual evidence of failures for debugging
4. **Maintains test speed** - Workspace configuration allows keeping simple tests in Node while running complex tests in browser
5. **Supports MSW in browser** - Service worker-based API mocking works identically to production
6. **Enables visual testing** - Foundation for future visual regression testing with screenshot comparison
7. **Improves CI confidence** - Tests run in same environment (Chromium) as E2E tests and production users

The workspace approach allows gradual optimization while maintaining fast feedback loops for developers.

## Relevant Files

### Configuration Files
- **`app/ts/client/vitest.config.ts`** - Current Vitest configuration using jsdom environment; will be updated to reference workspace
- **`app/ts/client/vite.config.ts`** - Vite configuration with React plugin, path aliases, and dev proxy; shared by workspace
- **`app/ts/client/package.json`** - Dependencies and scripts; needs `@vitest/browser-playwright` and updated test scripts
- **`app/ts/client/playwright.config.ts`** - Existing Playwright E2E configuration; remains unchanged (separate from browser mode)
- **`app/ts/client/tsconfig.json`** - TypeScript configuration; may need browser mode type definitions

### Test Files to Migrate (14 files)
- **`app/ts/client/tests/setup.ts`** - Current Node-based MSW setup with global mocks; template for browser setup
- **`app/ts/client/tests/utils/test-utils.tsx`** - Custom render with QueryClient and ThemeProvider; needs browser mode compatibility check
- **`app/ts/client/tests/mocks/handlers.ts`** - MSW request handlers; shared between Node and browser
- **`app/ts/client/tests/mocks/server.ts`** - MSW Node server; template for browser worker
- **`app/ts/client/tests/unit/App.test.tsx`** - App component tests
- **`app/ts/client/tests/unit/theme.test.ts`** - Theme logic tests (may stay in Node)
- **`app/ts/client/tests/unit/components/AgentCard.test.tsx`** - Component tests for agent card
- **`app/ts/client/tests/unit/components/DataTable.test.tsx`** - Complex table with sorting, row clicks
- **`app/ts/client/tests/unit/components/ErrorBoundary.test.tsx`** - Error boundary behavior
- **`app/ts/client/tests/unit/components/Layout.test.tsx`** - Layout component with routing
- **`app/ts/client/tests/unit/components/LoadingSpinner.test.tsx`** - Loading spinner animations
- **`app/ts/client/tests/unit/components/PageHeader.test.tsx`** - Page header with breadcrumbs
- **`app/ts/client/tests/unit/components/StatusBadge.test.tsx`** - Status badge with MUI styles
- **`app/ts/client/tests/unit/forms/CreateAgentForm.test.tsx`** - Form validation and submission
- **`app/ts/client/tests/integration/api.test.ts`** - TanStack Query hook tests
- **`app/ts/client/tests/integration/forms.test.tsx`** - Form integration with API

### E2E Tests (unchanged)
- **`app/ts/client/e2e/app.spec.ts`** - Playwright E2E tests; remains separate, uses Playwright Test runner

### Documentation
- **`app/ts/client/README.md`** - Client documentation; needs browser mode testing instructions
- **`.claude/references/ts/vite/vitest-browser-playwright.md`** - Reference documentation for implementation guidance

### New Files

#### Configuration
- **`app/ts/client/vitest.workspace.ts`** - Workspace configuration defining Node and browser test environments
- **`app/ts/client/tests/setup-browser.ts`** - Browser-specific test setup with MSW browser worker

#### MSW Browser Support
- **`app/ts/client/tests/mocks/server-browser.ts`** - MSW browser worker setup for API mocking in browser context
- **`app/ts/client/public/mockServiceWorker.js`** - Generated MSW service worker file (via `npx msw init`)

#### CI/CD
- **`.github/workflows/client-tests.yml`** - New or updated GitHub Actions workflow with Playwright browser installation

## Implementation Plan

### Phase 1: Foundation
Set up the infrastructure for browser mode testing without breaking existing functionality. This includes installing dependencies, creating workspace configuration, and setting up MSW browser worker for API mocking in browser context.

**Key Activities:**
- Install `@vitest/browser-playwright` package
- Install Playwright browser binaries (Chromium)
- Create workspace configuration to separate Node and browser test environments
- Setup MSW browser worker infrastructure
- Verify basic browser mode functionality with one test file

**Success Criteria:**
- Dependencies installed and browser binaries available
- Workspace configuration created and valid
- MSW service worker generated and configured
- At least one test file running successfully in browser mode

### Phase 2: Core Implementation
Migrate all test files from jsdom to browser mode, updating test patterns where needed. This is the bulk of the work and involves updating 14 test files to use browser-compatible patterns.

**Key Activities:**
- Create browser-specific setup file
- Update test utilities for browser mode compatibility
- Migrate all 14 test files to browser mode patterns
- Update imports to use Vitest browser context APIs where beneficial
- Ensure MSW browser worker functions correctly with all tests
- Configure test isolation, timeouts, and error tracking

**Success Criteria:**
- All 14 test files migrated and passing in browser mode
- MSW API mocking working in browser context
- Test utilities compatible with browser environment
- No test failures, no skipped tests
- Code coverage maintained at 80%+ thresholds

### Phase 3: Integration
Integrate browser mode into development workflow, CI/CD pipeline, and documentation. Ensure smooth developer experience and reliable CI execution.

**Key Activities:**
- Update package.json scripts for browser testing workflows
- Configure CI/CD pipeline with Playwright installation
- Enable screenshot capture on failures
- Configure trace capture for debugging
- Update README with browser mode instructions
- Add troubleshooting documentation
- Validate end-to-end workflow from local dev to CI

**Success Criteria:**
- All package.json scripts working correctly
- CI pipeline green with browser mode tests
- Screenshots and traces captured on failures
- Documentation complete and accurate
- Developer workflow smooth and intuitive

## Step by Step Tasks

### 1. Install Dependencies and Browser Binaries

- Install `@vitest/browser-playwright` package:
  ```bash
  cd app/ts/client
  pnpm add -D @vitest/browser-playwright
  ```
- Verify Playwright browser installation:
  ```bash
  npx playwright install chromium --with-deps
  ```
- Confirm installation by checking for browser binaries in cache
- Update `package.json` to verify dependency added correctly

### 2. Create Vitest Workspace Configuration

- Create `vitest.workspace.ts` in `app/ts/client/` directory
- Define two workspace projects:
  - **Node environment** for simple/fast tests (theme.test.ts)
  - **Browser environment** for component/integration tests (all other tests)
- Configure browser workspace with:
  - Playwright provider with Chromium browser
  - Headless mode based on `process.env.CI`
  - Test isolation enabled (`isolate: true`)
  - Screenshot capture on failures
  - Trace capture on first retry
  - Viewport size: 1280x720
  - Connection timeout: 120000ms
  - Test timeout: 10000ms
- Configure Node workspace with jsdom environment for theme tests
- Use `extends: './vite.config.ts'` to share Vite configuration
- Set appropriate include patterns for each workspace

### 3. Generate MSW Service Worker

- Generate MSW service worker file:
  ```bash
  cd app/ts/client
  npx msw init public/ --save
  ```
- Verify `public/mockServiceWorker.js` created successfully
- Add `public/mockServiceWorker.js` to `.gitignore` if not already present (or commit if preferred)
- Note: This file enables MSW to intercept requests in browser context

### 4. Create Browser Setup File

- Create `tests/setup-browser.ts` for browser-specific test setup
- Import `@testing-library/jest-dom` for DOM matchers
- Import cleanup from `@testing-library/react`
- Import Vitest lifecycle hooks (beforeAll, afterEach, afterAll)
- Import MSW browser worker from `./mocks/server-browser`
- Start MSW worker in `beforeAll` with `onUnhandledRequest: "error"`
- Cleanup after each test in `afterEach`
- Reset MSW handlers in `afterEach`
- Stop MSW worker in `afterAll`
- Note: Browser globals (window, matchMedia, ResizeObserver) are native, no mocking needed

### 5. Create MSW Browser Worker

- Create `tests/mocks/server-browser.ts` for MSW browser worker
- Import `setupWorker` from `msw/browser`
- Import handlers from `./handlers` (reuse existing handlers)
- Export worker: `export const worker = setupWorker(...handlers)`
- Note: This replaces Node-based `setupServer` for browser environment

### 6. Update Test Utilities for Browser Mode

- Review `tests/utils/test-utils.tsx` for browser compatibility
- Verify custom `render()` function works in browser context
- Verify custom `renderHook()` function works in browser context
- Ensure QueryClient configuration compatible with browser
- Test that ThemeProvider and other providers work in browser
- Make any necessary adjustments for browser environment
- Add browser-specific utilities if needed (e.g., page context helpers)

### 7. Migrate App Component Test

- Update `tests/unit/App.test.tsx` to browser mode patterns
- Change imports if using Vitest browser context APIs
- Update user interactions to use async/await properly
- Verify renders and navigation work in browser
- Test MSW mocking works correctly
- Run test to confirm it passes: `pnpm test:browser tests/unit/App.test.tsx`

### 8. Migrate Theme Tests

- Review `tests/unit/theme.test.ts` - determine if should stay in Node workspace
- If pure logic with no DOM, keep in Node workspace (faster)
- If needs browser for theme application, migrate to browser workspace
- Update workspace include patterns accordingly
- Run test to confirm it passes in chosen environment

### 9. Migrate Component Tests (7 files)

Migrate each component test file to browser mode:

- **AgentCard.test.tsx**: Update MUI component interactions, verify theme/styles render
- **DataTable.test.tsx**: Update sorting interactions, row clicks, pagination
- **ErrorBoundary.test.tsx**: Verify error boundaries work in real browser
- **Layout.test.tsx**: Update routing and navigation tests
- **LoadingSpinner.test.tsx**: Verify animations and visual rendering
- **PageHeader.test.tsx**: Update breadcrumb interactions
- **StatusBadge.test.tsx**: Verify MUI styles and theme colors

For each file:
- Update imports if using browser context APIs
- Ensure async/await on all interactions
- Verify MSW mocking works for API calls
- Test that MUI components render correctly
- Run individual test to confirm passing

### 10. Migrate Form Tests (2 files)

- **CreateAgentForm.test.tsx**:
  - Update form field interactions (fill, blur, focus)
  - Verify Zod validation errors display correctly
  - Test form submission with MSW mock
  - Verify TanStack Form state management in browser

- **forms.test.tsx** (integration):
  - Update form submission flows
  - Verify API integration with MSW browser worker
  - Test loading states and error handling
  - Verify query invalidation and refetching

Run both tests to confirm passing with browser mode.

### 11. Migrate API Integration Tests

- Update `tests/integration/api.test.ts` for browser mode
- Review if `renderHook()` works in browser (should work)
- Update TanStack Query hook tests
- Verify MSW browser worker intercepts API calls correctly
- Test loading, success, and error states
- Verify query caching and invalidation
- Run test to confirm passing

### 12. Update Vitest Config to Use Workspace

- Modify `vitest.config.ts` to reference workspace
- Remove or comment out environment-specific settings
- Keep shared configuration (coverage, globals, etc.)
- Add comment directing to workspace configuration
- Ensure workspace takes precedence over base config

### 13. Update Package.json Scripts

Add/update scripts in `package.json`:

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:browser": "vitest --workspace",
    "test:browser:ui": "vitest --ui",
    "test:browser:headed": "vitest --browser.headless=false",
    "test:node": "vitest --project=node",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:coverage": "vitest run --coverage",
    "test:debug": "vitest --browser.headless=false --browser.slowMo=500"
  }
}
```

Test each script to ensure it works correctly.

### 14. Verify All Tests Pass

- Run full test suite: `pnpm test:run`
- Confirm all 14 test files pass in browser mode
- Check for any flaky tests or timing issues
- Verify test isolation working correctly (no cross-test pollution)
- Check test output for warnings or errors
- Confirm test execution time is reasonable (30-60s total)

### 15. Verify Code Coverage

- Run coverage: `pnpm test:coverage`
- Confirm coverage meets thresholds (80%+ for lines, functions, branches, statements)
- Review coverage report for any gaps
- Ensure browser mode doesn't reduce coverage compared to jsdom
- Check that all source files are included in coverage

### 16. Test MSW Browser Worker

- Verify MSW intercepts all API requests correctly
- Test that handlers from `tests/mocks/handlers.ts` work in browser
- Verify service worker registration successful
- Check browser console for MSW confirmation message
- Test unhandled request detection (`onUnhandledRequest: "error"`)
- Verify MSW reset handlers between tests

### 17. Test Development Workflow

- Run tests in watch mode: `pnpm test`
- Verify hot reload works when changing test files
- Test headed mode for debugging: `pnpm test:browser:headed`
- Verify browser opens and tests visible
- Test UI mode: `pnpm test:browser:ui`
- Verify Vitest UI loads and shows test results
- Test screenshot capture by forcing a test failure
- Verify screenshots saved to `__screenshots__/` directory

### 18. Configure CI/CD Pipeline

- Create or update `.github/workflows/client-tests.yml`
- Add Playwright installation step:
  ```yaml
  - name: Install Playwright browsers
    run: npx playwright install --with-deps chromium
  ```
- Configure test execution in CI:
  ```yaml
  - name: Run tests
    run: pnpm --filter client test:run
  ```
- Add artifact upload for screenshots:
  ```yaml
  - name: Upload screenshots
    if: failure()
    uses: actions/upload-artifact@v4
    with:
      name: test-screenshots
      path: app/ts/client/__screenshots__/
  ```
- Configure environment variables (`CI=true` for headless)
- Set appropriate timeout for jobs (5-10 minutes)

### 19. Test CI Pipeline

- Push changes to feature branch
- Verify CI workflow triggers
- Check that Playwright browsers install correctly
- Verify all tests pass in CI environment
- Confirm headless mode enabled automatically
- Check that screenshots uploaded on failure (force a failure to test)
- Verify CI execution time reasonable (2-5 minutes)
- Check for any CI-specific failures or warnings

### 20. Update Documentation

- Update `app/ts/client/README.md` with browser mode sections:
  - Overview of browser mode testing
  - How to run tests (scripts reference)
  - How to debug tests (headed mode, UI mode)
  - How to write new tests
  - Troubleshooting common issues
- Document when to use browser mode vs Node mode
- Add examples of browser mode test patterns
- Document MSW browser worker setup
- Add CI/CD configuration notes

### 21. Clean Up and Validation

- Remove unused jsdom imports/dependencies if fully migrated
- Clean up old setup code no longer needed
- Verify no console warnings or errors during test runs
- Check for any deprecated API usage
- Run full validation suite (see Validation Commands section)
- Verify zero regressions in server tests
- Confirm E2E tests still pass: `pnpm test:e2e`
- Final code review of all changes

## Testing Strategy

### Unit Tests

**Browser Mode Component Tests:**
- All React component tests run in real Chromium browser
- Test component rendering with actual layout engine
- Verify MUI theme and styles applied correctly
- Test user interactions with real browser event propagation
- Validate form behavior with real form APIs
- Test error boundaries with actual error handling

**Node Mode Logic Tests:**
- Keep pure logic tests (theme.test.ts) in Node for speed
- No DOM dependencies, simple utility testing
- Fast feedback loop for logic changes

**Test Isolation:**
- Each test runs in isolated iframe (`isolate: true`)
- No shared state between tests
- MSW handlers reset after each test
- React Testing Library cleanup after each test

### Integration Tests

**API Integration:**
- TanStack Query hooks tested with MSW browser worker
- Service worker intercepts fetch requests
- Test loading, success, error, and retry states
- Verify query caching and invalidation
- Test optimistic updates and refetching

**Form Integration:**
- Test form submission end-to-end with API mocking
- Verify validation errors display correctly
- Test loading states during submission
- Verify success/error handling
- Test form reset and state management

**Component Integration:**
- Test DataTable with sorting, filtering, pagination
- Test Layout with routing and navigation
- Test ErrorBoundary with thrown errors
- Verify provider integration (QueryClient, ThemeProvider)

### Edge Cases

1. **Network Errors:**
   - Test API request failures (MSW error responses)
   - Verify error boundaries catch and display errors
   - Test retry logic with TanStack Query

2. **Form Validation:**
   - Test invalid input with Zod schema
   - Test edge cases (empty strings, special characters, max length)
   - Test async validation if implemented

3. **Loading States:**
   - Test suspense boundaries
   - Test skeleton loaders
   - Test spinners during data fetching

4. **Browser-Specific:**
   - Test ResizeObserver behavior (native in browser)
   - Test matchMedia queries (native in browser)
   - Test service worker registration
   - Test localStorage/sessionStorage if used

5. **Race Conditions:**
   - Test rapid user interactions
   - Test concurrent API requests
   - Test component unmounting during async operations

6. **Accessibility:**
   - Test keyboard navigation
   - Test screen reader attributes
   - Test focus management

## Acceptance Criteria

### Functional Requirements
- [ ] All 14 test files migrated to browser mode and passing
- [ ] Vitest workspace configuration working with Node and browser projects
- [ ] MSW browser worker intercepting API requests correctly
- [ ] Code coverage maintained at 80%+ for all metrics (lines, functions, branches, statements)
- [ ] Zero test failures, zero skipped tests
- [ ] E2E tests still passing (no regression)

### Performance Requirements
- [ ] Test suite completes in under 90 seconds locally
- [ ] CI pipeline completes in under 5 minutes
- [ ] Browser startup overhead acceptable (< 5 seconds)
- [ ] Test isolation does not cause excessive slowdown

### Developer Experience
- [ ] Watch mode working with hot reload
- [ ] Headed mode available for visual debugging
- [ ] UI mode working with Vitest UI
- [ ] Screenshots captured on test failures
- [ ] Clear error messages when tests fail
- [ ] Documentation clear and comprehensive

### CI/CD Requirements
- [ ] GitHub Actions workflow running browser tests successfully
- [ ] Playwright browsers installed automatically in CI
- [ ] Headless mode enabled in CI environment
- [ ] Screenshots uploaded as artifacts on failure
- [ ] CI execution time reasonable (< 5 minutes)
- [ ] No flaky tests in CI

### Code Quality
- [ ] No console errors or warnings during test execution
- [ ] MSW service worker registered successfully
- [ ] Test utilities working in browser context
- [ ] Proper async/await usage throughout tests
- [ ] Clean test output with clear descriptions
- [ ] No deprecated API usage

### Documentation
- [ ] README updated with browser mode instructions
- [ ] Scripts documented in package.json
- [ ] Troubleshooting guide included
- [ ] Examples of browser mode test patterns provided
- [ ] CI/CD configuration documented

## Validation Commands

Execute every command to validate the feature works correctly with zero regressions.

### Client Tests (Browser Mode)
- `cd app/ts/client && pnpm test:run` - Run all tests in browser mode, verify 100% pass rate
- `cd app/ts/client && pnpm test:coverage` - Generate coverage report, verify 80%+ thresholds met
- `cd app/ts/client && pnpm test:browser:ui` - Open Vitest UI, manually verify all tests pass
- `cd app/ts/client && pnpm test:node` - Run Node-based tests (theme tests), verify pass

### E2E Tests (No Regression)
- `cd app/ts/client && pnpm test:e2e` - Run Playwright E2E tests, verify still passing

### Server Tests (No Regression)
- `cd app/server && uv run pytest` - Run server tests to validate no breaking changes from client updates

### Build Validation
- `cd app/ts/client && pnpm build` - Verify production build succeeds
- `cd app/ts/client && pnpm lint` - Verify no linting errors
- `cd app/ts/client && pnpm type-check` - Verify TypeScript compilation succeeds (if script exists)

### Development Workflow
- `cd app/ts/client && pnpm dev` - Start dev server, verify no errors
- `cd app/ts/client && pnpm test` - Run tests in watch mode, verify hot reload works

### MSW Verification
- `cd app/ts/client && pnpm test:browser:headed` - Run in headed mode, verify MSW console message appears
- Manually inspect browser console for "[MSW] Mocking enabled" message
- Verify all API requests intercepted by checking network tab

### CI/CD Simulation
- `CI=true pnpm --filter client test:run` - Simulate CI environment, verify headless mode
- Verify screenshots captured by forcing a test failure temporarily
- Check `__screenshots__/` directory for captured images

### Full Regression Suite
- `pnpm test` - Run all tests across entire monorepo (client + server)
- `cd scripts && ./validate.sh` - Run validation script if exists
- Verify no unexpected failures or warnings in any package

### Performance Benchmark
- Measure test execution time before and after migration
- Verify browser mode tests complete in under 90 seconds
- Check that watch mode provides fast feedback (< 5 seconds for single file)

## Notes

### Dependencies Added
- `@vitest/browser-playwright` - Vitest browser provider for Playwright integration

### Configuration Strategy
Using **workspace configuration** approach:
- Separates Node and browser test environments
- Allows flexibility to optimize test execution
- Enables gradual migration or future optimization
- Maintains fast feedback for simple tests in Node

### MSW Migration
Using **browser worker** approach:
- More authentic browser environment (service worker)
- Identical to production MSW setup
- Requires service worker file in `public/` directory
- Handlers shared between Node and browser environments

### Browser Selection
Starting with **Chromium only**:
- Optimal performance and resource usage
- E2E tests already cover cross-browser scenarios
- Can add Firefox/WebKit later if needed
- Most issues are framework/component bugs, not browser-specific

### Migration Approach
**All-at-once migration**:
- All component/integration tests move to browser mode
- Simple logic tests can stay in Node workspace
- Clean separation between test types
- Higher initial effort but faster completion

### Future Enhancements
Consider these improvements after initial implementation:
- **Visual regression testing** - Add screenshot comparison with `@playwright/test` visual comparisons
- **Cross-browser testing** - Add Firefox and WebKit instances if browser-specific bugs found
- **Parallel execution optimization** - Fine-tune worker count for optimal CI performance
- **Component screenshot library** - Capture reference screenshots of all components
- **Accessibility testing** - Add `@axe-core/playwright` for automated a11y checks
- **Performance testing** - Add browser performance profiling for heavy components

### Troubleshooting Tips
Common issues and solutions:

1. **Browser not launching:**
   - Run `npx playwright install chromium --with-deps`
   - Check Node.js version (requires ≥20.0.0)
   - Increase `connectTimeout` in config

2. **MSW not intercepting requests:**
   - Verify `public/mockServiceWorker.js` exists
   - Check browser console for MSW initialization message
   - Ensure worker started in `beforeAll` hook

3. **Tests hanging:**
   - Check for missing `await` on async operations
   - Verify timeouts are appropriate (10s default)
   - Look for unhandled promises or infinite loops

4. **Module mocking not working:**
   - Use `vi.mock('./module', { spy: true })` for browser mode
   - Remember that module namespace is sealed in browser
   - Export helper functions instead of variables

5. **CI failures:**
   - Ensure `CI=true` environment variable set
   - Verify Playwright browsers installed in CI
   - Check for timing-sensitive tests (add appropriate waits)
   - Review CI logs for specific error messages

### Reference Documentation
- Full Vitest browser mode reference: `.claude/references/ts/vite/vitest-browser-playwright.md`
- Vitest official docs: https://vitest.dev/guide/browser/
- Playwright provider docs: https://vitest.dev/guide/browser/playwright
- MSW browser setup: https://mswjs.io/docs/integrations/browser

### Breaking Changes
- **Test environment change**: From jsdom (Node) to real browser
- **MSW setup change**: From Node server to browser worker
- **Global mocks removed**: Browser provides native APIs (matchMedia, ResizeObserver)
- **Test execution time**: Expect 6-12x slower than jsdom (30-60s vs 5-10s)

### Performance Optimization
If test execution becomes too slow:
- Move simple tests to Node workspace
- Disable `isolate: true` for read-only tests
- Reduce `testTimeout` where safe
- Limit `maxWorkers` to avoid resource contention
- Use test filtering during development
