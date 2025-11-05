# Feature: Settings Menu with Devtools Toggle

## Feature Description
Add a settings menu to the top-right corner of the application's app bar that provides user control over developer tools visibility. The menu will allow users to toggle the TanStack Router Devtools and TanStack Query Devtools on and off at runtime, with preferences persisted across sessions using localStorage. The menu will be accessible via a settings icon button and will use Material UI's Popover component to display toggle switches for each devtools option.

## User Story
As a developer using AgentEnv
I want to control the visibility of TanStack Router and Query devtools through a settings menu
So that I can enable/disable these tools based on my current debugging needs without cluttering the interface

## Problem Statement
Currently, the TanStack Router Devtools and TanStack Query Devtools are hardcoded in the application:
- Router Devtools are only shown in development mode with no user control (`__root.tsx:25`)
- Query Devtools are always included but start closed with no toggle option (`main.tsx:41`)

Developers working on the application have no runtime control over these tools' visibility, which can be distracting during certain workflows or helpful during debugging sessions. There is no user-facing preferences system to manage these settings.

## Solution Statement
Implement a comprehensive settings system that includes:
1. A new **DevToolsContext** for centralized state management following the existing ColorModeContext pattern
2. A **SettingsMenu component** using Material UI Popover with Switch controls for each devtools option
3. **localStorage persistence** to remember user preferences across sessions
4. **Integration points** in `__root.tsx` and `main.tsx` to conditionally render devtools based on settings
5. A **settings icon button** in the AppBar's Toolbar positioned at the top-right corner

This solution follows existing codebase patterns for state management, component structure, and Material UI usage, ensuring consistency and maintainability.

## Relevant Files
Use these files to implement the feature:

- **`app/ts/client/src/components/layout/AppLayout.tsx`** - Main app bar component where the settings icon button will be added to the Toolbar
- **`app/ts/client/src/routes/__root.tsx`** - Contains TanStack Router Devtools rendering logic that needs conditional control
- **`app/ts/client/src/main.tsx`** - Contains TanStack Query Devtools rendering and app-level context providers
- **`app/ts/client/src/theme/ColorModeContext.tsx`** - Reference pattern for creating the new DevToolsContext with similar structure
- **`app/ts/client/src/hooks/useResizableWidth.ts`** - Reference pattern for localStorage persistence implementation
- **`app/ts/client/src/hooks/index.ts`** - Central export point for hooks that will need to export the new useDevToolsSettings hook
- **`app/ts/client/src/components/common/index.ts`** - Export file for common components
- **`.claude/references/ts/material-ui/llms.txt`** - Material UI component reference documentation

