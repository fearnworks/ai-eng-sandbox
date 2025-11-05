import { describe, expect, it } from "vitest";
import { resolveRelativePath } from "@/lib/path-resolution";

describe("resolveRelativePath", () => {
  it("resolves simple sibling file paths", () => {
    expect(resolveRelativePath(".claude/refs/foo.md", "bar.md")).toBe(".claude/refs/bar.md");
  });

  it("resolves subdirectory paths", () => {
    expect(resolveRelativePath(".claude/refs/foo.md", "sub/bar.md")).toBe(".claude/refs/sub/bar.md");
  });

  it("resolves parent directory paths with ../", () => {
    expect(resolveRelativePath(".claude/refs/sub/foo.md", "../bar.md")).toBe(".claude/refs/bar.md");
  });

  it("resolves current directory paths with ./", () => {
    expect(resolveRelativePath(".claude/refs/foo.md", "./bar.md")).toBe(".claude/refs/bar.md");
  });

  it("resolves multiple parent traversals", () => {
    expect(resolveRelativePath(".claude/refs/a/b/c/foo.md", "../../../bar.md")).toBe(".claude/refs/bar.md");
  });

  it("passes through absolute .claude/ paths", () => {
    expect(resolveRelativePath(".claude/refs/foo.md", ".claude/other/bar.md")).toBe(".claude/other/bar.md");
  });

  it("passes through absolute specs/ paths", () => {
    expect(resolveRelativePath(".claude/refs/foo.md", "specs/doc.md")).toBe("specs/doc.md");
  });

  it("handles mixed relative and subdirectory paths", () => {
    expect(resolveRelativePath(".claude/refs/a/foo.md", "../b/bar.md")).toBe(".claude/refs/b/bar.md");
  });

  it("handles complex nested paths", () => {
    expect(resolveRelativePath(".claude/references/observability/arize/docker.md", "span-kinds.md")).toBe(
      ".claude/references/observability/arize/span-kinds.md"
    );
  });

  it("handles deep subdirectory paths", () => {
    expect(resolveRelativePath(".claude/refs/foo.md", "deep/nested/path/bar.md")).toBe(
      ".claude/refs/deep/nested/path/bar.md"
    );
  });

  it("handles path from root directory", () => {
    expect(resolveRelativePath(".claude/foo.md", "bar.md")).toBe(".claude/bar.md");
  });

  it("handles empty current directory", () => {
    expect(resolveRelativePath("foo.md", "bar.md")).toBe("bar.md");
  });

  it("resolves sibling directory paths correctly", () => {
    // This is the key test case for the bug fix
    expect(resolveRelativePath(".claude/references/observability/arize/docker.md", "arize/span-kinds.md")).toBe(
      ".claude/references/observability/arize/arize/span-kinds.md"
    );
  });

  it("resolves multiple ../ with subdirectory", () => {
    expect(
      resolveRelativePath(".claude/references/python/pydantic-ai/agents.md", "../../../observability/opentelemetry.md")
    ).toBe(".claude/observability/opentelemetry.md");
  });

  it("handles ./ with subdirectory", () => {
    expect(resolveRelativePath(".claude/refs/foo.md", "./sub/bar.md")).toBe(".claude/refs/sub/bar.md");
  });

  it("handles multiple consecutive ../ segments", () => {
    expect(resolveRelativePath(".claude/a/b/c/d/foo.md", "../../../../bar.md")).toBe(".claude/bar.md");
  });

  it("preserves file extension", () => {
    expect(resolveRelativePath(".claude/refs/foo.md", "bar.tsx")).toBe(".claude/refs/bar.tsx");
  });

  it("handles paths with no directory component", () => {
    expect(resolveRelativePath("foo.md", "specs/bar.md")).toBe("specs/bar.md");
  });
});
