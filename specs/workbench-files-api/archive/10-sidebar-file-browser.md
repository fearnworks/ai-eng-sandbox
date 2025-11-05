---
title: "Feature: Material UI Sidebar File Browser with Component Decomposition"
description: "Refactored the workbench browser into a resizable Material UI drawer with decomposed directory components and persistent width state."
type: "feature-spec"
tags: ["workbench", "material-ui", "drawer", "resizable", "tanstack-router", "frontend"]
category: "workbench"
subcategory: "frontend"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/workbench-files-api/archive/05-frontend-ui-components.md"
  - "specs/workbench-files-api/archive/07-route-params-navigation.md"
  - "specs/workbench-files-api/archive/08-markdown-rendering.md"
phases: 3
---
# Feature: Material UI Sidebar File Browser with Component Decomposition

## Feature Description

Transform the workbench file browser from a two-column flex layout into a professional Material UI sidebar (Drawer) pattern with resizable functionality. The sidebar will be permanently visible on desktop (no mobile support) with a 300px default width that users can resize. This feature decomposes the monolithic FileBrowser component into smaller, focused subcomponents to prepare for future search and filtering features. The sidebar follows Material UI design patterns and provides a familiar, VS Code-like file browsing experience.

## User Story

As a developer or AI agent
I want to browse workbench files in a dedicated resizable sidebar
So that I can efficiently navigate documentation while maximizing content viewing space and customizing the layout to my preferences

## Problem Statement

The current workbench uses a fixed two-column layout with the file browser taking 33% of the screen width. This approach has several limitations:

1. **Fixed Proportions**: Cannot adjust browser width to accommodate long file names or prioritize content space
2. **Monolithic Component**: FileBrowser is a single large component (~150 lines) mixing breadcrumb navigation, list rendering, and entry handling, making it difficult to extend
3. **No Sidebar Pattern**: Doesn't follow familiar IDE patterns (VS Code, WebStorm) that users expect
4. **Limited Extensibility**: Hard to add search, filters, or toolbar features without making the component unwieldy
5. **Responsive Complexity**: Two-column layout has complex responsive behavior that could be simplified with proper drawer pattern
6. **Component Coupling**: Navigation, display, and interaction logic are tightly coupled

## Solution Statement

Replace the two-column layout with a Material UI permanent Drawer sidebar pattern, decompose the FileBrowser into focused subcomponents, and implement resize functionality. The solution will:

1. **Permanent Drawer Sidebar**: Use MUI Drawer with `variant="permanent"` for always-visible desktop sidebar
2. **Resizable Width**: Implement drag-to-resize functionality with 200px min, 600px max, 300px default
3. **Component Decomposition**: Split FileBrowser into DirectoryBreadcrumbs, FileList, and FileListItem components
4. **Layout Architecture**: Use CSS Grid or Flexbox for sidebar + main content layout with dynamic sizing
5. **State Management**: Store sidebar width in localStorage for persistence across sessions
6. **Prepare for Search**: Structure components to easily accommodate BrowserToolbar in future
7. **Desktop Only**: No mobile/responsive behavior needed - simplified implementation

**Technology Stack**:
- Material UI Drawer component (permanent variant)
- CSS resize handle or custom drag implementation
- localStorage for width persistence
- Existing TanStack Router for navigation state
- Component composition with TypeScript interfaces

## Relevant Files

### Files to Modify

- **`app/ts/client/src/pages/WorkbenchBrowserPage.tsx`** (lines 1-92)
  - Currently: Simple two-column flex layout with FileBrowser and FileViewer
  - Update: Replace with permanent drawer sidebar + resizable layout
  - Add: Resize logic, width state management, localStorage persistence
  - Rationale: Page orchestrates layout - drawer pattern must be implemented here

- **`app/ts/client/src/components/data/FileBrowser.tsx`** (lines 1-133)
  - Currently: Monolithic component with breadcrumbs, list, loading states, navigation
  - Update: Decompose into DirectoryBreadcrumbs + FileList subcomponents
  - Keep: Core composition logic, loading/error handling, height prop
  - Rationale: Break into manageable pieces for future search/filter features

- **`app/ts/client/src/components/data/FileViewer.tsx`** (lines 1-135)
  - Currently: Fixed maxHeight, assumes flex parent
  - Update: Adjust to fill available space in drawer layout
  - Rationale: Must adapt to new layout constraints

### New Files

