/**
 * Component for displaying agent tool calls with arguments and results.
 *
 * Shows real-time visibility into agent tool execution including:
 * - Tool name badge
 * - Arguments passed to the tool
 * - Loading state while executing
 * - Result when complete
 * - Error state for failed executions
 * - Expandable details for full inspection
 */

import BuildIcon from "@mui/icons-material/Build";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Chip,
  CircularProgress,
  Typography,
} from "@mui/material";
import { useState } from "react";
import type { ToolCallEvent, ToolResultEvent } from "@/schemas/sse-event.schema";

interface ToolCallDisplayProps {
  /**
   * Tool call event with name and arguments
   */
  toolCall: ToolCallEvent;

  /**
   * Optional result event if tool has completed
   */
  toolResult?: ToolResultEvent | undefined;
}

/**
 * Format tool arguments for display
 */
function formatArguments(args: Record<string, unknown>): string {
  if (Object.keys(args).length === 0) {
    return "No arguments";
  }

  return Object.entries(args)
    .map(([key, value]) => {
      const displayValue = typeof value === "string" ? value : JSON.stringify(value);
      // Truncate long values
      const truncated = displayValue.length > 50 ? `${displayValue.slice(0, 50)}...` : displayValue;
      return `${key}: ${truncated}`;
    })
    .join(", ");
}

/**
 * Format tool result for display
 */
function formatResult(result: unknown): string {
  if (result === null || result === undefined) {
    return "No result";
  }

  if (typeof result === "string") {
    // Truncate long strings
    return result.length > 200 ? `${result.slice(0, 200)}...` : result;
  }

  if (typeof result === "object") {
    // For arrays, show item count
    if (Array.isArray(result)) {
      return `Array with ${result.length} item${result.length === 1 ? "" : "s"}`;
    }

    // For objects, show key count
    const keys = Object.keys(result);
    return `Object with ${keys.length} key${keys.length === 1 ? "" : "s"}: ${keys.slice(0, 3).join(", ")}${keys.length > 3 ? "..." : ""}`;
  }

  return String(result);
}

/**
 * Get full result as formatted JSON
 */
function getFullResultJSON(result: unknown): string {
  try {
    return JSON.stringify(result, null, 2);
  } catch {
    return String(result);
  }
}

/**
 * Display tool call with optional result
 */
export function ToolCallDisplay({ toolCall, toolResult }: ToolCallDisplayProps) {
  const [expanded, setExpanded] = useState(false);

  const isLoading = !toolResult;
  const hasError = toolResult && !toolResult.success;

  return (
    <Box
      sx={{
        my: 1,
        p: 1.5,
        borderRadius: 1,
        bgcolor: "background.paper",
        border: 1,
        borderColor: hasError ? "error.main" : isLoading ? "info.main" : "success.main",
      }}
    >
      {/* Tool name and status */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        <BuildIcon fontSize="small" color={hasError ? "error" : isLoading ? "info" : "success"} />
        <Chip
          label={toolCall.toolName}
          size="small"
          color={hasError ? "error" : isLoading ? "info" : "success"}
          variant="outlined"
        />
        {isLoading && <CircularProgress size={16} />}
        {toolResult?.success && <CheckCircleIcon fontSize="small" color="success" />}
        {hasError && <ErrorIcon fontSize="small" color="error" />}
        <Typography variant="caption" color="text.secondary" sx={{ ml: "auto" }}>
          {new Date(toolCall.timestamp).toLocaleTimeString()}
        </Typography>
      </Box>

      {/* Arguments summary */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {formatArguments(toolCall.arguments)}
      </Typography>

      {/* Error message */}
      {hasError && toolResult.error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {toolResult.error}
        </Alert>
      )}

      {/* Result summary and expandable details */}
      {toolResult?.success && (
        <Accordion
          expanded={expanded}
          onChange={() => setExpanded(!expanded)}
          sx={{ boxShadow: "none", "&:before": { display: "none" } }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0, minHeight: 0 }}>
            <Typography variant="body2" color="success.main">
              ✓ {formatResult(toolResult.result)}
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0, pt: 0 }}>
            {/* Full result JSON */}
            <Box
              component="pre"
              sx={{
                p: 1,
                borderRadius: 1,
                bgcolor: "grey.900",
                color: "grey.100",
                fontSize: "0.75rem",
                overflow: "auto",
                maxHeight: "300px",
              }}
            >
              {getFullResultJSON(toolResult.result)}
            </Box>

            {/* Full arguments */}
            {Object.keys(toolCall.arguments).length > 0 && (
              <>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
                  Arguments:
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    p: 1,
                    borderRadius: 1,
                    bgcolor: "grey.900",
                    color: "grey.100",
                    fontSize: "0.75rem",
                    overflow: "auto",
                    maxHeight: "200px",
                  }}
                >
                  {JSON.stringify(toolCall.arguments, null, 2)}
                </Box>
              </>
            )}
          </AccordionDetails>
        </Accordion>
      )}
    </Box>
  );
}
