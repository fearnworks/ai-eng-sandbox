/**
 * API Client Configuration
 *
 * This file provides a configured API client for interacting with the FastAPI backend.
 * The client is configured with the base URL from validated environment variables and
 * provides type-safe methods for API interactions.
 */

import { env } from "@/lib/env";

const API_BASE_URL = env.VITE_API_URL;

/**
 * Centralized API error handler
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Fetch helper with error handling
 */
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.detail || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData,
      );
    }

    return response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(error instanceof Error ? error.message : "Network error", undefined, error);
  }
}

/**
 * API Client
 */
export const apiClient = {
  /**
   * Health check endpoint
   */
  async healthCheck() {
    return fetchApi<{ status: string; timestamp: string }>("/health/");
  },

  /**
   * List all agents
   */
  async listAgents() {
    return fetchApi<{ agents: unknown[]; total: number }>("/agents/");
  },

  /**
   * Create a new agent
   */
  async createAgent(data: { name: string; description?: string | undefined }) {
    return fetchApi("/agents/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  /**
   * Get A2A agent information
   *
   * Fetches the agent card from the A2A-compliant agent service.
   * The agent card contains metadata about the agent including its name,
   * description, version, skills, capabilities, and protocol information.
   *
   * @returns Promise resolving to the A2A agent card
   * @throws {ApiError} If the agent service is unavailable or returns an error
   *
   * @example
   * ```ts
   * const agentCard = await apiClient.getA2AAgentInfo();
   * console.log(agentCard.name); // "AgentEnv Workbench Assistant"
   * console.log(agentCard.skills.length); // Number of available skills
   * ```
   */
  async getA2AAgentInfo() {
    return fetchApi<import("@/schemas/a2a.schema").A2AAgentCard>("/agents/a2a/info");
  },

  /**
   * Send a message to the A2A agent
   *
   * Sends a text prompt to the A2A agent service and returns the agent's response.
   * The backend handles JSON-RPC protocol translation and task polling.
   *
   * @param text - The message text to send to the agent
   * @returns Promise resolving to the agent's response with optional trace ID
   * @throws {ApiError} If the agent service is unavailable, times out, or returns an error
   *
   * @example
   * ```ts
   * const response = await apiClient.sendA2AMessage("What is AgentEnv?");
   * console.log(response.text); // "AgentEnv is a development environment..."
   * console.log(response.traceId); // Phoenix trace ID if available
   * ```
   */
  async sendA2AMessage(text: string) {
    return fetchApi<import("@/schemas/a2a-message.schema").SendA2AMessageResponse>("/agents/a2a/message", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  },

  /**
   * Stream agent responses in real-time using Server-Sent Events (SSE)
   *
   * Provides real-time visibility into agent execution including:
   * - Tool calls as they happen (list_workbench_files, read_workbench_file, etc.)
   * - Incremental text generation
   * - Status updates during processing
   * - Final completion with full response
   *
   * This eliminates timeout errors for long-running tasks and provides
   * transparency into agent reasoning and tool usage.
   *
   * @param text - The message text to send to the agent
   * @param signal - Optional AbortSignal to cancel the stream
   * @returns Promise resolving to ReadableStream of SSE events
   * @throws {ApiError} If the agent service is unavailable or returns an error before streaming starts
   *
   * @example
   * ```ts
   * const controller = new AbortController();
   * const stream = await apiClient.streamA2AMessage("What files are in the workbench?", controller.signal);
   *
   * const reader = stream.getReader();
   * const decoder = new TextDecoder();
   *
   * while (true) {
   *   const { done, value } = await reader.read();
   *   if (done) break;
   *
   *   const text = decoder.decode(value);
   *   // Parse SSE events from text
   * }
   *
   * // To cancel:
   * controller.abort();
   * ```
   */
  async streamA2AMessage(text: string, signal?: AbortSignal): Promise<ReadableStream<Uint8Array>> {
    const url = `${API_BASE_URL}/agents/a2a/message/stream`;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
        signal: signal ?? null,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.detail || `HTTP ${response.status}: ${response.statusText}`,
          response.status,
          errorData,
        );
      }

      if (!response.body) {
        throw new ApiError("Response body is null", response.status);
      }

      return response.body;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      // Handle abort errors gracefully
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new ApiError("Stream aborted", undefined, error);
      }
      throw new ApiError(error instanceof Error ? error.message : "Network error", undefined, error);
    }
  },

  /**
   * Workbench Files API
   *
   * Access project documentation, specifications, and references.
   */
  workbench: {
    /**
     * List available workbench directories
     *
     * @returns Promise resolving to workbench root with directory metadata
     * @throws {ApiError} If the request fails
     *
     * @example
     * ```ts
     * const root = await apiClient.workbench.listRoot();
     * console.log(root.directories); // [{ name: ".claude", path: ".claude", ... }]
     * ```
     */
    async listRoot() {
      return fetchApi<{
        directories: Array<{
          name: string;
          path: string;
          file_count?: number;
          total_size?: number;
        }>;
      }>("/workbench-files/");
    },

    /**
     * Browse directory contents
     *
     * @param path - Directory path to browse (default: root)
     * @returns Promise resolving to directory listing with entries
     * @throws {ApiError} If the directory doesn't exist or is inaccessible
     *
     * @example
     * ```ts
     * const listing = await apiClient.workbench.browse(".claude");
     * listing.entries.forEach(entry => {
     *   console.log(entry.name, entry.type);
     * });
     * ```
     */
    async browse(path: string = "") {
      const queryParam = path ? `?path=${encodeURIComponent(path)}` : "";
      return fetchApi<{
        path: string;
        entries: Array<{
          name: string;
          path: string;
          type: "file" | "directory";
          size?: number;
          modified?: string;
        }>;
      }>(`/workbench-files/browse${queryParam}`);
    },

    /**
     * Get file content
     *
     * @param path - File path to retrieve
     * @returns Promise resolving to file content with metadata
     * @throws {ApiError} If the file doesn't exist or is inaccessible
     *
     * @example
     * ```ts
     * const file = await apiClient.workbench.getContent(".claude/README.md");
     * console.log(file.content);
     * console.log(file.mime_type); // "text/markdown"
     * ```
     */
    async getContent(path: string) {
      return fetchApi<{
        path: string;
        content: string;
        size: number;
        mime_type: string;
      }>(`/workbench-files/content?path=${encodeURIComponent(path)}`);
    },

    /**
     * Search workbench files by content and metadata
     *
     * @param params - Search query and filter parameters
     * @returns Promise resolving to search response with results
     * @throws {ApiError} If request fails or response validation fails
     *
     * @example
     * ```ts
     * const results = await apiClient.workbench.searchWorkbenchFiles({
     *   q: "docker deployment",
     *   tag: "infrastructure",
     *   limit: 20,
     *   offset: 0,
     * });
     * console.log(results.total); // 15
     * console.log(results.results.length); // 15
     * ```
     */
    async searchWorkbenchFiles(
      params: import("@/schemas/search.schema").WorkbenchSearchQuery,
    ): Promise<import("@/schemas/search.schema").SearchResponse> {
      // Build query string from params
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.append(key, String(value));
        }
      });

      // Make request
      const response = await fetchApi<import("@/schemas/search.schema").SearchResponse>(
        `/workbench-files/search?${searchParams.toString()}`,
      );

      // Validate response with Zod schema
      const { SearchResponseSchema } = await import("@/schemas/search.schema");
      return SearchResponseSchema.parse(response);
    },
  },
};

/**
 * Export types for convenience
 */
export type { Agent, AgentsResponse, CreateAgentRequest, HealthResponse } from "@/schemas/api.schema";
export type {
  DirectoryEntry,
  DirectoryListing,
  FileContent,
  WorkbenchDirectory,
  WorkbenchRoot,
} from "@/schemas/workbench.schema";