- **`app/ts/client/src/components/data/DirectoryBreadcrumbs.tsx`**
  - Purpose: Reusable breadcrumb navigation for directory paths
  - Contents: Breadcrumb rendering, home icon, path segment navigation
  - Props: `currentPath: string`, `onNavigate: (path: string) => void`
  - Rationale: Separates navigation UI, enables testing in isolation

- **`app/ts/client/src/components/data/FileList.tsx`**
  - Purpose: Scrollable list of directory entries with virtualization support
  - Contents: List container, loading/empty states, entry mapping
  - Props: `entries: DirectoryEntry[]`, `onEntryClick: (entry: DirectoryEntry) => void`, `selectedPath?: string`, `height?: number`
  - Rationale: Core list logic separated from individual item rendering

- **`app/ts/client/src/components/data/FileListItem.tsx`**
  - Purpose: Single file/folder entry with icon, name, metadata
  - Contents: Entry rendering, icon selection, size/date formatting
  - Props: `entry: DirectoryEntry`, `onClick: () => void`, `selected?: boolean`
  - Rationale: Encapsulates item display logic, easier to customize per type

- **`app/ts/client/src/components/layout/ResizableDrawer.tsx`**
  - Purpose: Reusable drawer with resize functionality
  - Contents: Drawer wrapper, resize handle, drag logic, width constraints
  - Props: `defaultWidth?: number`, `minWidth?: number`, `maxWidth?: number`, `children: ReactNode`, `storageKey?: string`
  - Rationale: Generic resizable drawer component for future reuse

- **`app/ts/client/src/hooks/useResizableWidth.ts`**
  - Purpose: Custom hook for resize logic and localStorage persistence
  - Contents: Width state, drag handlers, localStorage sync, constraints
  - Returns: `{ width, handleMouseDown, isResizing }`
  - Rationale: Separates resize logic from UI, enables testing and reuse

- **`app/ts/client/tests/unit/components/DirectoryBreadcrumbs.test.tsx`**
  - Purpose: Unit tests for breadcrumb navigation component
  - Tests: Path parsing, segment navigation, home navigation, click handlers
  - Rationale: Ensure breadcrumb logic works correctly in isolation

- **`app/ts/client/tests/unit/components/FileList.test.tsx`**
  - Purpose: Unit tests for file list component
  - Tests: Entry rendering, empty state, loading state, selection highlighting
  - Rationale: Verify list rendering and state handling

- **`app/ts/client/tests/unit/components/FileListItem.test.tsx`**
  - Purpose: Unit tests for individual file entry component
  - Tests: Icon rendering, metadata formatting, click handling, selection state
  - Rationale: Test item display logic and formatting utilities

- **`app/ts/client/tests/unit/hooks/useResizableWidth.test.ts`**
  - Purpose: Unit tests for resize hook
  - Tests: Initial width, drag behavior, constraints, localStorage persistence
  - Rationale: Ensure resize logic works correctly without UI

- **`app/ts/client/tests/integration/workbench-sidebar.test.tsx`**
  - Purpose: Integration tests for sidebar layout
  - Tests: Drawer rendering, resize functionality, navigation integration, width persistence
  - Rationale: Verify drawer works with routing and persistence

## Implementation Plan

### Phase 1: Component Decomposition Foundation

**Goal**: Break FileBrowser into smaller, testable subcomponents without changing functionality

1. Extract DirectoryBreadcrumbs component from FileBrowser breadcrumb code
2. Extract FileListItem component for individual entry rendering
3. Extract FileList component for entry collection rendering
4. Refactor FileBrowser to compose new subcomponents
5. Add unit tests for each new component
6. Verify existing functionality works unchanged

**Deliverables**:
- 3 new focused components (DirectoryBreadcrumbs, FileList, FileListItem)
- Unit tests for all new components
- Refactored FileBrowser using composition
- Zero regression in existing features

### Phase 2: Resizable Drawer Implementation

**Goal**: Create generic resizable drawer component and custom hook

1. Create useResizableWidth custom hook with drag logic and localStorage
2. Create ResizableDrawer component wrapping MUI Drawer
3. Implement resize handle with cursor styling and visual feedback
4. Add width constraints (200px min, 600px max, 300px default)
5. Test resize functionality and persistence
6. Add unit tests for hook and integration tests for drawer

**Deliverables**:
- useResizableWidth hook with full resize logic
- ResizableDrawer generic layout component
- Smooth drag experience with constraints
- localStorage persistence working
- Comprehensive tests

### Phase 3: Sidebar Layout Integration

**Goal**: Replace two-column layout with permanent drawer sidebar in WorkbenchBrowserPage

