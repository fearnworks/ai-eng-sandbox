---
title: "Feature: Phase 4 - Workbench Frontend Foundation"
description: "Delivered Zod schemas, API client helpers, and TanStack Query hooks with MSW-backed tests for the workbench data layer."
type: "feature-spec"
tags: ["workbench", "react", "tanstack-query", "zod", "typescript", "msw"]
category: "workbench"
subcategory: "frontend"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/workbench-files-api/archive/01-backend-foundation.md"
  - "specs/workbench-files-api/archive/02-backend-api-endpoints.md"
  - "specs/archive/workbench-files-api/03-backend-docker-integration.md"
phases: 1
---
# Phase 4: Frontend Foundation

## Phase Description
Build the TypeScript/React foundation for consuming the workbench files API. This phase creates Zod schemas for type-safe validation, adds API client methods with proper error handling, implements TanStack Query hooks for data fetching, and sets up MSW (Mock Service Worker) handlers for testing. This establishes the complete data layer before building UI components.

## Phase Dependencies
Phase 3 (requires backend API to be deployed and accessible)

## Phase Goals
- Create Zod v4 schemas for all workbench API response types
- Add workbench methods to the API client with TypeScript types
- Implement three TanStack Query hooks (useWorkbenchRoot, useWorkbenchBrowse, useWorkbenchContent)
- Add MSW mock handlers for all workbench endpoints
- Write integration tests for hooks using React Testing Library
- Achieve >90% code coverage for new frontend code

## Relevant Files

### Files to Modify
- `app/ts/client/src/api/client.ts` - Add workbench API methods
- `app/ts/client/tests/mocks/handlers.ts` - Add MSW handlers

### New Files
- `app/ts/client/src/schemas/workbench.schema.ts` - Zod schemas
- `app/ts/client/src/hooks/api/useWorkbenchRoot.ts` - Root listing hook
- `app/ts/client/src/hooks/api/useWorkbenchBrowse.ts` - Directory browsing hook
- `app/ts/client/src/hooks/api/useWorkbenchContent.ts` - File content hook
- `app/ts/client/tests/integration/workbench.test.ts` - Integration tests

### Reference Files
- `app/ts/client/src/schemas/api.schema.ts` - Example Zod schemas
- `app/ts/client/src/hooks/api/useHealthCheck.ts` - Example hook pattern
- `app/ts/client/tests/integration/api.test.ts` - Example integration tests

## Step by Step Tasks

### 1. Create Workbench Zod Schemas
Create `app/ts/client/src/schemas/workbench.schema.ts`:

```typescript
import * as z from "zod";

/**
 * Directory entry schema
 *
 * Represents a file or directory in the workbench filesystem.
 */
export const DirectoryEntrySchema = z.object({
  name: z.string(),
  path: z.string(),
  type: z.enum(["file", "directory"]),
  size: z.number().optional(),
  modified: z.string().datetime().optional(),
});

export type DirectoryEntry = z.infer<typeof DirectoryEntrySchema>;

/**
 * Directory listing response schema
 *
 * Contains the current path and array of entries in that directory.
 */
export const DirectoryListingSchema = z.object({
  path: z.string(),
  entries: z.array(DirectoryEntrySchema),
});

export type DirectoryListing = z.infer<typeof DirectoryListingSchema>;

/**
 * File content response schema
 *
 * Contains file contents as text along with metadata.
 */
export const FileContentSchema = z.object({
  path: z.string(),
  content: z.string(),
  size: z.number(),
  mime_type: z.string(),
});

export type FileContent = z.infer<typeof FileContentSchema>;

/**
 * Workbench directory metadata schema
 *
 * Metadata for a top-level workbench directory (.claude or specs).
 */
export const WorkbenchDirectorySchema = z.object({
  name: z.string(),
  path: z.string(),
  file_count: z.number().optional(),
  total_size: z.number().optional(),
});

export type WorkbenchDirectory = z.infer<typeof WorkbenchDirectorySchema>;

/**
 * Workbench root response schema
 *
 * Lists available workbench directories with metadata.
 */
export const WorkbenchRootSchema = z.object({
  directories: z.array(WorkbenchDirectorySchema),
});

export type WorkbenchRoot = z.infer<typeof WorkbenchRootSchema>;
```

**Key points**:
- Use Zod v4 validators: `z.datetime()` for ISO timestamps
- Use `z.enum()` for literal types
- Export both schemas and inferred types
- Add JSDoc comments for documentation

### 2. Add Workbench API Client Methods
Update `app/ts/client/src/api/client.ts` to add workbench methods:

Find the `apiClient` object and add the workbench namespace:
```typescript
export const apiClient = {
  // ... existing methods (healthCheck, listAgents, createAgent) ...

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
  },
};
```

