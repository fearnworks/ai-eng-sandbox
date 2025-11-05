import { Box, List } from "@mui/material";
import { EmptyState } from "@/components/common/EmptyState";
import type { DirectoryEntry } from "@/schemas/workbench.schema";
import { FileListItem } from "./FileListItem";

/**
 * FileList component props
 */
export interface FileListProps {
  /**
   * Directory entries to display
   */
  entries: DirectoryEntry[];

  /**
   * Called when an entry is clicked
   */
  onEntryClick: (entry: DirectoryEntry) => void;

  /**
   * Currently selected file path for highlighting
   */
  selectedPath?: string;

  /**
   * Height of scrollable area
   */
  height?: number | string;
}

/**
 * FileList - Scrollable list of directory entries
 *
 * Renders a list of files and folders with virtualization support.
 * Handles empty states and selection highlighting.
 *
 * @example
 * ```tsx
 * <FileList
 *   entries={directoryEntries}
 *   onEntryClick={(entry) => console.log(entry)}
 *   selectedPath=".claude/README.md"
 *   height="100%"
 * />
 * ```
 */
export function FileList({ entries, onEntryClick, selectedPath, height }: FileListProps) {
  // Handle empty state
  if (entries.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <EmptyState title="No files found" description="This directory is empty or no files match the filter" />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, overflow: "auto", height }}>
      <List>
        {entries.map((entry) => (
          <FileListItem
            key={entry.path}
            entry={entry}
            onClick={() => onEntryClick(entry)}
            selected={selectedPath === entry.path}
          />
        ))}
      </List>
    </Box>
  );
}
