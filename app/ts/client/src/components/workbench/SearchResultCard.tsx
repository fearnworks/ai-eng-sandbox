import { Description as FileIcon, Folder as FolderIcon } from "@mui/icons-material";
import { alpha, Box, Card, CardContent, Chip, Stack, Typography, useTheme } from "@mui/material";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useMemo } from "react";
import type { SearchResult } from "../../schemas/search.schema";

interface SearchResultCardProps {
  /**
   * Search result to display
   */
  result: SearchResult;
  /**
   * Query string for highlighting matches
   */
  query: string;
}

/**
 * Highlight query terms in text with <mark> tags
 */
function highlightMatches(text: string, query: string): ReactNode {
  if (!query || !text) return text;

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return text;
  }

  const pattern = new RegExp(`(${terms.join("|")})`, "gi");
  const segments: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(pattern)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      segments.push(text.slice(lastIndex, matchIndex));
    }
    const matchedText = match[0];
    segments.push(<mark key={`highlight-${matchIndex}-${matchedText}`}>{matchedText}</mark>);
    lastIndex = matchIndex + matchedText.length;
  }

  if (lastIndex < text.length) {
    segments.push(text.slice(lastIndex));
  }

  return segments.length > 0 ? segments : text;
}

export function SearchResultCard({ result, query }: SearchResultCardProps) {
  const theme = useTheme();

  // Highlight snippet
  const highlightedSnippet = useMemo(
    () => (result.snippet ? highlightMatches(result.snippet, query) : null),
    [result.snippet, query],
  );

  // Icon based on type
  const Icon = result.type === "directory" ? FolderIcon : FileIcon;

  return (
    <Card
      variant="outlined"
      sx={{
        "&:hover": {
          boxShadow: theme.shadows[4],
          borderColor: alpha(theme.palette.primary.main, 0.4),
        },
        transition: "all 0.2s",
        mark: {
          backgroundColor: alpha(theme.palette.secondary.main, theme.palette.mode === "dark" ? 0.35 : 0.2),
          color: theme.palette.mode === "dark" ? theme.palette.text.primary : theme.palette.secondary.dark,
          fontWeight: "bold",
          padding: "0 2px",
          borderRadius: "2px",
        },
      }}
    >
      <CardContent>
        {/* File name and icon */}
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Icon fontSize="small" color="action" />
          <Link to="/workbench/$" params={{ _splat: result.path }} style={{ textDecoration: "none" }}>
            <Typography
              variant="h6"
              color="primary"
              sx={{
                "&:hover": { textDecoration: "underline" },
              }}
            >
              {result.name}
            </Typography>
          </Link>
          <Typography variant="caption" color="text.secondary" ml="auto">
            Score: {result.score.toFixed(2)}
          </Typography>
        </Box>

        {/* File path breadcrumb */}
        <Typography variant="body2" color="text.secondary" mb={1}>
          {result.path}
        </Typography>

        {/* Metadata chips */}
        {result.metadata && (
          <Stack direction="row" spacing={1} mb={2} flexWrap="wrap" gap={1}>
            {result.metadata.tags.slice(0, 5).map((tag) => (
              <Chip key={tag} label={tag} size="small" variant="outlined" />
            ))}
            <Chip label={result.metadata.category} size="small" color="primary" variant="outlined" />
            <Chip
              label={result.metadata.status}
              size="small"
              color={
                result.metadata.status === "stable"
                  ? "success"
                  : result.metadata.status === "deprecated"
                    ? "error"
                    : "default"
              }
              variant="outlined"
            />
          </Stack>
        )}

        {/* Snippet with highlighting */}
        {highlightedSnippet && (
          <Typography
            variant="body2"
            sx={{
              fontFamily: "monospace",
              backgroundColor:
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.primary.main, 0.12)
                  : alpha(theme.palette.primary.main, 0.06),
              padding: 1,
              borderRadius: 1,
              whiteSpace: "pre-wrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitLineClamp: 4,
              WebkitBoxOrient: "vertical",
            }}
          >
            {highlightedSnippet}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
