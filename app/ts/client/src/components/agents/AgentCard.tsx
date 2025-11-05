import { ContentCopy } from "@mui/icons-material";
import { Box, Card, CardContent, Chip, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import { useState } from "react";
import { StatusBadge } from "@/components/data/StatusBadge";

interface AgentCardProps {
  /** Agent name */
  name: string;
  /** Agent description */
  description: string;
  /** Agent version */
  version: string;
  /** A2A protocol version */
  protocolVersion: string;
  /** Agent service URL */
  url: string;
  /** Whether the agent is online/available */
  isOnline?: boolean;
}

/**
 * AgentCard component displays A2A agent overview information.
 *
 * Shows agent name, description, version, protocol version, URL,
 * and online status. Includes copy-to-clipboard functionality for the URL.
 *
 * @example
 * ```tsx
 * <AgentCard
 *   name="AgentEnv Workbench Assistant"
 *   description="An AI assistant for AgentEnv workbench operations"
 *   version="0.1.0"
 *   protocolVersion="0.1.0"
 *   url="http://agentenv-agents:8001"
 *   isOnline={true}
 * />
 * ```
 */
export function AgentCard({ name, description, version, protocolVersion, url, isOnline = true }: AgentCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  };

  return (
    <Card elevation={2} sx={{ mb: 3 }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
          <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
            {name}
          </Typography>
          <StatusBadge status={isOnline ? "success" : "error"} label={isOnline ? "Online" : "Offline"} />
        </Stack>

        <Typography variant="body1" color="text.secondary" paragraph>
          {description}
        </Typography>

        <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          <Chip label={`Version: ${version}`} size="small" variant="outlined" />
          <Chip label={`Protocol: ${protocolVersion}`} size="small" variant="outlined" />
        </Stack>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            <strong>URL:</strong> {url}
          </Typography>
          <Tooltip title={copied ? "Copied!" : "Copy URL"}>
            <IconButton onClick={handleCopyUrl} size="small" color={copied ? "success" : "default"}>
              <ContentCopy fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );
}
