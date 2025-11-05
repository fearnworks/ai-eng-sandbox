import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { type DirectoryListing, DirectoryListingSchema } from "@/schemas/workbench.schema";

/**
 * Query key factory for directory browsing
 */
export const workbenchBrowseQueryKey = (path: string) => ["workbench", "browse", path] as const;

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
  extends Omit<UseQueryOptions<DirectoryListing, Error>, "queryKey" | "queryFn"> {}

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
export function useWorkbenchBrowse(path: string, options?: UseWorkbenchBrowseOptions) {
  return useQuery({
    queryKey: workbenchBrowseQueryKey(path),
    queryFn: () => fetchDirectoryListing(path),
    staleTime: 60 * 1000, // 1 minute
    ...options,
  });
}
