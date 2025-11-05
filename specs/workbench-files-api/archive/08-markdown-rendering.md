---
title: "Feature: Markdown Rendering with Toggle in File Viewer"
description: "Enabled rendered markdown previews with syntax highlighting and URL-controlled raw toggle inside the workbench file viewer."
type: "feature-spec"
tags: ["workbench", "markdown", "react", "react-markdown", "syntax-highlighting", "frontend"]
category: "workbench"
subcategory: "frontend"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/workbench-files-api/archive/05-frontend-ui-components.md"
  - "specs/workbench-files-api/archive/07-route-params-navigation.md"
phases: 1
---
# Feature: Markdown Rendering with Toggle in File Viewer

## Feature Description

Add markdown rendering capabilities to the workbench file viewer, allowing users to view `.md` files in rendered format with proper formatting, headings, lists, code blocks, and links. Users can toggle between rendered markdown view and raw text view using a URL search parameter (`view` param). The feature will detect markdown files by their extension and MIME type, automatically defaulting to rendered view for `.md` files while allowing users to switch to raw view when needed.

This enhancement transforms the file viewer from a simple text display into a rich documentation browser, making it easier to read project specifications, references, and README files stored in `.claude/` and `specs/` directories.

## User Story

As a developer or AI agent
I want to view markdown files with proper formatting and rendering
So that I can read documentation, specifications, and references more easily without manually parsing markdown syntax

## Problem Statement

The current FileViewer component displays all files as raw text in a monospace code block, which makes reading markdown files difficult:

1. **Poor Readability**: Headers, lists, and formatting are shown as raw markdown syntax (`#`, `*`, `**`, etc.)
2. **No Visual Hierarchy**: Cannot distinguish between headings, paragraphs, and code blocks at a glance
3. **Broken Links**: Relative links in markdown are displayed as text, not clickable
4. **Code Blocks Lack Syntax Highlighting**: Code examples are just plain text
5. **Tables Render Poorly**: Markdown tables show pipe characters instead of formatted tables
6. **No Rich Content**: Cannot view images or other embedded content in markdown

Given that the workbench serves primarily markdown documentation files (`.claude/references/`, `specs/`, `README.md` files), this significantly degrades the user experience.

## Solution Statement

Integrate a React markdown rendering library (react-markdown) to display markdown files with proper formatting. The solution will:

1. **Add `view` Search Parameter**: Extend `WorkbenchSearchSchema` with optional `view: 'raw' | 'rendered'` parameter
2. **Auto-detect Markdown Files**: Use file extension (`.md`, `.markdown`) and MIME type to identify markdown content
3. **Default to Rendered View**: Show rendered markdown by default for `.md` files
4. **Provide Toggle Button**: Add UI control in FileViewer header to switch between `raw` and `rendered` views
5. **Preserve Raw View Option**: Allow users to view markdown source when needed (for debugging, copying, etc.)
6. **Support Code Syntax Highlighting**: Use syntax highlighter for code blocks within markdown
7. **Maintain URL State**: View preference stored in search params for bookmarkability and sharing

**Technology Stack**:
- `react-markdown` v10.1.0 - Markdown rendering component (popular, well-maintained, secure)
- `remark-gfm` v4.0.1 - GitHub Flavored Markdown support (tables, strikethrough, task lists)
- `rehype-highlight` - Syntax highlighting for code blocks (or `rehype-prism`)
- Material-UI integration for consistent styling with existing design

**Reference Documentation**:
For comprehensive implementation details, security best practices, and integration patterns, see:
- [react-markdown Reference](../.claude/references/ts/react/react-markdown/react-markdown-reference.md) - Complete API reference, security, performance, TypeScript
- [remark-gfm Reference](../.claude/references/ts/react/react-markdown/remark-gfm-reference.md) - GFM features, configuration, troubleshooting
- [Integration Guide](../.claude/references/ts/react/react-markdown/integration-guide.md) - Patterns, best practices, common use cases

## Relevant Files

### Files to Modify

