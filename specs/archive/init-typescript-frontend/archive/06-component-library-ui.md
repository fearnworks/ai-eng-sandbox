---
title: "Feature: Phase 6 - Component Library & UI"
description: "Builds a shared Material-UI component system covering layout, feedback, and data displays with thorough testing and theme alignment."
type: "feature-spec"
tags: ["component-library", "material-ui", "design-system", "frontend", "testing", "ui"]
category: "frontend"
subcategory: "ui"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/init-typescript-frontend/archive/01-foundation-workspace-setup.md"
  - "specs/archive/init-typescript-frontend/archive/02-react-application-core.md"
phases: 1
---
# Phase 6: Component Library & UI

## Phase Description
Build a comprehensive component library with reusable UI components organized by function (layout, common, forms, data display). This phase establishes component organization patterns, creates essential utility components (LoadingSpinner, ErrorAlert, PageHeader), and sets up proper component testing infrastructure. The components leverage Material-UI v7 with the global theme overrides established in Phase 2, ensuring visual consistency across the application. This phase focuses on building the building blocks for complex UI features in future development.

## Phase Dependencies
**Depends on: Phase 1 (Foundation), Phase 2 (React App Core)**

Optionally depends on Phase 3 for component testing infrastructure.

This phase requires:
- pnpm workspace with client package configured
- React 19 with Material-UI v7 installed
- Global theme configured with component overrides
- Vitest (if including component tests)
- Testing Library React (if including component tests)

## Phase Goals
- ✅ Establish component library directory structure
- ✅ Create common utility components (LoadingSpinner, ErrorAlert, ErrorBoundary)
- ✅ Build layout components (PageHeader, AppLayout, Sidebar)
- ✅ Create data display components (DataTable, DataCard, StatusBadge)
- ✅ Implement proper TypeScript types for component props
- ✅ Write comprehensive component tests
- ✅ Ensure theme integration across all components
- ✅ Document component usage with JSDoc comments

## Relevant Files

### New Files to Create

