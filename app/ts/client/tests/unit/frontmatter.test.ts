import { describe, expect, it } from "vitest";
import { stripFrontmatter } from "@/lib/frontmatter";

describe("stripFrontmatter", () => {
  it("strips valid YAML frontmatter from markdown", () => {
    const content = `---
title: Test Document
description: A test document
---
# Content Header

This is the actual content.`;

    const result = stripFrontmatter(content);

    expect(result).toBe(`# Content Header

This is the actual content.`);
    expect(result).not.toContain("title: Test Document");
    expect(result).not.toContain("---");
  });

  it("returns content unchanged when no frontmatter is present", () => {
    const content = `# Content Header

This is the actual content without frontmatter.`;

    const result = stripFrontmatter(content);

    expect(result).toBe(content);
  });

  it("handles malformed frontmatter gracefully", () => {
    const content = `---
title: Test
# Content without closing delimiter

This content should remain unchanged.`;

    const result = stripFrontmatter(content);

    // Malformed frontmatter should not be stripped
    expect(result).toBe(content);
  });

  it("handles empty content", () => {
    const content = "";

    const result = stripFrontmatter(content);

    expect(result).toBe("");
  });

  it("handles content with only frontmatter", () => {
    const content = `---
title: Test
description: Only frontmatter
---
`;

    const result = stripFrontmatter(content);

    expect(result).toBe("");
  });

  it("preserves content with --- in the middle", () => {
    const content = `# Header

Some content here

---

More content with separator`;

    const result = stripFrontmatter(content);

    // Should not strip anything as --- is not at the beginning
    expect(result).toBe(content);
  });

  it("handles frontmatter with complex YAML", () => {
    const content = `---
title: Complex Document
tags:
  - docker
  - kubernetes
sources:
  - name: Docs
    url: https://example.com
---
# Actual Content

Content body.`;

    const result = stripFrontmatter(content);

    expect(result).toBe(`# Actual Content

Content body.`);
    expect(result).not.toContain("title: Complex Document");
    expect(result).not.toContain("docker");
  });

  it("handles multiple newlines after frontmatter", () => {
    const content = `---
title: Test
---


# Content

Body text.`;

    const result = stripFrontmatter(content);

    expect(result).toBe(`

# Content

Body text.`);
  });

  it("handles frontmatter with special characters", () => {
    const content = `---
title: "Test: Document with special chars!"
description: "Line 1\nLine 2"
---
# Content`;

    const result = stripFrontmatter(content);

    expect(result).toBe("# Content");
    expect(result).not.toContain("Test: Document");
  });

  it("does not strip content if missing opening delimiter", () => {
    const content = `title: Test
---
# Content`;

    const result = stripFrontmatter(content);

    expect(result).toBe(content);
  });

  it("strips frontmatter at the very beginning only", () => {
    const content = `---
title: First
---
# Content

---
title: Second
---

More content`;

    const result = stripFrontmatter(content);

    // Only the first frontmatter block should be stripped
    expect(result).toBe(`# Content

---
title: Second
---

More content`);
  });
});
