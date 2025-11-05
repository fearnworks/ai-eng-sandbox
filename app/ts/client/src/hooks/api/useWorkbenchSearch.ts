import { type InfiniteData, type UseInfiniteQueryOptions, useInfiniteQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import type { SearchResponse, WorkbenchSearchQuery } from "@/schemas/search.schema";

/**
 * Query key factory for workbench search
 *
 * Generates cache keys that include query and filters for proper segregation.
 * Different queries or filters will have separate cache entries.
 */
export const workbenchSearchQueryKey = (
  query: string,
  filters?: Partial<Omit<WorkbenchSearchQuery, "q" | "limit" | "offset">>,
) => ["workbench", "search", query, filters] as const;

/**
 * Hook options for useWorkbenchSearch
 */
export type UseWorkbenchSearchOptions = Omit<
  UseInfiniteQueryOptions<SearchResponse, Error, InfiniteData<SearchResponse>, readonly unknown[], number>,
  "queryKey" | "queryFn" | "getNextPageParam" | "initialPageParam"
>;

/**
 * TanStack Query hook for workbench search with infinite scroll
 *
 * Provides paginated search results with automatic cache management and
 * infinite scroll support. Results are fetched in pages of 20 items.
 *
 * @param query - Search query string (required, min 1 character)
 * @param filters - Optional metadata filters (tag, category, status, path, file_type)
 * @param options - TanStack Query options for customization
 * @returns UseInfiniteQuery result with pages of search results
 *
 * @example
 * ```tsx
 * function SearchResults() {
 *   const {
 *     data,
 *     fetchNextPage,
 *     hasNextPage,
 *     isFetchingNextPage,
 *     isLoading,
 *   } = useWorkbenchSearch("docker", { tag: "deployment" });
 *
 *   if (isLoading) return <LoadingSpinner />;
 *
 *   const allResults = data?.pages.flatMap(page => page.results) || [];
 *   const total = data?.pages[0]?.total || 0;
 *
 *   return (
 *     <div>
 *       <h1>Found {total} results</h1>
 *       {allResults.map(result => (
 *         <ResultCard key={result.path} result={result} />
 *       ))}
 *       {hasNextPage && (
 *         <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
 *           {isFetchingNextPage ? "Loading..." : "Load More"}
 *         </button>
 *       )}
 *     </div>
 *   );
 * }
 * ```
 */
export function useWorkbenchSearch(
  query: string,
  filters?: Partial<Omit<WorkbenchSearchQuery, "q" | "limit" | "offset">>,
  options?: UseWorkbenchSearchOptions,
) {
  return useInfiniteQuery<SearchResponse, Error, InfiniteData<SearchResponse>, readonly unknown[], number>({
    queryKey: workbenchSearchQueryKey(query, filters),
    queryFn: async (context) => {
      const offset = context.pageParam as number;
      return apiClient.workbench.searchWorkbenchFiles({
        q: query,
        ...filters,
        offset,
        limit: 20, // Fixed page size
      });
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.has_more) {
        return undefined; // No more pages
      }
      // Calculate next offset based on total results fetched so far
      const totalResults = allPages.reduce((sum, page) => sum + page.results.length, 0);
      return totalResults;
    },
    initialPageParam: 0,
    enabled: query.length > 0, // Only fetch if query is not empty
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}
