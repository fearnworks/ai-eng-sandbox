---
title: "Defect: Vitest Browser Mode Playwright WebSocket Timeout"
description: "Investigation into Vitest browser mode WebSocket failures that led to abandoning the browser project in favor of Playwright-only testing."
type: "defect-spec"
tags: ["testing", "vitest", "playwright", "websocket", "ci"]
category: "frontend"
subcategory: "testing"
version: "1.0"
last_updated: "2025-11-02"
status: "archived"
dependencies:
  - "specs/archive/defects/vitest-browser-mode.md"
phases: 1
---
# Defect: Vitest Browser Mode with Playwright WebSocket Connection Timeout

## Defect Description

Vitest browser mode tests with Playwright provider fail to establish WebSocket connection, causing 100% test failure with timeout errors. While Node-based tests (jsdom environment) execute perfectly in under 1 second, browser mode tests hang indefinitely for 90 seconds before timing out with "Failed to connect to the browser session" error.

**Symptoms**:
- Browser tests never execute - hang at initialization phase
- WebSocket connection to browser session never establishes
- Timeout occurs after 90 seconds (connectTimeout setting)
- No browser window launches (even in headed mode for debugging)
- Port 63315 (Vite test server) never binds/accepts connections
- Node tests work flawlessly: 7/7 tests pass in <1 second

**Expected Behavior**:
- Playwright launches Chromium browser in headless mode
- Browser establishes WebSocket connection to Vitest server on port 63315
- Tests execute in real browser environment
- Tests complete within reasonable time (10-30 seconds total)

**Actual Behavior**:
- Vitest starts and configures browser project
- Playwright browser launch appears to hang or fail silently
- After 60-90 seconds, throws connection timeout error
- Zero tests execute

## Problem Statement

The Playwright browser provider cannot successfully launch Chromium and establish the required WebSocket connection with the Vitest test server, preventing all browser mode tests from executing. This blocks the migration from jsdom to real browser testing and prevents validation of components in authentic browser environments.

## Solution Statement

Investigate and resolve the WebSocket connection failure by:

1. **Verify Playwright browser compatibility** with Ubuntu 24.10 (currently showing "unsupported OS" warnings)
2. **Test Playwright browser launch directly** outside of Vitest to isolate the issue
3. **Enable debug logging** to identify where the browser launch/connection fails
4. **Try alternative browser** (Firefox) to determine if issue is Chromium-specific
5. **Investigate system dependencies** that may be missing for headless Chromium
6. **Test with system-installed Chrome/Chromium** as fallback
7. **Document workarounds** for local development if OS compatibility is root cause
8. **Ensure CI environment** (GitHub Actions) will work correctly

## Steps to Reproduce

1. Navigate to client directory:
   ```bash
   cd app/ts/client
   ```

2. Run browser mode tests:
   ```bash
   export CI=true
   pnpm test:run --project=browser
   ```

3. Observe hang for 60-90 seconds

4. See timeout error:
   ```
   Error: Failed to connect to the browser session [browser (chromium)] within the timeout.
   ```

5. Compare with working Node tests:
   ```bash
   pnpm test:run --project=node
   # ✓ Completes in <1 second with 7/7 tests passing
   ```

## Root Cause Analysis

**Primary Cause**: WebSocket connection failure between Vitest test server and Playwright-controlled Chromium browser.

**CRITICAL FINDING**: Playwright E2E tests work perfectly on this system (using `@playwright/test` directly), proving that:
- ✅ Playwright CAN successfully launch browsers (Chromium, Firefox, WebKit)
- ✅ OS compatibility is NOT the issue
- ✅ System dependencies are sufficient
- ✅ Browser binaries work correctly

**Therefore, the issue is specific to Vitest browser mode's WebSocket architecture**, not Playwright itself.

**Vitest Browser Mode Architecture**:
1. Vitest starts a Vite dev server on port 63315 (browser.api.port)
2. Playwright launches Chromium browser
3. Browser must navigate to Vitest's server URL
4. Browser establishes WebSocket connection back to Vitest
5. Tests execute with bidirectional communication over WebSocket

**Where It's Failing**:
The WebSocket handshake between browser and Vitest server never completes. Possible causes:

1. **Vite Server Not Starting Properly**:
   - Port 63315 is configured but may not be binding
   - Server may be failing to initialize in browser mode
   - Check if Vite dev server actually starts when browser tests run

2. **Browser Not Navigating to Correct URL**:
   - Playwright may be launching browser but not navigating to `http://localhost:63315`
   - URL construction may be incorrect
   - Browser may be blocked from connecting to localhost

3. **WebSocket Upgrade Failure**:
   - HTTP → WebSocket upgrade may be failing
   - CORS or security policy issues
   - Missing WebSocket headers or protocol mismatch

