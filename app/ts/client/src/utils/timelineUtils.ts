/**
 * Utility functions for processing and formatting execution timeline data.
 */

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DoneIcon from "@mui/icons-material/Done";
import ErrorIcon from "@mui/icons-material/Error";
import InfoIcon from "@mui/icons-material/Info";
import SettingsIcon from "@mui/icons-material/Settings";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import WarningIcon from "@mui/icons-material/Warning";
import type { SSEEvent } from "@/schemas/sse-event.schema";

/**
 * Calculate relative timestamp from message start time
 *
 * @param eventTimestamp - ISO timestamp of the event
 * @param messageStartTime - ISO timestamp of message start
 * @returns Formatted relative time as "mm:ss.SSS" (e.g., "00:02.345")
 */
export function calculateRelativeTimestamp(eventTimestamp: string, messageStartTime: string): string {
  try {
    const eventTime = new Date(eventTimestamp).getTime();
    const startTime = new Date(messageStartTime).getTime();
    const diffMs = eventTime - startTime;

    if (diffMs < 0 || Number.isNaN(diffMs)) {
      return "00:00.000";
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = diffMs % 1000;

    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${milliseconds.toString().padStart(3, "0")}`;
  } catch {
    return "00:00.000";
  }
}

/**
 * Calculate tool execution duration by finding matching call and result events
 *
 * @param events - Array of all SSE events
 * @param toolCallId - ID of the tool call to measure
 * @returns Duration in milliseconds, or null if result not found
 */
export function calculateToolDuration(events: SSEEvent[], toolCallId: string): number | null {
  const toolCall = events.find((e) => e.type === "tool_call" && e.callId === toolCallId);
  const toolResult = events.find((e) => e.type === "tool_result" && e.callId === toolCallId);

  if (!toolCall || !toolResult) {
    return null;
  }

  try {
    const callTime = new Date(toolCall.timestamp).getTime();
    const resultTime = new Date(toolResult.timestamp).getTime();
    const duration = resultTime - callTime;

    return duration >= 0 ? duration : null;
  } catch {
    return null;
  }
}

/**
 * Format event data for display in timeline
 *
 * @param event - SSE event to format
 * @returns Object with title, details, and icon identifier
 */
export function formatEventForDisplay(event: SSEEvent): {
  title: string;
  details: string;
  iconType: string;
} {
  switch (event.type) {
    case "tool_call":
      return {
        title: `Tool Call: ${event.toolName}`,
        details: `${Object.keys(event.arguments).length} argument(s)`,
        iconType: "tool_call",
      };

    case "tool_result":
      return {
        title: event.success ? "Tool Result: Success" : "Tool Result: Failed",
        details: event.error ?? "Result received",
        iconType: event.success ? "tool_success" : "tool_error",
      };

    case "text_chunk":
      return {
        title: "Text Generation",
        details: `Generated ${event.chunk.length} character(s)`,
        iconType: "text_chunk",
      };

    case "status":
      return {
        title: "Status Update",
        details: event.status,
        iconType: "status",
      };

    case "error":
      return {
        title: "Error",
        details: `${event.error}${event.code ? ` (${event.code})` : ""}`,
        iconType: "error",
      };

    case "completion":
      return {
        title: "Completion",
        details: "Agent response complete",
        iconType: "completion",
      };

    default:
      return {
        title: "Unknown Event",
        details: "",
        iconType: "unknown",
      };
  }
}

/**
 * Get appropriate MUI icon component for event type
 *
 * @param iconType - Icon type identifier from formatEventForDisplay
 * @returns React icon component
 */
export function getEventIcon(iconType: string) {
  switch (iconType) {
    case "tool_call":
      return SettingsIcon;
    case "tool_success":
      return CheckCircleIcon;
    case "tool_error":
      return ErrorIcon;
    case "text_chunk":
      return TextFieldsIcon;
    case "status":
      return InfoIcon;
    case "error":
      return WarningIcon;
    case "completion":
      return DoneIcon;
    default:
      return InfoIcon;
  }
}

/**
 * Get color for event icon based on type
 *
 * @param iconType - Icon type identifier
 * @returns MUI color prop value
 */
export function getEventIconColor(iconType: string): "primary" | "success" | "error" | "warning" | "info" | "inherit" {
  switch (iconType) {
    case "tool_call":
      return "primary";
    case "tool_success":
      return "success";
    case "tool_error":
      return "error";
    case "error":
      return "error";
    case "status":
      return "info";
    case "completion":
      return "success";
    default:
      return "inherit";
  }
}

/**
 * Format duration in milliseconds to human-readable string
 *
 * @param durationMs - Duration in milliseconds
 * @returns Formatted duration (e.g., "1.2s", "450ms")
 */
export function formatDuration(durationMs: number): string {
  if (durationMs >= 1000) {
    return `${(durationMs / 1000).toFixed(1)}s`;
  }
  return `${durationMs}ms`;
}
