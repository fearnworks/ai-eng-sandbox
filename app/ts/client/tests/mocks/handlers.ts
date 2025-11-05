import { HttpResponse, http } from "msw";
import type { Agent, AgentsResponse, HealthResponse } from "@/schemas/api.schema";
import type { DirectoryListing, FileContent, WorkbenchRoot } from "@/schemas/workbench.schema";

const mockAgents: Agent[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440000",
    name: "Test Agent 1",
    description: "A test agent for integration testing",
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    name: "Test Agent 2",
    description: "Another test agent",
    created_at: "2025-01-02T00:00:00Z",
    updated_at: "2025-01-02T00:00:00Z",
  },
];

const mockWorkbenchDirectories = [
  {
    name: ".claude",
    path: ".claude",
    file_count: 25,
    total_size: 102400,
  },
  {
    name: "specs",
    path: "specs",
    file_count: 10,
    total_size: 51200,
  },
];

const mockDirectoryEntries = [
  {
    name: "README.md",
    path: ".claude/README.md",
    type: "file" as const,
    size: 1024,
    modified: "2025-01-01T00:00:00Z",
  },
  {
    name: "references",
    path: ".claude/references",
    type: "directory" as const,
    size: null,
    modified: "2025-01-01T00:00:00Z",
  },
  {
    name: "commands",
    path: ".claude/commands",
    type: "directory" as const,
    size: null,
    modified: "2025-01-01T00:00:00Z",
  },
];

/**
 * MSW request handlers for API mocking
 */
export const handlers = [
  http.get("http://localhost:8000/health/", () => {
    const response: HealthResponse = {
      status: "healthy",
      timestamp: new Date().toISOString(),
    };
    return HttpResponse.json(response);
  }),

  http.get("http://localhost:8000/agents/", () => {
    const response: AgentsResponse = {
      agents: mockAgents,
      total: mockAgents.length,
    };
    return HttpResponse.json(response);
  }),

  http.post("http://localhost:8000/agents/", async ({ request }) => {
    const body = (await request.json()) as { name: string; description?: string };

    const newAgent: Agent = {
      id: `550e8400-e29b-41d4-a716-44665544${String(mockAgents.length).padStart(4, "0")}`,
      name: body.name,
      description: body.description,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockAgents.push(newAgent);

    return HttpResponse.json(newAgent, { status: 201 });
  }),

  http.get("http://localhost:8000/error", () => {
    return HttpResponse.json({ detail: "Internal Server Error" }, { status: 500 });
  }),

  // Workbench root
  http.get("http://localhost:8000/workbench-files/", () => {
    const response: WorkbenchRoot = {
      directories: mockWorkbenchDirectories,
    };
    return HttpResponse.json(response);
  }),

  // Workbench browse
  http.get("http://localhost:8000/workbench-files/browse", ({ request }) => {
    const url = new URL(request.url);
    const path = url.searchParams.get("path") || "";

    const response: DirectoryListing = {
      path,
      entries: mockDirectoryEntries.map((entry) => ({
        ...entry,
        path: path ? `${path}/${entry.name}` : entry.path,
      })),
    };
    return HttpResponse.json(response);
  }),

  // Workbench content
  http.get("http://localhost:8000/workbench-files/content", ({ request }) => {
    const url = new URL(request.url);
    const path = url.searchParams.get("path") || "";

    if (!path) {
      return HttpResponse.json({ detail: "Path parameter is required" }, { status: 422 });
    }

    const response: FileContent = {
      path,
      content: `# Test File\n\nThis is mock content for ${path}\n\n## Features\n- Feature 1\n- Feature 2`,
      size: 80,
      mime_type: path.endsWith(".md") ? "text/markdown" : "text/plain",
    };
    return HttpResponse.json(response);
  }),

  // Workbench search
  http.get("http://localhost:8000/workbench-files/search", ({ request }) => {
    const url = new URL(request.url);
    const query = url.searchParams.get("q") || "";
    const tag = url.searchParams.get("tag");
    const category = url.searchParams.get("category");
    const status = url.searchParams.get("status");

    if (!query) {
      return HttpResponse.json({ detail: "Query parameter 'q' is required" }, { status: 422 });
    }

    const response = {
      query,
      filters: {
        ...(tag && { tag }),
        ...(category && { category }),
        ...(status && { status }),
      },
      total: 1,
      results: [
        {
          path: ".claude/README.md",
          name: "README.md",
          type: "file" as const,
          score: 0.95,
          snippet: `Mock search result for query: ${query}`,
          metadata: null,
          matches: [
            {
              line: 1,
              column: 0,
              length: query.length,
              context: `Test context containing ${query}`,
            },
          ],
        },
      ],
      took_ms: 10,
      has_more: false,
    };
    return HttpResponse.json(response);
  }),
];
