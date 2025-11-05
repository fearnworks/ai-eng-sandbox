# Component Library

This directory contains the reusable UI component library for the AgentEnv application. All components are built with Material-UI v7 and integrate seamlessly with the global theme.

## Directory Structure

```
components/
├── common/          # Utility components (LoadingSpinner, ErrorAlert, etc.)
├── layout/          # Layout/structure components (AppLayout, PageHeader, etc.)
├── data/            # Data display components (DataTable, DataCard, etc.)
├── forms/           # Form components (CreateAgentForm, etc.)
└── README.md        # This file
```

## Component Categories

### Common Components (`common/`)

Utility components used throughout the application for feedback and interaction.

#### LoadingSpinner

Displays loading state with optional message. Supports inline, centered, and fullscreen modes.

```tsx
import { LoadingSpinner } from '@/components/common';

// Basic usage
<LoadingSpinner />

// With message
<LoadingSpinner message="Loading agents..." />

// Centered in container
<LoadingSpinner center message="Please wait..." />

// Full screen overlay
<LoadingSpinner fullScreen message="Processing..." />
```

#### ErrorAlert

Displays error messages with optional retry and dismiss actions.

```tsx
import { ErrorAlert } from '@/components/common';

// Basic error
<ErrorAlert error="Failed to load data" />

// With Error object
<ErrorAlert error={new Error('Network error')} />

// With retry action
<ErrorAlert
  error="Failed to save"
  onRetry={() => refetch()}
  onDismiss={() => setError(null)}
/>

// Different severity
<ErrorAlert error="Warning message" severity="warning" />
```

#### ErrorBoundary

React error boundary component to catch and handle rendering errors.

```tsx
import { ErrorBoundary } from '@/components/common';

// Wrap your app or components
<ErrorBoundary onError={(error) => console.error(error)}>
  <App />
</ErrorBoundary>

// With custom fallback
<ErrorBoundary
  fallback={(error, reset) => (
    <div>
      <h1>Oops! {error.message}</h1>
      <button onClick={reset}>Try again</button>
    </div>
  )}
>
  <App />
</ErrorBoundary>
```

#### EmptyState

Displays empty state with optional icon, description, and call-to-action.

```tsx
import { EmptyState } from '@/components/common';
import InboxIcon from '@mui/icons-material/Inbox';

// Basic empty state
<EmptyState title="No agents found" />

// With description and action
<EmptyState
  title="No agents found"
  description="Create your first agent to get started"
  action={{
    label: "Create Agent",
    onClick: () => navigate('/create')
  }}
/>

// With icon
<EmptyState
  icon={<InboxIcon sx={{ fontSize: 64 }} />}
  title="No data available"
/>
```

#### ConfirmDialog

Confirmation dialog for destructive or important actions.

```tsx
import { ConfirmDialog } from '@/components/common';

const [showDialog, setShowDialog] = useState(false);

<ConfirmDialog
  open={showDialog}
  title="Delete Agent"
  message="Are you sure? This action cannot be undone."
  confirmLabel="Delete"
  confirmColor="error"
  onConfirm={handleDelete}
  onCancel={() => setShowDialog(false)}
  loading={isDeleting}
/>
```

---

### Layout Components (`layout/`)

Structural components for consistent page layouts and navigation.

#### AppLayout

Main application layout with header, optional sidebar, and content area.

```tsx
import { AppLayout } from '@/components/layout';

<AppLayout title="AgentEnv" showSidebar>
  <YourPageContent />
</AppLayout>
```

**Props:**
- `title` - App title in header
- `showSidebar` - Show/hide navigation sidebar
- `fixedHeader` - Fix header to top (default: true)

#### PageHeader

Consistent page header with title, subtitle, breadcrumbs, and actions.

