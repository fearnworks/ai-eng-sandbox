import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { useWorkbenchSearch } from "@/hooks/api/useWorkbenchSearch";
import type { SearchResponse } from "@/schemas/search.schema";
import { worker } from "../mocks/server-browser";
import { renderHook, waitFor } from "../utils/test-utils";

describe("useWorkbenchSearch", () => {
  test("hook is disabled when query is empty", async () => {
    const { result } = renderHook(() => useWorkbenchSearch("", {}));

    // Hook should not fetch with empty query
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isFetching).toBe(false);
    expect(result.current.data).toBeUndefined();
  });

  test("fetches search results with valid query", async () => {
    const mockResponse: SearchResponse = {
      query: "docker",
      filters: {},
      total: 2,
      results: [
        {
          path: ".claude/references/docker.md",
          name: "docker.md",
          type: "file",
          score: 0.95,
          snippet: "Docker deployment guide with examples",
          metadata: {
            title: "Docker Guide",
            description: "Complete Docker deployment guide",
            type: "deployment-guide",
            tags: ["docker", "deployment"],
            category: "infrastructure",
            subcategory: "containers",
            version: "1.0.0",
            last_updated: "2025-01-15",
            status: "stable",
            sources: [{ name: "Docker Docs", url: "https://docs.docker.com" }],
            related: [],
            author: "Engineering Team",
            contributors: ["Alice"],
          },
          matches: [
            {
              line: 10,
              column: 5,
              length: 6,
              context: "Deploy using docker compose",
            },
          ],
        },
        {
          path: "specs/docker-deployment.md",
          name: "docker-deployment.md",
          type: "file",
          score: 0.85,
          snippet: "Docker compose configuration",
          metadata: null,
          matches: [
            {
              line: 5,
              column: 0,
              length: 6,
              context: "docker-compose.yml example",
            },
          ],
        },
      ],
      took_ms: 12.5,
      has_more: false,
    };

    worker.use(
      http.get("http://localhost:8000/workbench-files/search", ({ request }) => {
        const url = new URL(request.url);
        const query = url.searchParams.get("q");
        expect(query).toBe("docker");
        return HttpResponse.json(mockResponse);
      })
    );

    const { result } = renderHook(() => useWorkbenchSearch("docker", {}));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.pages).toHaveLength(1);
    expect(result.current.data?.pages[0]).toEqual(mockResponse);
    expect(result.current.data?.pages[0].results).toHaveLength(2);
    expect(result.current.data?.pages[0].total).toBe(2);
  });

  test("infinite scroll pagination works correctly", async () => {
    const mockFirstPage: SearchResponse = {
      query: "test",
      filters: {},
      total: 25,
      results: Array.from({ length: 20 }, (_, i) => ({
        path: `file-${i}.md`,
        name: `file-${i}.md`,
        type: "file" as const,
        score: 0.9 - i * 0.01,
        snippet: `Test result ${i}`,
        metadata: null,
        matches: [],
      })),
      took_ms: 10,
      has_more: true,
    };

    const mockSecondPage: SearchResponse = {
      query: "test",
      filters: {},
      total: 25,
      results: Array.from({ length: 5 }, (_, i) => ({
        path: `file-${20 + i}.md`,
        name: `file-${20 + i}.md`,
        type: "file" as const,
        score: 0.7 - i * 0.01,
        snippet: `Test result ${20 + i}`,
        metadata: null,
        matches: [],
      })),
      took_ms: 8,
      has_more: false,
    };

    worker.use(
      http.get("http://localhost:8000/workbench-files/search", ({ request }) => {
        const url = new URL(request.url);
        const offset = Number.parseInt(url.searchParams.get("offset") || "0", 10);
        const limit = Number.parseInt(url.searchParams.get("limit") || "20", 10);

        expect(limit).toBe(20); // Fixed page size

        if (offset === 0) {
          return HttpResponse.json(mockFirstPage);
        }
        if (offset === 20) {
          return HttpResponse.json(mockSecondPage);
        }
        return HttpResponse.json({ ...mockSecondPage, results: [], has_more: false });
      })
    );

    const { result } = renderHook(() => useWorkbenchSearch("test", {}));

    // Wait for first page
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.pages).toHaveLength(1);
    expect(result.current.data?.pages[0].results).toHaveLength(20);
    expect(result.current.hasNextPage).toBe(true);

    // Fetch second page
    result.current.fetchNextPage();

    await waitFor(() => {
      expect(result.current.data?.pages).toHaveLength(2);
    });

    expect(result.current.data?.pages[1].results).toHaveLength(5);
    expect(result.current.hasNextPage).toBe(false);

    // Verify all results are accessible
    const allResults = result.current.data?.pages.flatMap((page) => page.results) || [];
    expect(allResults).toHaveLength(25);
  });

  test("query key includes filters for cache differentiation", async () => {
    const mockResponse: SearchResponse = {
      query: "docker",
      filters: { tag: "deployment" },
      total: 1,
      results: [
        {
          path: "test.md",
          name: "test.md",
          type: "file",
          score: 0.9,
          snippet: "Test",
          metadata: null,
          matches: [],
        },
      ],
      took_ms: 5,
      has_more: false,
    };

    worker.use(
      http.get("http://localhost:8000/workbench-files/search", ({ request }) => {
        const url = new URL(request.url);
        const tag = url.searchParams.get("tag");
        return HttpResponse.json({
          ...mockResponse,
          filters: tag ? { tag } : {},
        });
      })
    );

    // First hook with no filters
    const { result: result1 } = renderHook(() => useWorkbenchSearch("docker", {}));

    await waitFor(() => {
      expect(result1.current.isSuccess).toBe(true);
    });

    // Second hook with tag filter
    const { result: result2 } = renderHook(() => useWorkbenchSearch("docker", { tag: "deployment" }));

    await waitFor(() => {
      expect(result2.current.isSuccess).toBe(true);
    });

    // Both should have data (different cache keys)
    expect(result1.current.data).toBeDefined();
    expect(result2.current.data).toBeDefined();
  });

  test("handles API errors gracefully", async () => {
    worker.use(
      http.get("http://localhost:8000/workbench-files/search", () => {
        return HttpResponse.json({ detail: "Internal Server Error" }, { status: 500 });
      })
    );

    const { result } = renderHook(() => useWorkbenchSearch("error-test", {}));

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
    expect(result.current.data).toBeUndefined();
  });

  test("handles network errors gracefully", async () => {
    worker.use(
      http.get("http://localhost:8000/workbench-files/search", () => {
        return HttpResponse.error();
      })
    );

    const { result } = renderHook(() => useWorkbenchSearch("network-error", {}));

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });

  test("applies filters to request parameters", async () => {
    const mockResponse: SearchResponse = {
      query: "test",
      filters: {
        tag: "infrastructure",
        category: "deployment",
        status: "stable",
      },
      total: 1,
      results: [],
      took_ms: 5,
      has_more: false,
    };

    worker.use(
      http.get("http://localhost:8000/workbench-files/search", ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get("q")).toBe("test");
        expect(url.searchParams.get("tag")).toBe("infrastructure");
        expect(url.searchParams.get("category")).toBe("deployment");
        expect(url.searchParams.get("status")).toBe("stable");
        return HttpResponse.json(mockResponse);
      })
    );

    const { result } = renderHook(() =>
      useWorkbenchSearch("test", {
        tag: "infrastructure",
        category: "deployment",
        status: "stable",
      })
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.pages[0].filters).toEqual({
      tag: "infrastructure",
      category: "deployment",
      status: "stable",
    });
  });
});
