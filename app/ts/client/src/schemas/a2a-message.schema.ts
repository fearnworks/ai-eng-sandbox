import { z } from "zod";

export const SendA2AMessageRequestSchema = z.object({
  text: z.string().min(1),
});

export const SendA2AMessageResponseSchema = z.object({
  text: z.string(),
  traceId: z.string().nullable().optional(),
});

export type SendA2AMessageRequest = z.infer<typeof SendA2AMessageRequestSchema>;
export type SendA2AMessageResponse = z.infer<typeof SendA2AMessageResponseSchema>;