4. **@vitest/browser-playwright Provider Bug**:
   - Known issue with v4.0.6
   - Provider may not be correctly passing connection URL to browser
   - May need to try different provider version

**Evidence Supporting WebSocket Issue (Not Browser Launch)**:
- E2E tests work → Playwright launches browsers fine
- Node tests work → Vitest core works fine
- Config validation passes → Configuration syntax correct
- Port is free → No conflicts
- Timeout is consistent → Happens every time at WebSocket connection phase
- No browser window visible even in headed mode → Browser may launch but fail to navigate

**Key Difference: E2E vs Browser Mode**:
```
E2E (@playwright/test):
  Playwright launches → Browser opens → Navigate to app → Tests run ✅

Browser Mode (@vitest/browser):
  Vitest starts server → Playwright launches → Browser connects via WS → FAILS ❌
```

## Relevant Files

### Configuration Files
- **`app/ts/client/vitest.config.ts`** - Vitest configuration with browser and node projects
  - Defines browser mode with Playwright provider
  - Sets headless mode, connection timeout, port configuration
  - Merges with vite.config.ts for path aliases and plugins

- **`app/ts/client/vite.config.ts`** - Base Vite configuration
  - Provides React plugin, path alias (@/ → src/), dev server config
  - Merged into both browser and node test projects

- **`app/ts/client/package.json`** - Package dependencies and scripts
  - Contains @vitest/browser, @vitest/browser-playwright, playwright packages
  - Test scripts for browser, node, coverage, e2e execution

- **`pnpm-workspace.yaml`** - Workspace catalog with version constraints
  - Defines catalog versions for all Vitest and Playwright packages

### Test Setup Files
- **`app/ts/client/tests/setup-browser.ts`** - Browser-specific test setup
  - Currently has MSW browser worker disabled (commented out)
  - Only includes cleanup and jest-dom matchers
  - Will need MSW re-enabled once browser connection works

- **`app/ts/client/tests/setup.ts`** - Node-specific test setup
  - Configures MSW Node server (working correctly)
  - Includes mocks for window.matchMedia, ResizeObserver, scrollTo

- **`app/ts/client/tests/mocks/server-browser.ts`** - MSW browser worker setup
  - Uses setupWorker from msw/browser
  - Reuses handlers from handlers.ts
  - Currently not being used (disabled in setup-browser.ts)

### Test Files (Not Changed - Issue is Launch/Connection)
- **`app/ts/client/tests/unit/**/*.test.tsx`** - Component tests (10 files)
- **`app/ts/client/tests/integration/**/*.test.{ts,tsx}`** - Integration tests (2 files)
- **`app/ts/client/tests/utils/test-utils.tsx`** - Custom render utilities

### New Files

#### `.github/workflows/client-tests.yml`
GitHub Actions workflow to run browser tests in supported CI environment:
- Uses ubuntu-latest (24.04 LTS - officially supported by Playwright)
- Installs Playwright browsers with system dependencies
- Runs both node and browser test projects
- Uploads screenshots on failure

## Step by Step Tasks

### 1. Verify Vite Dev Server Starts on Port 63315

Check if Vitest actually starts the Vite dev server for browser mode.

- Run browser tests with network monitoring:
  ```bash
  cd app/ts/client
  # In one terminal, monitor port 63315
  watch -n 1 'lsof -i:63315 || echo "Port not in use"'

  # In another terminal, run browser tests
  export CI=true
  pnpm vitest run --project=browser
  ```

- Expected: Port 63315 should show as LISTEN when tests start
- If port never binds → Vite server initialization failure
- If port binds but closes immediately → Server crash during startup
- Document when port binds and when it closes

### 2. Enable Debug Logging for Vitest Browser Mode

Add verbose logging to diagnose where the connection fails.

- Set environment variable `DEBUG=vite:*,vitest:*` when running tests
- Run with verbose reporter: `pnpm vitest run --project=browser --reporter=verbose`
- Check Vitest debug output for browser provider initialization
- Look for error messages during browser launch or WebSocket setup
- Document any errors or warnings in defect notes

### 3. Check Browser Navigation URL

Verify what URL the browser is trying to connect to.

- Add console logging to check browser navigation
- Enable Playwright's debug mode:
  ```bash
  cd app/ts/client
  export DEBUG=pw:api
  export CI=true
  pnpm vitest run --project=browser
  ```
- Look for browser.newPage() and page.goto() calls in debug output
- Check if URL is correctly pointing to `http://localhost:63315/__vitest__/`
- Verify the browser is actually attempting to navigate

### 4. Test Vite Server Manually

Start a Vite server manually and verify it works.

- Temporarily add a manual Vite server test:
  ```bash
  cd app/ts/client
  npx vite --port 63315 --host localhost
  ```
