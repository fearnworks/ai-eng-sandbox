import * as z from "zod";

/**
 * Search parameter schema for workbench routes
 *
 * Defines validation for URL search parameters used in workbench navigation.
 * Supports optional file selection and view mode configuration.
 *
 * @example
 * ```
 * // URL: /workbench/.claude?file=README.md
 * // Parsed: { file: 'README.md', view: 'rendered' }
 *
 * // URL: /workbench/.claude?file=README.md&view=raw
 * // Parsed: { file: 'README.md', view: 'raw' }
 *
 * // URL: /workbench/specs
 * // Parsed: { file: undefined, view: 'rendered' }
 * ```
 */
export const WorkbenchSearchSchema = z.object({
  /**
   * Optional path to selected file
   *
   * When present, indicates which file should be displayed in the viewer.
   * Path should be relative to workbench root (e.g., '.claude/README.md')
   */
  file: z.string().optional(),

  /**
   * View mode for file display
   *
   * Controls how file content is rendered:
   * - 'rendered': Display markdown files with formatting (default)
   * - 'raw': Show raw file content as plain text
   *
   * For markdown files (.md, .markdown), defaults to 'rendered'.
   * Non-markdown files always display as raw text.
   */
  view: z.enum(["raw", "rendered"]).optional(),

  /**
   * Search query string (Phase 3)
   *
   * When present, triggers search functionality in the workbench.
   * Used for integrating search into the file browser toolbar.
   */
  q: z.string().optional(),
});

/**
 * TypeScript type inferred from WorkbenchSearchSchema
 */
export type WorkbenchSearch = z.infer<typeof WorkbenchSearchSchema>;