1. Update WorkbenchBrowserPage to use ResizableDrawer layout
2. Place FileBrowser inside drawer with proper styling
3. Adjust FileViewer to fill remaining space
4. Remove old flex layout code
5. Test navigation, file selection, view toggling
6. Add integration tests for complete flow

**Deliverables**:
- WorkbenchBrowserPage using drawer pattern
- FileBrowser working in sidebar context
- FileViewer adapting to dynamic layout
- All existing features functioning correctly
- Clean code with no two-column remnants

## Step by Step Tasks

### 1. Create DirectoryBreadcrumbs Component

- Create `src/components/data/DirectoryBreadcrumbs.tsx`
- Define `DirectoryBreadcrumbsProps` interface with `currentPath` and `onNavigate`
- Extract breadcrumb rendering logic from FileBrowser (lines 97-118)
- Parse path into segments for breadcrumb navigation
- Implement home icon navigation (root = "" path)
- Style with MUI Breadcrumbs, Link, Typography components
- Add prop validation and JSDoc comments
- Export component from `src/components/data/index.ts`

**Example Interface**:
```typescript
export interface DirectoryBreadcrumbsProps {
  /**
   * Current directory path (e.g., ".claude/references")
   */
  currentPath: string;

  /**
   * Callback when user navigates to different path
   */
  onNavigate: (path: string) => void;
}
```

### 2. Create FileListItem Component

- Create `src/components/data/FileListItem.tsx`
- Define `FileListItemProps` with `entry`, `onClick`, `selected`
- Extract single entry rendering logic from FileBrowser
- Implement icon selection (FolderIcon for dirs, FileIcon for files)
- Format file size using existing `formatFileSize` utility
- Format modified date using `formatDistanceToNow` from date-fns
- Add hover and selected states with sx prop styling
- Handle click events and pass to parent
- Export component

**Example Interface**:
```typescript
export interface FileListItemProps {
  /**
   * Directory entry to display
   */
  entry: DirectoryEntry;

  /**
   * Called when entry is clicked
   */
  onClick: () => void;

  /**
   * Whether entry is currently selected
   */
  selected?: boolean;
}
```

### 3. Create FileList Component

- Create `src/components/data/FileList.tsx`
- Define `FileListProps` with `entries`, `onEntryClick`, `selectedPath`, `height`
- Create scrollable List container with MUI List component
- Map entries to FileListItem components
- Handle empty state (no entries) with EmptyState component
- Pass through height prop for container sizing
- Add loading skeleton state (optional)
- Export component

**Example Interface**:
```typescript
export interface FileListProps {
  /**
   * Directory entries to display
   */
  entries: DirectoryEntry[];

  /**
   * Called when an entry is clicked
   */
  onEntryClick: (entry: DirectoryEntry) => void;

  /**
   * Currently selected file path for highlighting
   */
  selectedPath?: string;

  /**
   * Height of scrollable area
   */
  height?: number;
}
```

### 4. Refactor FileBrowser to Use Subcomponents

- Open `src/components/data/FileBrowser.tsx`
- Import new components: DirectoryBreadcrumbs, FileList
- Replace breadcrumb JSX (lines 97-118) with `<DirectoryBreadcrumbs>` component
- Replace list JSX (lines 119-142) with `<FileList>` component
- Pass appropriate props to each subcomponent
- Keep loading/error states at FileBrowser level
- Keep `useWorkbenchBrowse` hook and data fetching
- Keep navigation logic (`handleEntryClick`, `handleNavigate`)
- Test that functionality is unchanged

**Updated Structure**:
```typescript
export function FileBrowser({ currentPath, fileFilter, height }: FileBrowserProps) {
  const { data, isLoading, isError, error } = useWorkbenchBrowse(currentPath);
  const navigate = useNavigate({ from: "/workbench/$" });

  // Navigation handlers...

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorAlert error={error} />;

  return (
    <Paper sx={{ height, display: 'flex', flexDirection: 'column' }}>
      <DirectoryBreadcrumbs currentPath={currentPath} onNavigate={handleNavigate} />
      <FileList
        entries={filteredEntries}
        onEntryClick={handleEntryClick}
        selectedPath={selectedFile}
        height={height}
      />
    </Paper>
  );
}
```

### 5. Create Unit Tests for DirectoryBreadcrumbs

- Create `tests/unit/components/DirectoryBreadcrumbs.test.tsx`
- Test: Renders root breadcrumb (Home icon)
- Test: Parses path ".claude/references" into segments [".claude", "references"]
- Test: Clicking home icon calls onNavigate with empty string
- Test: Clicking path segment calls onNavigate with correct path
- Test: Handles empty path (root directory)
- Test: Handles single-level path correctly
- Test: Handles multi-level nested paths
- Mock onNavigate callback and verify calls

