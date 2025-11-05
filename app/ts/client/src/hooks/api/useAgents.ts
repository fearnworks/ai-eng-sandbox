import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { type AgentsResponse, AgentsResponseSchema } from "@/schemas/api.schema";

/**
 * Query key for agents list
 */
export const agentsQueryKey = ["agents"] as const;

/**
 * Fetch agents from API
 */
async function fetchAgents(): Promise<AgentsResponse> {
  const response = await apiClient.listAgents();

  return AgentsResponseSchema.parse(response);
}

/**
 * Options for useAgents hook
 */
export interface UseAgentsOptions extends Omit<UseQueryOptions<AgentsResponse, Error>, "queryKey" | "queryFn"> {}

/**
 * Hook to fetch agents list
 *
 * @example
 * ```tsx
 * const { data, isLoading, isError } = useAgents();
 *
 * if (isLoading) return <div>Loading agents...</div>;
 * if (isError) return <div>Failed to load agents</div>;
 *
 * return (
 *   <div>
 *     <h2>{data.total} Agents</h2>
 *     {data.agents.map(agent => (
 *       <div key={agent.id}>{agent.name}</div>
 *     ))}
 *   </div>
 * );
 * ```
 */
export function useAgents(options?: UseAgentsOptions) {
  return useQuery({
    queryKey: agentsQueryKey,
    queryFn: fetchAgents,
    staleTime: 60 * 1000,
    ...options,
  });
}