### New Files
- **`app/ts/client/src/contexts/DevToolsContext.tsx`** - New context provider for managing devtools visibility state with localStorage persistence
- **`app/ts/client/src/components/layout/SettingsMenu.tsx`** - New settings menu component using Material UI Popover with Switch controls
- **`app/ts/client/src/contexts/index.ts`** - New export file for contexts (if doesn't exist)

## Implementation Plan

### Phase 1: Foundation
Create the core infrastructure for settings management by implementing a DevToolsContext following the existing ColorModeContext pattern. This context will manage the state of devtools visibility settings and handle localStorage persistence. The context will be provider-wrapped around the application in `main.tsx` to make settings available throughout the component tree.

### Phase 2: Core Implementation
Build the SettingsMenu component using Material UI's Popover, IconButton, Switch, and List components. The menu will display toggle switches for Router Devtools and Query Devtools, styled consistently with the existing theme system. Integrate this menu into the AppLayout component's Toolbar, positioning it at the top-right corner.

### Phase 3: Integration
Connect the devtools rendering logic in `__root.tsx` and `main.tsx` to consume the DevToolsContext, replacing hardcoded visibility logic with conditional rendering based on user settings. Ensure proper cleanup and state synchronization across the application.

## Step by Step Tasks

### Create DevTools Context Provider
- Create `src/contexts/DevToolsContext.tsx` with TypeScript interface for `DevToolsSettings` containing `showRouterDevtools` and `showQueryDevtools` boolean properties
- Implement `DevToolsProvider` component that manages state with `useState` initialized from localStorage (following the `useResizableWidth` pattern)
- Add `useEffect` hook to persist settings changes to localStorage with proper error handling
- Export `useDevToolsSettings` custom hook for consuming the context
- Include JSDoc comments documenting the context, provider props, and hook usage with examples
- Set default values: `showRouterDevtools: false`, `showQueryDevtools: true` (matching current behavior where Query devtools are included by default)
- Add proper TypeScript types for all functions and state

### Create Settings Menu Component
- Create `src/components/layout/SettingsMenu.tsx` component with proper TypeScript interface for props
- Import Material UI components: `IconButton`, `Popover`, `List`, `ListItem`, `Switch`, `FormControlLabel`, `Typography`, `Divider`, `Box`
- Import `SettingsIcon` from `@mui/icons-material/Settings`
- Implement state management for Popover anchor element using `useState<HTMLElement | null>`
- Add `IconButton` with `SettingsIcon` that sets anchor element on click
- Implement `Popover` component with `anchorOrigin: { vertical: 'bottom', horizontal: 'right' }` and `transformOrigin: { vertical: 'top', horizontal: 'right' }`
- Add `List` component inside Popover containing two `ListItem` elements with `FormControlLabel` and `Switch` for each devtools setting
- Connect Switch components to `useDevToolsSettings` hook to read and update settings
- Style menu with consistent spacing using `theme.spacing()` and proper padding (minimum width 280px)
- Add descriptive labels: "Router Devtools" and "Query Devtools"
- Add optional `Typography` header "Developer Tools" with `variant="subtitle2"` at top of menu
- Include proper ARIA labels for accessibility
- Add JSDoc documentation with usage examples

### Export New Context and Component
- Create `src/contexts/index.ts` if it doesn't exist and export `DevToolsProvider` and `useDevToolsSettings`
- Update `src/components/layout/index.ts` to export `SettingsMenu` component
- Update `src/hooks/index.ts` to re-export `useDevToolsSettings` from contexts for convenience

### Integrate Settings Menu into AppBar
- Open `src/components/layout/AppLayout.tsx` and import `SettingsMenu` component
- Add `SettingsMenu` component inside the `Toolbar`, positioned after the navigation buttons but before the mobile menu icon
- Wrap in a `Box` with `sx={{ marginLeft: 'auto' }}` to push it to the right side of the app bar
- Ensure proper spacing with existing elements using `theme.spacing()` or `gap` in parent Box
- Test responsive behavior to ensure settings icon is visible on both desktop and mobile viewports

### Wrap Application with DevTools Provider
- Open `src/main.tsx` and import `DevToolsProvider` from `src/contexts`
- Add `DevToolsProvider` as a wrapper around the existing `ColorModeProvider` (or as a sibling wrapper)
- Ensure provider is high enough in the tree to be accessible by both `__root.tsx` and `main.tsx` components
- Verify provider placement doesn't interfere with existing QueryClient or Router initialization

### Update Router Devtools Rendering
- Open `src/routes/__root.tsx` and import `useDevToolsSettings` hook
- Call `useDevToolsSettings()` inside the Outlet component function to access `showRouterDevtools` setting
- Replace the existing conditional `{import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}` at line 25
- Update to: `{showRouterDevtools && <TanStackRouterDevtools position="bottom-right" />}`
- Ensure devtools still respect development mode by combining conditions: `{import.meta.env.DEV && showRouterDevtools && <TanStackRouterDevtools position="bottom-right" />}`
- This ensures devtools only appear in development mode AND when user has enabled them

### Update Query Devtools Rendering
- Open `src/main.tsx` and ensure `useDevToolsSettings` hook is accessible
- Move `ReactQueryDevtools` component inside a wrapper component that can use hooks (create inline component if necessary)
- Alternatively, consume settings at the router level and pass as prop to control devtools visibility
- Replace `<ReactQueryDevtools initialIsOpen={false} />` at line 41 with conditional rendering based on `showQueryDevtools` setting
- Maintain `initialIsOpen={false}` when devtools are shown to preserve existing behavior
- Structure: `{showQueryDevtools && <ReactQueryDevtools initialIsOpen={false} />}`

### Create Unit Tests for DevTools Context
- Create `src/contexts/DevToolsContext.test.tsx` using Vitest and React Testing Library
- Test default settings initialization with empty localStorage
- Test settings initialization from existing localStorage values
- Test settings updates trigger localStorage persistence
- Test error handling for corrupted localStorage data
- Test hook throws error when used outside provider
- Test multiple consumers receive synchronized state updates
- Use `renderHook` from `@testing-library/react` for hook testing
- Mock localStorage using Vitest's `vi.spyOn()`

### Create Unit Tests for Settings Menu Component
- Create `src/components/layout/SettingsMenu.test.tsx`
- Test menu opens when settings icon is clicked
- Test menu closes when clicking outside (using Popover's `onClose`)
- Test Router Devtools switch toggles setting correctly
- Test Query Devtools switch toggles setting correctly
- Test switches reflect current settings state on mount
- Test accessibility attributes are present (ARIA labels)
- Test menu renders with correct Material UI theme styles
- Mock `useDevToolsSettings` hook to control test state
- Use `screen.getByRole()` queries for accessibility-focused testing

### Create Integration Tests for Devtools Visibility
- Create `src/__tests__/devtools-integration.test.tsx`
- Test Router Devtools appear/disappear when setting is toggled in development mode
- Test Query Devtools appear/disappear when setting is toggled
- Test settings persist after page reload (simulate by remounting app with localStorage intact)
- Test devtools respect both development mode AND user settings (Router Devtools should not show in production even if enabled)
- Test multiple users/sessions with different localStorage values
- Use Vitest's `beforeEach` to clear localStorage between tests
- Mark as integration test if needed: `describe.integration()` or similar marker

### Manual Testing and Validation
- Start the development server with `pnpm dev`
- Open the application in browser at http://localhost:5173
- Click the settings icon in the top-right corner of the app bar
- Verify popover menu appears with two switches
- Toggle Router Devtools on and verify TanStack Router Devtools appear at bottom-right
- Toggle Router Devtools off and verify they disappear
- Toggle Query Devtools off and verify TanStack Query Devtools button disappears
- Toggle Query Devtools on and verify they reappear
- Refresh the page and verify settings are persisted (devtools visibility maintained)
- Test in both light and dark theme modes to ensure proper styling
- Test responsive behavior on mobile viewport (settings icon should remain accessible)
- Clear localStorage and verify default settings are applied
- Run `pnpm type-check` to ensure no TypeScript errors
- Run `pnpm lint` to ensure code style compliance

### Run Validation Commands
- Execute `pnpm type-check` to validate TypeScript compilation with zero errors
- Execute `pnpm lint` to validate code style and linting rules pass
- Execute `pnpm test:run` to run all unit and integration tests with 100% pass rate
- Execute `pnpm dev` to manually verify feature works end-to-end in browser
- Execute `cd app/server && uv run pytest` to ensure no server-side regressions
- Execute `pnpm build` to ensure production build succeeds without errors
- Verify bundle size impact is minimal (devtools are already in bundle, this just adds toggle UI)

## Testing Strategy

### Unit Tests
- **DevToolsContext Tests**: Verify state initialization, localStorage read/write, error handling, and hook behavior outside provider context
- **SettingsMenu Component Tests**: Verify menu open/close interactions, switch toggle functionality, state synchronization, and accessibility attributes
- **Hook Tests**: Test `useDevToolsSettings` returns correct values and updates propagate to all consumers

### Integration Tests
- **Devtools Visibility Integration**: Test end-to-end flow of toggling settings and observing devtools appear/disappear in the rendered output
- **Persistence Integration**: Test settings survive page reloads by remounting the entire app with localStorage intact
- **Multi-Context Integration**: Verify DevToolsContext works alongside existing ColorModeContext without conflicts

### Edge Cases
- **Corrupted localStorage**: Settings data is malformed or contains unexpected types (should fallback to defaults)
- **localStorage unavailable**: Browser has localStorage disabled or quota exceeded (should gracefully degrade)
- **Concurrent updates**: Multiple tabs/windows updating settings simultaneously (should use last write wins)
- **Development vs Production**: Router Devtools should never appear in production builds regardless of settings
- **Initial mount race conditions**: Context provider initializes before consumers mount
- **Theme switching**: Settings menu should render correctly in both light and dark themes
- **Mobile viewport**: Settings icon should remain accessible and menu should not overflow viewport
- **Keyboard navigation**: Menu should be navigable via keyboard for accessibility compliance

## Acceptance Criteria
- [ ] Settings icon button appears in top-right corner of app bar next to navigation items
- [ ] Clicking settings icon opens a popover menu positioned below and aligned to the right
- [ ] Menu contains two labeled switches: "Router Devtools" and "Query Devtools"
- [ ] Router Devtools switch controls visibility of TanStack Router Devtools (bottom-right position)
- [ ] Query Devtools switch controls visibility of TanStack Query Devtools button
- [ ] Settings are persisted to localStorage and restored on page reload
- [ ] Default settings match current behavior: Router Devtools off, Query Devtools on
- [ ] Router Devtools only appear in development mode (respect existing `import.meta.env.DEV` check)
- [ ] Menu styling is consistent with existing Material UI theme (light and dark modes)
- [ ] All TypeScript compilation passes with no errors (`pnpm type-check`)
- [ ] All linting rules pass (`pnpm lint`)
- [ ] All unit tests pass with 100% success rate
- [ ] All integration tests pass demonstrating end-to-end functionality
- [ ] No regressions in existing functionality (all existing tests still pass)
- [ ] Component includes proper JSDoc documentation with usage examples
- [ ] Accessibility: Menu is keyboard navigable and includes proper ARIA labels
- [ ] Mobile responsive: Settings icon and menu work on mobile viewports

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

- `pnpm type-check` - Validate TypeScript compilation with zero errors
- `pnpm lint` - Validate code style and linting rules pass
- `pnpm test:run` - Run all unit and integration tests with 100% pass rate
- `pnpm dev` - Start development server for manual testing (verify at http://localhost:5173)
- `cd app/server && uv run pytest` - Run server tests to validate no backend regressions
- `pnpm build` - Ensure production build succeeds without errors
- `pnpm biome check` - Run Biome formatter/linter checks if configured

## Notes

### Design Decisions
- **Default Settings**: Router Devtools default to OFF (they currently only show in dev mode, not always visible). Query Devtools default to ON (currently always included) to match existing behavior.
- **Development Mode Guard**: Router Devtools will respect both `import.meta.env.DEV` AND user settings, ensuring they never appear in production even if enabled.
- **localStorage Key**: Use `agentenv-devtools-settings` as the localStorage key to namespace settings and avoid conflicts.
- **Context Pattern**: Following existing `ColorModeContext` pattern ensures consistency and maintainability.

### Future Enhancements
- Add more settings options (e.g., devtools position preference, initial open state for Query Devtools)
- Add keyboard shortcut to toggle devtools (e.g., Ctrl+Shift+D)
- Add visual indicator when devtools are active (badge or color change on settings icon)
- Sync settings across tabs using `storage` event listener
- Add animation transitions when menu opens/closes
- Export/import settings for sharing configurations across machines

### Material UI Components Used
- **IconButton** (`@mui/material/IconButton`) - Settings icon button in app bar
- **Popover** (`@mui/material/Popover`) - Floating menu container
- **List/ListItem** (`@mui/material/List`, `@mui/material/ListItem`) - Menu structure
- **Switch** (`@mui/material/Switch`) - Toggle controls for each setting
- **FormControlLabel** (`@mui/material/FormControlLabel`) - Labels for switches
- **Typography** (`@mui/material/Typography`) - Menu header text
- **Box** (`@mui/material/Box`) - Layout container for spacing
- **SettingsIcon** (`@mui/icons-material/Settings`) - Settings gear icon

### Dependencies
No new dependencies required. All Material UI components are already available in the project:
- `@mui/material` v7 (already installed)
- `@mui/icons-material` (already installed)
- React context API (built-in)
- localStorage API (built-in)

### Testing Dependencies
All testing tools are already configured:
- Vitest (already installed)
- React Testing Library (already installed)
- Testing Library User Event (already installed)

### Performance Considerations
- Context uses `useMemo` to prevent unnecessary re-renders
- localStorage writes are debounced via `useEffect` dependency array
- Menu only renders when open (Popover handles conditional rendering)
- Minimal bundle size impact (~2KB for new components)
