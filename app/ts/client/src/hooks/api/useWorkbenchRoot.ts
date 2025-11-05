import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { type WorkbenchRoot, WorkbenchRootSchema } from "@/schemas/workbench.schema";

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
export interface UseWorkbenchRootOptions extends Omit<UseQueryOptions<WorkbenchRoot, Error>, "queryKey" | "queryFn"> {}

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
