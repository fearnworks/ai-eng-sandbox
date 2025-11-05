import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Vitest configuration with projects for browser and Node testing
 *
 * Projects allow running tests in different environments:
 * - Browser mode: Component/integration tests in real Chromium browser
 * - Node mode: Fast pure logic tests in jsdom
 *
 * Root-level plugins and resolve are inherited by all projects
 */
export default defineConfig({
  // Vite configuration inherited by all test projects
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Optimize dependencies for browser mode stability
  optimizeDeps: {
    include: ["react", "react-dom", "@mui/material", "@mui/icons-material", "@tanstack/react-query"],
  },
  // Environment variables for tests
  define: {
    "import.meta.env.VITE_API_URL": JSON.stringify("http://localhost:8000"),
    "import.meta.env.VITE_APP_NAME": JSON.stringify("AgentEnv Client Test"),
    "import.meta.env.VITE_ENABLE_OBSERVABILITY": JSON.stringify("false"),
  },

  test: {
    // Coverage configuration (applies to all projects)
    coverage: {
      enabled: false, // Enable via --coverage flag
      provider: "v8",
      reporter: ["text", "html", "json", "lcov"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "**/*.{test,spec}.{ts,tsx}",
        "**/*.d.ts",
        "**/types/*",
        "**/vite-env.d.ts",
        "**/main.tsx", // Entry point, hard to test
        "**/lib/queryClient.ts", // Configuration file
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
      clean: true,
    },

    // Projects: inline configuration for multiple test environments
    projects: [
      // Browser mode for component and integration tests (WITH MSW mocking)
      {
        plugins: [react()],
        resolve: {
          alias: {
            "@": path.resolve(__dirname, "./src"),
          },
        },
        test: {
          name: "browser",
          globals: true,
          browser: {
            enabled: true,
            provider: playwright({
              launchOptions: {
                args: ["--no-sandbox", "--disable-setuid-sandbox"],
              },
            }),
            api: {
              port: 63315,
              host: "localhost",
            },
            instances: [{ browser: "chromium" }],
            headless: true,
            connectTimeout: 30000, // 90 seconds - should NOT be reached normally
            screenshotFailures: true,
          },
          setupFiles: ["./tests/setup-browser.ts"],
          include: [
            "tests/unit/App.test.tsx",
            "tests/unit/components/**/*.test.tsx",
            "tests/unit/forms/**/*.test.tsx",
            "tests/unit/pages/**/*.test.tsx",
            "tests/integration/**/*.test.{ts,tsx}",
          ],
          exclude: ["**/node_modules/**", "**/e2e/**", "**/*.spec.ts"],
          testTimeout: 10000,
          hookTimeout: 10000,
          isolate: true,
          clearMocks: true,
          mockReset: true,
          restoreMocks: true,
        },
      },
      // E2E mode for true end-to-end tests (NO mocking)
      {
        plugins: [react()],
        resolve: {
          alias: {
            "@": path.resolve(__dirname, "./src"),
          },
        },
        test: {
          name: "e2e",
          globals: true,
          browser: {
            enabled: true,
            provider: playwright({
              launchOptions: {
                args: ["--no-sandbox", "--disable-setuid-sandbox"],
              },
            }),
            api: {
              port: 63316,
              host: "localhost",
            },
            instances: [{ browser: "chromium" }],
            headless: true,
            connectTimeout: 30000,
            screenshotFailures: true,
          },
          setupFiles: ["./tests/setup-e2e.ts"],
          include: ["tests/e2e/**/*.e2e.test.{ts,tsx}"],
          exclude: ["**/node_modules/**"],
          testTimeout: 10000,
          hookTimeout: 10000,
          isolate: true,
          clearMocks: true,
          mockReset: true,
          restoreMocks: true,
        },
      },
      // Node mode for fast pure logic tests
      {
        plugins: [react()],
        resolve: {
          alias: {
            "@": path.resolve(__dirname, "./src"),
          },
        },
        test: {
          name: "node",
          globals: true,
          environment: "jsdom",
          setupFiles: ["./tests/setup.ts"],
          include: ["tests/unit/theme.test.ts", "tests/unit/frontmatter.test.ts", "tests/unit/lib/**/*.test.ts"],
          exclude: ["**/node_modules/**", "**/e2e/**", "**/*.spec.ts"],
          testTimeout: 5000,
          hookTimeout: 10000,
          pool: "forks",
          fileParallelism: true,
          clearMocks: true,
          mockReset: true,
          restoreMocks: true,
        },
      },
    ],
  },
});
