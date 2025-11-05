/**
 * TimelineDrawer component provides a side drawer for displaying agent execution timeline.
 *
 * Features:
 * - Slides in from the right side
 * - Shows execution timeline with all events
 * - Displays summary statistics in header
 * - Updates in real-time during streaming
 * - Closes via button or outside click
 */

import CloseIcon from "@mui/icons-material/Close";
import { Box, Chip, Divider, Drawer, IconButton, Stack, Typography } from "@mui/material";
import { ExecutionTimeline } from "@/components/agents/ExecutionTimeline";
import type { SSEEvent } from "@/schemas/sse-event.schema";
import { calculateRelativeTimestamp } from "@/utils/timelineUtils";

interface TimelineDrawerProps {
  /** Whether the drawer is open */
  open: boolean;
  /** Callback when drawer should close */
  onClose: () => void;
  /** Array of SSE events to display */
  events: SSEEvent[];
  /** Whether the message is currently streaming */
  isStreaming?: boolean;
  /** Optional message text for context */
  messageText?: string;
}

interface TimelineHeaderProps {
  relevantEventCount: number;
  toolCallCount: number;
  errorCount: number;
  isStreaming: boolean;
  hasCompletion: boolean;
  totalDuration: string;
  messageText?: string;
  onClose: () => void;
}

function TimelineHeader({
  relevantEventCount,
  toolCallCount,
  errorCount,
  isStreaming,
  hasCompletion,
  totalDuration,
  messageText,
  onClose,
}: TimelineHeaderProps) {
  return (
    <Box
      sx={{
        p: 2,
        borderBottom: 1,
        borderColor: "divider",
        bgcolor: "background.default",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 1 }}>
        <Typography variant="h6" component="h2">
          Execution Timeline
        </Typography>
        <IconButton onClick={onClose} size="small" aria-label="Close timeline drawer">
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Summary Stats */}
      <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: "wrap", gap: 1 }}>
        <Chip
          label={`${relevantEventCount} event${relevantEventCount !== 1 ? "s" : ""}`}
          size="small"
          variant="outlined"
          sx={{
            borderColor: "rgba(148, 163, 184, 0.5)",
            color: "text.secondary",
          }}
        />
        {toolCallCount > 0 && (
          <Chip
            label={`${toolCallCount} tool${toolCallCount !== 1 ? "s" : ""}`}
            size="small"
            variant="outlined"
            sx={{
              borderColor: "rgba(59, 130, 246, 0.5)",
              color: "rgba(147, 197, 253, 1)",
              bgcolor: "rgba(59, 130, 246, 0.1)",
            }}
          />
        )}
        {errorCount > 0 && (
          <Chip
            label={`${errorCount} error${errorCount !== 1 ? "s" : ""}`}
            size="small"
            variant="outlined"
            sx={{
              borderColor: "rgba(239, 68, 68, 0.5)",
              color: "rgba(252, 165, 165, 1)",
              bgcolor: "rgba(239, 68, 68, 0.1)",
            }}
          />
        )}
        {isStreaming && (
          <Chip
            label="Streaming..."
            size="small"
            variant="outlined"
            sx={{
              borderColor: "rgba(59, 130, 246, 0.5)",
              color: "rgba(147, 197, 253, 1)",
              bgcolor: "rgba(59, 130, 246, 0.1)",
            }}
          />
        )}
        {hasCompletion && !isStreaming && (
          <Chip
            label="Complete"
            size="small"
            variant="outlined"
            sx={{
              borderColor: "rgba(34, 197, 94, 0.5)",
              color: "rgba(134, 239, 172, 1)",
              bgcolor: "rgba(34, 197, 94, 0.1)",
            }}
          />
        )}
      </Stack>

      {totalDuration !== "0.0s" && (
        <Typography variant="body2" color="text.secondary">
          Total duration: {totalDuration}
        </Typography>
      )}

      {/* Message preview (optional) */}
      {messageText && (
        <>
          <Divider sx={{ my: 1 }} />
          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
            Message preview:
          </Typography>
          <Typography
            variant="body2"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {messageText}
          </Typography>
        </>
      )}
    </Box>
  );
}

/**
 * TimelineDrawer component
 */
export function TimelineDrawer({ open, onClose, events, isStreaming, messageText }: TimelineDrawerProps) {
  // Filter to relevant events (tool calls, status, errors - no text chunks or results)
  const relevantEvents = events.filter((e) => e.type === "tool_call" || e.type === "status" || e.type === "error");

  // Calculate summary statistics
  const toolCallCount = events.filter((e) => e.type === "tool_call").length;
  const errorCount = events.filter((e) => e.type === "error").length;
  const hasCompletion = events.some((e) => e.type === "completion");

  // Calculate total duration
  let totalDuration = "0.0s";
  if (events.length >= 2) {
    const firstEvent = events[0];
    const lastEvent = events[events.length - 1];
    if (firstEvent && lastEvent) {
      const relativeTime = calculateRelativeTimestamp(lastEvent.timestamp, firstEvent.timestamp);
      totalDuration = relativeTime;
    }
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        "& .MuiDrawer-paper": {
          width: 450,
          maxWidth: "90vw",
        },
      }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <TimelineHeader
          relevantEventCount={relevantEvents.length}
          toolCallCount={toolCallCount}
          errorCount={errorCount}
          isStreaming={isStreaming ?? false}
          hasCompletion={hasCompletion}
          totalDuration={totalDuration}
          {...(messageText !== undefined && { messageText })}
          onClose={onClose}
        />

        {/* Timeline Content */}
        <Box sx={{ flex: 1, overflow: "hidden" }}>
          <ExecutionTimeline events={events} isStreaming={isStreaming ?? false} />
        </Box>

        {/* Footer */}
        <Box
          sx={{
            p: 1.5,
            borderTop: 1,
            borderColor: "divider",
            bgcolor: "background.default",
          }}
        >
          <Typography variant="caption" color="text.secondary" align="center" display="block">
            {isStreaming ? "Timeline updating in real-time..." : "Timeline complete"}
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
}
