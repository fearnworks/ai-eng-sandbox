/**
 * SSE (Server-Sent Events) parsing utilities.
 */

import type { SSEEvent } from "@/schemas/sse-event.schema";
import { parseSSEEvent } from "@/schemas/sse-event.schema";

/**
 * Parse SSE messages from a buffer
 *
 * @param buffer - Buffer containing SSE data
 * @returns Array of complete messages and remaining buffer
 */
export function parseSSEMessages(buffer: string): { messages: string[]; remaining: string } {
  const parts = buffer.split("\n\n");
  const remaining = parts.pop() || "";
  const messages = parts.filter((msg) => msg.trim());

  return { messages, remaining };
}

/**
 * Extract event data from an SSE message
 *
 * @param message - Complete SSE message
 * @returns Event data string or null
 */
export function extractEventData(message: string): string | null {
  const lines = message.split("\n");
  let eventData = "";

  for (const line of lines) {
    if (line.startsWith("data:")) {
      eventData = line.slice(5).trim();
    }
  }

  return eventData || null;
}

/**
 * Parse and validate an SSE event
 *
 * @param eventData - JSON string from SSE data field
 * @returns Parsed SSE event or null if parsing fails
 */
export function parseAndValidateEvent(eventData: string): SSEEvent | null {
  try {
    return parseSSEEvent(eventData);
  } catch (error) {
    console.error("Failed to parse SSE event:", error, eventData);
    return null;
  }
}
