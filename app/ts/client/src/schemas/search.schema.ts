import { z } from "zod";

/**
 * Base metadata schema shared by all document types
 *
 * Common fields present in reference, spec, and command metadata.
 */
const BaseMetadataSchema = z.object({
  /** Document title */
  title: z.string(),

  /** Brief description of content */
  description: z.string(),

  /** Searchable tags */
  tags: z.array(z.string()),

  /** Primary category */
  category: z.string(),

  /** Secondary category */
  subcategory: z.string(),

  /** Version number (semver format) */
  version: z.string(),

  /** Last updated date (ISO format YYYY-MM-DD) */
  last_updated: z.string(),
});

/**
 * Reference metadata schema matching backend ReferenceMetadata model
 *
 * Represents structured metadata extracted from YAML frontmatter in reference files.
 * All fields align with the METADATA-SPEC.md specification.
 *
 * @example
 * ```ts
 * const metadata: ReferenceMetadata = {
 *   title: "Docker Deployment Guide",
 *   description: "Complete guide for deploying with Docker",
 *   type: "deployment-guide",
 *   tags: ["docker", "deployment"],
 *   category: "infrastructure",
 *   subcategory: "containers",
 *   version: "1.0.0",
 *   last_updated: "2025-01-15",
 *   status: "stable",
 *   sources: [{ name: "Docker Docs", url: "https://docs.docker.com" }],
 *   related: [".claude/references/docker-compose.md"],
 *   author: "Engineering Team",
 *   contributors: ["Alice", "Bob"],
 * };
 * ```
 */
export const ReferenceMetadataSchema = BaseMetadataSchema.extend({
  /** Document type classification */
  type: z.enum([
    "model-spec",
    "api-reference",
    "config-reference",
    "deployment-guide",
    "standard-spec",
    "concept-guide",
    "pattern-reference",
    "tool-reference",
    "framework-guide",
    "integration-guide",
    "meta",
  ]),

  /** Document lifecycle status */
  status: z.enum(["draft", "review", "stable", "deprecated", "archived"]),

  /** External reference sources */
  sources: z.array(
    z.object({
      name: z.string(),
      url: z.string(),
    }),
  ),

  /** Related document paths */
  related: z.array(z.string()),

  /** Primary author */
  author: z.string(),

  /** Additional contributors */
  contributors: z.array(z.string()),
});

/**
 * Spec metadata schema matching backend SpecMetadata model
 *
 * Represents structured metadata extracted from specification documents (features, defects, chores).
 * All fields align with the SPEC-METADATA-SPEC.md specification.
 *
 * @example
 * ```ts
 * const metadata: SpecMetadata = {
 *   title: "Feature: Workbench Search",
 *   description: "Implement full-text search for workbench files",
 *   type: "feature-spec",
 *   tags: ["search", "workbench", "bm25"],
 *   category: "workbench",
 *   subcategory: "search",
 *   version: "1.0",
 *   last_updated: "2025-11-03",
 *   status: "completed",
 *   dependencies: ["workbench-files-api.md"],
 *   phases: 5,
 * };
 * ```
 */
export const SpecMetadataSchema = BaseMetadataSchema.extend({
  /** Spec document type */
  type: z.enum(["feature-spec", "defect-spec", "chore-spec", "spike-spec"]),

  /** Implementation status */
  status: z.enum(["draft", "ready", "in-progress", "completed", "archived"]),

  /** Relative paths to dependent specs or references */
  dependencies: z.array(z.string()).default([]),

  /** Number of implementation phases */
  phases: z.number().int().min(1).default(1),
});

/**
 * Command metadata schema matching backend CommandMetadata model
 *
 * Represents structured metadata extracted from Claude Code command files.
 * All fields align with the COMMAND-METADATA-SPEC.md specification.
 *
 * @example
 * ```ts
 * const metadata: CommandMetadata = {
 *   title: "Create Reference Documentation",
 *   description: "Research and create comprehensive reference docs",
 *   type: "command",
 *   tags: ["documentation", "research"],
 *   category: "documentation",
 *   subcategory: "creation",
 *   version: "1.0",
 *   last_updated: "2025-11-03",
 *   status: "stable",
 *   allowed_tools: ["Bash", "Read", "WebFetch", "Write"],
 *   requires_args: true,
 *   argument_hint: "[topic-name] [optional-urls]",
 *   usage_examples: ["/create-reference OpenTelemetry"],
 * };
 * ```
 */
export const CommandMetadataSchema = BaseMetadataSchema.extend({
  /** Always 'command' for command files */
  type: z.literal("command"),

  /** Command status */
  status: z.enum(["draft", "stable", "deprecated", "archived"]),

  /** List of allowed Claude Code tools */
  allowed_tools: z.array(z.string()).default([]),

  /** Whether command requires arguments */
  requires_args: z.boolean().default(false),

  /** Hint for required arguments */
  argument_hint: z.string().nullable().optional(),

  /** Example command invocations */
  usage_examples: z.array(z.string()).default([]),
});

