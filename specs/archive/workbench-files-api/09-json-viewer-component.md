---
title: "Feature: JSON Viewer Component Integration"
description: "Planned upgrade adding a reusable JsonViewer component with search, performance guards, and FileViewer integration for rich JSON inspection."
type: "feature-spec"
tags: ["workbench", "json", "react", "frontend", "component-library", "ux"]
category: "workbench"
subcategory: "frontend"
version: "1.0"
last_updated: "2025-11-02"
status: "ready"
dependencies:
  - "specs/workbench-files-api/archive/05-frontend-ui-components.md"
  - "specs/workbench-files-api/archive/08-markdown-rendering.md"
phases: 4
---
# Feature: JSON Viewer Component Integration

## Feature Description
Integrate a production-ready JSON viewer component into the application to display JSON data with an interactive, collapsible tree structure. The component will be general-purpose and reusable across the entire application, with initial integration in the workbench file browser for viewing JSON configuration files, API responses, and structured data. The viewer will support search/filtering for navigating large JSON structures and intelligently handle very large files by falling back to raw text display with performance warnings.

## User Story
As a developer using the workbench
I want to view JSON files with an interactive tree structure
So that I can easily navigate, search, and understand complex JSON data without parsing raw text manually

## Problem Statement
Currently, the workbench FileViewer component displays all file types as plain text in a `<pre><code>` block. This creates poor user experience when viewing JSON files because:
- No syntax highlighting or structure visualization
- Cannot collapse/expand nested objects and arrays
- Difficult to navigate large JSON documents
- No search capability for finding specific keys or values
- No copy-to-clipboard for individual values
- No indication of data types (strings vs numbers vs booleans)

Additionally, there's no general-purpose JSON viewer component available for use in other parts of the application (e.g., API response debugging, configuration editors, data inspection tools).

## Solution Statement
Create a general-purpose `JsonViewer` component in `components/data/` using the battle-tested `@textea/json-viewer` library (v4.0.1). The component will:
1. Automatically detect JSON files in FileViewer by MIME type (`application/json`) or file extension (`.json`)
2. Parse and render JSON with an interactive tree view (collapsible nodes, type badges, metadata)
3. Integrate seamlessly with the existing MUI theme using the `auto` theme mode
4. Provide search/filter functionality for navigating large JSON structures
5. Handle large files (>1000 lines) gracefully by displaying a warning and showing raw text instead
6. Enable copy-to-clipboard for convenience
7. Be fully reusable across the application for any JSON display needs

This approach follows existing component patterns, leverages comprehensive reference documentation already created for @textea/json-viewer, and ensures extensibility for future use cases beyond the workbench.

## Relevant Files

### Existing Files to Modify

- **`app/ts/client/package.json`** - Add `@textea/json-viewer` dependency (peer deps already present: @mui/material, @emotion/react, @emotion/styled)

- **`app/ts/client/src/components/data/FileViewer.tsx`** - Update to detect JSON files and conditionally render JsonViewer component
  - Add JSON detection logic (MIME type check)
  - Add JSON parsing with error handling
  - Add line count detection for large file fallback
  - Conditionally render JsonViewer vs raw text

- **`app/ts/client/src/components/data/index.ts`** - Add JsonViewer to barrel exports

- **`app/ts/client/src/components/README.md`** - Document JsonViewer component with usage examples

### New Files

#### `app/ts/client/src/components/data/JsonViewer.tsx`
General-purpose JSON viewer component with:
- Props: `value`, `maxHeight`, `searchable`, `enableClipboard`
- MUI theme integration
- Search functionality wrapper
- Performance optimization settings
- TypeScript interfaces and JSDoc

#### `app/ts/client/src/utils/json.ts`
JSON utility functions:
- `isValidJson(str: string): boolean` - Validate JSON string
- `parseJsonSafely(str: string): { success: boolean; data?: unknown; error?: string }` - Safe JSON parsing
- `countJsonLines(str: string): number` - Count lines in JSON string

#### `tests/unit/components/JsonViewer.test.tsx`
Unit tests for JsonViewer component:
- Renders simple JSON objects
- Handles nested structures
- Displays arrays correctly
- Shows type badges and metadata
- Handles invalid JSON gracefully
- Search functionality works
- Copy to clipboard enabled
- Theme integration works

#### `tests/unit/utils/json.test.ts`
Unit tests for JSON utilities:
- Valid JSON detection
- Invalid JSON detection
- Safe parsing success cases
- Safe parsing error cases
- Line counting accuracy