### 6. Create Unit Tests for FileListItem

- Create `tests/unit/components/FileListItem.test.tsx`
- Test: Renders folder with FolderIcon
- Test: Renders file with FileIcon
- Test: Displays entry name correctly
- Test: Formats file size (bytes, KB, MB)
- Test: Formats modified date ("2 hours ago", "yesterday")
- Test: Applies selected styling when selected=true
- Test: Calls onClick when clicked
- Test: Shows hover state on mouse over

### 7. Create Unit Tests for FileList

- Create `tests/unit/components/FileList.test.tsx`
- Test: Renders list of entries
- Test: Shows EmptyState when entries array empty
- Test: Highlights selected entry
- Test: Calls onEntryClick with correct entry
- Test: Respects height prop for container
- Test: Renders mix of folders and files correctly
- Mock entries data and onEntryClick callback

### 8. Create useResizableWidth Custom Hook

- Create `src/hooks/useResizableWidth.ts`
- Accept params: `defaultWidth`, `minWidth`, `maxWidth`, `storageKey`
- Initialize width from localStorage or use defaultWidth
- Implement `handleMouseDown` to start resize drag
- Add global mousemove listener during drag
- Add global mouseup listener to end drag
- Constrain width to min/max bounds
- Debounce localStorage updates (avoid thrashing)
- Clean up event listeners on unmount
- Return `{ width, handleMouseDown, isResizing }`

**Hook Interface**:
```typescript
export interface UseResizableWidthOptions {
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  storageKey?: string;
}

export interface UseResizableWidthReturn {
  width: number;
  handleMouseDown: (e: React.MouseEvent) => void;
  isResizing: boolean;
}

export function useResizableWidth(options: UseResizableWidthOptions): UseResizableWidthReturn
```

### 9. Create ResizableDrawer Component

- Create `src/components/layout/ResizableDrawer.tsx`
- Import MUI Drawer, Box components
- Use `useResizableWidth` hook with passed options
- Render permanent Drawer with dynamic width
- Add resize handle (vertical divider with drag cursor)
- Style resize handle: 5px width, hover effect, cursor: col-resize
- Position handle absolutely on right edge of drawer
- Pass drawer width to sx prop
- Render children inside drawer Paper
- Handle cursor changes during resize (grabbing cursor)

**Component Interface**:
```typescript
export interface ResizableDrawerProps {
  /**
   * Drawer content
   */
  children: React.ReactNode;

  /**
   * Default width in pixels
   * @default 300
   */
  defaultWidth?: number;

  /**
   * Minimum width in pixels
   * @default 200
   */
  minWidth?: number;

  /**
   * Maximum width in pixels
   * @default 600
   */
  maxWidth?: number;

  /**
   * localStorage key for persistence
   * @default 'drawer-width'
   */
  storageKey?: string;
}
```

### 10. Update WorkbenchBrowserPage with Sidebar Layout

- Open `src/pages/WorkbenchBrowserPage.tsx`
- Import ResizableDrawer component
- Remove old two-column flex Box layout
- Replace with CSS Grid or Flex layout: `display: 'grid', gridTemplateColumns: 'auto 1fr'`
- Wrap FileBrowser in ResizableDrawer with 300px default, "workbench-sidebar-width" storage key
- Update FileViewer container to fill remaining grid area
- Remove fixed flex percentages (33%/67%)
- Remove responsive xs/md breakpoint logic (desktop only)
- Adjust page spacing and padding
- Keep MainContent wrapper

**New Layout Structure**:
```typescript
export function WorkbenchBrowserPage() {
  const { _splat: currentPath = "" } = Route.useParams();
  const { file: selectedFile, view } = Route.useSearch();

  return (
    <MainContent maxWidth={false} disablePadding>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr', height: '100vh' }}>
        <ResizableDrawer
          defaultWidth={300}
          minWidth={200}
          maxWidth={600}
          storageKey="workbench-sidebar-width"
        >
          <FileBrowser currentPath={currentPath} height="100%" />
        </ResizableDrawer>

        <Box sx={{ p: 3, overflow: 'auto' }}>
          {/* View toggle and FileViewer */}
        </Box>
      </Box>
    </MainContent>
  );
}
```

### 11. Adjust FileViewer for Dynamic Layout

