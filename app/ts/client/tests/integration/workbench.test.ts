import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { useWorkbenchBrowse } from "@/hooks/api/useWorkbenchBrowse";
import { useWorkbenchContent } from "@/hooks/api/useWorkbenchContent";
import { useWorkbenchRoot } from "@/hooks/api/useWorkbenchRoot";
import { worker } from "../mocks/server-browser";
import { renderHook, waitFor } from "../utils/test-utils";

describe("Workbench API Integration", () => {
  describe("useWorkbenchRoot", () => {
    test("fetches workbench directories successfully", async () => {
      const { result } = renderHook(() => useWorkbenchRoot());

      // Initially loading
      expect(result.current.isLoading).toBe(true);

      // Wait for data
      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Verify data structure
      expect(result.current.data).toEqual({
        directories: expect.arrayContaining([
          expect.objectContaining({
            name: ".claude",
            path: ".claude",
            file_count: expect.any(Number),
            total_size: expect.any(Number),
          }),
        ]),
      });
    });

    test("handles API error", async () => {
      // Override handler for this test
      worker.use(
        http.get("http://localhost:8000/workbench-files/", () => {
          return HttpResponse.json({ detail: "Service Unavailable" }, { status: 503 });
        })
      );

      const { result } = renderHook(() => useWorkbenchRoot());

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeTruthy();
    });
  });

  describe("useWorkbenchBrowse", () => {
    test("fetches directory listing successfully", async () => {
      const { result } = renderHook(() => useWorkbenchBrowse(".claude"));

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        path: ".claude",
        entries: expect.arrayContaining([
          expect.objectContaining({
            name: expect.any(String),
            path: expect.any(String),
            type: expect.stringMatching(/^(file|directory)$/),
          }),
        ]),
      });
    });

    test("supports empty path for root browsing", async () => {
      const { result } = renderHook(() => useWorkbenchBrowse(""));

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.path).toBe("");
    });

    test("handles directory not found", async () => {
      worker.use(
        http.get("http://localhost:8000/workbench-files/browse", () => {
          return HttpResponse.json({ detail: "Directory not found" }, { status: 404 });
        })
      );

      const { result } = renderHook(() => useWorkbenchBrowse("nonexistent"));

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });

  describe("useWorkbenchContent", () => {
    test("fetches file content successfully", async () => {
      const { result } = renderHook(() => useWorkbenchContent(".claude/README.md"));

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        path: ".claude/README.md",
        content: expect.any(String),
        size: expect.any(Number),
        mime_type: expect.any(String),
      });
    });

    test("does not fetch when path is empty", async () => {
      const { result } = renderHook(() => useWorkbenchContent(""));

      // Should not trigger fetch
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeUndefined();
    });

    test("detects MIME type correctly", async () => {
      const { result } = renderHook(() => useWorkbenchContent(".claude/test.md"));

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.mime_type).toContain("markdown");
    });

    test("handles file not found", async () => {
      worker.use(
        http.get("http://localhost:8000/workbench-files/content", () => {
          return HttpResponse.json({ detail: "File not found" }, { status: 404 });
        })
      );

      const { result } = renderHook(() => useWorkbenchContent("nonexistent.md"));

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });
});
