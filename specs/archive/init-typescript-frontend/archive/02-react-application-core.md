---
title: "Feature: Phase 2 - React Application Core"
description: "Delivers the initial React 19 and Vite 7 client with strict TypeScript config, Material-UI theming, and TanStack Query scaffolding validated end to end."
type: "feature-spec"
tags: ["react", "vite", "typescript", "material-ui", "tanstack-query", "frontend"]
category: "frontend"
subcategory: "application"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/init-typescript-frontend/archive/01-foundation-workspace-setup.md"
phases: 1
---
# Phase 2: React Application Core

**Status**: ✅ COMPLETED (2025-11-02)

## Implementation Summary

Phase 2 has been successfully completed. All 17 steps were implemented following the specification exactly. The React 19 application is now running with Vite 7, Material-UI v7, and TanStack Query v5.

### Key Achievements
- ✅ Client package created with 13 source files (533 lines total)
- ✅ TypeScript strict mode passes with zero errors
- ✅ Vite dev server runs on port 5173 with working HMR
- ✅ Production build creates optimized bundles (344 KB total, 111 KB gzipped)
- ✅ All Biome linting and formatting checks pass
- ✅ Python backend regression checks pass (no impact)

### Version Adjustments
- **TanStack Query**: Changed from v6.0.0 to v5.90.0 (v6 not yet released)
- **Added to catalog**: `@tanstack/react-query-devtools` v5.90.0

### Files Created
- Configuration: package.json, tsconfig.json, tsconfig.node.json, vite.config.ts
- Environment: .env.development, .env.production
- Source: main.tsx, App.tsx, theme.ts, lib/queryClient.ts, vite-env.d.ts
- HTML: index.html
- Documentation: README.md

## Phase Description
Create the client package with Vite 7, React 19, TypeScript 5.7, and Material-UI v7. This phase establishes a working React application with modern build tooling, strict TypeScript configuration, Material-UI theming with global component overrides, and a basic development workflow. By the end of this phase, you will have a running development server with hot module replacement (HMR) and a styled application using Material-UI components.

## Phase Dependencies
**Depends on: Phase 1 (Foundation & Workspace Setup)**

This phase requires:
- pnpm workspace configuration
- Biome for code quality
- Catalog dependencies defined in pnpm-workspace.yaml

## Phase Goals
- ✅ Create client package structure under `app/ts/client/`
- ✅ Configure Vite 7 with Environment API and React 19 support
- ✅ Set up strict TypeScript configuration with path aliases
- ✅ Create Material-UI v7 theme with global component overrides
- ✅ Build working React 19 application with HMR
- ✅ Integrate TanStack Query for future data fetching

## Relevant Files

### New Files to Create

#### Client Package Root
- **app/ts/client/package.json** - Client dependencies and scripts
- **app/ts/client/tsconfig.json** - TypeScript strict mode configuration
- **app/ts/client/tsconfig.node.json** - TypeScript config for build scripts
- **app/ts/client/vite.config.ts** - Vite 7 configuration
- **app/ts/client/index.html** - Vite entry point (HTML shell)
- **app/ts/client/.env.development** - Development environment variables
- **app/ts/client/.env.production** - Production environment variables
- **app/ts/client/README.md** - Client package documentation

#### Source Code
- **app/ts/client/src/vite-env.d.ts** - Vite type definitions
- **app/ts/client/src/main.tsx** - React 19 application entry point
- **app/ts/client/src/App.tsx** - Root application component
- **app/ts/client/src/theme.ts** - Material-UI v7 theme configuration
- **app/ts/client/src/lib/queryClient.ts** - TanStack Query client setup