- **`app/ts/client/src/schemas/workbench-search.schema.ts`** (lines 1-32)
  - Currently: Only has `file` parameter
  - Update: Add `view` parameter with Zod enum validation for 'raw' | 'rendered'
  - Rationale: Search param schema defines URL state contract

- **`app/ts/client/src/components/data/FileViewer.tsx`** (lines 1-126)
  - Currently: Displays all content as raw text in `<pre><code>` block
  - Update: Add markdown rendering logic, toggle button, conditional rendering
  - Add: Import react-markdown, remark/rehype plugins, MUI Toggle components
  - Rationale: Core component that renders file content

- **`app/ts/client/src/pages/WorkbenchBrowserPage.tsx`** (lines 1-78)
  - Currently: Passes only `path` prop to FileViewer
  - Update: Read `view` from search params, pass to FileViewer
  - Rationale: Page orchestrates component state from URL

- **`app/ts/client/src/routes/workbench/$.tsx`** (lines 1-44)
  - Currently: Validates search params with WorkbenchSearchSchema
  - Update: No code changes needed (schema update is automatic)
  - Rationale: Route already uses the schema that we're extending

- **`app/ts/client/package.json`**
  - Add dependencies: `react-markdown`, `remark-gfm`, `rehype-highlight`
  - Rationale: New libraries required for markdown rendering

- **`app/ts/client/tests/unit/components/FileViewer.test.tsx`**
  - Currently: Tests raw text rendering
  - Update: Add tests for markdown rendering, toggle functionality, view modes
  - Rationale: Maintain test coverage for new features

### New Files

- **`app/ts/client/src/components/data/MarkdownViewer.tsx`**
  - Purpose: Dedicated component for rendering markdown content
  - Contents: react-markdown configuration, remark/rehype plugins, custom renderers
  - Rationale: Separation of concerns - keep FileViewer orchestrating, MarkdownViewer rendering

- **`app/ts/client/src/styles/markdown.css`** (optional)
  - Purpose: Custom CSS for markdown content styling
  - Contents: Typography styles, code block themes, table formatting
  - Rationale: Override/supplement default markdown styles for Material-UI theme consistency

- **`app/ts/client/tests/unit/components/MarkdownViewer.test.tsx`**
  - Purpose: Unit tests for markdown rendering component
  - Contents: Tests for headings, lists, code blocks, tables, links
  - Rationale: Test rendering logic in isolation

## Implementation Plan

### Phase 1: Foundation - Dependencies and Schema

**Goal**: Install markdown rendering libraries and extend search parameter schema

1. Add npm dependencies for markdown rendering ecosystem
2. Update `WorkbenchSearchSchema` to include `view` parameter
3. Verify type safety with TypeScript compilation
4. Document new search parameter in JSDoc comments

**Deliverables**:
- Dependencies installed in `package.json`
- `view` parameter added to search schema with Zod enum validation
- Type checking passes

### Phase 2: Core Implementation - Markdown Rendering Component

**Goal**: Build reusable MarkdownViewer component with syntax highlighting

1. Create `MarkdownViewer.tsx` component
2. Configure react-markdown with remark-gfm and rehype-highlight plugins
3. Implement custom renderers for code blocks, links, and headings
4. Apply Material-UI theme integration (colors, typography)
5. Handle edge cases (empty content, invalid markdown, XSS protection)

**Deliverables**:
- MarkdownViewer component renders markdown correctly
- Code syntax highlighting works
- GitHub Flavored Markdown features supported (tables, task lists)
- Component matches Material-UI design system

### Phase 3: Integration - Toggle and View Modes

**Goal**: Integrate markdown viewer into FileViewer with toggle functionality

1. Detect markdown files in FileViewer (by extension and MIME type)
2. Add view mode toggle button in FileViewer header
3. Implement conditional rendering (raw vs rendered)
4. Update navigation to use `view` search parameter
5. Set intelligent defaults (rendered for .md, raw for others)
6. Ensure copy functionality works in both modes

