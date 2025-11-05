/**
 * Event handler utilities for SSE streaming.
 */

import type { SSEEvent } from "@/schemas/sse-event.schema";

export interface StreamEventHandlerCallbacks {
  onTextChunk?: (chunk: string) => void;
  onCompletion?: (event: Extract<SSEEvent, { type: "completion" }>) => void;
  onError?: (event: Extract<SSEEvent, { type: "error" }>) => void;
  onEvent?: (event: SSEEvent) => void;
}

export interface StreamEventHandlerState {
  setEvents: React.Dispatch<React.SetStateAction<SSEEvent[]>>;
  setError: React.Dispatch<React.SetStateAction<Error | null>>;
  textChunksRef: React.MutableRefObject<string[]>;
  setCurrentText: React.Dispatch<React.SetStateAction<string>>;
}

/**
 * Create an event handler for SSE events
 */
export function createEventHandler(state: StreamEventHandlerState, callbacks?: StreamEventHandlerCallbacks) {
  return (event: SSEEvent) => {
    // Update state
    state.setEvents((prev) => [...prev, event]);
    callbacks?.onEvent?.(event);

    // Handle text chunks
    if (event.type === "text_chunk") {
      state.textChunksRef.current.push(event.chunk);
      state.setCurrentText(state.textChunksRef.current.join(""));
      callbacks?.onTextChunk?.(event.chunk);
    }

    // Handle completion
    if (event.type === "completion") {
      // If no text chunks were received but we have a finalResult, use it
      if (state.textChunksRef.current.length === 0 && event.finalResult) {
        state.textChunksRef.current.push(event.finalResult);
        state.setCurrentText(event.finalResult);
      }
      callbacks?.onCompletion?.(event);
    }

    // Handle errors
    if (event.type === "error") {
      const streamError = new Error(event.error);
      state.setError(streamError);
      callbacks?.onError?.(event);
    }
  };
}