- Open `src/components/data/FileViewer.tsx`
- Change maxHeight prop default to "100%" instead of 600
- Update Paper sx to use height: maxHeight instead of just maxHeight
- Ensure scrolling works within available space
- Test with resized sidebar to verify content adapts

### 12. Add Unit Tests for useResizableWidth Hook

- Create `tests/unit/hooks/useResizableWidth.test.ts`
- Test: Returns defaultWidth initially when no localStorage
- Test: Reads width from localStorage if present
- Test: Constrains width to minWidth boundary
- Test: Constrains width to maxWidth boundary
- Test: Updates localStorage when width changes (with debounce)
- Test: Sets isResizing=true during drag
- Test: Sets isResizing=false on mouseup
- Test: Cleans up event listeners on unmount
- Mock localStorage and mouse events

### 13. Add Integration Tests for Sidebar

- Create `tests/integration/workbench-sidebar.test.tsx`
- Test: Drawer renders with FileBrowser
- Test: Resize handle appears and is draggable
- Test: Dragging handle changes drawer width
- Test: Width persists to localStorage
- Test: Width restored from localStorage on reload
- Test: Navigation in breadcrumbs works
- Test: File selection updates FileViewer
- Test: Drawer width affects content area size
- Mock localStorage and render full WorkbenchBrowserPage

### 14. Style Resize Handle with Visual Feedback

- In ResizableDrawer component
- Create resize handle Box with:
  - Width: 5px
  - Height: 100%
  - Position: absolute, right: 0
  - Cursor: col-resize
  - Background: transparent, hover: theme.palette.divider
- Add transition for smooth hover effect
- Change cursor to grabbing during drag (document.body.style.cursor)
- Add z-index to ensure handle above content
- Test visual feedback in browser

**Handle Styling**:
```typescript
<Box
  onMouseDown={handleMouseDown}
  sx={{
    position: 'absolute',
    right: 0,
    top: 0,
    width: 5,
    height: '100%',
    cursor: 'col-resize',
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: 'divider'
    },
    transition: 'background-color 0.2s',
    zIndex: theme.zIndex.drawer + 1,
  }}
/>
```

### 15. Handle Edge Cases in Resize Logic

