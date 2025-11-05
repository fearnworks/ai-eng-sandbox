/**
 * Utility functions for formatting data display
 */

/**
 * Format file size in human-readable format
 *
 * @param bytes - File size in bytes
 * @returns Formatted string (e.g., "1.5 KB", "2.3 MB")
 *
 * @example
 * ```ts
 * formatFileSize(1024) // "1.0 KB"
 * formatFileSize(1536) // "1.5 KB"
 * formatFileSize(1048576) // "1.0 MB"
 * ```
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Format ISO date string to relative or absolute format
 *
 * @param isoString - ISO 8601 date string
 * @returns Formatted string (e.g., "Today", "2 days ago", "12/25/2024")
 *
 * @example
 * ```ts
 * formatDate("2024-01-15T10:30:00Z") // "Today" (if today)
 * formatDate("2024-01-14T10:30:00Z") // "Yesterday"
 * formatDate("2024-01-10T10:30:00Z") // "5 days ago"
 * formatDate("2023-12-25T10:30:00Z") // "12/25/2023"
 * ```
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString();
}
