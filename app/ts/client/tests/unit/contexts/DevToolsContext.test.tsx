import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DevToolsProvider, useDevToolsSettings } from "@/contexts/DevToolsContext";

describe("DevToolsContext", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Clear all mocks
    vi.clearAllMocks();
  });

  describe("useDevToolsSettings", () => {
    it("should throw error when used outside provider", () => {
      // Suppress console.error for this test
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      expect(() => {
        renderHook(() => useDevToolsSettings());
      }).toThrow("useDevToolsSettings must be used within a DevToolsProvider");

      consoleSpy.mockRestore();
    });

    it("should return default settings when localStorage is empty", () => {
      const wrapper = ({ children }: { children: ReactNode }) => <DevToolsProvider>{children}</DevToolsProvider>;

      const { result } = renderHook(() => useDevToolsSettings(), { wrapper });

      expect(result.current.settings).toEqual({
        showRouterDevtools: false,
        showQueryDevtools: true,
      });
    });

    it("should load settings from localStorage", () => {
      const storedSettings = {
        showRouterDevtools: true,
        showQueryDevtools: false,
      };
      localStorage.setItem("agentenv-devtools-settings", JSON.stringify(storedSettings));

      const wrapper = ({ children }: { children: ReactNode }) => <DevToolsProvider>{children}</DevToolsProvider>;

      const { result } = renderHook(() => useDevToolsSettings(), { wrapper });

      expect(result.current.settings).toEqual(storedSettings);
    });

    it("should update settings and persist to localStorage", () => {
      const wrapper = ({ children }: { children: ReactNode }) => <DevToolsProvider>{children}</DevToolsProvider>;

      const { result } = renderHook(() => useDevToolsSettings(), { wrapper });

      act(() => {
        result.current.updateSettings({ showRouterDevtools: true });
      });

      expect(result.current.settings.showRouterDevtools).toBe(true);
      expect(result.current.settings.showQueryDevtools).toBe(true); // Should preserve other settings

      const stored = localStorage.getItem("agentenv-devtools-settings");
      expect(stored).not.toBeNull();
      if (!stored) {
        throw new Error("Expected devtools settings in localStorage");
      }
      expect(JSON.parse(stored)).toEqual({
        showRouterDevtools: true,
        showQueryDevtools: true,
      });
    });

    it("should handle partial updates correctly", () => {
      const wrapper = ({ children }: { children: ReactNode }) => <DevToolsProvider>{children}</DevToolsProvider>;

      const { result } = renderHook(() => useDevToolsSettings(), { wrapper });

      act(() => {
        result.current.updateSettings({ showQueryDevtools: false });
      });

      expect(result.current.settings).toEqual({
        showRouterDevtools: false, // Original default
        showQueryDevtools: false, // Updated
      });
    });

    it("should handle corrupted localStorage data gracefully", () => {
      localStorage.setItem("agentenv-devtools-settings", "invalid json {");

      const wrapper = ({ children }: { children: ReactNode }) => <DevToolsProvider>{children}</DevToolsProvider>;

      const { result } = renderHook(() => useDevToolsSettings(), { wrapper });

      // Should fall back to defaults
      expect(result.current.settings).toEqual({
        showRouterDevtools: false,
        showQueryDevtools: true,
      });
    });

    it("should handle missing properties in localStorage data", () => {
      localStorage.setItem("agentenv-devtools-settings", JSON.stringify({ showRouterDevtools: true }));

      const wrapper = ({ children }: { children: ReactNode }) => <DevToolsProvider>{children}</DevToolsProvider>;

      const { result } = renderHook(() => useDevToolsSettings(), { wrapper });

      // Should use stored value for showRouterDevtools and default for showQueryDevtools
      expect(result.current.settings).toEqual({
        showRouterDevtools: true,
        showQueryDevtools: true, // Default
      });
    });

    it("should synchronize state across multiple consumers", () => {
      const wrapper = ({ children }: { children: ReactNode }) => <DevToolsProvider>{children}</DevToolsProvider>;

      const { result: result1 } = renderHook(() => useDevToolsSettings(), {
        wrapper,
      });
      const { result: result2 } = renderHook(() => useDevToolsSettings(), {
        wrapper,
      });

      act(() => {
        result1.current.updateSettings({ showRouterDevtools: true });
      });

      // Both consumers should see the update
      expect(result1.current.settings.showRouterDevtools).toBe(true);
      expect(result2.current.settings.showRouterDevtools).toBe(true);
    });

    it("should handle localStorage quota exceeded error", () => {
      const wrapper = ({ children }: { children: ReactNode }) => <DevToolsProvider>{children}</DevToolsProvider>;

      const { result } = renderHook(() => useDevToolsSettings(), { wrapper });

      // Mock localStorage.setItem to throw quota exceeded error
      const setItemSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });

      act(() => {
        result.current.updateSettings({ showRouterDevtools: true });
      });

      // State should still update even if localStorage fails
      expect(result.current.settings.showRouterDevtools).toBe(true);

      setItemSpy.mockRestore();
    });
  });
});