- Prevent resize below minimum width (200px)
- Prevent resize above maximum width (600px)
- Handle rapid mouse movements (don't lose drag)
- Prevent text selection during drag (user-select: none)
- Reset cursor on mouseup
- Handle window resize gracefully
- Validate localStorage data (handle corrupted values)
- Default to defaultWidth if localStorage invalid

### 16. Clean Up Old Two-Column Layout Code

- Search WorkbenchBrowserPage for flex layout remnants
- Remove responsive breakpoint logic ({xs: 'column', md: 'row'})
- Remove flex percentage calculations (33%/67%)
- Remove mobile-specific styling
- Update comments to reference drawer layout
- Verify no unused imports remain
- Run linting to clean up code

### 17. Export New Components from Index Files

- Open `src/components/data/index.ts`
- Add exports: `export { DirectoryBreadcrumbs } from './DirectoryBreadcrumbs'`
- Add exports: `export { FileList } from './FileList'`
- Add exports: `export { FileListItem } from './FileListItem'`
- Open `src/components/layout/index.ts`
- Add export: `export { ResizableDrawer } from './ResizableDrawer'`
- Open `src/hooks/index.ts` (create if doesn't exist)
- Add export: `export { useResizableWidth } from './useResizableWidth'`

### 18. Run Validation Commands

Execute all validation commands to ensure zero regressions and feature works correctly:

```bash
# Frontend type checking
cd app/ts/client && pnpm type-check

# Frontend unit tests
cd app/ts/client && pnpm test:run tests/unit/components/DirectoryBreadcrumbs.test.tsx
cd app/ts/client && pnpm test:run tests/unit/components/FileList.test.tsx
cd app/ts/client && pnpm test:run tests/unit/components/FileListItem.test.tsx
cd app/ts/client && pnpm test:run tests/unit/hooks/useResizableWidth.test.ts

# Integration tests
cd app/ts/client && pnpm test:run tests/integration/workbench-sidebar.test.tsx

# Frontend linting
cd app/ts/client && pnpm biome check src/

# Backend tests (verify no regression)
cd app/py/agentenv-api && uv run pytest -v

# Full stack manual test
docker compose up -d
# Test scenarios:
# 1. Navigate to /workbench/.claude
# 2. Verify drawer sidebar appears on left with FileBrowser
# 3. Click and drag resize handle - verify drawer resizes smoothly
# 4. Check width constraints (can't go below 200px or above 600px)
# 5. Refresh page - verify width persists
# 6. Navigate directories via breadcrumbs - verify navigation works
# 7. Click file - verify FileViewer updates in main content area
# 8. Toggle markdown view - verify rendering works
# 9. Resize drawer to minimum - verify content still readable
# 10. Resize drawer to maximum - verify content area shrinks correctly
```

## Testing Strategy

### Unit Tests

**DirectoryBreadcrumbs Component**:
- Renders home icon for root navigation
- Parses paths into clickable segments correctly
- Calls onNavigate with correct paths on click
- Handles empty paths (root directory)
- Handles single and multi-level paths
- Renders separators between segments

**FileListItem Component**:
- Renders correct icon for folders vs files
- Displays entry name
- Formats file sizes (B, KB, MB) correctly
- Formats dates relative to now ("2 hours ago")
- Applies selected styling when selected prop true
- Calls onClick when clicked
- Shows hover state

**FileList Component**:
- Renders list of entries
- Shows empty state when no entries
- Highlights selected entry
- Calls onEntryClick with clicked entry
- Respects height prop
- Handles mixed folders and files

**useResizableWidth Hook**:
- Returns default width initially
- Reads from localStorage if present
- Constrains to min/max bounds
- Updates localStorage on changes
- Sets isResizing during drag
- Cleans up listeners on unmount

**ResizableDrawer Component**:
- Renders MUI Drawer with children
- Applies width from hook
- Renders resize handle
- Handle has correct cursor styling
- Width updates on drag

### Integration Tests

**Sidebar Layout Integration**:
- Drawer renders with FileBrowser inside
- Resize handle is draggable
- Dragging changes drawer width
- Width persists to localStorage
- Width restored on page reload
- Breadcrumb navigation updates route
- File selection updates FileViewer
- View toggle works in drawer layout

**Navigation Integration**:
- Clicking breadcrumb navigates to directory
- Clicking folder navigates to folder
- Clicking file selects file and displays content
- Back/forward browser buttons work
- URL state matches visible state

### Edge Cases

1. **Minimum Width**: Cannot resize below 200px - handle stops moving
2. **Maximum Width**: Cannot resize above 600px - handle stops moving
3. **Invalid localStorage**: Corrupted width data defaults to 300px
4. **Very Long File Names**: Truncate with ellipsis, show full name on hover
5. **Deep Directory Nesting**: Breadcrumbs wrap or truncate on narrow sidebar
6. **Rapid Resize**: Mouse moves faster than width updates - constrain smoothly
7. **Double Click Handle**: No unintended behavior (just normal resize)
8. **Drag Outside Window**: Mouseup outside window ends drag correctly
9. **Empty Directory**: Shows "No files found" empty state
10. **Loading State**: Shows skeleton or spinner during fetch
11. **Error State**: Shows error alert if browse fails
12. **Large Directory**: Scrolling works smoothly (100+ files)
13. **Window Resize**: Drawer adapts if window shrinks below drawer width
14. **LocalStorage Disabled**: Falls back to default width gracefully

## Acceptance Criteria

1. ✅ **Sidebar Drawer Layout Works**:
   - Permanent drawer visible on left side of workbench page
   - FileBrowser renders inside drawer with 300px default width
   - FileViewer fills remaining space in main content area
   - No two-column layout remnants remain

2. ✅ **Resize Functionality Works**:
   - Resize handle visible on right edge of drawer
   - Dragging handle left/right changes drawer width smoothly
   - Width constrained to 200px minimum, 600px maximum
   - Cursor changes to col-resize on hover, grabbing during drag

3. ✅ **Width Persistence Works**:
   - Drawer width saves to localStorage on change
   - Width restored from localStorage on page reload
   - Handles corrupted/missing localStorage gracefully

4. ✅ **Component Decomposition Complete**:
   - DirectoryBreadcrumbs component extracted and reusable
   - FileList component extracted and reusable
   - FileListItem component extracted and reusable
   - FileBrowser composes subcomponents cleanly
   - Each component has clear, focused responsibility

5. ✅ **Navigation Still Works**:
   - Breadcrumb navigation updates routes correctly
   - Clicking folders navigates to directories
   - Clicking files selects and displays content
   - Back/forward buttons work
   - URL state matches UI state

6. ✅ **File Viewing Still Works**:
   - Selected file displays in FileViewer
   - Markdown rendering works (rendered/raw toggle)
   - Copy to clipboard works
   - Content scrolls in available space

7. ✅ **Tests Pass**:
   - All unit tests pass for new components and hook
   - Integration tests pass for drawer layout
   - Zero regressions in existing tests
   - Type checking passes with no errors

8. ✅ **Visual Polish**:
   - Resize handle has hover effect
   - Cursor feedback during resize
   - Smooth width transitions
   - Consistent MUI theming
   - Professional appearance

## Validation Commands

Execute every command to validate the feature works correctly with zero regressions.

```bash
# === Frontend Validation ===

# Install dependencies (none needed - MUI Drawer already available)
cd app/ts/client && pnpm install

# Type checking (must pass with zero errors)
cd app/ts/client && pnpm type-check

# Unit tests for new components
cd app/ts/client && pnpm test:run tests/unit/components/DirectoryBreadcrumbs.test.tsx
cd app/ts/client && pnpm test:run tests/unit/components/FileList.test.tsx
cd app/ts/client && pnpm test:run tests/unit/components/FileListItem.test.tsx
cd app/ts/client && pnpm test:run tests/unit/hooks/useResizableWidth.test.ts

# Integration tests
cd app/ts/client && pnpm test:run tests/integration/workbench-sidebar.test.tsx

# All unit tests (verify no regressions)
cd app/ts/client && pnpm test:run

# Linting (must pass clean)
cd app/ts/client && pnpm biome check src/

# Format check
cd app/ts/client && pnpm biome format src/

# === Backend Validation (Zero Regressions) ===

# All backend tests must still pass (no changes expected)
cd app/py/agentenv-api && uv run pytest -v

# Type checking must pass
cd app/py/agentenv-api && uv run mypy src/

# === Manual Validation ===

# Start full stack
docker compose up -d

# Test scenarios in browser:
# 1. Navigate to http://localhost:5173/workbench/.claude
#    - Verify drawer sidebar appears on left side
#    - Verify FileBrowser renders inside drawer
#    - Verify drawer has 300px default width
#    - Verify FileViewer in main content area (right side)

# 2. Test resize functionality:
#    - Hover over right edge of drawer - cursor changes to col-resize
#    - Click and drag resize handle left - drawer shrinks
#    - Click and drag resize handle right - drawer expands
#    - Try to drag below 200px - constrained at minimum
#    - Try to drag above 600px - constrained at maximum
#    - Cursor changes to grabbing during drag

# 3. Test width persistence:
#    - Resize drawer to 400px
#    - Refresh page (F5)
#    - Verify drawer width is still 400px
#    - Open DevTools > Application > localStorage
#    - Verify "workbench-sidebar-width" key exists with value "400"

# 4. Test breadcrumb navigation:
#    - Click home icon - navigates to workbench root
#    - Navigate to .claude directory
#    - Breadcrumbs show "Home > .claude"
#    - Click "Home" breadcrumb - navigates back to root
#    - Navigate to .claude/references
#    - Breadcrumbs show "Home > .claude > references"
#    - Click ".claude" breadcrumb - navigates to .claude

# 5. Test file selection:
#    - Click on README.md file
#    - Verify FileViewer displays README.md content
#    - Verify URL shows ?file=.claude/README.md
#    - Click different file - FileViewer updates

# 6. Test markdown rendering:
#    - Select a .md file
#    - Verify "Preview" toggle button appears
#    - Verify rendered markdown displays (headings, lists, etc.)
#    - Click "Raw" button - shows raw markdown
#    - Click "Preview" button - shows rendered markdown
#    - Toggle persists in URL (?view=rendered or ?view=raw)

# 7. Test with narrow sidebar:
#    - Resize drawer to 200px (minimum)
#    - Verify long file names truncate with ellipsis
#    - Hover truncated name - tooltip shows full name
#    - Breadcrumbs still readable and functional

# 8. Test with wide sidebar:
#    - Resize drawer to 600px (maximum)
#    - Verify file list still scrolls if many entries
#    - Verify main content area shrinks proportionally
#    - Content remains readable

# 9. Test edge cases:
#    - Navigate to empty directory - shows "No files found"
#    - Navigate while resizing - no conflicts
#    - Drag resize handle very quickly - smooth tracking
#    - Clear localStorage and reload - defaults to 300px

# 10. Test component decomposition:
#     - Inspect React DevTools
#     - Verify DirectoryBreadcrumbs is separate component
#     - Verify FileList is separate component
#     - Verify FileListItem renders for each entry
#     - Verify ResizableDrawer wraps FileBrowser

# === Performance Validation ===

# Check React DevTools Profiler
# - Resizing should not cause full page re-renders
# - Only drawer width should update during drag
# - FileBrowser components should not re-render unnecessarily

# Check Network tab
# - No additional API calls during resize
# - Directory data fetched only on navigation

# === Accessibility Validation ===

# Run axe DevTools or Lighthouse
# - Resize handle should be keyboard accessible (future enhancement)
# - Breadcrumb links have proper ARIA labels
# - File list items are keyboard navigable
```

## Notes

### Design Decisions

**Desktop-Only Approach**:
- No mobile support simplifies implementation significantly
- Removes need for temporary/persistent drawer variants
- No responsive breakpoint logic required
- Allows focus on resize UX without touch considerations

**Permanent Drawer Variant**:
- Always visible - no toggle button needed
- Familiar pattern from VS Code, WebStorm, other IDEs
- Permanent variant pushes content (doesn't overlay)
- Cleaner layout than temporary drawer

**Resizable Implementation**:
- Custom hook (`useResizableWidth`) separates logic from UI
- Mouse event listeners for drag tracking
- Constraints prevent unusable widths
- LocalStorage for persistence across sessions
- Debounced writes to avoid localStorage thrashing

**Component Decomposition Strategy**:
- DirectoryBreadcrumbs: Navigation UI only, no data fetching
- FileList: Collection management, scrolling container
- FileListItem: Single item rendering, formatting
- FileBrowser: Composition + data fetching + routing
- Each component has single responsibility

**Width Constraints Rationale**:
- Minimum 200px: Enough for file names, icons, essential metadata
- Maximum 600px: Prevents sidebar from dominating screen
- Default 300px: Balanced starting point, similar to current 33%

### Future Enhancements

Post-MVP features to consider:

1. **Search Feature**: Add BrowserToolbar with search input, filter logic
2. **Keyboard Shortcuts**: Alt+B to toggle drawer, arrow keys for navigation
3. **Keyboard Resize**: Tab to resize handle, arrow keys to adjust width
4. **Grid View Mode**: Toggle between list and grid view for files
5. **File Type Filters**: Checkboxes to filter by extension (.md, .json, etc.)
6. **Sort Options**: Sort by name, date, size, type
7. **Multiple Selection**: Shift+click or Ctrl+click for batch operations
8. **Drag and Drop**: Drag files to reorder or move (if API supports)
9. **Resize Presets**: Double-click handle to snap to preset widths
10. **Virtualization**: React Virtual for large directories (1000+ files)
11. **Pinned Files**: Pin frequently accessed files to top of list
12. **Recent Files**: Show recently viewed files section
13. **Breadcrumb Overflow**: Collapse middle segments with "..." for deep nesting

### localStorage Schema

**Key**: `workbench-sidebar-width`
**Value**: `string` (number as string, e.g., "350")
**Default**: `"300"`
**Validation**: Parse as integer, constrain to [200, 600], fallback to 300

### Resize Handle Styling Details

**Dimensions**:
- Width: 5px (touch target), 1px visual divider
- Height: 100% of drawer
- Position: Absolute, right edge

**States**:
- Default: Transparent background
- Hover: `theme.palette.divider` background
- Active (dragging): `theme.palette.primary.main` background, grabbing cursor

**Cursor**:
- Hover: `col-resize`
- Active: `grabbing`
- Body during drag: `col-resize !important` (prevent text selection cursor)

### Related Components and Patterns

**Similar Implementations**:
- VS Code: Resizable sidebar with tree view
- WebStorm: Resizable project explorer panel
- GitHub: Resizable file tree in PR diff view
- Figma: Resizable layers panel

**MUI References**:
- Drawer component documentation
- Grid layout patterns
- Flexbox layout patterns
- Theme spacing and breakpoints

### Testing Notes

**Unit Test Focus**:
- Component rendering and props
- Event handlers and callbacks
- Formatting utilities (size, date)
- Hook logic in isolation

**Integration Test Focus**:
- Component composition
- Routing integration
- localStorage persistence
- Layout behavior

**Manual Test Priority**:
- Resize UX and feel
- Visual polish
- Edge case handling
- Cross-browser consistency (Chrome, Firefox, Safari)

### Migration from Two-Column Layout

**Breaking Changes**:
- Layout structure changes from flex to grid
- Responsive breakpoints removed (desktop only)
- FileBrowser height now fills drawer (not fixed px)

**Non-Breaking**:
- All navigation functionality preserved
- File selection and viewing unchanged
- URL state management unchanged
- API integration unchanged
- Component props compatible

**Rollback Plan**:
- If issues arise, old two-column code is in git history
- Can feature flag new layout if needed
- Component decomposition is independent of layout change
