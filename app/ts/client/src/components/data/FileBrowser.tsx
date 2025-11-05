import { Box, Paper } from "@mui/material";
import { useNavigate } from "@tanstack/react-router";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SearchBar } from "@/components/workbench/SearchBar";
import { useWorkbenchBrowse } from "@/hooks/api/useWorkbenchBrowse";
import type { DirectoryEntry } from "@/schemas/workbench.schema";
import type { WorkbenchSearch } from "@/schemas/workbench-search.schema";
import { DirectoryBreadcrumbs } from "./DirectoryBreadcrumbs";
import { FileList } from "./FileList";

/**
 * FileBrowser component props
 */
export interface FileBrowserProps {
  /** Current directory path (from route params) */
  currentPath: string;
  /** Filter function for entries */
  fileFilter?: (entry: DirectoryEntry) => boolean;
  /** Height of the browser container */
  height?: string | number;
}

/**
 * FileBrowser - Navigate workbench directories and files
 *
 * Provides a list view for browsing workbench directories with breadcrumb
 * navigation. Uses URL-based navigation via TanStack Router.
 *
 * @example
 * ```tsx
 * <FileBrowser
 *   currentPath=".claude"
 *   height={600}
 * />
 * ```
 */
export function FileBrowser({ currentPath, fileFilter, height = 500 }: FileBrowserProps) {
  const navigate = useNavigate({ from: "/workbench/$" });
  const { data, isLoading, isError, error } = useWorkbenchBrowse(currentPath);

  const handleEntryClick = (entry: DirectoryEntry) => {
    if (entry.type === "directory") {
      // Navigate to directory
      navigate({
        to: "/workbench/$",
        params: { _splat: entry.path },
      });
    } else {
      // Select file via search params
      navigate({
        search: (prev: WorkbenchSearch) => ({ ...prev, file: entry.path }),
      });
    }
  };

  // Render loading state
  if (isLoading) {
    return (
      <Paper sx={{ p: 3, height }}>
        <LoadingSpinner message="Loading directory..." center />
      </Paper>
    );
  }

  // Render error state
  if (isError) {
    return (
      <Paper sx={{ p: 3, height }}>
        <ErrorAlert error={error || "Failed to load directory"} />
      </Paper>
    );
  }

  // Filter entries if filter provided
  const entries = fileFilter && data?.entries ? data.entries.filter(fileFilter) : data?.entries || [];

  return (
    <Paper sx={{ height, display: "flex", flexDirection: "column" }}>
      {/* Search bar */}
      <Box sx={{ p: 2, pb: 0 }}>
        <SearchBar />
      </Box>

      {/* Breadcrumb navigation */}
      <DirectoryBreadcrumbs currentPath={currentPath} />

      {/* File/directory list */}
      <FileList entries={entries} onEntryClick={handleEntryClick} height="100%" />
    </Paper>
  );
}