/**
 * File metadata discriminated union
 *
 * Union of all metadata types (Reference, Spec, Command).
 * Use the 'type' field to determine which metadata schema to use.
 */
export const FileMetadataSchema = z.discriminatedUnion("type", [
  ReferenceMetadataSchema,
  SpecMetadataSchema,
  CommandMetadataSchema,
]);

/**
 * Search match position schema
 *
 * Represents the location and context of a search term match within a file.
 * Used for highlighting search results in the UI.
 *
 * @example
 * ```ts
 * const match: SearchMatch = {
 *   line: 42,
 *   column: 15,
 *   length: 6,
 *   context: "Deploy using docker compose up -d",
 * };
 * ```
 */
export const SearchMatchSchema = z.object({
  /** Line number (1-indexed) */
  line: z.number(),

  /** Column number (0-indexed) */
  column: z.number(),

  /** Length of matched text */
  length: z.number(),

  /** Surrounding context text */
  context: z.string(),
});

/**
 * Individual search result schema
 *
 * Represents a single file or directory matching the search query.
 * Includes relevance score, snippet, metadata, and match positions.
 *
 * @example
 * ```ts
 * const result: SearchResult = {
 *   path: ".claude/references/docker.md",
 *   name: "docker.md",
 *   type: "file",
 *   score: 0.95,
 *   snippet: "...docker compose up -d...",
 *   metadata: { title: "Docker Guide", ... },
 *   matches: [{ line: 42, column: 15, length: 6, context: "..." }],
 * };
 * ```
 */
export const SearchResultSchema = z.object({
  /** Full path relative to workbench root */
  path: z.string(),

  /** File or directory name */
  name: z.string(),

  /** Entry type */
  type: z.enum(["file", "directory"]),

  /** Relevance score (0.0 to 1.0) */
  score: z.number(),

  /** Text snippet with match context */
  snippet: z.string().nullable(),

  /** Parsed YAML frontmatter metadata (if present) */
  metadata: FileMetadataSchema.nullable(),

  /** All match positions in file */
  matches: z.array(SearchMatchSchema),
});

/**
 * Search API response schema
 *
 * Complete response from the search endpoint including query info,
 * results, performance metrics, and pagination state.
 *
 * @example
 * ```ts
 * const response: SearchResponse = {
 *   query: "docker",
 *   filters: { tag: "deployment" },
 *   total: 15,
 *   results: [...],
 *   took_ms: 12.5,
 *   has_more: true,
 * };
 * ```
 */
export const SearchResponseSchema = z.object({
  /** Original query string */
  query: z.string(),

  /** Applied filters */
  filters: z.record(z.string(), z.unknown()),

  /** Total matching results */
  total: z.number(),

  /** Array of search results */
  results: z.array(SearchResultSchema),

  /** Search execution time in milliseconds */
  took_ms: z.number(),

  /** Whether more results are available */
  has_more: z.boolean(),
});

/**
 * Search query parameters schema
 *
 * Validates request parameters for the search API endpoint.
 * Supports full-text search with metadata filtering and pagination.
 *
 * @example
 * ```ts
 * const query: WorkbenchSearchQuery = {
 *   q: "docker deployment",
 *   tag: "infrastructure",
 *   category: "deployment",
 *   status: "stable",
 *   limit: 20,
 *   offset: 0,
 * };
 * ```
 */
export const WorkbenchSearchQuerySchema = z.object({
  /** Search query string (required, min 1 character) */
  q: z.string().min(1),

  /** Filter by path prefix */
  path: z.string().optional(),

  /** Filter by tag */
  tag: z.string().optional(),

  /** Filter by category */
  category: z.string().optional(),

  /** Filter by document status */
  status: z.enum(["draft", "review", "stable", "deprecated", "archived"]).optional(),

  /** Filter by file type/extension */
  file_type: z.string().optional(),

  /** Results per page (1-100, default 20) */
  limit: z.number().int().min(1).max(100).default(20).optional(),

  /** Results offset for pagination (default 0) */
  offset: z.number().int().min(0).default(0).optional(),
});

/**
 * TypeScript types inferred from Zod schemas
 */
export type ReferenceMetadata = z.infer<typeof ReferenceMetadataSchema>;
export type SpecMetadata = z.infer<typeof SpecMetadataSchema>;
export type CommandMetadata = z.infer<typeof CommandMetadataSchema>;
export type FileMetadata = z.infer<typeof FileMetadataSchema>;
export type SearchMatch = z.infer<typeof SearchMatchSchema>;
export type SearchResult = z.infer<typeof SearchResultSchema>;
export type SearchResponse = z.infer<typeof SearchResponseSchema>;
export type WorkbenchSearchQuery = z.infer<typeof WorkbenchSearchQuerySchema>;
