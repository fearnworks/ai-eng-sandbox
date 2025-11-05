import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { type A2AAgentCard, A2AAgentCardSchema } from "@/schemas/a2a.schema";

/**
 * Query key for A2A agent info
 */
export const a2aAgentInfoQueryKey = ["a2a", "agent-info"] as const;

/**
 * Fetch A2A agent card from API
 */
async function fetchA2AAgentInfo(): Promise<A2AAgentCard> {
  const response = await apiClient.getA2AAgentInfo();
  return A2AAgentCardSchema.parse(response);
}

/**
 * Options for useA2AAgentInfo hook
 */
export interface UseA2AAgentInfoOptions extends Omit<UseQueryOptions<A2AAgentCard, Error>, "queryKey" | "queryFn"> {}

/**
 * Hook to fetch A2A agent information
 *
 * Fetches and caches the agent card from the A2A-compliant agent service.
 * The agent card contains metadata about the agent including its name,
 * description, version, skills, capabilities, and protocol information.
 *
 * The hook uses a 5-minute stale time since agent metadata rarely changes,
 * and implements 3 retries for resilience against temporary network issues.
 *
 * @param options - Optional TanStack Query configuration overrides
 * @returns TanStack Query result with agent card data
 *
 * @example
 * ```tsx
 * const { data: agentCard, isLoading, isError, refetch } = useA2AAgentInfo();
 *
 * if (isLoading) return <LoadingSpinner />;
 * if (isError) return <ErrorAlert onRetry={refetch} />;
 *
 * return (
 *   <div>
 *     <h1>{agentCard.name}</h1>
 *     <p>{agentCard.description}</p>
 *     <SkillList skills={agentCard.skills} />
 *   </div>
 * );
 * ```
 */
export function useA2AAgentInfo(options?: UseA2AAgentInfoOptions) {
  return useQuery({
    queryKey: a2aAgentInfoQueryKey,
    queryFn: fetchA2AAgentInfo,
    staleTime: 5 * 60 * 1000, // 5 minutes - agent card rarely changes
    retry: 3, // Retry up to 3 times for resilience
    ...options,
  });
}
