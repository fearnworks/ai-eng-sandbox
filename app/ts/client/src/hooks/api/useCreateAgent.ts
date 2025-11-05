import { type UseMutationOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { type Agent, AgentSchema, type CreateAgentRequest, CreateAgentRequestSchema } from "@/schemas/api.schema";
import { agentsQueryKey } from "./useAgents";

/**
 * Create a new agent
 */
async function createAgent(data: CreateAgentRequest): Promise<Agent> {
  const validatedData = CreateAgentRequestSchema.parse(data);

  const response = await apiClient.createAgent(validatedData);

  return AgentSchema.parse(response);
}

/**
 * Options for useCreateAgent hook
 */
export interface UseCreateAgentOptions
  extends Omit<UseMutationOptions<Agent, Error, CreateAgentRequest>, "mutationFn"> {}

/**
 * Hook to create a new agent
 *
 * @example
 * ```tsx
 * const createAgent = useCreateAgent();
 *
 * const handleSubmit = (data) => {
 *   createAgent.mutate(
 *     { name: data.name, description: data.description },
 *     {
 *       onSuccess: () => {
 *         console.log('Agent created!');
 *       },
 *     }
 *   );
 * };
 *
 * return (
 *   <button
 *     onClick={handleSubmit}
 *     disabled={createAgent.isPending}
 *   >
 *     {createAgent.isPending ? 'Creating...' : 'Create Agent'}
 *   </button>
 * );
 * ```
 */
export function useCreateAgent(options?: UseCreateAgentOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAgent,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agentsQueryKey });
    },

    ...options,
  });
}