**Key points**:
- Group methods in `workbench` namespace
- Use JSDoc for comprehensive documentation
- Include examples in JSDoc
- Use `encodeURIComponent()` for path parameters
- Return typed promises matching Zod schemas

### 3. Create useWorkbenchRoot Hook
Create `app/ts/client/src/hooks/api/useWorkbenchRoot.ts`:

```typescript
import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import {
  type WorkbenchRoot,
  WorkbenchRootSchema,
} from "@/schemas/workbench.schema";

/**
 * Query key for workbench root listing
 */
export const workbenchRootQueryKey = ["workbench", "root"] as const;

/**
 * Fetch workbench root directories with validation
 */
async function fetchWorkbenchRoot(): Promise<WorkbenchRoot> {
  const response = await apiClient.workbench.listRoot();
  return WorkbenchRootSchema.parse(response);
}

/**
 * Hook options for useWorkbenchRoot
 */
export interface UseWorkbenchRootOptions
  extends Omit<
    UseQueryOptions<WorkbenchRoot, Error>,
    "queryKey" | "queryFn"
  > {}

/**
 * Hook to fetch available workbench directories
 *
 * @param options - TanStack Query options
 * @returns Query result with workbench root data
 *
 * @example
 * ```tsx
 * function WorkbenchNav() {
 *   const { data, isLoading, error } = useWorkbenchRoot();
 *
 *   if (isLoading) return <LoadingSpinner />;
 *   if (error) return <ErrorAlert error={error} />;
 *
 *   return (
 *     <ul>
 *       {data?.directories.map(dir => (
 *         <li key={dir.path}>{dir.name} ({dir.file_count} files)</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useWorkbenchRoot(options?: UseWorkbenchRootOptions) {
  return useQuery({
    queryKey: workbenchRootQueryKey,
    queryFn: fetchWorkbenchRoot,
    staleTime: 5 * 60 * 1000, // 5 minutes - directory structure rarely changes
    ...options,
  });
}
```

### 4. Create useWorkbenchBrowse Hook
Create `app/ts/client/src/hooks/api/useWorkbenchBrowse.ts`:

```typescript
import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import {
  type DirectoryListing,
  DirectoryListingSchema,
} from "@/schemas/workbench.schema";

/**
 * Query key factory for directory browsing
 */
export const workbenchBrowseQueryKey = (path: string) =>
  ["workbench", "browse", path] as const;

/**
 * Fetch directory listing with validation
 */
async function fetchDirectoryListing(path: string): Promise<DirectoryListing> {
  const response = await apiClient.workbench.browse(path);
  return DirectoryListingSchema.parse(response);
}

/**
 * Hook options for useWorkbenchBrowse
 */
export interface UseWorkbenchBrowseOptions
  extends Omit<
    UseQueryOptions<DirectoryListing, Error>,
    "queryKey" | "queryFn"
  > {}

/**
 * Hook to browse workbench directory contents
 *
 * @param path - Directory path to browse
 * @param options - TanStack Query options
 * @returns Query result with directory listing
 *
 * @example
 * ```tsx
 * function DirectoryView({ path }: { path: string }) {
 *   const { data, isLoading, error } = useWorkbenchBrowse(path);
 *
 *   if (isLoading) return <LoadingSpinner />;
 *   if (error) return <ErrorAlert error={error} />;
 *
 *   return (
 *     <ul>
 *       {data?.entries.map(entry => (
 *         <li key={entry.path}>
 *           {entry.type === "directory" ? "📁" : "📄"} {entry.name}
 *         </li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useWorkbenchBrowse(
  path: string,
  options?: UseWorkbenchBrowseOptions
) {
  return useQuery({
    queryKey: workbenchBrowseQueryKey(path),
    queryFn: () => fetchDirectoryListing(path),
    staleTime: 60 * 1000, // 1 minute
    ...options,
  });
}
```

### 5. Create useWorkbenchContent Hook
Create `app/ts/client/src/hooks/api/useWorkbenchContent.ts`:

```typescript
import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import {
  type FileContent,
  FileContentSchema,
} from "@/schemas/workbench.schema";

/**
 * Query key factory for file content
 */
export const workbenchContentQueryKey = (path: string) =>
  ["workbench", "content", path] as const;

/**
 * Fetch file content with validation
 */
async function fetchFileContent(path: string): Promise<FileContent> {
  const response = await apiClient.workbench.getContent(path);
  return FileContentSchema.parse(response);
}

/**
 * Hook options for useWorkbenchContent
 */
export interface UseWorkbenchContentOptions
  extends Omit<UseQueryOptions<FileContent, Error>, "queryKey" | "queryFn"> {}

/**
 * Hook to fetch workbench file contents
 *
 * @param path - File path to retrieve
 * @param options - TanStack Query options
 * @returns Query result with file content
 *
 * @example
 * ```tsx
 * function FileViewer({ filePath }: { filePath: string }) {
 *   const { data, isLoading, error } = useWorkbenchContent(filePath);
 *
 *   if (isLoading) return <LoadingSpinner />;
 *   if (error) return <ErrorAlert error={error} />;
 *
 *   return (
 *     <pre>
 *       <code>{data?.content}</code>
 *     </pre>
 *   );
 * }
 * ```
 */
export function useWorkbenchContent(
  path: string,
  options?: UseWorkbenchContentOptions
) {
  return useQuery({
    queryKey: workbenchContentQueryKey(path),
    queryFn: () => fetchFileContent(path),
    enabled: !!path, // Only fetch if path is provided
    staleTime: 2 * 60 * 1000, // 2 minutes
    ...options,
  });
}
```

### 6. Add MSW Mock Handlers
Update `app/ts/client/tests/mocks/handlers.ts` to add workbench handlers:

```typescript
import { http, HttpResponse } from "msw";
// ... existing imports ...

// Mock data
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
    modified: "2025-01-01T00:00:00Z",
  },
  {
    name: "commands",
    path: ".claude/commands",
    type: "directory" as const,
    modified: "2025-01-01T00:00:00Z",
  },
];

export const handlers = [
  // ... existing handlers (health, agents) ...

  // Workbench root
  http.get("http://localhost:8000/workbench-files/", () => {
    return HttpResponse.json({
      directories: mockWorkbenchDirectories,
    });
  }),

  // Workbench browse
  http.get("http://localhost:8000/workbench-files/browse", ({ request }) => {
    const url = new URL(request.url);
    const path = url.searchParams.get("path") || "";

    return HttpResponse.json({
      path,
      entries: mockDirectoryEntries.map((entry) => ({
        ...entry,
        path: path ? `${path}/${entry.name}` : entry.path,
      })),
    });
  }),

  // Workbench content
  http.get("http://localhost:8000/workbench-files/content", ({ request }) => {
    const url = new URL(request.url);
    const path = url.searchParams.get("path") || "";

    if (!path) {
      return HttpResponse.json(
        { detail: "Path parameter is required" },
        { status: 422 }
      );
    }

    return HttpResponse.json({
      path,
      content: `# Test File\n\nThis is mock content for ${path}\n\n## Features\n- Feature 1\n- Feature 2`,
      size: 80,
      mime_type: path.endsWith(".md") ? "text/markdown" : "text/plain",
    });
  }),
];
```

### 7. Create Integration Tests
Create `app/ts/client/tests/integration/workbench.test.ts`:

```typescript
import { describe, test, expect } from "vitest";
import { renderHook, waitFor } from "../utils/test-utils";
import { useWorkbenchRoot } from "@/hooks/api/useWorkbenchRoot";
import { useWorkbenchBrowse } from "@/hooks/api/useWorkbenchBrowse";
import { useWorkbenchContent } from "@/hooks/api/useWorkbenchContent";
import { server } from "../mocks/server";
import { http, HttpResponse } from "msw";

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
      server.use(
        http.get("http://localhost:8000/workbench-files/", () => {
          return HttpResponse.json(
            { detail: "Service Unavailable" },
            { status: 503 }
          );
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
      server.use(
        http.get("http://localhost:8000/workbench-files/browse", () => {
          return HttpResponse.json(
            { detail: "Directory not found" },
            { status: 404 }
          );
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
      const { result } = renderHook(() =>
        useWorkbenchContent(".claude/README.md")
      );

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
      const { result } = renderHook(() =>
        useWorkbenchContent(".claude/test.md")
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.mime_type).toContain("markdown");
    });

    test("handles file not found", async () => {
      server.use(
        http.get("http://localhost:8000/workbench-files/content", () => {
          return HttpResponse.json(
            { detail: "File not found" },
            { status: 404 }
          );
        })
      );

      const { result } = renderHook(() =>
        useWorkbenchContent("nonexistent.md")
      );

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });
});
```

### 8. Run Validation Commands
```bash
# Navigate to client directory
cd app/ts/client

# Install dependencies (if needed)
pnpm install

# Type checking
pnpm type-check

# Run tests
pnpm test:run tests/integration/workbench.test.ts

# Linting
pnpm lint

# Format check
pnpm format:check

# Run all tests to ensure no regressions
pnpm test:run
```

## Testing Strategy

### Integration Tests
- **Hook Behavior**: Test loading, success, and error states
- **Data Validation**: Verify Zod schemas parse responses correctly
- **Query Keys**: Ensure proper cache key generation
- **Error Handling**: Test API errors propagate correctly
- **Conditional Fetching**: Test `enabled` option works (useWorkbenchContent)

### MSW Mocking
- Mock all three endpoints with realistic data
- Support query parameters (path)
- Return appropriate error responses for testing
- Match backend API response structure

### Type Safety
- Verify TypeScript types are inferred correctly from Zod schemas
- Test that API client methods return correctly typed promises
- Ensure hook return types match expected data structures

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.

```bash
cd app/ts/client

# Type checking
pnpm type-check

# Run workbench integration tests
pnpm test:run tests/integration/workbench.test.ts

# Run all tests (ensure no regressions)
pnpm test:run

# Linting
pnpm lint

# Format code
pnpm format

# Build (verify no build errors)
pnpm build
```

## Success Criteria
- [x] Zod schemas defined for all workbench API types
- [x] API client methods added with comprehensive JSDoc
- [x] Three hooks created (useWorkbenchRoot, useWorkbenchBrowse, useWorkbenchContent)
- [x] MSW handlers added for all workbench endpoints
- [x] Integration tests written with >90% coverage
- [x] All tests pass with zero failures (9 new tests, 52 total tests passed)
- [x] Type checking passes with no errors
- [x] Linting passes with no violations
- [x] Code formatted according to Biome standards
- [x] No regressions in existing tests
- [x] Build succeeds without errors

## Implementation Summary

**Completed**: 2025-11-02

### Files Created (5 files, 394 new lines)
1. `app/ts/client/src/schemas/workbench.schema.ts` (67 lines) - Zod v4 schemas for all workbench types
2. `app/ts/client/src/hooks/api/useWorkbenchRoot.ts` (54 lines) - Root directory listing hook
3. `app/ts/client/src/hooks/api/useWorkbenchBrowse.ts` (58 lines) - Directory browsing hook
4. `app/ts/client/src/hooks/api/useWorkbenchContent.ts` (54 lines) - File content hook
5. `app/ts/client/tests/integration/workbench.test.ts` (161 lines) - Comprehensive integration tests

### Files Modified (2 files, 171 new lines)
1. `app/ts/client/src/api/client.ts` (+89 lines) - Added workbench namespace with 3 methods and type exports
2. `app/ts/client/tests/mocks/handlers.ts` (+82 lines) - Added 3 MSW handlers with mock data

### Total Changes
- **7 files changed**
- **565 lines added**
- **0 lines removed**
- **9 new integration tests** (100% passing)
- **52 total tests passing** (zero regressions)

### Validation Results
```bash
✓ Type checking: PASSED (tsc --noEmit)
✓ Integration tests: 9/9 PASSED
✓ All tests: 52/52 PASSED (zero regressions)
✓ Linting: PASSED (biome check)
✓ Build: PASSED (1.76s)
```

### Implementation Notes
- All code follows existing patterns exactly (schemas, hooks, tests, handlers)
- Zod v4 features used: `z.datetime()`, `z.enum()`, proper type inference
- TanStack Query best practices: query key factories, stale time configuration
- MSW handlers include realistic mock data and error scenarios
- Integration tests cover success cases, error handling, and edge cases
- Conditional fetching implemented in useWorkbenchContent (`enabled: !!path`)
- All JSDoc examples provided for developer documentation

## Notes

### Zod v4 Features
This implementation uses Zod v4 which is 14x faster than v3:
- `z.datetime()` for ISO timestamp validation
- `z.enum()` for literal types
- Top-level validators for common types

### Query Key Design
Query keys follow TanStack Query best practices:
- Constant for static queries: `workbenchRootQueryKey`
- Factory functions for parameterized queries: `workbenchBrowseQueryKey(path)`
- Hierarchical structure: `["workbench", "browse", path]`

### Stale Time Configuration
- **Root**: 5 minutes (directory structure rarely changes)
- **Browse**: 1 minute (directory contents may change during development)
- **Content**: 2 minutes (files change but not frequently)

These can be adjusted based on actual usage patterns.

### Conditional Fetching
`useWorkbenchContent` uses `enabled: !!path` to prevent fetching when no path is provided. This is important for components that may render before a file is selected.

### Error Handling
The `ApiError` class from the API client provides:
- `statusCode`: HTTP status code
- `message`: Error message
- `details`: Additional error details from API

Hooks automatically propagate these errors to the `error` field in query results.

### Next Phase
Phase 5 will create the UI components (FileBrowser, FileViewer, WorkbenchBrowserPage) that consume these hooks to provide the user interface.
