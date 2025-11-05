import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { type FileContent, FileContentSchema } from "@/schemas/workbench.schema";

/**
 * Query key factory for file content
 */
export const workbenchContentQueryKey = (path: string) => ["workbench", "content", path] as const;

/**
 * Fetch file content with validation
 */
async function fetchFileContent(path: string): Promise<FileContent> {
  const response = await apiClient.workbench.getContent(path);
  const normalized = normalizeMetadata(response);
  return FileContentSchema.parse(normalized);
}

function normalizeMetadata(response: unknown): unknown {
  if (!response || typeof response !== "object") {
    return response;
  }

  const data = response as { metadata?: unknown };
  if (!data.metadata || typeof data.metadata !== "object") {
    return response;
  }

  const metadata = { ...(data.metadata as Record<string, unknown>) };

  if (!metadata.allowed_tools && metadata["allowed-tools"]) {
    const raw = metadata["allowed-tools"];
    if (Array.isArray(raw)) {
      metadata.allowed_tools = raw.map(String);
    } else if (typeof raw === "string") {
      metadata.allowed_tools = raw
        .split(",")
        .map((tool) => tool.trim())
        .filter(Boolean);
    }
  }

  return {
    ...data,
    metadata,
  };
}

/**
 * Hook options for useWorkbenchContent
 */
export interface UseWorkbenchContentOptions extends Omit<UseQueryOptions<FileContent, Error>, "queryKey" | "queryFn"> {}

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
export function useWorkbenchContent(path: string, options?: UseWorkbenchContentOptions) {
  return useQuery({
    queryKey: workbenchContentQueryKey(path),
    queryFn: () => fetchFileContent(path),
    enabled: !!path, // Only fetch if path is provided
    staleTime: 2 * 60 * 1000, // 2 minutes
    ...options,
  });
}
