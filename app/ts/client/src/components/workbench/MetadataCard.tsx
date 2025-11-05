import {
  Build as BuildIcon,
  CalendarToday as CalendarIcon,
  Category as CategoryIcon,
  Code as CodeIcon,
  Group as GroupIcon,
  Link as LinkIcon,
  Person as PersonIcon,
  PlayArrow as PlayIcon,
} from "@mui/icons-material";
import { alpha, Box, Card, CardContent, Chip, Divider, Link, Stack, Typography, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid";
import { resolveRelativePath } from "../../lib/path-resolution";
import type { CommandMetadata, FileMetadata, ReferenceMetadata, SpecMetadata } from "../../schemas/search.schema";

interface MetadataCardProps {
  /**
   * File metadata to display
   */
  metadata: FileMetadata;
  /**
   * Current file path (needed to resolve relative related document paths)
   */
  currentFilePath: string;
  /**
   * Optional className for styling
   */
  className?: string;
}

/**
 * Type guards for metadata types
 */
function isReferenceMetadata(metadata: FileMetadata): metadata is ReferenceMetadata {
  return (
    metadata.type === "model-spec" ||
    metadata.type === "api-reference" ||
    metadata.type === "config-reference" ||
    metadata.type === "deployment-guide" ||
    metadata.type === "standard-spec" ||
    metadata.type === "concept-guide" ||
    metadata.type === "pattern-reference" ||
    metadata.type === "tool-reference" ||
    metadata.type === "framework-guide" ||
    metadata.type === "integration-guide" ||
    metadata.type === "meta"
  );
}

function isSpecMetadata(metadata: FileMetadata): metadata is SpecMetadata {
  return (
    metadata.type === "feature-spec" ||
    metadata.type === "defect-spec" ||
    metadata.type === "chore-spec" ||
    metadata.type === "spike-spec"
  );
}

function isCommandMetadata(metadata: FileMetadata): metadata is CommandMetadata {
  return metadata.type === "command";
}

/**
 * MetadataCard component for displaying file metadata in a polished card UI
 *
 * Displays structured metadata from YAML frontmatter including title, description,
 * tags, status, version, and type-specific fields (sources/author for references,
 * dependencies/phases for specs, allowed_tools/usage_examples for commands).
 *
 * @example
 * ```tsx
 * <MetadataCard metadata={fileMetadata} currentFilePath=".claude/refs/doc.md" />
 * ```
 */
export function MetadataCard({ metadata, currentFilePath, className }: MetadataCardProps) {
  return (
    <Card variant="outlined" sx={{ mb: 3 }} {...(className && { className })}>
      <CardContent>
        <MetadataHeader metadata={metadata} />
        <Divider sx={{ my: 2 }} />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <MetadataLeftColumn metadata={metadata} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MetadataRightColumn metadata={metadata} currentFilePath={currentFilePath} />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

function MetadataHeader({ metadata }: { metadata: FileMetadata }) {
  return (
    <>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="medium">
        {metadata.title}
      </Typography>
      {metadata.description && (
        <Typography variant="body1" color="text.secondary" paragraph>
          {metadata.description}
        </Typography>
      )}
    </>
  );
}

function MetadataLeftColumn({ metadata }: { metadata: FileMetadata }) {
  return (
    <>
      <StatusAndCategory metadata={metadata} />
      <TagsSection metadata={metadata} />
      <VersionInfo metadata={metadata} />
      {isReferenceMetadata(metadata) && <ReferencePeople metadata={metadata} />}
      {isSpecMetadata(metadata) && <SpecPhases metadata={metadata} />}
      {isCommandMetadata(metadata) && <CommandArguments metadata={metadata} />}
    </>
  );
}

function MetadataRightColumn({ metadata, currentFilePath }: { metadata: FileMetadata; currentFilePath: string }) {
  return (
    <>
      {isReferenceMetadata(metadata) && (
        <>
          <ReferenceSources metadata={metadata} />
          <RelatedDocuments metadata={metadata} currentFilePath={currentFilePath} />
        </>
      )}
      {isSpecMetadata(metadata) && <SpecDependencies metadata={metadata} />}
      {isCommandMetadata(metadata) && (
        <>
          <CommandTools metadata={metadata} />
          <CommandUsage metadata={metadata} />
        </>
      )}
    </>
  );
}

function getStatusColor(status: string): "success" | "error" | "warning" | "info" | "default" {
  switch (status) {
    case "stable":
    case "completed":
      return "success";
    case "deprecated":
    case "archived":
      return "error";
    case "draft":
      return "warning";
    case "review":
    case "ready":
    case "in-progress":
      return "info";
    default:
      return "default";
  }
}

function StatusAndCategory({ metadata }: { metadata: FileMetadata }) {
  return (
    <Stack direction="row" spacing={1} mb={2} flexWrap="wrap" gap={1}>
      <Chip label={metadata.status} size="small" color={getStatusColor(metadata.status)} />
      <Chip label={metadata.type} size="small" variant="outlined" />
      <Chip
        icon={<CategoryIcon sx={{ fontSize: "16px" }} />}
        label={metadata.category}
        size="small"
        variant="outlined"
      />
      {metadata.subcategory && <Chip label={metadata.subcategory} size="small" variant="outlined" color="primary" />}
    </Stack>
  );
}

function TagsSection({ metadata }: { metadata: FileMetadata }) {
  if (metadata.tags.length === 0) {
    return null;
  }

  return (
    <Box mb={2}>
      <Typography variant="caption" color="text.secondary" display="block" mb={1}>
        Tags
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
        {metadata.tags.slice(0, 10).map((tag) => (
          <Chip key={tag} label={tag} size="small" variant="outlined" />
        ))}
        {metadata.tags.length > 10 && (
          <Chip label={`+${metadata.tags.length - 10} more`} size="small" variant="outlined" />
        )}
      </Stack>
    </Box>
  );
}

function VersionInfo({ metadata }: { metadata: FileMetadata }) {
  return (
    <Stack direction="row" spacing={3} mb={2} flexWrap="wrap">
      <Box display="flex" alignItems="center" gap={0.5}>
        <Typography variant="body2" color="text.secondary">
          Version:
        </Typography>
        <Typography variant="body2" fontWeight="medium">
          {metadata.version}
        </Typography>
      </Box>
      <Box display="flex" alignItems="center" gap={0.5}>
        <CalendarIcon sx={{ fontSize: "16px", color: "text.secondary" }} />
        <Typography variant="body2" color="text.secondary">
          Updated:
        </Typography>
        <Typography variant="body2" fontWeight="medium">
          {metadata.last_updated}
        </Typography>
      </Box>
    </Stack>
  );
}

function ReferencePeople({ metadata }: { metadata: ReferenceMetadata }) {
  return (
    <Stack direction="row" spacing={3} mb={2} flexWrap="wrap">
      <Box display="flex" alignItems="center" gap={0.5}>
        <PersonIcon sx={{ fontSize: "16px", color: "text.secondary" }} />
        <Typography variant="body2" color="text.secondary">
          Author:
        </Typography>
        <Typography variant="body2" fontWeight="medium">
          {metadata.author}
        </Typography>
      </Box>
      {metadata.contributors.length > 0 && (
        <Box display="flex" alignItems="center" gap={0.5}>
          <GroupIcon sx={{ fontSize: "16px", color: "text.secondary" }} />
          <Typography variant="body2" color="text.secondary">
            Contributors:
          </Typography>
          <Typography variant="body2" fontWeight="medium">
            {metadata.contributors.join(", ")}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

function SpecPhases({ metadata }: { metadata: SpecMetadata }) {
  return (
    <Stack direction="row" spacing={3} mb={2} flexWrap="wrap">
      <Box display="flex" alignItems="center" gap={0.5}>
        <BuildIcon sx={{ fontSize: "16px", color: "text.secondary" }} />
        <Typography variant="body2" color="text.secondary">
          Phases:
        </Typography>
        <Typography variant="body2" fontWeight="medium">
          {metadata.phases}
        </Typography>
      </Box>
    </Stack>
  );
}

function CommandArguments({ metadata }: { metadata: CommandMetadata }) {
  return (
    <Stack direction="row" spacing={3} mb={2} flexWrap="wrap">
      <Box display="flex" alignItems="center" gap={0.5}>
        <PlayIcon sx={{ fontSize: "16px", color: "text.secondary" }} />
        <Typography variant="body2" color="text.secondary">
          Requires Args:
        </Typography>
        <Typography variant="body2" fontWeight="medium">
          {metadata.requires_args ? "Yes" : "No"}
        </Typography>
      </Box>
      {metadata.argument_hint && (
        <Box display="flex" alignItems="center" gap={0.5}>
          <CodeIcon sx={{ fontSize: "16px", color: "text.secondary" }} />
          <Typography variant="body2" color="text.secondary">
            Args:
          </Typography>
          <Typography variant="body2" fontFamily="monospace" fontWeight="medium">
            {metadata.argument_hint}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

function ReferenceSources({ metadata }: { metadata: ReferenceMetadata }) {
  if (metadata.sources.length === 0) {
    return null;
  }

  return (
    <Box mb={2}>
      <Typography variant="caption" color="text.secondary" display="block" mb={1}>
        Sources
      </Typography>
      <Stack spacing={0.5}>
        {metadata.sources.map((source) => (
          <Box key={source.url ?? source.name} display="flex" alignItems="center" gap={0.5}>
            <LinkIcon sx={{ fontSize: "14px", color: "text.secondary" }} />
            <Link href={source.url} target="_blank" rel="noopener noreferrer" variant="body2" underline="hover">
              {source.name}
            </Link>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

function RelatedDocuments({ metadata, currentFilePath }: { metadata: ReferenceMetadata; currentFilePath: string }) {
  if (metadata.related.length === 0) {
    return null;
  }

  return (
    <Box mb={2}>
      <Typography variant="caption" color="text.secondary" display="block" mb={1}>
        Related Documents
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
        {metadata.related.map((relatedPath) => {
          const absolutePath = resolveRelativePath(currentFilePath, relatedPath);
          const directory = absolutePath.split("/").slice(0, -1).join("/");
          const href = `/workbench/${directory}?file=${encodeURIComponent(absolutePath)}`;
          return (
            <Link key={relatedPath} href={href} style={{ textDecoration: "none" }}>
              <Chip
                label={relatedPath.split("/").pop()}
                size="small"
                variant="outlined"
                color="primary"
                clickable
                component="span"
              />
            </Link>
          );
        })}
      </Stack>
    </Box>
  );
}

function SpecDependencies({ metadata }: { metadata: SpecMetadata }) {
  if (metadata.dependencies.length === 0) {
    return null;
  }

  return (
    <Box mb={2}>
      <Typography variant="caption" color="text.secondary" display="block" mb={1}>
        Dependencies
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
        {metadata.dependencies.map((dep) => (
          <Chip key={dep} label={dep.split("/").pop()} size="small" variant="outlined" color="secondary" />
        ))}
      </Stack>
    </Box>
  );
}

function CommandTools({ metadata }: { metadata: CommandMetadata }) {
  if (metadata.allowed_tools.length === 0) {
    return null;
  }

  return (
    <Box mb={2}>
      <Typography variant="caption" color="text.secondary" display="block" mb={1}>
        Allowed Tools
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
        {metadata.allowed_tools.slice(0, 10).map((tool) => (
          <Chip key={tool} label={tool} size="small" variant="outlined" />
        ))}
        {metadata.allowed_tools.length > 10 && (
          <Chip label={`+${metadata.allowed_tools.length - 10} more`} size="small" variant="outlined" />
        )}
      </Stack>
    </Box>
  );
}

function CommandUsage({ metadata }: { metadata: CommandMetadata }) {
  const theme = useTheme();

  if (metadata.usage_examples.length === 0) {
    return null;
  }

  return (
    <Box>
      <Typography variant="caption" color="text.secondary" display="block" mb={1}>
        Usage Examples
      </Typography>
      <Stack spacing={0.5}>
        {metadata.usage_examples.map((example) => (
          <Box
            key={example}
            sx={{
              bgcolor:
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.primary.main, 0.12)
                  : alpha(theme.palette.primary.main, 0.05),
              border: `1px solid ${alpha(theme.palette.primary.main, theme.palette.mode === "dark" ? 0.3 : 0.15)}`,
              px: 1.5,
              py: 0.75,
              borderRadius: 1,
              fontFamily: theme.typography.fontFamily,
              fontSize: "0.875rem",
              fontWeight: 500,
            }}
          >
            {example}
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
