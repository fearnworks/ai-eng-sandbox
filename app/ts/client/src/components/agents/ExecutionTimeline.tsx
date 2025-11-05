/**
 * ExecutionTimeline component displays a chronological list of agent execution events.
 *
 * Features:
 * - Shows all event types (tool calls, results, text chunks, status, errors)
 * - Displays relative timestamps from message start
 * - Auto-scrolls to latest event during streaming
 * - Shows tool execution durations
 * - Uses icons and colors to distinguish event types
 */

import { Box, Chip, Stack, Typography } from "@mui/material";
import { useEffect, useRef } from "react";
import type { SSEEvent } from "@/schemas/sse-event.schema";
import {
  calculateRelativeTimestamp,
  calculateToolDuration,
  formatDuration,
  formatEventForDisplay,
  getEventIcon,
  getEventIconColor,
} from "@/utils/timelineUtils";

interface ExecutionTimelineProps {
  /** Array of SSE events to display */
  events: SSEEvent[];
  /** Whether the message is currently streaming */
  isStreaming?: boolean;
  /** ISO timestamp of when the message started (for relative timestamps) */
  messageStartTime?: string;
}

interface TimelineEventProps {
  event: SSEEvent;
  index: number;
  totalEvents: number;
  startTime: string;
  allEvents: SSEEvent[];
}

function TimelineEvent({ event, index, totalEvents, startTime, allEvents }: TimelineEventProps) {
  const { title, details, iconType } = formatEventForDisplay(event);
  const Icon = getEventIcon(iconType);
  const iconColor = getEventIconColor(iconType);
  const relativeTime = calculateRelativeTimestamp(event.timestamp, startTime);

  // Calculate duration for tool calls
  let duration: number | null = null;
  if (event.type === "tool_call") {
    duration = calculateToolDuration(allEvents, event.callId);
  }

  return (
    <Box
      key={`${event.type}-${index}`}
      sx={{
        display: "flex",
        gap: 2,
        position: "relative",
        paddingLeft: 2,
        "&::before": {
          content: '""',
          position: "absolute",
          left: 0,
          top: 0,
          bottom: index === totalEvents - 1 ? "50%" : 0,
          width: "2px",
          bgcolor: "divider",
        },
      }}
    >
      {/* Icon */}
      <Box
        sx={{
          position: "absolute",
          left: -7,
          top: 4,
          bgcolor: "background.paper",
          borderRadius: "50%",
          p: 0.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon sx={{ fontSize: 16 }} color={iconColor} />
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, pl: 2 }}>
        {/* Timestamp and Title */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
            {relativeTime}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {title}
          </Typography>
          {duration !== null && (
            <Chip
              label={formatDuration(duration)}
              size="small"
              variant="outlined"
              sx={{
                borderColor: "rgba(148, 163, 184, 0.5)",
                color: "text.secondary",
              }}
            />
          )}
        </Box>

        {/* Details */}
        {details && (
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.875rem" }}>
            {details}
          </Typography>
        )}

        {/* Special rendering for tool calls - show arguments */}
        {event.type === "tool_call" && Object.keys(event.arguments).length > 0 && (
          <Box
            sx={{
              mt: 0.5,
              p: 1,
              bgcolor: "action.hover",
              borderRadius: 1,
              fontSize: "0.75rem",
              fontFamily: "monospace",
              overflow: "auto",
              maxHeight: 200,
            }}
          >
            <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              {JSON.stringify(event.arguments, null, 2)}
            </pre>
          </Box>
        )}

        {/* Special rendering for tool results - show result preview */}
        {event.type === "tool_result" && event.result !== undefined && (
          <Box
            sx={{
              mt: 0.5,
              p: 1,
              bgcolor: event.success ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)",
              borderRadius: 1,
              fontSize: "0.75rem",
              overflow: "auto",
              maxHeight: 200,
              border: "1px solid",
              borderColor: event.success ? "rgba(34, 197, 94, 0.3)" : "rgba(239, 68, 68, 0.3)",
            }}
          >
            <Typography variant="body2" sx={{ fontSize: "0.75rem", whiteSpace: "pre-wrap" }}>
              {typeof event.result === "string" ? event.result : JSON.stringify(event.result, null, 2)}
            </Typography>
          </Box>
        )}

        {/* Special rendering for errors */}
        {event.type === "error" && (
          <Box
            sx={{
              mt: 0.5,
              p: 1,
              bgcolor: "rgba(239, 68, 68, 0.15)",
              borderRadius: 1,
              border: "1px solid",
              borderColor: "rgba(239, 68, 68, 0.3)",
            }}
          >
            <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>
              {event.error}
              {event.code && ` (Code: ${event.code})`}
              {event.recoverable !== undefined && (
                <Typography component="span" sx={{ ml: 1, fontStyle: "italic" }}>
                  {event.recoverable ? "Recoverable" : "Non-recoverable"}
                </Typography>
              )}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

/**
 * ExecutionTimeline component
 */
export function ExecutionTimeline({ events, isStreaming, messageStartTime }: ExecutionTimelineProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Filter to only show tool calls, tool results, and status events (no text chunks)
  const filteredEvents = events.filter(
    (e) => e.type === "tool_call" || e.type === "tool_result" || e.type === "status" || e.type === "error",
  );

  // Auto-scroll to bottom during streaming
  useEffect(() => {
    if (isStreaming && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [isStreaming]);

  // Get start time from first event if not provided
  const startTime =
    messageStartTime ?? (events.length > 0 ? events[0]?.timestamp : undefined) ?? new Date().toISOString();

  if (filteredEvents.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography variant="body2" color="text.secondary">
          {isStreaming ? "Waiting for events..." : "No execution events"}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ overflowY: "auto", height: "100%" }}>
      <Stack spacing={2} sx={{ p: 2 }}>
        {filteredEvents.map((event, index) => (
          <TimelineEvent
            key={`${event.type}-${index}`}
            event={event}
            index={index}
            totalEvents={filteredEvents.length}
            startTime={startTime}
            allEvents={events}
          />
        ))}
        <div ref={bottomRef} />
      </Stack>
    </Box>
  );
}
