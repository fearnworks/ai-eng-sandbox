/**
 * Resolve a relative path to an absolute path based on the current file's directory
 *
 * @example
 * resolveRelativePath(".claude/refs/claude/mcp.md", "slash-commands.md")
 * // Returns: ".claude/refs/claude/slash-commands.md"
 *
 * resolveRelativePath(".claude/refs/ts/tanstack/query/overview.md", "../../router/overview.md")
 * // Returns: ".claude/refs/ts/tanstack/router/overview.md"
 *
 * resolveRelativePath(".claude/refs/claude/mcp.md", ".claude/other/file.md")
 * // Returns: ".claude/other/file.md" (already absolute)
 */
export function resolveRelativePath(currentFilePath: string, relativePath: string): string {
  // Check if path is already absolute (starts with allowed root directories)
  if (relativePath.startsWith(".claude/") || relativePath.startsWith("specs/")) {
    return relativePath;
  }

  // Get current file's directory
  const currentDir = currentFilePath.split("/").slice(0, -1).join("/");

  // If relative path starts with ../ or ./, process segment by segment
  if (relativePath.startsWith("../") || relativePath.startsWith("./")) {
    const pathSegments = currentDir.split("/").filter(Boolean);
    const relativeSegments = relativePath.split("/");

    for (const segment of relativeSegments) {
      if (segment === "..") {
        pathSegments.pop(); // Go up one directory
      } else if (segment !== ".") {
        pathSegments.push(segment); // Add to path
      }
    }

    return pathSegments.join("/");
  }

  // Otherwise, treat as path relative to current directory
  return currentDir ? `${currentDir}/${relativePath}` : relativePath;
}