#### Component Structure Directories
- **app/ts/client/src/components/layout/** - Layout components
- **app/ts/client/src/components/common/** - Common utility components
- **app/ts/client/src/components/data/** - Data display components
- **app/ts/client/src/components/forms/** - Form-related components (may exist from Phase 5)

#### Common Components
- **app/ts/client/src/components/common/LoadingSpinner.tsx** - Spinner for async operations
- **app/ts/client/src/components/common/ErrorAlert.tsx** - Error message display
- **app/ts/client/src/components/common/ErrorBoundary.tsx** - React error boundary
- **app/ts/client/src/components/common/EmptyState.tsx** - Empty data state component
- **app/ts/client/src/components/common/ConfirmDialog.tsx** - Confirmation modal

#### Layout Components
- **app/ts/client/src/components/layout/PageHeader.tsx** - Consistent page headers
- **app/ts/client/src/components/layout/AppLayout.tsx** - Main application layout
- **app/ts/client/src/components/layout/Sidebar.tsx** - Navigation sidebar
- **app/ts/client/src/components/layout/MainContent.tsx** - Content wrapper with spacing

#### Data Display Components
- **app/ts/client/src/components/data/DataTable.tsx** - Generic data table
- **app/ts/client/src/components/data/DataCard.tsx** - Card for displaying data items
- **app/ts/client/src/components/data/StatusBadge.tsx** - Status indicator badge
- **app/ts/client/src/components/data/MetricCard.tsx** - Display metrics/stats

#### Component Tests
- **app/ts/client/tests/unit/components/LoadingSpinner.test.tsx**
- **app/ts/client/tests/unit/components/ErrorAlert.test.tsx**
- **app/ts/client/tests/unit/components/ErrorBoundary.test.tsx**
- **app/ts/client/tests/unit/components/PageHeader.test.tsx**
- **app/ts/client/tests/unit/components/DataTable.test.tsx**
- **app/ts/client/tests/unit/components/DataCard.test.tsx**
- **app/ts/client/tests/unit/components/StatusBadge.test.tsx**

#### Component Index/Barrel Files
- **app/ts/client/src/components/common/index.ts** - Export common components
- **app/ts/client/src/components/layout/index.ts** - Export layout components
- **app/ts/client/src/components/data/index.ts** - Export data components

#### Documentation
- **app/ts/client/src/components/README.md** - Component library documentation

### Files to Modify
- **app/ts/client/src/App.tsx** - Use AppLayout and update structure
- **app/ts/client/src/main.tsx** - Add ErrorBoundary wrapper

## Step by Step Tasks

### 1. Create Component Directory Structure

**Reference:** Review `.claude/references/ts/react/` for React 19 component patterns and best practices.

**Tasks:**
- Create directory structure:
  ```
  app/ts/client/src/components/
  ├── common/          # Utility components
  ├── layout/          # Layout/structure components
  ├── data/            # Data display components
  └── forms/           # Form components (may exist)
  ```
- Create index.ts barrel files in each directory for clean exports
- Create components/README.md documenting organization

**Validation:**
- Directories exist with correct structure
- Index files export correctly (empty for now)

---

### 2. Create LoadingSpinner Component

**Reference:** `.claude/references/ts/material-ui/` for MUI CircularProgress usage and theming.

**Tasks:**
- Create `app/ts/client/src/components/common/LoadingSpinner.tsx`:
  ```typescript
  import { Box, CircularProgress, Typography } from '@mui/material';
  import type { CircularProgressProps } from '@mui/material';

  interface LoadingSpinnerProps {
    /** Size of the spinner */
    size?: CircularProgressProps['size'];
    /** Optional loading message */
    message?: string;
    /** Center the spinner in container */
    center?: boolean;
    /** Full screen overlay */
    fullScreen?: boolean;
  }

  export function LoadingSpinner({
    size = 40,
    message,
    center = false,
    fullScreen = false
  }: LoadingSpinnerProps) {
    // Implementation
  }
  ```
- Support multiple spinner modes:
  - Inline spinner (default)
  - Centered in container
  - Full-screen overlay
- Use Material-UI CircularProgress
- Support custom size and optional message
- Apply theme colors via `color="primary"`

**Validation:**
- Component renders with different prop combinations
- Theme colors apply correctly
- TypeScript types are correct

---

### 3. Create ErrorAlert Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Alert component and severity levels.

**Tasks:**
- Create `app/ts/client/src/components/common/ErrorAlert.tsx`:
  ```typescript
  import { Alert, AlertTitle, Button } from '@mui/material';
  import type { AlertProps } from '@mui/material';

  interface ErrorAlertProps {
    /** Error message or Error object */
    error: Error | string;
    /** Alert severity */
    severity?: AlertProps['severity'];
    /** Optional title */
    title?: string;
    /** Optional retry action */
    onRetry?: () => void;
    /** Optional dismiss action */
    onDismiss?: () => void;
  }

  export function ErrorAlert({
    error,
    severity = 'error',
    title = 'Error',
    onRetry,
    onDismiss
  }: ErrorAlertProps) {
    // Implementation
  }
  ```
- Handle both Error objects and string messages
- Support severity levels (error, warning, info, success)
- Optional retry and dismiss actions
- Display error.message if Error object
- Use MUI Alert with AlertTitle

**Validation:**
- Component displays errors correctly
- Retry/dismiss callbacks work
- Different severity levels render correctly

---

### 4. Create ErrorBoundary Component

**Reference:** `.claude/references/ts/react/` for React 19 error boundary patterns.

**Tasks:**
- Create `app/ts/client/src/components/common/ErrorBoundary.tsx`:
  ```typescript
  import { Component, type ReactNode } from 'react';
  import { Box, Typography, Button } from '@mui/material';
  import { ErrorAlert } from './ErrorAlert';

  interface ErrorBoundaryProps {
    children: ReactNode;
    /** Fallback UI component */
    fallback?: (error: Error, reset: () => void) => ReactNode;
    /** Error callback */
    onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  }

  interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
  }

  export class ErrorBoundary extends Component<
    ErrorBoundaryProps,
    ErrorBoundaryState
  > {
    // Class component implementation with getDerivedStateFromError
  }
  ```
- Implement React error boundary (class component)
- Provide default fallback UI with error details
- Support custom fallback component
- Include "Reset" button to retry
- Call optional onError callback for logging
- Display error stack in development mode only

**Validation:**
- Error boundary catches rendering errors
- Fallback UI displays
- Reset functionality works
- Custom fallback renders if provided

---

### 5. Create EmptyState Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Box and Typography patterns.

**Tasks:**
- Create `app/ts/client/src/components/common/EmptyState.tsx`:
  ```typescript
  import { Box, Typography, Button } from '@mui/material';
  import type { ReactNode } from 'react';

  interface EmptyStateProps {
    /** Icon or illustration */
    icon?: ReactNode;
    /** Primary message */
    title: string;
    /** Secondary message */
    description?: string;
    /** Call to action button */
    action?: {
      label: string;
      onClick: () => void;
    };
  }

  export function EmptyState({
    icon,
    title,
    description,
    action
  }: EmptyStateProps) {
    // Implementation
  }
  ```
- Display icon/illustration (MUI Icon or custom)
- Show title and optional description
- Optional CTA button
- Center content vertically and horizontally
- Use theme spacing and typography

**Validation:**
- Component renders empty state correctly
- Action button triggers callback
- Works with and without icon/description

---

### 6. Create ConfirmDialog Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Dialog component.

**Tasks:**
- Create `app/ts/client/src/components/common/ConfirmDialog.tsx`:
  ```typescript
  import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

  interface ConfirmDialogProps {
    /** Dialog open state */
    open: boolean;
    /** Dialog title */
    title: string;
    /** Dialog message */
    message: string;
    /** Confirm button label */
    confirmLabel?: string;
    /** Cancel button label */
    cancelLabel?: string;
    /** Confirm button color */
    confirmColor?: 'primary' | 'error' | 'warning';
    /** Confirm callback */
    onConfirm: () => void;
    /** Cancel callback */
    onCancel: () => void;
    /** Loading state during confirm */
    loading?: boolean;
  }

  export function ConfirmDialog({ ... }: ConfirmDialogProps) {
    // Implementation
  }
  ```
- Use MUI Dialog component
- Support confirm/cancel actions
- Optional loading state on confirm button
- Configurable button labels and colors
- Keyboard support (Enter = confirm, Esc = cancel)

**Validation:**
- Dialog opens and closes correctly
- Confirm/cancel callbacks work
- Loading state disables buttons
- Keyboard shortcuts work

---

### 7. Create PageHeader Component

**Reference:** `.claude/references/ts/material-ui/` for MUI layout patterns.

**Tasks:**
- Create `app/ts/client/src/components/layout/PageHeader.tsx`:
  ```typescript
  import { Box, Typography, Breadcrumbs, Link } from '@mui/material';
  import type { ReactNode } from 'react';

  interface Breadcrumb {
    label: string;
    href?: string;
  }

  interface PageHeaderProps {
    /** Page title */
    title: string;
    /** Optional subtitle */
    subtitle?: string;
    /** Breadcrumb navigation */
    breadcrumbs?: Breadcrumb[];
    /** Action buttons on right side */
    actions?: ReactNode;
  }

  export function PageHeader({
    title,
    subtitle,
    breadcrumbs,
    actions
  }: PageHeaderProps) {
    // Implementation
  }
  ```
- Display page title with optional subtitle
- Optional breadcrumb navigation
- Action buttons aligned to right
- Consistent spacing using theme
- Responsive layout (stack on mobile)

**Validation:**
- Component renders with all props
- Breadcrumbs link correctly
- Actions align properly
- Responsive behavior works

---

### 8. Create AppLayout Component

**Reference:** `.claude/references/ts/material-ui/` for MUI layout components (Box, Container, AppBar).

**Tasks:**
- Create `app/ts/client/src/components/layout/AppLayout.tsx`:
  ```typescript
  import { Box, AppBar, Toolbar, Container } from '@mui/material';
  import type { ReactNode } from 'react';

  interface AppLayoutProps {
    /** Main content */
    children: ReactNode;
    /** Show sidebar */
    showSidebar?: boolean;
    /** Fixed header */
    fixedHeader?: boolean;
  }

  export function AppLayout({
    children,
    showSidebar = false,
    fixedHeader = true
  }: AppLayoutProps) {
    // Implementation
  }
  ```
- Create main application layout structure:
  - AppBar header with toolbar
  - Optional sidebar (conditionally rendered)
  - Main content area with Container
  - Footer (optional)
- Use CSS Grid or Flexbox for layout
- Proper spacing from theme
- Handle sidebar toggle state
- Responsive behavior (collapse sidebar on mobile)

**Validation:**
- Layout renders with header and content
- Sidebar shows/hides correctly
- Responsive behavior works
- Theme spacing applies

---

### 9. Create Sidebar Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Drawer component.

**Tasks:**
- Create `app/ts/client/src/components/layout/Sidebar.tsx`:
  ```typescript
  import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
  import type { ReactNode } from 'react';

  interface NavItem {
    label: string;
    icon?: ReactNode;
    href: string;
    active?: boolean;
  }

  interface SidebarProps {
    /** Navigation items */
    items: NavItem[];
    /** Open state */
    open: boolean;
    /** Close callback */
    onClose: () => void;
    /** Permanent drawer on desktop */
    permanent?: boolean;
  }

  export function Sidebar({
    items,
    open,
    onClose,
    permanent = false
  }: SidebarProps) {
    // Implementation
  }
  ```
- Use MUI Drawer (permanent on desktop, temporary on mobile)
- List navigation items with icons
- Highlight active item
- Support click navigation
- Configurable drawer width
- Smooth transitions

**Validation:**
- Sidebar opens/closes correctly
- Navigation items render
- Active state highlights correctly
- Responsive drawer behavior works

---

### 10. Create MainContent Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Container and spacing.

**Tasks:**
- Create `app/ts/client/src/components/layout/MainContent.tsx`:
  ```typescript
  import { Box, Container } from '@mui/material';
  import type { ReactNode } from 'react';
  import type { Breakpoint } from '@mui/material';

  interface MainContentProps {
    children: ReactNode;
    /** Max width breakpoint */
    maxWidth?: Breakpoint | false;
    /** Remove padding */
    disablePadding?: boolean;
  }

  export function MainContent({
    children,
    maxWidth = 'lg',
    disablePadding = false
  }: MainContentProps) {
    // Implementation
  }
  ```
- Wrap content in MUI Container
- Configurable max width
- Consistent padding from theme
- Option to disable padding for full-width content

**Validation:**
- Content wrapper renders correctly
- Max width applies
- Padding can be disabled

---

### 11. Create DataTable Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Table components.

**Tasks:**
- Create `app/ts/client/src/components/data/DataTable.tsx`:
  ```typescript
  import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';

  interface Column<T> {
    id: keyof T;
    label: string;
    align?: 'left' | 'center' | 'right';
    format?: (value: any) => string | ReactNode;
  }

  interface DataTableProps<T> {
    /** Column definitions */
    columns: Column<T>[];
    /** Row data */
    rows: T[];
    /** Loading state */
    loading?: boolean;
    /** Empty state message */
    emptyMessage?: string;
    /** Row click handler */
    onRowClick?: (row: T) => void;
  }

  export function DataTable<T extends { id: string | number }>({
    columns,
    rows,
    loading,
    emptyMessage,
    onRowClick
  }: DataTableProps<T>) {
    // Generic implementation
  }
  ```
- Generic data table component with TypeScript generics
- Column definitions with formatters
- Support loading state (skeleton rows)
- Empty state message
- Optional row click handler
- Use MUI Table components
- Responsive (scroll horizontally on mobile)

**Validation:**
- Table renders data correctly
- Column formatters work
- Loading state shows skeletons
- Empty state displays
- Row clicks work
- TypeScript generics infer correctly

---

### 12. Create DataCard Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Card component.

**Tasks:**
- Create `app/ts/client/src/components/data/DataCard.tsx`:
  ```typescript
  import { Card, CardContent, CardActions, Typography } from '@mui/material';
  import type { ReactNode } from 'react';

  interface DataCardProps {
    /** Card title */
    title: string;
    /** Card subtitle */
    subtitle?: string;
    /** Main content */
    children: ReactNode;
    /** Action buttons */
    actions?: ReactNode;
    /** Clickable card */
    onClick?: () => void;
    /** Elevation level */
    elevation?: number;
  }

  export function DataCard({
    title,
    subtitle,
    children,
    actions,
    onClick,
    elevation = 1
  }: DataCardProps) {
    // Implementation
  }
  ```
- Use MUI Card component
- Display title, optional subtitle
- Content area with children
- Optional action buttons in CardActions
- Support clickable cards (cursor pointer, hover effect)
- Configurable elevation
- Consistent spacing from theme

**Validation:**
- Card renders with all sections
- Click handler works
- Elevation applies
- Theme spacing works

---

### 13. Create StatusBadge Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Chip component.

**Tasks:**
- Create `app/ts/client/src/components/data/StatusBadge.tsx`:
  ```typescript
  import { Chip } from '@mui/material';
  import type { ChipProps } from '@mui/material';

  type Status = 'success' | 'error' | 'warning' | 'info' | 'default';

  interface StatusBadgeProps {
    /** Status type */
    status: Status;
    /** Label text */
    label: string;
    /** Size variant */
    size?: ChipProps['size'];
    /** Icon */
    icon?: ReactNode;
  }

  const statusColors: Record<Status, ChipProps['color']> = {
    success: 'success',
    error: 'error',
    warning: 'warning',
    info: 'info',
    default: 'default'
  };

  export function StatusBadge({
    status,
    label,
    size = 'small',
    icon
  }: StatusBadgeProps) {
    // Implementation
  }
  ```
- Use MUI Chip component
- Map status to color (success=green, error=red, etc.)
- Support custom icon
- Configurable size
- Consistent with theme

**Validation:**
- Badge renders with correct colors
- Status mapping works
- Icon displays if provided

---

### 14. Create MetricCard Component

**Reference:** `.claude/references/ts/material-ui/` for MUI Card and Typography.

**Tasks:**
- Create `app/ts/client/src/components/data/MetricCard.tsx`:
  ```typescript
  import { Card, CardContent, Typography, Box } from '@mui/material';
  import type { ReactNode } from 'react';

  interface MetricCardProps {
    /** Metric title */
    title: string;
    /** Metric value */
    value: string | number;
    /** Optional icon */
    icon?: ReactNode;
    /** Trend indicator */
    trend?: {
      value: number;
      label: string;
      direction: 'up' | 'down';
    };
    /** Color theme */
    color?: 'primary' | 'secondary' | 'success' | 'error';
  }

  export function MetricCard({
    title,
    value,
    icon,
    trend,
    color = 'primary'
  }: MetricCardProps) {
    // Implementation
  }
  ```
- Display metric title and large value
- Optional icon (top right)
- Optional trend indicator (percentage change with up/down arrow)
- Color variants from theme
- Use large typography for value
- Consistent card spacing

**Validation:**
- Metric displays correctly
- Trend shows up/down correctly
- Colors apply from theme
- Icon positions correctly

---

### 15. Create Component Barrel Exports

**Tasks:**
- Create `app/ts/client/src/components/common/index.ts`:
  ```typescript
  export * from './LoadingSpinner';
  export * from './ErrorAlert';
  export * from './ErrorBoundary';
  export * from './EmptyState';
  export * from './ConfirmDialog';
  ```
- Create `app/ts/client/src/components/layout/index.ts`:
  ```typescript
  export * from './PageHeader';
  export * from './AppLayout';
  export * from './Sidebar';
  export * from './MainContent';
  ```
- Create `app/ts/client/src/components/data/index.ts`:
  ```typescript
  export * from './DataTable';
  export * from './DataCard';
  export * from './StatusBadge';
  export * from './MetricCard';
  ```

**Validation:**
- Barrel exports work correctly
- Can import from `@/components/common`
- TypeScript resolves imports

---

### 16. Write Component Tests

**Reference:** `.claude/references/ts/react/` for Testing Library patterns.

**Tasks:**
- Create test files for each component:
  - `tests/unit/components/LoadingSpinner.test.tsx`
  - `tests/unit/components/ErrorAlert.test.tsx`
  - `tests/unit/components/ErrorBoundary.test.tsx`
  - `tests/unit/components/PageHeader.test.tsx`
  - `tests/unit/components/DataTable.test.tsx`
  - `tests/unit/components/StatusBadge.test.tsx`
- For each test file, include:
  - Rendering tests (component renders without errors)
  - Props tests (component responds to different props)
  - Interaction tests (clicks, callbacks fire correctly)
  - Theme integration tests (theme colors apply)
  - Accessibility tests (ARIA attributes, keyboard navigation)
- Use Testing Library best practices:
  - Query by role, not test IDs
  - Use `screen` queries
  - Test user behavior, not implementation
  - Use `userEvent` for interactions

**Example test structure:**
```typescript
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { LoadingSpinner } from '@/components/common';
import { theme } from '@/theme';

