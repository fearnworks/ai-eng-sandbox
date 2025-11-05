import * as z from "zod";
import { FileMetadataSchema } from "./search.schema";

/**
 * Directory entry schema
 *
 * Represents a file or directory in the workbench filesystem.
 */
export const DirectoryEntrySchema = z.object({
  name: z.string(),
  path: z.string(),
  type: z.enum(["file", "directory"]),
  size: z.number().nullable(),
  modified: z.string().datetime().nullable(),
});

export type DirectoryEntry = z.infer<typeof DirectoryEntrySchema>;

/**
 * Directory listing response schema
 *
 * Contains the current path and array of entries in that directory.
 */
export const DirectoryListingSchema = z.object({
  path: z.string(),
  entries: z.array(DirectoryEntrySchema),
});

export type DirectoryListing = z.infer<typeof DirectoryListingSchema>;

/**
 * File content response schema
 *
 * Contains file contents as text along with metadata.
 * For markdown files, may include parsed YAML frontmatter metadata.
 */
export const FileContentSchema = z.object({
  path: z.string(),
  content: z.string(),
  size: z.number(),
  mime_type: z.string(),
  metadata: FileMetadataSchema.nullable().optional(),
});

export type FileContent = z.infer<typeof FileContentSchema>;

/**
 * Workbench directory metadata schema
 *
 * Metadata for a top-level workbench directory (.claude or specs).
 */
export const WorkbenchDirectorySchema = z.object({
  name: z.string(),
  path: z.string(),
  file_count: z.number().optional(),
  total_size: z.number().optional(),
});

export type WorkbenchDirectory = z.infer<typeof WorkbenchDirectorySchema>;

/**
 * Workbench root response schema
 *
 * Lists available workbench directories with metadata.
 */
export const WorkbenchRootSchema = z.object({
  directories: z.array(WorkbenchDirectorySchema),
});

export type WorkbenchRoot = z.infer<typeof WorkbenchRootSchema>;
