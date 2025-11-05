import "@testing-library/jest-dom";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Cleanup after each test to prevent test pollution
afterEach(() => {
  cleanup();
});

// E2E tests make REAL API calls - NO mocking
// Browser-native APIs (matchMedia, ResizeObserver, scrollTo) are available natively in Chromium