#### `tests/integration/workbench-json.test.tsx`
Integration tests for workbench JSON viewing:
- FileViewer detects JSON files correctly
- JSON content renders in JsonViewer
- Large JSON files show warning and raw view
- Invalid JSON shows error message
- Navigation between JSON and non-JSON files works

### Reference Documentation

- **`.claude/references/ts/react/json-viewer/json-viewer-reference.md`** - Comprehensive @textea/json-viewer v4.0.1 reference guide with API, theming, customization, and best practices

- **`specs/workbench-files-api/08-markdown-rendering.md`** - Similar feature implementation pattern for markdown rendering (reference for integration approach)

## Implementation Plan

### Phase 1: Foundation
Install the @textea/json-viewer library and create the utility functions for JSON handling. These utilities will be reusable across the application for safe JSON parsing and validation. Create the core JsonViewer component with proper TypeScript types, theme integration, and search functionality.

### Phase 2: Core Implementation
Implement the JsonViewer component with all features: search/filter UI, clipboard support, performance optimizations, and large file detection. Add comprehensive unit tests to ensure the component works correctly in isolation.

### Phase 3: Integration
Integrate JsonViewer into the existing FileViewer component with JSON detection logic, conditional rendering, and error handling. Update FileViewer tests and add integration tests to validate end-to-end functionality in the workbench context.

## Step by Step Tasks

### 1. Install Dependencies
- Run `cd app/ts/client && pnpm add @textea/json-viewer` to install the JSON viewer library
- Verify peer dependencies are satisfied (@mui/material, @emotion/react, @emotion/styled already present)
- Run `pnpm install` to ensure lockfile is updated

### 2. Create JSON Utility Functions
- Create `app/ts/client/src/utils/json.ts` with:
  - `isValidJson(str: string): boolean` - Try/catch wrapper around JSON.parse
  - `parseJsonSafely(str: string)` - Returns `{ success: boolean; data?: unknown; error?: string }`
  - `countJsonLines(str: string): number` - Split by newlines and count
- Add JSDoc comments with examples for each function
- Export functions from `app/ts/client/src/utils/index.ts` if barrel export exists

### 3. Create Unit Tests for JSON Utilities
- Create `tests/unit/utils/json.test.ts` with test cases:
  - Valid JSON strings (objects, arrays, primitives)
  - Invalid JSON (malformed, trailing commas, comments)
  - Edge cases (empty string, null, undefined)
  - Line counting for various JSON formats (compact vs pretty-printed)
- Run `pnpm test:run` to verify tests pass

### 4. Create JsonViewer Component
- Create `app/ts/client/src/components/data/JsonViewer.tsx` with:
  - TypeScript interface `JsonViewerProps`:
    - `value: unknown` (required) - The JSON data to display
    - `maxHeight?: number` (optional, default 600) - Max height in pixels
    - `searchable?: boolean` (optional, default true) - Enable search functionality
    - `enableClipboard?: boolean` (optional, default true) - Enable copy buttons
  - Import `JsonViewer as TexteaJsonViewer` from '@textea/json-viewer'
  - Wrap in MUI Box component for consistent styling
  - Configure TexteaJsonViewer with:
    - `theme="auto"` - Match system theme
    - `enableClipboard={enableClipboard}`
    - `defaultInspectDepth={3}` - Balance detail vs performance
    - `groupArraysAfterLength={50}` - Group large arrays
    - `collapseStringsAfterLength={80}` - Truncate long strings
    - `displayDataTypes={true}` - Show type badges
    - `quotesOnKeys={false}` - Cleaner appearance
    - `sx` prop for MUI theme integration (border, padding, background)
  - Add search UI if `searchable` is true:
    - MUI TextField above viewer for search input
    - Filter logic to highlight matching keys/values
    - Debounce search input (300ms) for performance
  - Add warning banner if JSON is very large (>5000 nodes):
    - Use MUI Alert component
    - Message: "Large JSON detected. Performance may be impacted."
- Add comprehensive JSDoc with usage examples
- Add displayName for React DevTools

### 5. Create Unit Tests for JsonViewer
- Create `tests/unit/components/JsonViewer.test.tsx` with:
  - Render simple object: `{ name: "test", value: 123 }`
  - Render nested structure: `{ user: { profile: { name: "test" } } }`
  - Render array: `[1, 2, 3, 4, 5]`
  - Render mixed data types: strings, numbers, booleans, null
  - Verify type badges are displayed
  - Verify collapse/expand functionality works
  - Test search functionality (if searchable=true)
  - Test clipboard buttons (if enableClipboard=true)
  - Test maxHeight prop applies correctly
  - Test theme integration with MUI theme provider
