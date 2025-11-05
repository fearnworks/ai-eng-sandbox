import { Alert, Box, Card, CardContent, Typography } from "@mui/material";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Message } from "@/components/agents/MessageBubble";
import { MessagesDisplay } from "@/components/agents/MessagesDisplay";
import { PromptInputForm } from "@/components/agents/PromptInputForm";
import { useStreamA2AMessage } from "@/hooks/api/useStreamA2AMessage";

interface AgentPromptProps {
  /** External prompt to auto-submit (from "Try this" button) */
  examplePrompt?: string | null;
}

/**
 * AgentPrompt component provides an interactive prompt interface for the A2A agent.
 *
 * Features:
 * - Multiline text input for composing prompts
 * - Send button with loading state
 * - Message history display (user and agent messages)
 * - Markdown rendering for agent responses
 * - Phoenix trace links for observability
 * - Error handling with retry capability
 * - Auto-scroll to latest message
 * - Support for external prompt injection (from example queries)
 *
 * @example
 * ```tsx
 * <AgentPrompt examplePrompt={exampleToSubmit} />
 * ```
 */
export function AgentPrompt({ examplePrompt }: AgentPromptProps) {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [lastSubmittedExample, setLastSubmittedExample] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    sendMessage: streamMessage,
    abort,
    isStreaming,
    events,
    currentText,
    error,
    reset: resetStream,
    eventsRef,
  } = useStreamA2AMessage({
    onComplete: (completion) => {
      // Replace streaming message with final message using eventsRef to capture all events
      // Prefer currentText (accumulated from text chunks), fallback to completion.finalResult
      const finalText = currentText || completion.finalResult || "";
      setMessages((prev) => {
        const withoutStreaming = prev.filter((m) => m.role !== "streaming");
        return [
          ...withoutStreaming,
          {
            role: "agent" as const,
            text: finalText,
            traceId: completion.traceId ?? null,
            events: eventsRef.current,
          },
        ];
      });
    },
    onError: () => {
      // Remove streaming message on error
      setMessages((prev) => prev.filter((m) => m.role !== "streaming"));
    },
  });

  // Scroll to bottom when messages change or streaming updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleSendMessage = useCallback(
    async (text: string) => {
      // Add user message to history
      setMessages((prev) => [...prev, { role: "user", text }]);

      // Add placeholder for streaming agent message
      setMessages((prev) => [
        ...prev,
        {
          role: "streaming",
          text: "",
          events: [],
        },
      ]);

      // Start streaming
      await streamMessage(text);
    },
    [streamMessage],
  );

  // Handle external example submission - only submit once per example
  useEffect(() => {
    if (examplePrompt && examplePrompt !== lastSubmittedExample && !isStreaming) {
      setLastSubmittedExample(examplePrompt);
      handleSendMessage(examplePrompt);
    }
  }, [examplePrompt, lastSubmittedExample, isStreaming, handleSendMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isStreaming) return;

    handleSendMessage(prompt);

    // Clear input
    setPrompt("");
  };

  const handleClear = () => {
    setMessages([]);
    setPrompt("");
    resetStream();
  };

  const handleStop = () => {
    abort();
    // Remove streaming message
    setMessages((prev) => prev.filter((m) => m.role !== "streaming"));
  };

  // Update streaming message with current state
  const displayMessages = messages.map((msg) => {
    if (msg.role === "streaming") {
      return {
        ...msg,
        text: currentText,
        events: events,
      };
    }
    return msg;
  });

  return (
    <Card elevation={2} sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Typography variant="h5" component="h2" sx={{ mb: 2, flexShrink: 0 }}>
          Agent Prompt
        </Typography>

        {/* Messages Display */}
        <MessagesDisplay messages={displayMessages} ref={messagesEndRef} />

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ mb: 2, flexShrink: 0 }} onClose={resetStream}>
            {error instanceof Error ? error.message : "Failed to send message"}
          </Alert>
        )}

        {/* Input Form */}
        <Box sx={{ flexShrink: 0 }}>
          <PromptInputForm
            prompt={prompt}
            onPromptChange={setPrompt}
            onSubmit={handleSubmit}
            onClear={handleClear}
            onStop={handleStop}
            isStreaming={isStreaming}
            hasMessages={messages.length > 0}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