#### Supporting Directories
- **app/ts/client/public/** - Static assets directory
- **app/ts/client/src/components/** - React components directory
- **app/ts/client/src/hooks/** - Custom React hooks directory
- **app/ts/client/src/lib/** - Utility functions directory
- **app/ts/client/src/pages/** - Page components directory

## Reference Documentation

Review these references before implementation:
- **.claude/references/ts/vite/** - Vite 7 configuration, Environment API, build optimization, proxy setup
- **.claude/references/ts/react/** - React 19 features, createRoot API, new hooks, TypeScript types
- **.claude/references/ts/material-ui/** - MUI v7 theming, createTheme, global overrides, sx prop
- **.claude/references/ts/tanstack/query/** - QueryClient setup, default options, providers

## Step by Step Tasks

### 1. Create Client Package Directory Structure

**Context:**
Establish the directory hierarchy for the client package following React + Vite conventions. This structure separates source code, tests, public assets, and configuration.

**Tasks:**
- Create `app/ts/client/` directory
- Create `app/ts/client/src/` for source code
- Create `app/ts/client/src/components/` for React components
- Create `app/ts/client/src/hooks/` for custom hooks
- Create `app/ts/client/src/lib/` for utilities
- Create `app/ts/client/src/pages/` for page components
- Create `app/ts/client/public/` for static assets (images, fonts, etc.)
- Create placeholder `.gitkeep` files in empty directories

**Expected Outcomes:**
- Client package has clean, organized structure
- Directories ready for source code
- Structure follows React/Vite conventions

**Validation:**
```bash
tree app/ts/client -L 2 -a  # Verify directory structure
```

---

### 2. Create Client Package.json

**Context:**
Define the client package with dependencies from the workspace catalog. This ensures version consistency and leverages pnpm workspace features.

**Reference:** `.claude/references/ts/pnpm/` - Catalog protocol, workspace structure

**Tasks:**
- Create `app/ts/client/package.json`
- Set package name: `"name": "client"` (or `"@agentenv/client"`)
- Set version: `"version": "0.0.0"`
- Set as private: `"private": true`
- Set type to module: `"type": "module"`
- Add dependencies using `catalog:` protocol:
  - **Core**: `react: catalog:`, `react-dom: catalog:`
  - **UI**: `@mui/material: catalog:`, `@emotion/react: catalog:`, `@emotion/styled: catalog:`
  - **Data**: `@tanstack/react-query: catalog:`
  - **Validation**: `zod: catalog:`
- Add dev dependencies using `catalog:`:
  - **Build**: `vite: catalog:`, `@vitejs/plugin-react: catalog:`
  - **TypeScript**: `typescript: catalog:`, `@types/react: catalog:`, `@types/react-dom: catalog:`
- Add scripts:
  - `"dev": "vite"` - Start dev server
  - `"build": "tsc && vite build"` - Build for production (type check first)
  - `"preview": "vite preview"` - Preview production build
  - `"type-check": "tsc --noEmit"` - Run TypeScript type checking
  - `"lint": "biome check src"` - Lint source code
  - `"lint:fix": "biome check --write src"` - Auto-fix linting issues
  - `"format": "biome format --write src"` - Format code
  - `"format:check": "biome format src"` - Check formatting

**File Content:**
```json
{
  "name": "client",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "type-check": "tsc --noEmit",
    "lint": "biome check src",
    "lint:fix": "biome check --write src",
    "format": "biome format --write src",
    "format:check": "biome format src"
  },
  "dependencies": {
    "react": "catalog:",
    "react-dom": "catalog:",
    "@mui/material": "catalog:",
    "@emotion/react": "catalog:",
    "@emotion/styled": "catalog:",
    "@tanstack/react-query": "catalog:",
    "zod": "catalog:"
  },
  "devDependencies": {
    "vite": "catalog:",
    "@vitejs/plugin-react": "catalog:",
    "typescript": "catalog:",
    "@types/react": "catalog:",
    "@types/react-dom": "catalog:"
  }
}
```

**Expected Outcomes:**
- Package.json properly references catalog
- All scripts are defined for development workflow
- Dependencies match October 2025 versions

**Validation:**
```bash
cd app/ts/client
cat package.json  # Verify content
cd ../../..
pnpm install  # Install dependencies from catalog
```

---

### 3. Configure TypeScript (tsconfig.json)

**Context:**
TypeScript strict mode catches more errors at compile time and provides better IDE support. Path aliases enable clean imports (`@/components/Button` instead of `../../../components/Button`).

**Reference:** `.claude/references/ts/react/` - React 19 TypeScript configuration

**Tasks:**
- Create `app/ts/client/tsconfig.json`
- Enable **strict mode**: `"strict": true`
- Set **target**: `"ES2022"` (modern JavaScript features)
- Set **module**: `"ESNext"` (ES modules)
- Set **moduleResolution**: `"Bundler"` (Vite requirement)
- Set **jsx**: `"react-jsx"` (React 19 automatic JSX runtime)
- Enable **path aliases**: `"@/*": ["./src/*"]`
- Include **vite/client** types: `"types": ["vite/client"]`
- Enable additional strict checks:
  - `"noUnusedLocals": true`
  - `"noUnusedParameters": true`
  - `"noFallthroughCasesInSwitch": true`
  - `"noUncheckedIndexedAccess": true`
  - `"exactOptionalPropertyTypes": true`
- Set **include**: `["src"]`
- Set **exclude**: `["node_modules", "dist", "build"]`

**File Content:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,

    /* Path Aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    },

    /* Types */
    "types": ["vite/client"]
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "build"]
}
```

**Expected Outcomes:**
- TypeScript strict mode enabled
- Path aliases configured
- React 19 JSX runtime configured

**Validation:**
```bash
cd app/ts/client
pnpm type-check  # Should pass (no source files yet, but config is valid)
```

---

### 4. Configure TypeScript for Build Scripts (tsconfig.node.json)

**Context:**
Vite configuration files run in Node.js, not the browser. They need a separate TypeScript configuration optimized for Node.js.

**Tasks:**
- Create `app/ts/client/tsconfig.node.json`
- Set **target**: `"ES2022"` (Node.js 20+ supports ES2022)
- Set **module**: `"ESNext"`
- Set **moduleResolution**: `"Bundler"`
- Enable **allowSyntheticDefaultImports**: `true`
- Include only config files: `["vite.config.ts"]`

**File Content:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noEmit": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
```