**Deliverables**:
- Toggle button appears for markdown files
- URL updates when toggling views (`?view=raw` or `?view=rendered`)
- Both views display correctly
- State persists in URL

## Step by Step Tasks

### 1. Install Markdown Rendering Dependencies

- Run `cd app/ts/client && pnpm add react-markdown remark-gfm rehype-highlight`
- Verify installation in `package.json`
- Check for any peer dependency warnings
- Update lockfile (`pnpm-lock.yaml`)

**Rationale**: react-markdown is the standard React markdown renderer, remark-gfm adds GitHub Flavored Markdown support (tables, strikethrough, task lists), rehype-highlight provides syntax highlighting for code blocks.

### 2. Extend Search Parameter Schema

- Open `src/schemas/workbench-search.schema.ts`
- Add `view` field with Zod enum: `z.enum(['raw', 'rendered']).optional()`
- Set default to `'rendered'` for convenience
- Update JSDoc comments to document new parameter
- Update TypeScript type export

**Example**:
```typescript
export const WorkbenchSearchSchema = z.object({
  file: z.string().optional(),
  view: z.enum(['raw', 'rendered']).optional().default('rendered'),
});
```

### 3. Create MarkdownViewer Component

- Create `src/components/data/MarkdownViewer.tsx`
- Import react-markdown, remark-gfm, rehype-highlight
- Define `MarkdownViewerProps` interface with `content: string`, `theme?: 'light' | 'dark'`
- Configure react-markdown with plugins
- Create custom renderers for code, links, headings
- Apply Material-UI Box wrapper for styling
- Export component

