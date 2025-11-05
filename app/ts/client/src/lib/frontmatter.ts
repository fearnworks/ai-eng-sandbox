/**
 * Strip YAML frontmatter from markdown content
 *
 * Removes the YAML frontmatter block (delimited by ---) from the beginning
 * of markdown content to prevent double-display when metadata is shown separately.
 *
 * @param content - The complete markdown content including frontmatter
 * @returns The markdown content with frontmatter removed
 *
 * @example
 * ```ts
 * const markdown = `---
 * title: Example
 * ---
 * # Content`;
 * const cleaned = stripFrontmatter(markdown);
 * // Returns: "# Content"
 * ```
 */
export function stripFrontmatter(content: string): string {
  if (!content) return content;

  // Match YAML frontmatter: starts with ---, contains content, ends with ---
  // Pattern: ^---\n (any content) \n---\n (rest of content)
  const frontmatterPattern = /^---\n[\s\S]*?\n---\n/;

  return content.replace(frontmatterPattern, "");
}
