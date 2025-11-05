import * as z from "zod";

/**
 * Health Check Response Schema
 */
export const HealthResponseSchema = z.object({
  status: z.string(),
  timestamp: z.string(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

/**
 * Agent Model Schema
 */
export const AgentSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export type Agent = z.infer<typeof AgentSchema>;

/**
 * Agents List Response Schema
 */
export const AgentsResponseSchema = z.object({
  agents: z.array(AgentSchema),
  total: z.number().int().gte(0),
});

export type AgentsResponse = z.infer<typeof AgentsResponseSchema>;

/**
 * Create Agent Request Schema
 */
export const CreateAgentRequestSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

export type CreateAgentRequest = z.infer<typeof CreateAgentRequestSchema>;

/**
 * API Error Response Schema
 */
export const ApiErrorResponseSchema = z.object({
  detail: z.union([
    z.string(),
    z.array(
      z.object({
        loc: z.array(z.union([z.string(), z.number()])),
        msg: z.string(),
        type: z.string(),
      }),
    ),
  ]),
});

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;

/**
 * Utility: Validate API response
 */
export function validateApiResponse<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new Error(`API response validation failed: ${result.error.message}`);
  }

  return result.data;
}
