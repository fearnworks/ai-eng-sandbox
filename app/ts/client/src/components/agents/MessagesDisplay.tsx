/**
 * Messages display component for showing conversation history.
 */

import { Box, Stack, Typography } from "@mui/material";
import { forwardRef } from "react";
import { type Message, MessageBubble } from "@/components/agents/MessageBubble";

interface MessagesDisplayProps {
  messages: Message[];
}

export const MessagesDisplay = forwardRef<HTMLDivElement, MessagesDisplayProps>(({ messages }, ref) => {
  return (
    <Box
      sx={{
        mb: 2,
        flex: 1,
        overflowY: "auto",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1,
        p: 2,
        bgcolor: "background.default",
        minHeight: 0,
      }}
    >
      {messages.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
          No messages yet. Type a prompt below to start a conversation.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {messages.map((message, index) => (
            <MessageBubble
              key={`${message.role}-${index}`}
              message={message}
              isStreaming={message.role === "streaming"}
            />
          ))}
          <div ref={ref} />
        </Stack>
      )}
    </Box>
  );
});

// biome-ignore lint/security/noSecrets: Display name is not a secret
MessagesDisplay.displayName = "MessagesDisplay";
