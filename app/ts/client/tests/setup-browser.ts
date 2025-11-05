import "@testing-library/jest-dom";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { worker } from "./mocks/server-browser";

// Start MSW browser worker before all tests
beforeAll(async () => {
  await worker.start({
    onUnhandledRequest: "warn",
    quiet: true,
  });
});

// Reset handlers and cleanup after each test to prevent test pollution
afterEach(() => {
  cleanup();
  worker.resetHandlers();
});

// Stop MSW worker after all tests
afterAll(() => {
  worker.stop();
});

// Note: Browser-native APIs (matchMedia, ResizeObserver, scrollTo) don't need mocking
// They are available natively in the Chromium browser environment
