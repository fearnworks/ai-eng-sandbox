import { InsertDriveFile as FileIcon, Folder as FolderIcon } from "@mui/icons-material";
import { ListItemButton, ListItemIcon, ListItemText } from "@mui/material";
import { formatDate, formatFileSize } from "@/lib/formatUtils";
import type { DirectoryEntry } from "@/schemas/workbench.schema";

/**
 * FileListItem component props
 */
export interface FileListItemProps {
  /**
   * Directory entry to display
   */
  entry: DirectoryEntry;

  /**
   * Called when entry is clicked
   */
  onClick: () => void;

  /**
   * Whether entry is currently selected
   */
  selected?: boolean;
}

/**
 * FileListItem - Single file/folder entry with icon, name, and metadata
 *
 * Displays a file or directory entry with appropriate icon, name, file size,
 * and modification date. Handles click events for navigation or selection.
 *
 * @example
 * ```tsx
 * <FileListItem
 *   entry={{ name: "README.md", path: ".claude/README.md", type: "file", size: 1024, modified: "2024-01-15T10:30:00Z" }}
 *   onClick={() => console.log("clicked")}
 *   selected={true}
 * />
 * ```
 */
export function FileListItem({ entry, onClick, selected = false }: FileListItemProps) {
  // Format secondary text based on entry type
  const secondaryText =
    entry.type === "file" && entry.size
      ? `${formatFileSize(entry.size)}${entry.modified ? ` • ${formatDate(entry.modified)}` : ""}`
      : entry.modified
        ? formatDate(entry.modified)
        : undefined;

  return (
    <ListItemButton onClick={onClick} selected={selected}>
      <ListItemIcon>{entry.type === "directory" ? <FolderIcon color="primary" /> : <FileIcon />}</ListItemIcon>
      <ListItemText
        primary={entry.name}
        secondary={secondaryText}
        primaryTypographyProps={{
          fontWeight: entry.type === "directory" ? 500 : 400,
        }}
      />
    </ListItemButton>
  );
}
