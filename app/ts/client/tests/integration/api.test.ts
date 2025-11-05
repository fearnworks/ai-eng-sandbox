import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { useAgents } from "@/hooks/api/useAgents";
import { useCreateAgent } from "@/hooks/api/useCreateAgent";
import { useHealthCheck } from "@/hooks/api/useHealthCheck";
import { worker } from "../mocks/server-browser";
import { renderHook, waitFor } from "../utils/test-utils";

describe("API Integration Tests", () => {
  describe("useHealthCheck", () => {
    test("fetches health status successfully", async () => {
      const { result } = renderHook(() => useHealthCheck());

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({
        status: "healthy",
        timestamp: expect.any(String),
      });
    });

    test("handles API error", async () => {
      worker.use(
        http.get("http://localhost:8000/health/", () => {
          return HttpResponse.json({ detail: "Service Unavailable" }, { status: 503 });
        })
      );

      const { result } = renderHook(() => useHealthCheck());

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });

  describe("useAgents", () => {
    test("fetches agents list successfully", async () => {
      const { result } = renderHook(() => useAgents());

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({
        agents: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            name: expect.any(String),
          }),
        ]),
        total: expect.any(Number),
      });

      expect(result.current.data?.total).toBeGreaterThan(0);
    });
  });

  describe("useCreateAgent", () => {
    test("creates agent successfully", async () => {
      const { result } = renderHook(() => useCreateAgent());

      const newAgent = {
        name: "New Test Agent",
        description: "Created in test",
      };

      result.current.mutate(newAgent);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        name: newAgent.name,
        description: newAgent.description,
        id: expect.any(String),
        created_at: expect.any(String),
        updated_at: expect.any(String),
      });
    });

    test("handles validation error", async () => {
      const { result } = renderHook(() => useCreateAgent());

      const invalidAgent = {
        name: "",
        description: "Invalid agent",
      };

      result.current.mutate(invalidAgent);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });
  });

  describe("Error Handling", () => {
    test("handles network errors gracefully", async () => {
      worker.use(
        http.get("http://localhost:8000/agents/", () => {
          return HttpResponse.error();
        })
      );

      const { result } = renderHook(() => useAgents());

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });
  });
});
