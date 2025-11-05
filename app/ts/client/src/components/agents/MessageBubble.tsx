/**
 * Message bubble component for displaying agent and user messages with streaming support.
 */

import { OpenInNew } from "@mui/icons-material";
import HistoryIcon from "@mui/icons-material/History";
import { Badge, Box, IconButton, Link, Tooltip, Typography } from "@mui/material";
import { useState } from "react";
import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import { TimelineDrawer } from "@/components/agents/TimelineDrawer";
import type { SSEEvent } from "@/schemas/sse-event.schema";

export interface Message {
  role: "user" | "agent" | "streaming";
  text: string;
  traceId?: string | null;
  events?: SSEEvent[];
}

// Generate Phoenix trace link
function getTraceLink(traceId: string): string {
  return `http://localhost:6006/tracing?trace_id=${traceId}`;
}

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
}

export function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const [timelineOpen, setTimelineOpen] = useState(false);

  // Count only relevant events (tool calls, status, errors - not text chunks or results)
  const relevantEventCount =
    message.events?.filter((e) => e.type === "tool_call" || e.type === "status" || e.type === "error").length ?? 0;

  // Show timeline button only for agent messages with events
  const showTimelineButton = (message.role === "agent" || message.role === "streaming") && relevantEventCount > 0;

  return (
    <>
      <TimelineDrawer
        open={timelineOpen}
        onClose={() => setTimelineOpen(false)}
        events={message.events ?? []}
        isStreaming={isStreaming ?? false}
        messageText={message.text}
      />
      <Box
        sx={{
          alignSelf: message.role === "user" ? "flex-end" : "flex-start",
          maxWidth: "80%",
        }}
      >
        <Box
          sx={{
            p: 1.5,
            borderRadius: 1,
            bgcolor: message.role === "user" ? "rgba(100, 116, 139, 0.2)" : "rgba(51, 65, 85, 0.4)",
            color: "text.primary",
            position: "relative",
            border: "1px solid",
            borderColor: message.role === "user" ? "rgba(100, 116, 139, 0.3)" : "rgba(71, 85, 105, 0.3)",
          }}
        >
          {/* Header with timeline button */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: "bold",
              }}
            >
              {message.role === "user" ? "You" : message.role === "streaming" ? "Agent (streaming...)" : "Agent"}
            </Typography>

            {/* Timeline button */}
            {showTimelineButton && (
              <Tooltip title="View execution timeline">
                <IconButton
                  size="small"
                  onClick={() => setTimelineOpen(true)}
                  sx={{
                    ml: 1,
                    color: "inherit",
                    opacity: 0.7,
                    "&:hover": { opacity: 1 },
                  }}
                  aria-label="Open execution timeline"
                >
                  <Badge
                    badgeContent={relevantEventCount}
                    max={99}
                    sx={{
                      "& .MuiBadge-badge": {
                        bgcolor: "rgba(59, 130, 246, 0.8)",
                        color: "white",
                      },
                    }}
                  >
                    <HistoryIcon fontSize="small" />
                  </Badge>
                </IconButton>
              </Tooltip>
            )}
          </Box>

          {/* Message text */}
          {message.role === "agent" || message.role === "streaming" ? (
            <Markdown
              rehypePlugins={[rehypeHighlight]}
              components={{
                p: ({ children }) => (
                  <Typography variant="body2" component="span" sx={{ display: "block", mb: 1 }}>
                    {children}
                  </Typography>
                ),
                code: ({ children, className }) => {
                  const isInline = !className;
                  return (
                    <Box
                      component={isInline ? "code" : "pre"}
                      sx={{
                        fontFamily: "monospace",
                        fontSize: "0.875rem",
                        p: isInline ? 0.5 : 1,
                        bgcolor: isInline ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.4)",
                        borderRadius: 1,
                        display: isInline ? "inline" : "block",
                        overflowX: "auto",
                      }}
                    >
                      {children}
                    </Box>
                  );
                },
              }}
            >
              {message.text || (isStreaming ? "_Generating response..._" : "")}
            </Markdown>
          ) : (
            <Typography variant="body2">{message.text}</Typography>
          )}

          {/* Trace link */}
          {message.traceId && (
            <Box sx={{ mt: 1 }}>
              <Tooltip title="View in Phoenix">
                <Link
                  href={getTraceLink(message.traceId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.5,
                    fontSize: "0.75rem",
                  }}
                >
                  View Trace
                  <OpenInNew fontSize="inherit" />
                </Link>
              </Tooltip>
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
}
