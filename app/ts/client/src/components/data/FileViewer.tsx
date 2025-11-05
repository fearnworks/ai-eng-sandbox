import { ContentCopy as CopyIcon } from "@mui/icons-material";
import { alpha, Box, Chip, IconButton, Paper, Tooltip, Typography, useTheme } from "@mui/material";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { MetadataCard } from "@/components/workbench/MetadataCard";
import { useWorkbenchContent } from "@/hooks/api/useWorkbenchContent";
import { formatFileSize } from "@/lib/formatUtils";
import { stripFrontmatter } from "@/lib/frontmatter";
import { MarkdownViewer } from "./MarkdownViewer";

/**
 * FileViewer component props
 */
export interface FileViewerProps {
  /** File path to display */
  path: string;
  /** View mode: 'raw' or 'rendered' (for markdown files) */
  view?: "raw" | "rendered";
  /** Maximum height for scrolling */
  maxHeight?: string | number;
}

/**
 * FileViewer - Display file contents with metadata
 *
 * Shows file content in a styled code block with file metadata,
 * MIME type, and copy functionality. For markdown files, supports
 * toggling between rendered and raw views.
 *
 * @example
 * ```tsx
 * <FileViewer
 *   path=".claude/README.md"
 *   view="rendered"
 *   theme="light"
 *   maxHeight={600}
 * />
 * ```
 */
export function FileViewer({ path, view = "rendered", maxHeight = 600 }: FileViewerProps) {
  const { data, isLoading, isError, error } = useWorkbenchContent(path);
  const theme = useTheme();

  const handleCopy = async () => {
    if (data?.content) {
      await navigator.clipboard.writeText(data.content);
    }
  };

  // Determine if file is markdown based on extension and MIME type
  const isMarkdown =
    data &&
    (path.toLowerCase().endsWith(".md") ||
      path.toLowerCase().endsWith(".markdown") ||
      data.mime_type.toLowerCase().includes("markdown"));

  // Render loading state
  if (isLoading) {
    return (
      <Paper sx={{ p: 3 }}>
        <LoadingSpinner message="Loading file..." center />
      </Paper>
    );
  }

  // Render error state
  if (isError) {
    return (
      <Paper sx={{ p: 3 }}>
        <ErrorAlert error={error || "Failed to load file"} />
      </Paper>
    );
  }

  if (!data) {
    return null;
  }

  const fileName = path.split("/").pop() || path;

  // Strip frontmatter from content if metadata is present
  const cleanedContent = data.metadata ? stripFrontmatter(data.content) : data.content;

  return (
    <Box>
      {/* Metadata Card - displayed above file viewer for markdown with metadata */}
      {data.metadata && <MetadataCard metadata={data.metadata} currentFilePath={path} />}

      <Paper sx={{ overflow: "hidden", backgroundColor: theme.palette.background.paper }}>
        {/* File metadata header */}
        <Box
          sx={{
            p: 2,
            borderBottom: 1,
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h6" noWrap>
              {fileName}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, mt: 0.5 }}>
              <Chip label={data.mime_type} size="small" variant="outlined" />
              <Chip label={formatFileSize(data.size)} size="small" variant="outlined" />
            </Box>
          </Box>
          <Tooltip title="Copy to clipboard">
            <IconButton onClick={handleCopy} size="small">
              <CopyIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {/* File content */}
        {isMarkdown && view === "rendered" ? (
          <Box
            sx={{
              p: 3,
              overflow: "auto",
              maxHeight,
            }}
          >
            <MarkdownViewer content={cleanedContent} />
          </Box>
        ) : (
          <Box
            component="pre"
            sx={{
              p: 2,
              m: 0,
              backgroundColor:
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.primary.main, 0.08)
                  : alpha(theme.palette.primary.main, 0.04),
              color: theme.palette.text.primary,
              overflow: "auto",
              maxHeight,
              fontSize: "0.875rem",
              fontFamily: "monospace",
              lineHeight: 1.6,
            }}
          >
            <code>{cleanedContent}</code>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