- Run `pnpm test:run` to verify tests pass

### 6. Update FileViewer for JSON Detection
- Update `app/ts/client/src/components/data/FileViewer.tsx`:
  - Import `JsonViewer` component
  - Import JSON utilities: `parseJsonSafely`, `countJsonLines`
  - Add JSON detection logic:
    - Check if `data.mime_type === 'application/json'` OR `data.name.endsWith('.json')`
  - Add large file detection:
    - Use `countJsonLines(data.content)` to get line count
    - Set threshold: `const MAX_JSON_LINES = 1000`
    - If lines > threshold, show warning and raw text instead of JsonViewer
  - Add JSON parsing:
    - Use `parseJsonSafely(data.content)` to parse
    - If parsing fails, show error alert and raw text fallback
  - Conditionally render JsonViewer:
    ```tsx
    {isJsonFile && lineCount <= MAX_JSON_LINES && parsedJson.success ? (
      <JsonViewer value={parsedJson.data} maxHeight={600} />
    ) : (
      <Box>
        {isJsonFile && lineCount > MAX_JSON_LINES && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            This JSON file has {lineCount} lines. Showing raw text for performance.
          </Alert>
        )}
        {isJsonFile && !parsedJson.success && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Invalid JSON: {parsedJson.error}
          </Alert>
        )}
        <pre><code>{data.content}</code></pre>
      </Box>
    )}
    ```
  - Maintain existing copy-to-clipboard button for raw view
  - Update file metadata chips to show "JSON" badge for JSON files

### 7. Update Component Exports and Documentation
- Update `app/ts/client/src/components/data/index.ts`:
  - Add `export { JsonViewer } from './JsonViewer'`
- Update `app/ts/client/src/components/README.md`:
  - Add JsonViewer to Data Display Components section
  - Document props and usage examples
  - Note reusability for non-workbench contexts

### 8. Update FileViewer Tests
- Update `tests/unit/components/FileViewer.test.tsx`:
  - Add test: "renders JsonViewer for JSON files"
  - Add test: "shows warning for large JSON files"
  - Add test: "shows error for invalid JSON"
  - Add test: "falls back to raw text for large JSON"
  - Mock `parseJsonSafely` and `countJsonLines` utilities

### 9. Create Integration Tests
- Create `tests/integration/workbench-json.test.tsx`:
  - Test: "FileViewer detects and renders JSON files from workbench API"
  - Test: "JsonViewer displays nested JSON structure correctly"
  - Test: "Search functionality filters JSON nodes"
  - Test: "Large JSON file shows warning and raw view"
  - Test: "Invalid JSON shows error message"
  - Test: "Copy to clipboard works for JSON values"
  - Use mock workbench API responses with various JSON fixtures
- Run `pnpm test:run` to verify integration tests pass

### 10. Manual Testing with Real JSON Files
- Start dev environment: `make dev`
- Navigate to workbench: http://localhost:5173/workbench
- Create test JSON files in `.claude/` directory:
  - Small JSON: `{"name": "test", "nested": {"value": 123}}`
  - Large JSON: Generate >1000 line JSON file
  - Invalid JSON: `{broken json`
- Verify each scenario:
  - Small JSON renders in interactive viewer
  - Search functionality works
  - Copy to clipboard works
  - Large JSON shows warning and raw text
  - Invalid JSON shows error message
  - Theme switches correctly (light/dark/auto)
  - Collapse/expand works for nested structures

### 11. Test Reusability Outside Workbench
- Create a test page or component outside workbench context:
  - Import JsonViewer directly: `import { JsonViewer } from '@/components/data'`
  - Render with sample data: `<JsonViewer value={{ test: "data" }} />`
  - Verify it works independently without workbench dependencies
- Remove test code after verification

### 12. Run Validation Commands
Execute all validation commands to ensure zero regressions:
- `cd app/ts/client && pnpm type-check` - TypeScript compilation
- `cd app/ts/client && pnpm lint` - Biome linting
- `cd app/ts/client && pnpm test:run` - All unit and integration tests
- `cd app/server && uv run pytest` - Backend tests (ensure no regressions)
- `cd app/ts/client && pnpm format` - Format code
- Manual smoke test in browser