- In another terminal, verify server is accessible:
  ```bash
  curl http://localhost:63315
  ```
- If manual server works → Issue is with Vitest's server initialization
- If manual server fails → Port/networking issue
- Kill manual server before re-running tests

### 5. Check for Vitest Browser Mode Known Issues

Search for known bugs with @vitest/browser-playwright 4.0.6.

- Check Vitest GitHub issues for "browser mode" + "connection timeout"
- Look for issues specific to v4.0.6
- Check if downgrading to v3.x resolves the issue
- Test with latest v4.x version (may have fixes)
- If known bug exists, document workaround or version to use

### 6. Create GitHub Actions Workflow for CI Testing

Ensure tests work in supported CI environment even if local development is blocked.

- Create `.github/workflows/client-tests.yml`:
  ```yaml
  name: Client Tests

  on:
    push:
      branches: [main]
    pull_request:

  jobs:
    test:
      runs-on: ubuntu-latest # 24.04 LTS - officially supported

      steps:
        - uses: actions/checkout@v4

        - uses: pnpm/action-setup@v4
          with:
            version: 9

        - uses: actions/setup-node@v4
          with:
            node-version: '20'
            cache: 'pnpm'

        - name: Install dependencies
          run: pnpm install

        - name: Install Playwright browsers
          run: npx playwright install --with-deps chromium
          working-directory: app/ts/client

        - name: Run Node tests
          run: pnpm test:run --project=node
          working-directory: app/ts/client

        - name: Run Browser tests
          run: pnpm test:run --project=browser
          working-directory: app/ts/client
          env:
            CI: true

        - name: Upload test screenshots on failure
          if: failure()
          uses: actions/upload-artifact@v4
          with:
            name: test-screenshots
            path: app/ts/client/__screenshots__/

        - name: Run coverage
          run: pnpm test:coverage
          working-directory: app/ts/client
  ```

- Push to GitHub and verify workflow runs successfully
- Browser tests should work in CI even if local development is blocked

### 7. Document Local Development Workaround

If local browser tests cannot be fixed due to OS compatibility:

- Add section to `app/ts/client/README.md` about OS requirements:
  ```markdown
  ## Browser Mode Testing Requirements

  **Supported Operating Systems:**
  - Ubuntu 24.04 LTS or earlier
  - macOS 12+ (Monterey or later)
  - Windows 10/11

  **Known Issues:**
  - Ubuntu 24.10 (Oracular) is not officially supported by Playwright
  - Browser tests may fail to launch on unsupported OS versions
  - Use `pnpm test:node` for local testing if browser mode fails
  - Browser tests will run successfully in CI (GitHub Actions)

  **Workarounds:**
  - Use Docker container with Ubuntu 24.04
  - Use GitHub Actions for browser test validation
  - Develop with Node tests, validate with browser tests in CI
  ```

- Update `package.json` scripts to make Node testing the default:
  ```json
  "test": "vitest --project=node",
  "test:all": "vitest",
  "test:browser": "vitest --project=browser",
  ```

### 8. Re-enable MSW Browser Worker

Once browser connection works, enable MSW for API mocking.

- Uncomment MSW setup in `app/ts/client/tests/setup-browser.ts`:
  ```typescript
  import { worker } from "./mocks/server-browser";

  beforeAll(async () => {
    await worker.start({
      onUnhandledRequest: "warn",
      quiet: false,
    });
  });

  afterEach(() => {
    cleanup();
    worker.resetHandlers();
  });

  afterAll(() => {
    worker.stop();
  });
  ```

- Verify MSW service worker file exists: `app/ts/client/public/mockServiceWorker.js`
- If missing, regenerate: `cd app/ts/client && npx msw init public/`

### 9. Run Full Test Suite Validation

Execute all validation commands to ensure defect is resolved.

- Run Node tests (should still pass): `cd app/ts/client && pnpm test:run --project=node`
- Run Browser tests (should now pass): `cd app/ts/client && export CI=true && pnpm test:run --project=browser`
- Run all tests together: `cd app/ts/client && export CI=true && pnpm test:run`
- Run coverage: `cd app/ts/client && export CI=true && pnpm test:coverage`
- Verify E2E tests still work: `cd app/ts/client && pnpm test:e2e`
- Run server tests (no regression): `cd app/server && uv run pytest`

## Validation Commands

Execute every command to validate the defect is fixed with zero regressions.

### Before Fix - Reproduce Defect
```bash
# Should timeout after 90 seconds with WebSocket connection error
cd app/ts/client
export CI=true
timeout 120 pnpm test:run --project=browser
```