```tsx
import { PageHeader } from '@/components/layout';
import { Button } from '@mui/material';

<PageHeader
  title="Agents"
  subtitle="Manage your AI agents"
  breadcrumbs={[
    { label: 'Home', href: '/' },
    { label: 'Agents' }
  ]}
  actions={
    <>
      <Button variant="outlined">Export</Button>
      <Button variant="contained">Create Agent</Button>
    </>
  }
/>
```

#### Sidebar

Navigation sidebar with responsive behavior (permanent on desktop, temporary on mobile).

```tsx
import { Sidebar } from '@/components/layout';
import HomeIcon from '@mui/icons-material/Home';
import SettingsIcon from '@mui/icons-material/Settings';

<Sidebar
  items={[
    { label: 'Home', href: '/', icon: <HomeIcon />, active: true },
    { label: 'Settings', href: '/settings', icon: <SettingsIcon /> }
  ]}
  open={sidebarOpen}
  onClose={() => setSidebarOpen(false)}
  permanent
/>
```

#### MainContent

Content wrapper with consistent spacing and max width.

```tsx
import { MainContent } from '@/components/layout';

// Default (lg max width with padding)
<MainContent>
  <YourContent />
</MainContent>

// Full width without padding
<MainContent maxWidth={false} disablePadding>
  <FullWidthComponent />
</MainContent>
```

---

### Data Display Components (`data/`)

Components for displaying data in various formats.

#### DataTable

Generic table component with TypeScript generics, loading states, and empty states.

```tsx
import { DataTable, type Column } from '@/components/data';

interface Agent {
  id: string;
  name: string;
  status: string;
  createdAt: Date;
}

const columns: Column<Agent>[] = [
  { id: 'name', label: 'Name' },
  { id: 'status', label: 'Status', align: 'center' },
  {
    id: 'createdAt',
    label: 'Created',
    format: (value) => new Date(value as Date).toLocaleDateString()
  }
];

<DataTable
  columns={columns}
  rows={agents}
  loading={isLoading}
  emptyMessage="No agents found"
  onRowClick={(agent) => navigate(`/agents/${agent.id}`)}
/>
```

#### DataCard

Card component for displaying data items with optional actions.

```tsx
import { DataCard } from '@/components/data';
import { Button } from '@mui/material';

<DataCard
  title="Agent Name"
  subtitle="Created 2 days ago"
  actions={
    <>
      <Button size="small">Edit</Button>
      <Button size="small" color="error">Delete</Button>
    </>
  }
>
  <Typography>Agent description and details...</Typography>
</DataCard>

// Clickable card
<DataCard
  title="Dashboard"
  onClick={() => navigate('/dashboard')}
>
  <Typography>View your analytics</Typography>
</DataCard>
```

#### StatusBadge

Status indicator badge with color mapping.

```tsx
import { StatusBadge } from '@/components/data';

<StatusBadge status="success" label="Active" />
<StatusBadge status="error" label="Failed" />
<StatusBadge status="warning" label="Pending" />
<StatusBadge status="info" label="Processing" />

// With icon
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

<StatusBadge
  status="success"
  label="Completed"
  icon={<CheckCircleIcon />}
/>
```

#### MetricCard

Card for displaying metrics and KPIs with optional trends.

```tsx
import { MetricCard } from '@/components/data';

// Basic metric
<MetricCard
  title="Total Agents"
  value={42}
  color="primary"
/>

// With trend
<MetricCard
  title="Active Users"
  value="1,234"
  trend={{ value: 12, label: 'vs last month', direction: 'up' }}
  color="success"
/>

// With icon
import PeopleIcon from '@mui/icons-material/People';

<MetricCard
  title="Team Size"
  value={8}
  icon={<PeopleIcon />}
/>
```

---

## Design Principles

### Composability
Components are designed to be composed together. Use small, focused components to build complex UIs.

```tsx
<AppLayout>
  <MainContent>
    <PageHeader title="Dashboard" />
    <DataCard title="Metrics">
      <StatusBadge status="success" label="Healthy" />
    </DataCard>
  </MainContent>
</AppLayout>
```