**Implementation Reference**: See [Integration Guide - Basic Integration](../.claude/references/ts/react/react-markdown/integration-guide.md#basic-integration) for complete setup patterns.

**Custom Renderers**:
For comprehensive examples of customizing all markdown elements, see:
- [Customizing GFM Elements](../.claude/references/ts/react/react-markdown/integration-guide.md#customizing-gfm-elements)
- [Custom Components in react-markdown](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#custom-components)

```typescript
components={{
  code: ({ node, inline, className, children, ...props }) => {
    // See Integration Guide - Syntax Highlighting for complete implementation
    // https://claude.com/.claude/references/ts/react/react-markdown/integration-guide.md#syntax-highlighting
  },
  a: ({ href, children }) => {
    // Custom link renderer (handle relative links)
    // See react-markdown Reference for security patterns
  },
  h1: ({ children }) => <Typography variant="h3">{children}</Typography>,
  // ... more custom renderers (see Integration Guide for all GFM elements)
}}
```

### 4. Update FileViewer to Support View Modes

- Import MarkdownViewer component
- Import ToggleButtonGroup, ToggleButton from MUI
- Add `view` prop to FileViewerProps interface: `view?: 'raw' | 'rendered'`
- Detect if file is markdown: `const isMarkdown = path.endsWith('.md') || path.endsWith('.markdown') || data.mime_type.includes('markdown')`
- Add toggle button in header (only show for markdown files)
- Implement toggle handler that updates URL search params
- Conditionally render MarkdownViewer or raw `<pre><code>` based on view mode

**Toggle Button Implementation**:
```typescript
const handleViewChange = (newView: 'raw' | 'rendered') => {
  navigate({ search: (prev) => ({ ...prev, view: newView }) });
};

// In header:
{isMarkdown && (
  <ToggleButtonGroup value={view} exclusive onChange={(e, v) => handleViewChange(v)}>
    <ToggleButton value="rendered">Preview</ToggleButton>
    <ToggleButton value="raw">Raw</ToggleButton>
  </ToggleButtonGroup>
)}
```

### 5. Update WorkbenchBrowserPage to Pass View Parameter

- Read `view` from search params: `const { file, view } = Route.useSearch()`
- Pass `view` prop to FileViewer component: `<FileViewer path={selectedFile} view={view} />`
- Ensure proper default handling (rendered for .md files, raw otherwise)

### 6. Style Markdown Content for Material-UI Theme

- Create custom styles for markdown content within MarkdownViewer
- Match Material-UI typography scale (h1-h6, body, code)
- Apply theme colors (primary, text.primary, background, etc.)
- Style code blocks with appropriate background colors
- Format tables with borders and padding
- Add spacing for lists and paragraphs

**Styling Approach**:
```typescript
<Box
  sx={{
    '& h1': { ...theme.typography.h3, mt: 3, mb: 2 },
    '& h2': { ...theme.typography.h4, mt: 2, mb: 1 },
    '& code': { backgroundColor: 'grey.100', px: 0.5, borderRadius: 0.5 },
    '& pre': { backgroundColor: 'grey.900', color: 'grey.100', p: 2 },
    // ... more styles
  }}
>
  <ReactMarkdown>{content}</ReactMarkdown>
</Box>
```

### 7. Handle Edge Cases and Security

- **Empty Content**: Show empty state message instead of crashing
- **Invalid Markdown**: react-markdown handles gracefully, but test edge cases
- **XSS Protection**: react-markdown sanitizes by default (see [Security Reference](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#security))
- **Large Files**: Consider adding warning for very large markdown files (>1MB)
- **Broken Links**: Handle relative links appropriately (don't navigate away)
- **Images**: Decide how to handle embedded images (block? allow with constraints?)

**Security Configuration**:
For comprehensive security patterns including URL validation, element whitelisting, and XSS prevention, see the [Security Best Practices](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#security) section.

```typescript
// Basic security configuration (see reference docs for complete patterns)
<ReactMarkdown
  remarkPlugins={[remarkGfm]}
  rehypePlugins={[rehypeHighlight]}
  skipHtml={true}  // Ignore HTML in markdown for untrusted content
  urlTransform={(url) => {
    // Only allow HTTPS and relative URLs (see reference for advanced patterns)
    if (url.startsWith('https://') || url.startsWith('/')) {
      return url;
    }
    return null;  // Block all other URLs including javascript:
  }}
  components={{
    a: ({href, children}) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"  // Security: prevent window.opener access
      >
        {children}
      </a>
    )
  }}
>
  {content}
</ReactMarkdown>
```

**Additional Security Resources**:
- [react-markdown Security Section](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#security)
- [Integration Guide Security Patterns](../.claude/references/ts/react/react-markdown/integration-guide.md#security-best-practices)

### 8. Create Unit Tests for MarkdownViewer

- Create `tests/unit/components/MarkdownViewer.test.tsx`
- Test: Renders headings correctly (h1-h6)
- Test: Renders lists (ordered, unordered, nested)
- Test: Renders code blocks with syntax highlighting
- Test: Renders inline code
- Test: Renders tables (GFM)
- Test: Renders links
- Test: Sanitizes dangerous content (XSS)
- Test: Handles empty content gracefully

**Example Test**:
```typescript
test('renders headings with correct typography', () => {
  render(<MarkdownViewer content="# Heading 1\n## Heading 2" />);
  expect(screen.getByText('Heading 1')).toHaveStyle({ ...theme.typography.h3 });
  expect(screen.getByText('Heading 2')).toHaveStyle({ ...theme.typography.h4 });
});
```

### 9. Update FileViewer Tests for View Modes

- Open `tests/unit/components/FileViewer.test.tsx`
- Add test: Toggle button appears for markdown files
- Add test: Toggle button hidden for non-markdown files
- Add test: Clicking toggle updates view parameter
- Add test: Raw view shows pre/code block
- Add test: Rendered view shows MarkdownViewer
- Add test: View parameter defaults correctly
- Mock `useNavigate` to test navigation updates

### 10. Update Integration Tests

- Create or update integration test for workbench
- Test: Loading markdown file defaults to rendered view
- Test: URL with `?view=raw` shows raw content
- Test: URL with `?view=rendered` shows rendered content
- Test: Toggling view updates URL and display
- Test: Non-markdown files don't show toggle
- Test: Refresh with view parameter persists state

### 11. Add E2E Tests for Markdown Rendering

- Open or create `e2e/workbench-markdown.spec.ts`
- Test: Navigate to markdown file, see rendered view
- Test: Click "Raw" button, see source
- Test: Click "Preview" button, see rendered
- Test: URL updates with view parameter
- Test: Refresh page maintains view state
- Test: Markdown features render (headings, lists, code, tables)
- Test: Copy button works in both modes

**Example E2E Test**:
```typescript
test('toggles between rendered and raw markdown views', async ({ page }) => {
  await page.goto('/workbench/.claude?file=README.md');

  // Should show rendered view by default
  await expect(page.locator('h1')).toContainText('AgentEnv');

  // Click raw button
  await page.click('text=Raw');
  await expect(page).toHaveURL(/view=raw/);
  await expect(page.locator('pre code')).toContainText('# AgentEnv');

  // Click preview button
  await page.click('text=Preview');
  await expect(page).toHaveURL(/view=rendered/);
  await expect(page.locator('h1')).toContainText('AgentEnv');
});
```

### 12. Run Validation Commands

Execute all validation commands to ensure zero regressions and feature works correctly:

```bash
# Frontend type checking
cd app/ts/client && pnpm type-check

# Frontend unit tests
cd app/ts/client && pnpm test:run

# Frontend linting
cd app/ts/client && pnpm lint src/

# Backend tests (verify no regression)
cd app/py/agentenv-api && uv run pytest -v

# Full stack manual test
docker compose up -d
# Test scenarios:
# 1. Navigate to /workbench/.claude?file=README.md
# 2. Verify rendered view shows formatted markdown
# 3. Click "Raw" button, verify source shown
# 4. Click "Preview" button, verify rendered again
# 5. Test with various markdown files (specs/, references/)
# 6. Verify code blocks have syntax highlighting
# 7. Verify tables render properly
# 8. Verify copy button works in both modes
```

## Testing Strategy

### Unit Tests

**MarkdownViewer Component**:
- Renders basic markdown elements (headings, paragraphs, lists)
- Renders GFM features (tables, strikethrough, task lists)
- Syntax highlights code blocks correctly
- Sanitizes dangerous HTML/JavaScript
- Applies custom component renderers (MUI Typography for headings)
- Handles empty content gracefully
- Handles invalid markdown gracefully

**FileViewer Component**:
- Shows toggle button for markdown files only
- Hides toggle button for non-markdown files (`.txt`, `.py`, `.json`)
- Defaults to rendered view for `.md` files
- Defaults to raw view for non-markdown files
- Updates URL when toggling view modes
- Renders MarkdownViewer when `view=rendered`
- Renders raw pre/code block when `view=raw`
- Copy button works in both view modes

### Integration Tests

**Route and State Management**:
- Search parameter `view` is validated by schema
- Invalid view values are rejected (not 'raw' or 'rendered')
- Default value applies when parameter absent
- View preference persists across navigation
- URL reflects current view state

**Component Integration**:
- WorkbenchBrowserPage reads view from URL
- FileViewer receives and respects view prop
- Toggle updates propagate through component tree
- State synchronization between URL and UI

### Edge Cases

1. **Empty Markdown File**: Should show empty state, not crash
2. **Very Large Markdown**: Test with 10MB+ file, consider warnings
3. **Malformed Markdown**: Invalid syntax should render gracefully
4. **XSS Attempts**: Test javascript: links, <script> tags, event handlers
5. **Special Characters**: Test unicode, emojis, non-ASCII characters
6. **Code Block Languages**: Test various language identifiers (```python, ```typescript, etc.)
7. **Nested Lists**: Deep nesting (5+ levels) should render correctly
8. **Mixed Content**: Markdown with HTML should be sanitized
9. **Relative Links**: Internal links like `[link](../other.md)` should work or be disabled
10. **Image Tags**: Decide behavior (show, hide, error)
11. **Table Edge Cases**: Empty cells, multi-line cells, alignment
12. **Switching Files**: Changing file while in specific view mode
13. **Direct URL Navigation**: Navigate directly to `?file=x.md&view=raw`
14. **Non-markdown with View Param**: What if user manually adds `?view=rendered` to `.py` file?

## Performance Considerations

For large markdown files or frequently changing content (e.g., live editing), implement performance optimizations:

### Memoization
Use React.memo to prevent unnecessary re-renders:
```typescript
const MemoizedMarkdown = React.memo(
  ({ content }: { content: string }) => (
    <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
  ),
  (prevProps, nextProps) => prevProps.content === nextProps.content
);
```

### Virtualization
For very large documents (>10MB), consider virtualization to render only visible content. See [Performance Optimization](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#performance-optimization) for implementation details.

### Plugin Selection
Only load plugins you need. Each plugin adds parsing overhead:
- Essential: `remark-gfm` for GFM support
- Optional: `rehype-highlight` for syntax highlighting (adds ~80KB)
- Consider lazy loading syntax highlighting for code-heavy documents

**Performance Resources**:
- [react-markdown Performance Guide](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#performance-optimization)
- [Integration Guide Performance Section](../.claude/references/ts/react/react-markdown/integration-guide.md#performance-optimization)

## Acceptance Criteria

1. ✅ **Markdown Rendering Works**:
   - Headings (h1-h6) render with proper hierarchy
   - Lists (ordered, unordered, nested) display correctly
   - Code blocks have syntax highlighting
   - Tables render with proper formatting (GFM)
   - Links are clickable and styled

2. ✅ **Toggle Functionality Works**:
   - Toggle button appears only for markdown files (`.md`, `.markdown`)
   - "Preview" button shows rendered markdown
   - "Raw" button shows source text
   - Button state reflects current view mode

3. ✅ **URL State Management Works**:
   - Toggling view updates URL search params (`?view=raw` or `?view=rendered`)
   - Direct navigation to URL with view param works
   - Refreshing page maintains view state
   - Bookmarking URL preserves view preference

4. ✅ **Defaults Are Sensible**:
   - Markdown files default to rendered view
   - Non-markdown files show raw text (no toggle)
   - Missing view parameter defaults to rendered for .md files

5. ✅ **Security Is Maintained**:
   - XSS attempts are blocked (no script execution)
   - Dangerous HTML is sanitized
   - Links are safe (no javascript: protocol)

6. ✅ **Styling Is Consistent**:
   - Markdown content matches Material-UI theme
   - Typography scales correctly (h1-h6, body, code)
   - Colors respect theme (light/dark mode if implemented)
   - Code blocks have appropriate background/foreground colors

7. ✅ **Copy Functionality Works**:
   - Copy button works in rendered view (copies rendered text or source?)
   - Copy button works in raw view (copies source)

8. ✅ **Tests Pass**:
   - All unit tests pass
   - All integration tests pass
   - All E2E tests pass
   - Zero regressions in existing tests

9. ✅ **Performance Is Acceptable**:
   - Large markdown files (1MB+) render within 2 seconds
   - Toggling between views is instant (<100ms)
   - No memory leaks when switching files/views repeatedly

## Validation Commands

Execute every command to validate the feature works correctly with zero regressions:

```bash
# === Frontend Validation ===

# Install dependencies
cd app/ts/client && pnpm install

# Type checking (must pass with zero errors)
cd app/ts/client && pnpm type-check

# Unit tests (all must pass)
cd app/ts/client && pnpm test:run tests/unit/components/MarkdownViewer.test.tsx
cd app/ts/client && pnpm test:run tests/unit/components/FileViewer.test.tsx

# Integration tests
cd app/ts/client && pnpm test:run tests/integration/workbench.test.ts

# E2E tests
cd app/ts/client && pnpm test:browser:e2e:run e2e/workbench-markdown.spec.ts

# Linting (must pass clean)
cd app/ts/client && pnpm lint src/

# Format check
cd app/ts/client && pnpm biome check src/

# === Backend Validation (Zero Regressions) ===

# All backend tests must still pass (no changes expected)
cd app/py/agentenv-api && uv run pytest -v

# Type checking must pass
cd app/py/agentenv-api && uv run mypy src/

# === Manual Validation ===

# Start full stack
docker compose up -d

# Test scenarios in browser:
# 1. Navigate to http://localhost:5173/workbench/.claude?file=README.md
#    - Verify markdown is rendered (not raw text)
#    - Verify headings are styled
#    - Verify lists are formatted
# 2. Click "Raw" toggle button
#    - Verify URL changes to ?view=raw
#    - Verify raw markdown source is shown in monospace
# 3. Click "Preview" toggle button
#    - Verify URL changes to ?view=rendered (or removes param)
#    - Verify rendered markdown is shown again
# 4. Navigate to a reference file: ?file=.claude/references/ts/react/react-19.md
#    - Verify complex markdown renders correctly
#    - Verify code blocks have syntax highlighting
#    - Verify tables render properly
# 5. Navigate to non-markdown file: ?file=.claude/commands/implement.md (if has code)
#    - Test with a Python file or JSON file
#    - Verify toggle button doesn't appear
#    - Verify raw text is shown
# 6. Test direct URL navigation:
#    - Visit /workbench/.claude?file=README.md&view=raw
#    - Verify raw view loads directly
# 7. Test refresh:
#    - Toggle to raw view
#    - Refresh page (F5)
#    - Verify raw view persists
# 8. Test copy button:
#    - In rendered view, click copy
#    - Paste into text editor
#    - Verify content is copied
#    - Switch to raw view, click copy
#    - Verify source markdown is copied
# 9. Test with large file:
#    - Navigate to largest markdown file in project
#    - Verify it renders without crashing
#    - Check performance (should be <2s)
# 10. Test edge cases:
#    - Empty markdown file
#    - Markdown with code blocks in multiple languages
#    - Markdown with tables
#    - Markdown with task lists [ ] [x]

# === Performance Validation ===

# Check React DevTools Profiler
# - Rendering markdown should not cause excessive re-renders
# - Toggle should update only FileViewer component

# Check Network tab
# - No additional API calls when toggling views
# - File content fetched only once

# === Accessibility Validation ===

# Run axe DevTools or Lighthouse
# - Toggle button should have proper ARIA labels
# - Keyboard navigation should work (Tab, Space to toggle)
# - Screen reader should announce view mode changes
```

## Notes

### Library Choice: react-markdown v10.1.0

**Why react-markdown?**
- Most popular React markdown library (14M+ weekly downloads)
- Actively maintained by unified.js team
- Secure by default (sanitizes HTML, prevents XSS)
- Extensible via remark/rehype plugins
- Full TypeScript support
- Lightweight (~50KB minified)

**Version 10 Features**:
- Removed `className` prop (wrap in div instead)
- Unified `urlTransform` API
- Improved error handling
- React 18+ required
- See [react-markdown v10 Breaking Changes](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#version-information) for details

**Alternatives considered**:
- `marked` + `dangerouslySetInnerHTML` - Risky, manual sanitization needed
- `markdown-it` - Not React-specific, requires wrapper
- `@uiw/react-markdown-preview` - Less popular, heavier

**Implementation Resources**:
- [Complete API Reference](../.claude/references/ts/react/react-markdown/react-markdown-reference.md)
- [TypeScript Integration Patterns](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#typescript-support)
- [Common Integration Patterns](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#common-integration-patterns)

### Syntax Highlighting Options

**rehype-highlight (recommended)**:
- Uses highlight.js under the hood
- Automatic language detection
- 189 languages supported
- ~80KB, but tree-shakeable

**Alternative: rehype-prism**:
- Uses Prism.js
- Lighter weight (~20KB)
- Requires language specification
- More manual setup

**Decision**: Start with rehype-highlight for automatic detection, can optimize later if bundle size is concern.

### Copy Behavior Design Decision

**Question**: What should copy button do in rendered view?

**Option 1**: Copy rendered HTML
- Pro: WYSIWYG behavior
- Con: Pasting into text editor gives HTML tags

**Option 2**: Copy markdown source
- Pro: Useful for editing/sharing
- Con: Not "what you see"

**Option 3**: Show two buttons (Copy HTML, Copy Markdown)
- Pro: Flexibility
- Con: UI clutter

**Recommendation**: Option 2 (copy markdown source in both modes) for consistency and utility. Document this behavior.

### Future Enhancements

Post-MVP features to consider:

1. **Table of Contents**: Auto-generate TOC from headings
2. **Dark Mode Support**: Respect system/user theme preference for syntax highlighting
3. **Full-Screen Mode**: Dedicated route for full-screen markdown reading
4. **Export to PDF**: Generate PDF from rendered markdown
5. **Search in Document**: Ctrl+F within rendered markdown
6. **Anchor Links**: Clickable heading anchors (#heading-id)
7. **Mermaid Diagrams**: Support for ```mermaid code blocks
8. **LaTeX Math**: Support for mathematical notation
9. **Image Support**: Allow images with security constraints
10. **Diff View**: Compare markdown versions side-by-side

### Bundle Size Considerations

Adding react-markdown + plugins will increase bundle size:
- react-markdown: ~50KB
- remark-gfm: ~15KB
- rehype-highlight: ~80KB (includes highlight.js core)
- **Total**: ~145KB minified (before gzip)

**Mitigation strategies**:
- Code splitting: Lazy load markdown components
- Tree shaking: Only import needed highlight.js languages
- Alternative: Use lighter syntax highlighter (Prism ~20KB)

**Decision**: Accept the bundle size increase for now, optimize later if needed. The feature value justifies the cost.

### Implementation Reference Documentation

For detailed implementation guidance, consult these internal references:

**Core Library Documentation**:
- [react-markdown v10.1.0 Reference](../.claude/references/ts/react/react-markdown/react-markdown-reference.md)
  - Complete API reference with all props
  - Version 10 breaking changes and migration guide
  - TypeScript integration patterns
  - Security best practices (XSS prevention, URL validation)
  - Performance optimization strategies
  - Troubleshooting guide

- [remark-gfm v4.0.1 Reference](../.claude/references/ts/react/react-markdown/remark-gfm-reference.md)
  - All GFM features (tables, task lists, strikethrough, autolinks, footnotes)
  - Configuration options (singleTilde, stringLength, tablePipeAlign)
  - Table alignment for emoji/CJK characters
  - Version compatibility matrix
  - Troubleshooting common issues

- [Integration Guide](../.claude/references/ts/react/react-markdown/integration-guide.md)
  - react-markdown + remark-gfm integration patterns
  - Customizing GFM elements (tables, task lists, links)
  - Syntax highlighting with rehype-highlight
  - Security hardening for user-generated content
  - Performance optimization techniques
  - Common use cases (documentation sites, blogs, comments)
  - Testing strategies and examples

**Key Sections to Review**:
- Security: [react-markdown Security](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#security)
- Performance: [Performance Optimization](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#performance-optimization)
- TypeScript: [TypeScript Support](../.claude/references/ts/react/react-markdown/react-markdown-reference.md#typescript-support)
- Custom Components: [Integration Guide - Customizing GFM Elements](../.claude/references/ts/react/react-markdown/integration-guide.md#customizing-gfm-elements)
- Syntax Highlighting: [Integration Guide - Syntax Highlighting](../.claude/references/ts/react/react-markdown/integration-guide.md#syntax-highlighting)

### Related Spec Files

This feature builds on:
- `specs/workbench-files-api/06-end-to-end-integration.md` - Workbench feature foundation
- `specs/workbench-files-api/07-route-params-navigation.md` - URL-based navigation patterns
- `specs/defect-workbench-schema-validation-null-size.md` - Schema validation lessons learned

### Migration Path

If this feature is successful, consider:
1. Adding similar rendering for other formats (JSON prettifier, XML formatter)
2. Syntax highlighting for all code files (.py, .ts, .json)
3. Rich previews for other file types (images, PDFs)
4. Extensible viewer plugin system