### After Fix - Verify Resolution
```bash
# Verify E2E tests still work (baseline - Playwright works)
cd app/ts/client
pnpm test:e2e
# Expected: E2E tests pass (confirms Playwright is not the issue)

# Node tests should still work (baseline)
cd app/ts/client
pnpm test:run --project=node
# Expected: ✓ 7/7 tests pass in <1 second

# Browser tests should now work
cd app/ts/client
export CI=true
pnpm test:run --project=browser
# Expected: All browser tests pass in 10-30 seconds

# Run all tests (both projects)
cd app/ts/client
export CI=true
pnpm test:run
# Expected: All tests pass (7 node + 10 browser tests)

# Verify coverage collection works
cd app/ts/client
export CI=true
pnpm test:coverage
# Expected: Coverage report generated with 80%+ thresholds met

# Verify E2E tests (separate Playwright runner, should be unaffected)
cd app/ts/client
pnpm test:e2e
# Expected: E2E tests pass

# Verify server tests (no regression)
cd app/server
uv run pytest
# Expected: All server tests pass

# Verify CI workflow runs successfully (if pushed to GitHub)
git push origin <branch>
# Check GitHub Actions → Client Tests workflow → Should be green
```

### Performance Validation
```bash
# Browser tests should complete in reasonable time
cd app/ts/client
export CI=true
time pnpm test:run --project=browser
# Expected: Complete in 10-60 seconds (NOT 90+ seconds timeout)
```

### Edge Cases
```bash
# Headed mode for visual debugging (if environment supports)
cd app/ts/client
pnpm test:browser:headed
# Expected: Browser window opens, tests visible, passes

# Individual test file execution
cd app/ts/client
export CI=true
pnpm vitest run --project=browser tests/unit/components/LoadingSpinner.test.tsx
# Expected: Single test file passes quickly

# Watch mode (for development)
cd app/ts/client
pnpm test:browser
# Expected: Tests run, watch for changes
```

## Notes

### CRITICAL DISCOVERY: Playwright Works Fine

**E2E Tests Work Perfectly** on this system using `@playwright/test`:
- Chromium, Firefox, and WebKit all launch successfully
- No timeout issues
- No OS compatibility problems
- Proves Playwright browser launching is NOT the issue

**This means**:
- ❌ NOT an OS compatibility issue
- ❌ NOT a Playwright installation issue
- ❌ NOT a browser binary issue
- ❌ NOT a system dependency issue
- ✅ **IS a Vitest browser mode WebSocket integration issue**

### Environment Compatibility

**Confirmed Working**:
- Playwright E2E tests work on Ubuntu 24.10 (this system)
- Node tests work on any OS (jsdom doesn't require real browser)
- System has all necessary dependencies for Playwright

**Issue Isolated To**:
- Vitest browser mode's WebSocket connection mechanism
- @vitest/browser-playwright provider integration
- Vite dev server initialization for browser mode

### Playwright vs @playwright/test

This project uses **@vitest/browser-playwright**, not @playwright/test:
- @vitest/browser-playwright: Vitest browser provider using Playwright
- @playwright/test: Standalone Playwright test runner (used for E2E tests in `e2e/` directory)
- Both are installed and serve different purposes
- E2E tests use Playwright Test runner directly
- Unit/integration tests use Vitest with Playwright browser provider

### MSW (Mock Service Worker) Setup

Two separate MSW configurations exist:
1. **Node mode** (`tests/mocks/server.ts`): Uses `setupServer()` from `msw/node` - WORKING
2. **Browser mode** (`tests/mocks/server-browser.ts`): Uses `setupWorker()` from `msw/browser` - DISABLED until browser connection works

MSW browser worker requires:
- Service worker file: `public/mockServiceWorker.js` (already generated)
- Async initialization in beforeAll hook
- Different API than Node server but same handlers

### Debugging Tips

If browser tests fail, check:
1. Playwright browser installation: `ls ~/.cache/ms-playwright/`
2. System dependencies: `ldd ~/.cache/ms-playwright/chromium-*/chrome-linux/chrome`
3. Port availability: `lsof -i:63315` or `netstat -tuln | grep 63315`
4. Vite server logs: Run with `DEBUG=vite:*` environment variable
5. Playwright logs: Check browser launch errors in console output

### Performance Expectations

- **Node tests**: <1 second for 7 tests (actual performance)
- **Browser tests**: 10-30 seconds for 10-15 tests (expected when working)
- **Coverage**: 30-60 seconds for full suite with coverage collection
- **E2E tests**: 1-2 minutes (uses separate Playwright Test runner)

### Future Improvements

Once defect is resolved:
1. Add visual regression testing (screenshot comparison)
2. Enable MSW browser worker for authentic API mocking
3. Add more browser instances (Firefox, WebKit) for cross-browser testing
4. Configure parallel test execution for faster feedback
5. Add accessibility testing with @axe-core/playwright