## Testing Strategy

### Unit Tests

**JsonViewer Component** (`tests/unit/components/JsonViewer.test.tsx`):
- Rendering different JSON data types (objects, arrays, primitives, null, nested)
- Props validation (maxHeight, searchable, enableClipboard)
- Search functionality (filter, highlight, debounce)
- Theme integration (light, dark, auto)
- Type badge display (int, float, string, boolean, NULL)
- Clipboard functionality
- Performance warnings for large data
- Error boundaries for invalid data

**JSON Utilities** (`tests/unit/utils/json.test.ts`):
- Valid JSON string detection
- Invalid JSON string detection
- Safe parsing with success/error states
- Line counting for various formats
- Edge cases (empty, whitespace, special characters)

**FileViewer Updates** (`tests/unit/components/FileViewer.test.tsx`):
- JSON file detection by MIME type
- JSON file detection by extension
- Conditional rendering (JsonViewer vs raw text)
- Large file threshold detection
- Parse error handling
- Warning/error alert display

### Integration Tests

**Workbench JSON Viewing** (`tests/integration/workbench-json.test.tsx`):
- End-to-end flow: browse → select JSON file → view in JsonViewer
- API integration with mock workbench responses
- JSON parsing in realistic scenarios
- Search across large JSON documents
- Error recovery (invalid JSON, network errors)
- Navigation between JSON and non-JSON files
- URL state management (file selection persists)

### Edge Cases

1. **Empty JSON**: `{}`, `[]` - Should render cleanly without errors
2. **Null/undefined values**: `{ value: null }` - Type badge shows "NULL"
3. **Very deeply nested JSON**: 10+ levels - Should collapse by default, expandable
4. **Large arrays**: 1000+ items - Should group after 50 items, paginated display
5. **Very long strings**: 500+ characters - Should truncate with expand option
6. **Mixed types in arrays**: `[1, "two", { three: 3 }, null]` - All types display correctly
7. **Special characters**: Unicode, emoji, escape sequences - Render without corruption
8. **Circular references**: (if encountered via API) - parseJsonSafely handles gracefully
9. **Invalid JSON**: Malformed syntax - Shows error message, falls back to raw text
10. **Exactly 1000 lines**: Boundary condition - Should still render in JsonViewer
11. **1001 lines**: Just over threshold - Should show warning and raw text
12. **Binary data encoded as JSON**: Base64 strings - Displays as string type
13. **JSON with comments**: Non-standard - Parse fails, shows error, raw text fallback
14. **Minified JSON**: No whitespace - Still parses and displays correctly
15. **Pretty-printed JSON**: Lots of whitespace - Line count may exceed threshold, handled gracefully

## Acceptance Criteria

1. ✅ `@textea/json-viewer` dependency installed and version locked in `package.json`
2. ✅ `JsonViewer` component created in `components/data/JsonViewer.tsx` with full TypeScript types
3. ✅ JSON utility functions created and tested in `utils/json.ts`
4. ✅ `FileViewer` component detects JSON files by MIME type (`application/json`) and extension (`.json`)
5. ✅ JSON files under 1000 lines render in interactive JsonViewer component
6. ✅ JSON files over 1000 lines show warning and display as raw text
7. ✅ Invalid JSON shows error message and falls back to raw text
8. ✅ JsonViewer integrates with MUI theme (auto-detects light/dark mode)
9. ✅ Search functionality works: filters JSON nodes by key/value search term
10. ✅ Copy to clipboard enabled for JSON values
11. ✅ Nested objects and arrays are collapsible/expandable
12. ✅ Type badges display correctly (int, float, string, boolean, NULL, etc.)
13. ✅ JsonViewer component is reusable outside workbench context
14. ✅ Component exported from `components/data/index.ts` barrel export
15. ✅ Comprehensive unit tests for JsonViewer component (>90% coverage)
16. ✅ Unit tests for JSON utilities (100% coverage)
17. ✅ Integration tests for workbench JSON viewing workflow
18. ✅ Documentation added to `components/README.md` with usage examples
19. ✅ All TypeScript compilation passes (`pnpm type-check`)
20. ✅ All linting passes (`pnpm lint`)
21. ✅ All tests pass (`pnpm test:run`)
22. ✅ No regressions in backend tests (`uv run pytest`)
23. ✅ Manual testing completed with small, large, and invalid JSON files
24. ✅ Component works in both light and dark theme modes

## Validation Commands

Execute every command to validate the feature works correctly with zero regressions.