### Theme Integration
All components use theme values for colors, spacing, typography, and breakpoints. Never hardcode values.

```tsx
// Good - uses theme
<Box sx={{ p: 2, color: 'primary.main' }}>

// Bad - hardcoded values
<Box sx={{ padding: '16px', color: '#1976d2' }}>
```

### TypeScript Strict Mode
All components have proper TypeScript types with strict mode enabled.

```tsx
// Proper prop interfaces
interface MyComponentProps {
  title: string;
  onClick?: () => void;
  children: ReactNode;
}
```

### Accessibility
Components follow accessibility best practices:
- Semantic HTML elements
- ARIA attributes where needed
- Keyboard navigation support
- Proper focus management

### Testing
Every component has unit tests using Testing Library:
- Query by role, not test IDs
- Test user behavior, not implementation
- Include accessibility tests

## Import Patterns

### Barrel Exports
Use barrel exports for clean imports:

```tsx
// Good - barrel export
import { LoadingSpinner, ErrorAlert } from '@/components/common';
import { DataTable, StatusBadge } from '@/components/data';
import { AppLayout, PageHeader } from '@/components/layout';

// Avoid - direct imports
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
```

### Path Aliases
Use the `@/` alias for absolute imports:

```tsx
import { LoadingSpinner } from '@/components/common';
import { useHealthCheck } from '@/hooks/api/useHealthCheck';
```

## Creating New Components

When creating new components, follow these guidelines:

### 1. Component Structure
```tsx
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface MyComponentProps {
  /** Prop description */
  title: string;
  /** Optional prop */
  subtitle?: string;
  children: ReactNode;
}

/**
 * Component description.
 *
 * @example
 * ```tsx
 * <MyComponent title="Hello">
 *   <p>Content</p>
 * </MyComponent>
 * ```
 */
export function MyComponent({ title, subtitle, children }: MyComponentProps) {
  return (
    <Box>
      <Typography variant="h6">{title}</Typography>
      {subtitle && <Typography variant="body2">{subtitle}</Typography>}
      {children}
    </Box>
  );
}
```

### 2. Add Tests
Create a test file in `tests/unit/components/`:

```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@/tests/utils/test-utils';
import { MyComponent } from '@/components/common';

describe('MyComponent', () => {
  it('renders title', () => {
    render(<MyComponent title="Test">Content</MyComponent>);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
});
```

### 3. Export from Barrel
Add to the appropriate `index.ts`:

```tsx
// components/common/index.ts
export * from './MyComponent';
```

### 4. Document Usage
Add examples to this README in the appropriate section.

## Best Practices

### Styling
- Use `sx` prop for one-off styles
- Use theme spacing: `sx={{ p: 2 }}` not `sx={{ padding: '16px' }}`
- Use theme breakpoints: `sx={{ width: { xs: '100%', md: '50%' } }}`
- Use theme colors: `color="primary.main"` not `color="#1976d2"`

### Props
- Use TypeScript interfaces for prop types
- Document props with JSDoc comments
- Provide sensible defaults
- Make optional props truly optional

### Performance
- Use `React.memo()` for expensive components
- Use `useMemo()` for expensive computations
- Avoid unnecessary re-renders
- Lazy load heavy components

### Accessibility
- Use semantic HTML (`<button>` not `<div onClick>`)
- Add ARIA labels where needed
- Ensure keyboard navigation works
- Test with screen readers
- Maintain color contrast (WCAG AA)

## Related Documentation

- [Material-UI v7 Docs](https://mui.com/)
- [React 19 Docs](https://react.dev/)
- [Testing Library Docs](https://testing-library.com/)
- [TypeScript Docs](https://www.typescriptlang.org/)

## Support

For questions or issues with components, check:
1. Component JSDoc comments
2. Component tests for usage examples
3. Material-UI documentation
4. Project theme configuration in `src/theme.ts`