describe('LoadingSpinner', () => {
  it('renders spinner', () => {
    render(
      <ThemeProvider theme={theme}>
        <LoadingSpinner />
      </ThemeProvider>
    );
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays message when provided', () => {
    render(
      <ThemeProvider theme={theme}>
        <LoadingSpinner message="Loading data..." />
      </ThemeProvider>
    );
    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });
});
```

**Validation:**
- `pnpm --filter client test` passes all component tests
- Coverage includes all new components
- Tests follow Testing Library best practices

---

### 17. Update App.tsx to Use Components

**Tasks:**
- Update `app/ts/client/src/App.tsx`:
  - Wrap content in `<AppLayout>`
  - Use `<PageHeader>` for page title
  - Use `<MainContent>` for content wrapper
  - Add example usage of components (LoadingSpinner, ErrorAlert)
  - Demonstrate data components with mock data
- Example structure:
  ```typescript
  import { AppLayout, PageHeader, MainContent } from '@/components/layout';
  import { DataCard, StatusBadge } from '@/components/data';

  export function App() {
    return (
      <AppLayout>
        <MainContent>
          <PageHeader
            title="Dashboard"
            breadcrumbs={[
              { label: 'Home', href: '/' },
              { label: 'Dashboard' }
            ]}
          />
          {/* Content using new components */}
        </MainContent>
      </AppLayout>
    );
  }
  ```

**Validation:**
- App renders with new layout components
- Page looks consistent with theme
- Components integrate properly

---

### 18. Add ErrorBoundary to main.tsx

**Tasks:**
- Update `app/ts/client/src/main.tsx`:
  - Wrap entire app in `<ErrorBoundary>`
  - Add error logging callback
  - Provide custom fallback UI (optional)
- Example:
  ```typescript
  import { ErrorBoundary } from '@/components/common';

  root.render(
    <StrictMode>
      <ErrorBoundary
        onError={(error, errorInfo) => {
          console.error('Application error:', error, errorInfo);
          // Send to error tracking service (Sentry, etc.)
        }}
      >
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </StrictMode>
  );
  ```

**Validation:**
- Error boundary catches errors
- Error logging works
- Fallback UI displays on error

---

### 19. Create Component Documentation

**Tasks:**
- Create `app/ts/client/src/components/README.md`:
  - Document component organization
  - Explain each component directory
  - Provide usage examples for each component
  - Document component props and variants
  - Include best practices for creating new components
  - Show how to import from barrel files
- Add JSDoc comments to all component files:
  - Component description
  - Prop descriptions
  - Usage examples
  - @example tags with code samples

**Example JSDoc:**
```typescript
/**
 * Loading spinner component for async operations.
 *
 * @example
 * ```tsx
 * <LoadingSpinner message="Loading data..." center />
 * ```
 *
 * @example Full screen overlay
 * ```tsx
 * <LoadingSpinner fullScreen message="Please wait..." />
 * ```
 */