- `cd app/ts/client && pnpm install` - Ensure dependencies installed
- `cd app/ts/client && pnpm type-check` - TypeScript compilation must pass
- `cd app/ts/client && pnpm lint` - Biome linting must pass with no errors
- `cd app/ts/client && pnpm test:run` - All unit and integration tests must pass
- `cd app/ts/client && pnpm format` - Format code according to Biome rules
- `cd app/server && uv run pytest` - Run server tests to validate zero backend regressions
- `make dev` - Start full development environment
- Manual test: Navigate to http://localhost:5173/workbench and view a JSON file
- Manual test: Verify search functionality by searching for a key in JSON
- Manual test: Create a large JSON file (>1000 lines) and verify warning appears
- Manual test: Create invalid JSON file and verify error message appears
- Manual test: Toggle system theme (light/dark) and verify JsonViewer theme updates
- Manual test: Click copy button and verify clipboard contains JSON value

## Notes

### Design Decisions

**Why @textea/json-viewer?**
- Battle-tested library with 512 GitHub stars, MIT license, active maintenance
- 100% TypeScript with excellent type definitions
- Material-UI integration out-of-box (already using MUI v7)
- Comprehensive feature set: theming, clipboard, editing, custom types
- SSR-ready (important if we add SSR in future)
- Already have reference documentation created: `.claude/references/ts/react/json-viewer/json-viewer-reference.md`

**Why 1000-line threshold?**
- Based on @textea/json-viewer reference documentation best practices
- Balances usability (most config files are <1000 lines) with performance
- User can still view raw text for larger files
- Prevents browser freezing on massive JSON dumps

**Why search/filter instead of editing?**
- Workbench files are read-only (mounted as read-only Docker volume)
- Search is more valuable for large JSON navigation
- Editing can be added later if write access is enabled
- Keeps initial implementation focused and simple

**Why general-purpose component?**
- User explicitly requested: "ensure this will also work for other elements as well outside the workbench"
- Future use cases: API response debugging, configuration editors, log viewers, data inspection tools
- Reusability reduces code duplication
- Easier to test in isolation

### Future Enhancements

1. **Editing capability**: If workbench files become writable, add `editable` prop and `onChange` handler
2. **Export functionality**: Download JSON as minified, prettified, or CSV (for arrays)
3. **Diff view**: Compare two JSON files side-by-side with highlighting
4. **JSON Schema validation**: Validate JSON against schemas, show validation errors inline
5. **Custom data type renderers**:
   - Render base64 strings as images
   - Render URLs as clickable links
   - Render dates in human-readable format
6. **Virtualization**: For extremely large JSON files (>5000 lines), implement virtualized scrolling
7. **Path copying**: Click any node to copy its JSON path (e.g., `data.users[0].name`)
8. **Bookmarks**: Save frequently accessed paths in large JSON files
9. **JSON-LD visualization**: Special handling for linked data formats
10. **Performance monitoring**: Track render times, add telemetry for large file performance

### Related Specifications

- **Markdown rendering** (`specs/workbench-files-api/08-markdown-rendering.md`) - Similar pattern for special file type rendering
- **Route params navigation** (`specs/workbench-files-api/07-route-params-navigation.md`) - URL state management patterns
- **E2E integration** (`specs/workbench-files-api/06-end-to-end-integration.md`) - Testing approach reference

### Reference Documentation

The project already has comprehensive reference documentation for @textea/json-viewer:
- Location: `.claude/references/ts/react/json-viewer/json-viewer-reference.md`
- Covers: Installation, API, theming, custom types, editing, best practices
- Use this as the authoritative guide during implementation

### Performance Considerations

- **Large files**: >1000 lines automatically fall back to raw text
- **Deep nesting**: `defaultInspectDepth={3}` prevents rendering entire tree
- **Large arrays**: `groupArraysAfterLength={50}` creates pagination
- **Long strings**: `collapseStringsAfterLength={80}` prevents layout issues
- **Search debounce**: 300ms prevents excessive re-renders during typing
- **Memoization**: Consider `React.memo` if JsonViewer re-renders frequently

### Accessibility

@textea/json-viewer provides:
- Keyboard navigation (arrow keys, tab, enter)
- Screen reader support via ARIA labels
- Focus management for collapsible nodes
- High contrast theme support

Ensure FileViewer maintains:
- Semantic HTML structure
- Alt text for icons
- Keyboard shortcuts documented
- Skip links for large JSON structures
