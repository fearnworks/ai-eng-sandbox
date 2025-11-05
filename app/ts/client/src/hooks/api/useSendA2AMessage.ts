import { type UseMutationOptions, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { type SendA2AMessageResponse, SendA2AMessageResponseSchema } from "@/schemas/a2a-message.schema";

/**
 * Send a message to the A2A agent
 */
async function sendA2AMessage(text: string): Promise<SendA2AMessageResponse> {
  const response = await apiClient.sendA2AMessage(text);
  return SendA2AMessageResponseSchema.parse(response);
}

/**
 * Options for useSendA2AMessage hook
 */
export interface UseSendA2AMessageOptions
  extends Omit<UseMutationOptions<SendA2AMessageResponse, Error, string>, "mutationFn"> {}

/**
 * Hook to send messages to the A2A agent
 *
 * Provides a mutation for sending text prompts to the A2A agent service
 * and receiving responses. The backend handles JSON-RPC protocol translation,
 * task polling, and timeout management.
 *
 * The mutation automatically handles loading states, error states, and response
 * validation. Use the returned mutate function to send messages and access
 * the mutation state (pending, error, data).
 *
 * @param options - Optional TanStack Query mutation configuration
 * @returns TanStack Query mutation result with send message functionality
 *
 * @example
 * ```tsx
 * const { mutate: sendMessage, isPending, isError, data } = useSendA2AMessage({
 *   onSuccess: (response) => {
 *     console.log('Agent response:', response.text);
 *   },
 *   onError: (error) => {
 *     console.error('Failed to send message:', error);
 *   },
 * });
 *
 * return (
 *   <form onSubmit={(e) => {
 *     e.preventDefault();
 *     sendMessage(promptText);
 *   }}>
 *     <TextField value={promptText} onChange={...} />
 *     <Button type="submit" disabled={isPending}>
 *       {isPending ? 'Sending...' : 'Send'}
 *     </Button>
 *     {isError && <Alert severity="error">Failed to send message</Alert>}
 *     {data && <Markdown>{data.text}</Markdown>}
 *   </form>
 * );
 * ```
 */
export function useSendA2AMessage(options?: UseSendA2AMessageOptions) {
  return useMutation({
    mutationFn: sendA2AMessage,
    ...options,
  });
}
