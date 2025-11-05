/**
 * React hook for streaming A2A agent messages via Server-Sent Events (SSE).
 *
 * This hook provides real-time agent interaction with visibility into:
 * - Tool calls as they execute
 * - Incremental text generation
 * - Status updates during processing
 * - Error handling and recovery
 *
 * @example
 * ```tsx
 * function ChatComponent() {
 *   const {
 *     sendMessage,
 *     abort,
 *     isStreaming,
 *     events,
 *     error,
 *     currentText
 *   } = useStreamA2AMessage({
 *     onComplete: (result) => console.log('Done:', result),
 *     onError: (err) => console.error('Error:', err),
 *   });
 *
 *   return (
 *     <div>
 *       <button onClick={() => sendMessage("List workbench files")}>
 *         Send
 *       </button>
 *       {isStreaming && <button onClick={abort}>Stop</button>}
 *       <div>{currentText}</div>
 *       {events.map((event, i) => (
 *         <EventDisplay key={i} event={event} />
 *       ))}
 *     </div>
 *   );
 * }
 * ```
 */

import { useCallback, useMemo, useRef, useState } from "react";
import { apiClient } from "@/api/client";
import { extractEventData, parseAndValidateEvent, parseSSEMessages } from "@/hooks/api/sseParser";
import { createEventHandler } from "@/hooks/api/streamEventHandler";
import type { CompletionEvent, ErrorEvent, SSEEvent } from "@/schemas/sse-event.schema";

interface StreamCallbacks {
  /**
   * Called when the stream completes successfully
   */
  onComplete?: (event: CompletionEvent) => void;

  /**
   * Called when an error occurs during streaming
   */
  onError?: (event: ErrorEvent | Error) => void;

  /**
   * Called for each event received (all types)
   */
  onEvent?: (event: SSEEvent) => void;
}

interface UseStreamA2AMessageResult {
  /**
   * Send a message to the agent and start streaming
   */
  sendMessage: (text: string) => Promise<void>;

  /**
   * Abort the current stream
   */
  abort: () => void;

  /**
   * Whether a stream is currently active
   */
  isStreaming: boolean;

  /**
   * All events received so far (ordered)
   */
  events: SSEEvent[];

  /**
   * Ref to events array (always current, no closure issues)
   */
  eventsRef: React.MutableRefObject<SSEEvent[]>;

  /**
   * Current accumulated text from text_chunk events
   */
  currentText: string;

  /**
   * Error if stream failed
   */
  error: Error | null;

  /**
   * Reset state to initial values
   */
  reset: () => void;
}

/**
 * Hook for consuming streaming A2A agent messages
 *
 * @param callbacks - Event callbacks for handling stream events
 * @returns Stream control interface
 */
export function useStreamA2AMessage(callbacks?: StreamCallbacks): UseStreamA2AMessageResult {
  const [isStreaming, setIsStreaming] = useState(false);
  const [events, setEvents] = useState<SSEEvent[]>([]);
  const [currentText, setCurrentText] = useState("");
  const [error, setError] = useState<Error | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const textChunksRef = useRef<string[]>([]);
  const eventsRef = useRef<SSEEvent[]>([]);

  const reset = useCallback(() => {
    setEvents([]);
    setCurrentText("");
    setError(null);
    textChunksRef.current = [];
    eventsRef.current = [];
  }, []);

  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  }, []);

  const handleEvent = useMemo(() => {
    const handlerCallbacks = {
      ...(callbacks?.onComplete && {
        onCompletion: (event: Extract<SSEEvent, { type: "completion" }>) => {
          // Pass all events collected so far to the callback
          if (callbacks.onComplete) {
            callbacks.onComplete(event);
          }
        },
      }),
      ...(callbacks?.onError && { onError: callbacks.onError }),
      ...(callbacks?.onEvent && { onEvent: callbacks.onEvent }),
    };
    return createEventHandler(
      {
        setEvents: (updater) => {
          setEvents((prev) => {
            const next = typeof updater === "function" ? updater(prev) : updater;
            eventsRef.current = next;
            return next;
          });
        },
        setError,
        textChunksRef,
        setCurrentText,
      },
      handlerCallbacks,
    );
  }, [callbacks]);

  const sendMessage = useCallback(
    async (text: string) => {
      reset();
      setIsStreaming(true);
      setError(null);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const stream = await apiClient.streamA2AMessage(text, controller.signal);
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            // Decode chunk and add to buffer
            buffer += decoder.decode(value, { stream: true });

            // Process complete SSE messages
            const { messages, remaining } = parseSSEMessages(buffer);
            buffer = remaining;

            for (const message of messages) {
              const eventData = extractEventData(message);
              if (eventData) {
                const event = parseAndValidateEvent(eventData);
                if (event) {
                  handleEvent(event);
                }
              }
            }
          }
        } finally {
          reader.releaseLock();
        }
      } catch (err) {
        const streamError = err instanceof Error ? err : new Error(String(err));
        if (streamError.message !== "Stream aborted") {
          setError(streamError);
          callbacks?.onError?.(streamError);
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [reset, handleEvent, callbacks],
  );

  return {
    sendMessage,
    abort,
    isStreaming,
    events,
    eventsRef,
    currentText,
    error,
    reset,
  };
}
