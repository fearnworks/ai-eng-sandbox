/**
 * Server-Sent Events (SSE) schema definitions for A2A streaming communication.
 *
 * These types match the backend SSE event models defined in
 * app/py/agentenv-api/src/agentenv_api/models/sse_events.py
 */

import { z } from "zod";

/**
 * Tool call event - emitted when agent calls a tool
 */
export const toolCallEventSchema = z.object({
  type: z.literal("tool_call"),
  callId: z.string(),
  toolName: z.string(),
  arguments: z.record(z.string(), z.unknown()).default({}),
  timestamp: z.string(),
});

export type ToolCallEvent = z.infer<typeof toolCallEventSchema>;

/**
 * Tool result event - emitted when tool execution completes
 */
export const toolResultEventSchema = z.object({
  type: z.literal("tool_result"),
  callId: z.string(),
  result: z.unknown(),
  success: z.boolean().default(true),
  error: z.string().nullable().optional(),
  timestamp: z.string(),
});

export type ToolResultEvent = z.infer<typeof toolResultEventSchema>;

/**
 * Text chunk event - emitted for incremental text generation
 */
export const textChunkEventSchema = z.object({
  type: z.literal("text_chunk"),
  chunk: z.string(),
  position: z.number(),
  timestamp: z.string(),
});

export type TextChunkEvent = z.infer<typeof textChunkEventSchema>;

/**
 * Status event - emitted for agent status updates
 */
export const statusEventSchema = z.object({
  type: z.literal("status"),
  status: z.string(),
  timestamp: z.string(),
});

export type StatusEvent = z.infer<typeof statusEventSchema>;

/**
 * Error event - emitted for error conditions
 */
export const errorEventSchema = z.object({
  type: z.literal("error"),
  error: z.string(),
  code: z.string().nullable().optional(),
  recoverable: z.boolean().default(false),
  timestamp: z.string(),
});

export type ErrorEvent = z.infer<typeof errorEventSchema>;

/**
 * Completion event - emitted when stream completes
 */
export const completionEventSchema = z.object({
  type: z.literal("completion"),
  finalResult: z.string(),
  traceId: z.string().nullable().optional(),
  usage: z.record(z.string(), z.unknown()).nullable().optional(),
  timestamp: z.string(),
});

export type CompletionEvent = z.infer<typeof completionEventSchema>;

/**
 * Discriminated union of all SSE event types
 */
export const sseEventSchema = z.discriminatedUnion("type", [
  toolCallEventSchema,
  toolResultEventSchema,
  textChunkEventSchema,
  statusEventSchema,
  errorEventSchema,
  completionEventSchema,
]);

export type SSEEvent = z.infer<typeof sseEventSchema>;

/**
 * Parse SSE event data from JSON string
 *
 * @param data - JSON string from SSE data field
 * @returns Parsed and validated SSE event
 * @throws {z.ZodError} If data doesn't match expected schema
 */
export function parseSSEEvent(data: string): SSEEvent {
  const parsed = JSON.parse(data);
  return sseEventSchema.parse(parsed);
}

/**
 * Type guard to check if event is a tool call
 */
export function isToolCallEvent(event: SSEEvent): event is ToolCallEvent {
  return event.type === "tool_call";
}

/**
 * Type guard to check if event is a tool result
 */
export function isToolResultEvent(event: SSEEvent): event is ToolResultEvent {
  return event.type === "tool_result";
}

/**
 * Type guard to check if event is a text chunk
 */
export function isTextChunkEvent(event: SSEEvent): event is TextChunkEvent {
  return event.type === "text_chunk";
}

/**
 * Type guard to check if event is a status update
 */
export function isStatusEvent(event: SSEEvent): event is StatusEvent {
  return event.type === "status";
}

/**
 * Type guard to check if event is an error
 */
export function isErrorEvent(event: SSEEvent): event is ErrorEvent {
  return event.type === "error";
}

/**
 * Type guard to check if event is completion
 */
export function isCompletionEvent(event: SSEEvent): event is CompletionEvent {
  return event.type === "completion";
}
