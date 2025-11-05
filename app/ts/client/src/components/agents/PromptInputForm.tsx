/**
 * Input form component for submitting prompts to the agent.
 */

import { Send, Stop } from "@mui/icons-material";
import { Button, Stack, TextField } from "@mui/material";

interface PromptInputFormProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
  onStop: () => void;
  isStreaming: boolean;
  hasMessages: boolean;
}

export function PromptInputForm({
  prompt,
  onPromptChange,
  onSubmit,
  onClear,
  onStop,
  isStreaming,
  hasMessages,
}: PromptInputFormProps) {
  return (
    <form onSubmit={onSubmit}>
      <Stack spacing={2}>
        <TextField
          multiline
          rows={4}
          fullWidth
          placeholder="Ask about AgentEnv..."
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          disabled={isStreaming}
          variant="outlined"
        />
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button variant="outlined" onClick={onClear} disabled={!hasMessages || isStreaming}>
            Clear Conversation
          </Button>
          {isStreaming ? (
            <Button variant="contained" color="error" startIcon={<Stop />} onClick={onStop}>
              Stop
            </Button>
          ) : (
            <Button type="submit" variant="contained" startIcon={<Send />} disabled={!prompt.trim()}>
              Send
            </Button>
          )}
        </Stack>
      </Stack>
    </form>
  );
}