**Expected Outcomes:**
- Build scripts have correct TypeScript configuration
- Vite config can use TypeScript features

**Validation:**
```bash
cat app/ts/client/tsconfig.node.json  # Verify content
```

---

### 5. Configure Vite 7

**Context:**
Vite 7 introduces the Environment API for multi-runtime support (browser, server, edge). Configure Vite with React plugin, path aliases matching tsconfig, dev server settings, and API proxy to FastAPI backend.

**Reference:** `.claude/references/ts/vite/` - Vite 7 configuration, plugins, Environment API, proxy

**Tasks:**
- Create `app/ts/client/vite.config.ts`
- Import Vite's `defineConfig` helper
- Import `@vitejs/plugin-react` for React support
- Configure path aliases using `resolve.alias` matching tsconfig paths
- Configure dev server:
  - **port**: 5173 (Vite default)
  - **proxy**: Proxy `/api/*` to `http://localhost:8000/` (FastAPI)
  - **open**: false (don't auto-open browser)
- Configure build optimizations:
  - **target**: `"ES2022"` (modern browsers only per Vite 7 defaults)
  - **sourcemap**: true (for debugging)
  - **rollupOptions.output.manualChunks**: Separate vendor chunks (React, MUI, etc.)
- Configure Environment API (optional for future SSR/Edge)

**File Content:**
```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },

  build: {
    target: "ES2022",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          mui: ["@mui/material", "@emotion/react", "@emotion/styled"],
          tanstack: ["@tanstack/react-query"],
        },
      },
    },
  },

  // Environment API (Vite 7)
  environments: {
    client: {
      // Browser environment configuration
    },
  },
});
```

**Expected Outcomes:**
- Vite configured with React support
- Path aliases work
- Dev server proxies API requests to FastAPI
- Build creates optimized chunks

**Validation:**
```bash
cd app/ts/client
pnpm type-check  # vite.config.ts should pass type checking
```

---

### 6. Create Vite Environment Type Definitions

**Context:**
Vite provides TypeScript types for import.meta.env and other Vite-specific features. Create a type definition file to enable autocomplete and type checking.

**Tasks:**
- Create `app/ts/client/src/vite-env.d.ts`
- Reference Vite client types: `/// <reference types="vite/client" />`
- Add custom environment variable types for VITE_* variables
- Define ImportMetaEnv interface with custom variables:
  - `VITE_API_URL`: API base URL
  - `VITE_APP_NAME`: Application name
  - `VITE_ENABLE_OBSERVABILITY`: Toggle Phoenix tracing

**File Content:**
```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_ENABLE_OBSERVABILITY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

**Expected Outcomes:**
- Environment variables have TypeScript types
- IDE autocompletes import.meta.env.*
- Type errors if accessing undefined env vars

**Validation:**
```bash
cat app/ts/client/src/vite-env.d.ts  # Verify type definitions
```

---

### 7. Create Environment Variable Files

**Context:**
Vite loads environment variables from `.env.*` files. Create separate files for development and production environments.

**Reference:** `.claude/references/ts/vite/` - Environment variables

**Tasks:**
- Create `app/ts/client/.env.development`:
  - `VITE_API_URL=http://localhost:8000` - Points to local FastAPI
  - `VITE_APP_NAME=AgentEnv` - Application name
  - `VITE_ENABLE_OBSERVABILITY=true` - Enable Phoenix tracing in dev
- Create `app/ts/client/.env.production`:
  - `VITE_API_URL=/api` - Proxied through nginx
  - `VITE_APP_NAME=AgentEnv`
  - `VITE_ENABLE_OBSERVABILITY=false` - Disable tracing in prod (or configure differently)
- Update root `.env.example` with Vite variables for documentation

**File Content (.env.development):**
```env
# API Configuration
VITE_API_URL=http://localhost:8000

# Application
VITE_APP_NAME=AgentEnv

# Observability
VITE_ENABLE_OBSERVABILITY=true
```

**File Content (.env.production):**
```env
# API Configuration (proxied through nginx)
VITE_API_URL=/api

# Application
VITE_APP_NAME=AgentEnv

# Observability (disable in production or configure separately)
VITE_ENABLE_OBSERVABILITY=false
```

**Expected Outcomes:**
- Environment variables are configured per environment
- Development points to local FastAPI
- Production uses proxied API

**Validation:**
```bash
cat app/ts/client/.env.development  # Verify dev env
cat app/ts/client/.env.production   # Verify prod env
```

---

### 8. Create Material-UI Theme with Global Overrides

**Context:**
Material-UI v7 theming provides centralized design system configuration. Use global component overrides to set application-wide defaults (as requested: theme overrides approach).

**Reference:** `.claude/references/ts/material-ui/` - Theme creation, component overrides, customization

**Tasks:**
- Create `app/ts/client/src/theme.ts`
- Import `createTheme` from `@mui/material/styles`
- Define color palette:
  - Primary color (brand color)
  - Secondary color
  - Error, warning, info, success colors
  - Background and text colors
- Configure typography:
  - Font families (system fonts or custom fonts)
  - Font sizes and weights
  - Heading styles
- Set spacing and shape:
  - Spacing unit (default 8px)
  - Border radius (default 4px)
- Add global component overrides:
  - **MuiButton**: Remove elevation, set text transform to none, add border radius
  - **MuiTextField**: Adjust border color, focus styles
  - **MuiCard**: Set default elevation and padding
  - **MuiAppBar**: Set elevation
  - **MuiPaper**: Set default elevation
- Export theme for use in App

**File Content:**
```typescript
import { createTheme } from "@mui/material/styles";

// Define color palette
const palette = {
  primary: {
    main: "#1976d2", // Material Blue
    light: "#42a5f5",
    dark: "#1565c0",
    contrastText: "#fff",
  },
  secondary: {
    main: "#9c27b0", // Material Purple
    light: "#ba68c8",
    dark: "#7b1fa2",
    contrastText: "#fff",
  },
  error: {
    main: "#d32f2f",
  },
  warning: {
    main: "#ed6c02",
  },
  info: {
    main: "#0288d1",
  },
  success: {
    main: "#2e7d32",
  },
  background: {
    default: "#fafafa",
    paper: "#fff",
  },
};

// Create theme with global overrides
export const theme = createTheme({
  palette,

  typography: {
    fontFamily: [
      "-apple-system",
      "BlinkMacSystemFont",
      '"Segoe UI"',
      "Roboto",
      '"Helvetica Neue"',
      "Arial",
      "sans-serif",
    ].join(","),
    h1: {
      fontSize: "2.5rem",
      fontWeight: 600,
    },
    h2: {
      fontSize: "2rem",
      fontWeight: 600,
    },
    h3: {
      fontSize: "1.75rem",
      fontWeight: 600,
    },
    button: {
      textTransform: "none", // Don't uppercase button text
      fontWeight: 500,
    },
  },

  spacing: 8, // 8px spacing unit

  shape: {
    borderRadius: 8, // 8px border radius (slightly more modern than default 4px)
  },

  components: {
    // Button overrides
    MuiButton: {
      defaultProps: {
        disableElevation: true, // Flat buttons by default
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: "8px 16px",
        },
        contained: {
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
          },
        },
      },
    },

    // TextField overrides
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 8,
          },
        },
      },
    },

    // Card overrides
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: "1px solid",
          borderColor: "rgba(0, 0, 0, 0.12)",
        },
      },
    },

    // AppBar overrides
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderBottom: "1px solid",
          borderColor: "rgba(0, 0, 0, 0.12)",
        },
      },
    },

    // Paper overrides
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
    },
  },
});
```

**Expected Outcomes:**
- Theme is configured with brand colors
- Global component overrides apply app-wide
- Typography and spacing are consistent

**Validation:**
```bash
cd app/ts/client
pnpm type-check  # Theme should pass TypeScript checks
```

---

### 9. Set Up TanStack Query Client

**Context:**
TanStack Query manages server state with automatic caching, background refetching, and optimistic updates. Set up the QueryClient with sensible defaults for the application.

**Reference:** `.claude/references/ts/tanstack/query/` - QueryClient configuration, default options

**Tasks:**
- Create `app/ts/client/src/lib/queryClient.ts`
- Import `QueryClient` from `@tanstack/react-query`
- Create QueryClient instance with default options:
  - **staleTime**: 5 minutes (data considered fresh for 5 min)
  - **gcTime** (formerly cacheTime): 10 minutes (cache garbage collection)
  - **retry**: 3 (retry failed requests 3 times)
  - **retryDelay**: Exponential backoff
  - **refetchOnWindowFocus**: false (don't refetch when window regains focus in dev)
  - **refetchOnReconnect**: true (refetch when network reconnects)
- Add default error handling
- Export queryClient

**File Content:**
```typescript
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 5 minutes
      staleTime: 5 * 60 * 1000,

      // Cache data is garbage collected after 10 minutes of being unused
      gcTime: 10 * 60 * 1000,

      // Retry failed requests 3 times with exponential backoff
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Don't refetch on window focus in development (can be annoying)
      refetchOnWindowFocus: import.meta.env.PROD,

      // Refetch when network reconnects
      refetchOnReconnect: true,

      // Throw errors instead of returning them (better error boundary integration)
      throwOnError: false,
    },
    mutations: {
      // Retry mutations once (more conservative than queries)
      retry: 1,

      // Throw errors from mutations
      throwOnError: false,
    },
  },
});
```

**Expected Outcomes:**
- QueryClient configured with sensible defaults
- Caching and refetching configured appropriately
- Ready for use in React components

**Validation:**
```bash
cd app/ts/client
pnpm type-check  # QueryClient should pass TypeScript checks
```

---

### 10. Create React 19 Application Entry Point (main.tsx)

**Context:**
React 19 uses the createRoot API from react-dom/client. Wrap the app with ThemeProvider (MUI), QueryClientProvider (TanStack Query), and CssBaseline (MUI) for consistent baseline styles.

**Reference:** `.claude/references/ts/react/` - React 19 createRoot API, concurrent features

**Tasks:**
- Create `app/ts/client/src/main.tsx`
- Import React 19 `createRoot` from `react-dom/client`
- Import `ThemeProvider` from `@mui/material/styles`
- Import `CssBaseline` from `@mui/material`
- Import `QueryClientProvider` from `@tanstack/react-query`
- Import `queryClient` from `@/lib/queryClient`
- Import `theme` from `@/theme`
- Import `App` component
- Get root element: `document.getElementById("root")`
- Create root with React 19 createRoot
- Render app with provider hierarchy:
  1. QueryClientProvider (outermost)
  2. ThemeProvider (MUI theme)
  3. CssBaseline (baseline styles)
  4. App component

**File Content:**
```typescript
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import { queryClient } from "@/lib/queryClient";
import { theme } from "@/theme";
import App from "@/App";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found. Make sure index.html has a div with id='root'");
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
      {/* React Query Devtools (only in development) */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
```

**Expected Outcomes:**
- React 19 app renders with createRoot
- MUI theme is applied
- TanStack Query is available
- Baseline styles are applied

**Validation:**
```bash
cd app/ts/client
pnpm type-check  # main.tsx should pass TypeScript checks
```

---

### 11. Create App Component

**Context:**
Create a simple App component that displays a welcome message, environment info, and demonstrates Material-UI components. This validates the entire setup is working.

**Reference:** `.claude/references/ts/react/` - React 19 components
**Reference:** `.claude/references/ts/material-ui/` - MUI components

**Tasks:**
- Create `app/ts/client/src/App.tsx`
- Import MUI components: `Box`, `Container`, `Typography`, `Button`, `Paper`
- Create functional component `App`
- Display:
  - Application name from `import.meta.env.VITE_APP_NAME`
  - Environment (dev/prod) from `import.meta.env.MODE`
  - API URL from `import.meta.env.VITE_API_URL`
  - Welcome message
  - Sample MUI Button
- Use MUI `sx` prop for styling
- Export default App

**File Content:**
```typescript
import { Box, Container, Typography, Button, Paper } from "@mui/material";

function App() {
  const appName = import.meta.env.VITE_APP_NAME;
  const apiUrl = import.meta.env.VITE_API_URL;
  const environment = import.meta.env.MODE;

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
        }}
      >
        <Typography variant="h1" component="h1" color="primary">
          {appName}
        </Typography>

        <Typography variant="h5" component="h2" color="text.secondary">
          Welcome to your TypeScript React application
        </Typography>

        <Paper
          sx={{
            p: 3,
            maxWidth: 600,
            width: "100%",
          }}
        >
          <Typography variant="h6" gutterBottom>
            Environment Information
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography variant="body2">
              <strong>Environment:</strong> {environment}
            </Typography>
            <Typography variant="body2">
              <strong>API URL:</strong> {apiUrl}
            </Typography>
            <Typography variant="body2">
              <strong>React Version:</strong> 19
            </Typography>
            <Typography variant="body2">
              <strong>Material-UI Version:</strong> 7
            </Typography>
          </Box>
        </Paper>

        <Button variant="contained" size="large">
          Get Started
        </Button>
      </Box>
    </Container>
  );
}

export default App;
```

**Expected Outcomes:**
- App component displays welcome message
- Material-UI components render correctly
- Environment variables are displayed
- Theme is applied

**Validation:**
```bash
cd app/ts/client
pnpm type-check  # App.tsx should pass TypeScript checks
```

---

### 12. Create index.html (Vite Entry Point)

**Context:**
Vite requires an HTML file as the entry point. This file loads the TypeScript/React application and provides the root element.

**Reference:** `.claude/references/ts/vite/` - index.html structure

**Tasks:**
- Create `app/ts/client/index.html`
- Set doctype and HTML5 structure
- Configure viewport meta tag for responsive design
- Set page title
- Create `<div id="root"></div>` for React
- Load `src/main.tsx` as module script

**File Content:**
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="AgentEnv - AI Agent Development Platform" />
    <title>AgentEnv</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Expected Outcomes:**
- HTML shell is ready for Vite
- Root element exists for React
- Script loads TypeScript entry point

**Validation:**
```bash
cat app/ts/client/index.html  # Verify HTML structure
```

---

### 13. Install Dependencies and Run Type Checking

**Context:**
Now that all code is in place, install dependencies and verify TypeScript compilation passes.

**Tasks:**
- Run `pnpm install` from repository root to install all dependencies
- Verify React 19, Vite 7, MUI 7 are installed
- Run TypeScript type checking: `pnpm --filter client type-check`
- Ensure zero TypeScript errors
- Verify Biome can lint the code: `pnpm --filter client lint`

**Expected Outcomes:**
- All dependencies installed successfully
- TypeScript compilation passes with strict mode
- Biome linting passes

**Validation:**
```bash
pnpm install
pnpm --filter client type-check  # Should pass with zero errors
pnpm --filter client lint        # Should pass with zero errors
```

---

### 14. Start Development Server and Verify HMR

**Context:**
Start the Vite dev server and verify the application runs with hot module replacement (HMR).

**Tasks:**
- Start dev server: `pnpm --filter client dev`
- Verify server starts on http://localhost:5173
- Open browser and check application loads
- Verify Material-UI components render
- Verify environment variables display correctly
- Test HMR:
  - Edit `App.tsx` (change welcome text)
  - Save file
  - Verify browser updates without full page reload
- Stop dev server with Ctrl+C

**Expected Outcomes:**
- Dev server runs without errors
- Application displays in browser
- HMR works correctly
- Environment variables load

**Validation:**
```bash
cd app/ts/client
pnpm dev  # Start dev server
# Open http://localhost:5173 in browser
# Verify app loads and displays correctly
# Edit App.tsx and verify HMR works
```

---

### 15. Create Client Package Documentation

**Context:**
Document the client package for team members, including setup, scripts, and architecture.

**Tasks:**
- Create `app/ts/client/README.md`
- Document:
  - Package overview
  - Tech stack (React 19, Vite 7, MUI 7, etc.)
  - Development setup
  - Available scripts
  - Project structure
  - Environment variables
  - Path aliases
- Add usage examples

**File Content:**
```markdown
# Client Package

React 19 frontend application with Vite 7, Material-UI v7, and TanStack Query.

## Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite 7
- **UI Library**: Material-UI v7
- **Data Fetching**: TanStack Query v6
- **Language**: TypeScript 5.7 (strict mode)
- **Code Quality**: Biome v2.3

## Development

### Prerequisites

- Node.js 20.19+ or 22.12+
- pnpm 10.9+ (installed via Corepack)

### Getting Started

```bash
# From repository root
pnpm install

# Start dev server
pnpm dev:client

# Or from client directory
cd app/ts/client
pnpm dev
```

The application will be available at http://localhost:5173

### Available Scripts

- `pnpm dev` - Start dev server with HMR
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm type-check` - Run TypeScript type checking
- `pnpm lint` - Lint code with Biome
- `pnpm lint:fix` - Auto-fix linting issues
- `pnpm format` - Format code with Biome
- `pnpm format:check` - Check code formatting

## Project Structure

```
src/
├── main.tsx          # Application entry point
├── App.tsx           # Root component
├── theme.ts          # Material-UI theme
├── vite-env.d.ts     # Vite type definitions
├── components/       # React components
├── hooks/            # Custom React hooks
├── lib/              # Utilities and shared code
│   └── queryClient.ts  # TanStack Query client
└── pages/            # Page components
```

## Environment Variables

Environment variables are prefixed with `VITE_` and defined in `.env.*` files:

- `VITE_API_URL` - Backend API URL (http://localhost:8000 in dev)
- `VITE_APP_NAME` - Application name
- `VITE_ENABLE_OBSERVABILITY` - Enable Phoenix tracing

Access in code: `import.meta.env.VITE_API_URL`

## Path Aliases

Use `@/` prefix to import from `src/`:

```typescript
import { queryClient } from "@/lib/queryClient";
import App from "@/App";
```

## Material-UI Theme

The theme is configured in `src/theme.ts` with global component overrides. Customize colors, typography, and component defaults there.

## API Integration

API requests proxy through Vite dev server to FastAPI backend:

- Frontend: http://localhost:5173
- API: http://localhost:8000
- Proxy: `/api/*` → `http://localhost:8000/*`

## Hot Module Replacement (HMR)

Vite provides fast HMR for instant feedback during development. Changes to React components update without full page reload.
```

**Expected Outcomes:**
- Client package is documented
- Team members can get started quickly
- Architecture is clear

**Validation:**
```bash
cat app/ts/client/README.md  # Verify documentation
```

---

### 16. Run Code Quality Checks

**Context:**
Verify all code passes linting, formatting, and type checking before completing this phase.

**Tasks:**
- Run TypeScript type checking: `pnpm --filter client type-check`
- Run Biome linting: `pnpm --filter client lint`
- Run Biome formatting check: `pnpm --filter client format:check`
- Fix any issues found

**Expected Outcomes:**
- Zero TypeScript errors
- Zero linting errors
- Code is properly formatted

**Validation:**
```bash
pnpm --filter client type-check    # Should pass
pnpm --filter client lint           # Should pass
pnpm --filter client format:check  # Should pass
```

---

### 17. Build Production Bundle

**Context:**
Verify the production build works correctly before completing this phase.

**Tasks:**
- Run production build: `pnpm --filter client build`
- Verify build outputs to `dist/` directory
- Check bundle size is reasonable
- Run preview server: `pnpm --filter client preview`
- Verify production build runs correctly

**Expected Outcomes:**
- Build completes successfully
- Production bundle is optimized
- Preview server works

**Validation:**
```bash
cd app/ts/client
pnpm build    # Should build successfully
pnpm preview  # Should serve production build
# Open http://localhost:4173 and verify
```

---

## Validation Commands

Execute every command to validate this phase is complete with zero regressions.

### TypeScript & Build Validation
```bash
# Type checking
pnpm --filter client type-check  # Should pass with zero errors

# Build validation
pnpm --filter client build       # Should build successfully
pnpm --filter client preview     # Should serve production build
```

### Code Quality Validation
```bash
# Linting
pnpm --filter client lint           # Should pass with zero errors

# Formatting
pnpm --filter client format:check   # Should pass
```

### Development Server Validation
```bash
# Start dev server
pnpm --filter client dev

# Verify in browser:
# - http://localhost:5173 loads
# - Material-UI components render
# - Environment variables display
# - HMR works (edit App.tsx and save)
```

### Dependency Validation
```bash
# Verify React 19 is installed
pnpm --filter client list | grep react

# Verify Vite 7 is installed
pnpm --filter client list | grep vite

# Verify Material-UI 7 is installed
pnpm --filter client list | grep @mui/material
```

### Phase 1 Regression Check
```bash
# Ensure workspace is still valid
pnpm install             # Should complete without errors
pnpm lint                # Workspace-level lint should pass
pnpm biome --version     # Should show v2.3+
```

### Python Backend Regression Check
```bash
# Ensure Python backend still works
make lint          # Python linting should pass
make format-check  # Python formatting should pass
```

## Success Criteria

- ✅ Client package structure exists under `app/ts/client/`
- ✅ package.json references catalog dependencies
- ✅ TypeScript strict mode configuration is complete
- ✅ Vite 7 is configured with React plugin and proxy
- ✅ Material-UI v7 theme is configured with global overrides
- ✅ React 19 application renders with createRoot
- ✅ TanStack Query client is set up and integrated
- ✅ Development server runs on port 5173 with HMR
- ✅ Environment variables load correctly
- ✅ Path aliases work (`@/` imports)
- ✅ Production build creates optimized bundle
- ✅ TypeScript type checking passes with zero errors
- ✅ Biome linting and formatting pass
- ✅ Client package documentation exists

## Notes

### React 19 Features Used

**createRoot API:**
- Replaces ReactDOM.render (deprecated in React 18)
- Enables concurrent features
- Better error handling

**Automatic JSX Runtime:**
- No need to import React in component files
- Configured via `"jsx": "react-jsx"` in tsconfig

### Material-UI v7 Theme Strategy

**Global Component Overrides:**
- Set defaults for all buttons, text fields, cards, etc.
- Ensures consistent design across application
- Easy to update design system in one place

**sx Prop:**
- Available for component-level overrides
- Uses theme values automatically
- Type-safe with autocomplete

### Vite 7 Environment API

**Multi-Runtime Support:**
- Configured for browser environment (client)
- Can add server environment for SSR in future
- Can add edge environment for edge functions

**Development Features:**
- Fast HMR with React Fast Refresh
- Instant server start (no bundling in dev)
- Optimized build with Rollup

### TanStack Query Best Practices

**Default Options:**
- Configured for optimal UX (5min stale time, 3 retries)
- Can override per-query
- Devtools available in development

**Future Integration:**
- Ready for API client (Phase 4)
- Supports optimistic updates
- Automatic cache invalidation

### Next Phase

Phase 3 will add comprehensive testing infrastructure:
- Vitest 4 for unit/integration tests
- Playwright for E2E tests
- Visual regression testing
- Test utilities and example tests
