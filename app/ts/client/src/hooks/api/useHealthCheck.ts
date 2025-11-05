import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { type HealthResponse, HealthResponseSchema } from "@/schemas/api.schema";

/**
 * Query key for health check
 */
export const healthQueryKey = ["health"] as const;

/**
 * Fetch health status from API
 */
async function fetchHealth(): Promise<HealthResponse> {
  const response = await apiClient.healthCheck();

  return HealthResponseSchema.parse(response);
}

/**
 * Options for useHealthCheck hook
 */
export interface UseHealthCheckOptions extends Omit<UseQueryOptions<HealthResponse, Error>, "queryKey" | "queryFn"> {}

/**
 * Hook to fetch API health status
 *
 * @example
 * ```tsx
 * const { data, isLoading, isError } = useHealthCheck();
 *
 * if (isLoading) return <div>Loading...</div>;
 * if (isError) return <div>API is down</div>;
 *
 * return <div>Status: {data.status}</div>;
 * ```
 */
export function useHealthCheck(options?: UseHealthCheckOptions) {
  return useQuery({
    queryKey: healthQueryKey,
    queryFn: fetchHealth,
    refetchInterval: 30 * 1000,
    staleTime: 10 * 1000,
    ...options,
  });
}