export function LoadingSpinner(props: LoadingSpinnerProps) {
  // ...
}
```

**Validation:**
- README is comprehensive and clear
- JSDoc comments provide helpful context
- Examples are accurate and useful

---

### 20. Run Component Validation

**Tasks:**
- Run all component tests:
  ```bash
  pnpm --filter client test
  ```
- Run TypeScript type checking:
  ```bash
  pnpm --filter client type-check
  ```
- Run linting:
  ```bash
  pnpm --filter client lint
  ```
- Start dev server and manually verify:
  ```bash
  pnpm --filter client dev
  ```
  - Check all components render correctly
  - Verify theme integration
  - Test interactions (clicks, hovers)
  - Check responsive behavior
  - Verify accessibility (keyboard navigation)

**Validation:**
- All tests pass
- TypeScript has no errors
- Linting passes
- Components work correctly in browser
- No console errors or warnings

## Validation Commands

Execute every command to validate this phase is complete with zero regressions.

**TypeScript & Code Quality:**
- `pnpm --filter client type-check` - TypeScript strict mode passes
- `pnpm --filter client lint` - Biome linting passes
- `pnpm --filter client format:check` - Code formatting is correct

**Testing:**
- `pnpm --filter client test` - All component unit tests pass
- `pnpm --filter client test:coverage` - Coverage includes component library

**Development:**
- `pnpm --filter client dev` - Dev server starts without errors
- Manual browser testing:
  - Visit http://localhost:5173
  - Verify AppLayout renders with header
  - Check PageHeader displays correctly
  - Test LoadingSpinner variants
  - Test ErrorAlert with different severities
  - Verify DataTable with sample data
  - Check StatusBadge colors
  - Test responsive behavior (resize browser)
  - Verify theme integration (all colors from theme)

**Component Verification:**
- All components export from barrel files
- All components have TypeScript types
- All components have tests
- All components integrate with theme
- All components have JSDoc documentation

## Success Criteria
- ✅ Component library organized in clear directory structure (common, layout, data)
- ✅ All common components created (LoadingSpinner, ErrorAlert, ErrorBoundary, EmptyState, ConfirmDialog)
- ✅ All layout components created (PageHeader, AppLayout, Sidebar, MainContent)
- ✅ All data components created (DataTable, DataCard, StatusBadge, MetricCard)
- ✅ Components use Material-UI v7 with global theme integration
- ✅ All components have proper TypeScript types with strict mode
- ✅ All components have comprehensive unit tests
- ✅ Barrel exports work for clean imports
- ✅ App.tsx uses new layout components
- ✅ ErrorBoundary wraps application in main.tsx
- ✅ Component documentation exists with usage examples
- ✅ All validation commands pass with zero errors
- ✅ Components work correctly in browser

## Notes

### Component Design Principles
- **Composability**: Components should be composable and reusable
- **Single Responsibility**: Each component has one clear purpose
- **Props over Configuration**: Use props for customization, not global config
- **Theme Integration**: Always use theme values, never hard-coded colors/spacing
- **Accessibility**: Include ARIA attributes and keyboard navigation
- **TypeScript**: Strict typing with proper interfaces

### Material-UI v7 Best Practices
Per `.claude/references/ts/material-ui/`:
- Use `sx` prop for one-off customizations
- Use theme spacing function: `theme.spacing(2)` or `sx={{ p: 2 }}`
- Use theme palette: `theme.palette.primary.main` or `color="primary"`
- Named imports for tree-shaking: `import Button from '@mui/material/Button'`
- Responsive props: `sx={{ width: { xs: '100%', md: '50%' } }}`

### Testing Best Practices
Per `.claude/references/ts/react/`:
- Query by role, not test IDs: `screen.getByRole('button')`
- Test user behavior: "when user clicks X, Y happens"
- Use `userEvent` over `fireEvent`: `await userEvent.click(button)`
- Wrap in ThemeProvider for components using MUI
- Test accessibility: check ARIA attributes, keyboard navigation

### Component Organization
- **common/**: Utility components used across the app (LoadingSpinner, ErrorAlert)
- **layout/**: Structural components for page layout (AppLayout, Sidebar, PageHeader)
- **data/**: Components for displaying data (DataTable, DataCard, StatusBadge)
- **forms/**: Form-specific components (may be populated in Phase 5)

### Future Enhancements
- Add Storybook for component documentation and visual testing
- Add more data visualization components (charts, graphs)
- Add animation components using Framer Motion
- Add virtualized table for large datasets
- Add drag-and-drop components
- Add advanced filter/search components

### Performance Considerations
- Use React.memo() for expensive components that re-render frequently
- Use useMemo() for expensive computations in components
- Lazy load components that aren't immediately needed
- DataTable should support virtualization for large datasets (future enhancement)

### Accessibility (a11y)
- All interactive components have proper ARIA labels
- Keyboard navigation works (Tab, Enter, Escape)
- Focus management (modals trap focus, return focus on close)
- Color contrast meets WCAG AA standards (use theme colors)
- Screen reader friendly (semantic HTML, ARIA attributes)
