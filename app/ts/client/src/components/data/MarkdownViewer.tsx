import { Box, type SxProps, type Theme } from "@mui/material";
import React from "react";
import { markdownBaseStyles, renderMarkdownContent } from "./markdownViewerHelpers";

/**
 * Props for the MarkdownViewer component
 */
export interface MarkdownViewerProps {
  /** Markdown content to render */
  content: string;
  /** Additional styles to apply to the container */
  sx?: SxProps<Theme>;
}

/**
 * MarkdownViewer component
 */
export const MarkdownViewer = React.memo<MarkdownViewerProps>(
  ({ content, sx }) => {
    const additionalStyles: SxProps<Theme>[] = Array.isArray(sx) ? sx : sx ? [sx] : [];
    const combinedSx = [(theme: Theme) => markdownBaseStyles(theme), ...additionalStyles] as SxProps<Theme>;
    return <Box sx={combinedSx}>{renderMarkdownContent(content)}</Box>;
  },
  (prevProps, nextProps) => prevProps.content === nextProps.content,
);

// biome-ignore lint/security/noSecrets: Component display name aids debugging and is not sensitive
MarkdownViewer.displayName = "MarkdownViewer";
