---
title: "Feature: Phase 1 - Foundation & Workspace Setup"
description: "Completed setup of the pnpm-driven TypeScript workspace, Biome linting, and baseline tooling that mirrors backend conventions for the new frontend monorepo."
type: "feature-spec"
tags: ["pnpm", "workspace", "biome", "typescript", "frontend", "tooling"]
category: "frontend"
subcategory: "tooling"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies: []
phases: 1
---
# Phase 1: Foundation & Workspace Setup

## Phase Status: ✅ COMPLETED

**Completion Date:** 2025-08-16

## Phase Description
Establish the foundational TypeScript monorepo infrastructure using pnpm workspaces with catalog-based dependency management. This phase creates the root workspace configuration, package manager setup, and code quality tooling (Biome v2.3) that will serve as the foundation for all subsequent phases. No React or build tooling is included yet—this phase focuses exclusively on workspace skeleton and configuration.

## Phase Dependencies
**None - Foundation Phase**

This is the first phase and has no dependencies. It establishes the base infrastructure that all other phases will build upon.

## Phase Goals
- ✅ Install and configure pnpm 10.9+ as the workspace package manager
- ✅ Create pnpm workspace configuration with catalog-based dependency management
- ✅ Set up Biome v2.3 for unified linting and formatting (35x faster than ESLint+Prettier)
- ✅ Configure TypeScript workspace structure mirroring Python backend patterns
- ✅ Establish code quality standards matching Python backend strictness

## Implementation Summary

**Environment:**
- Node.js: v24.8.0 (exceeds requirement of 20.19+)
- npm: v11.6.0 (exceeds requirement of 10.0+)
- pnpm: v10.9.0 (installed via Corepack)
- Biome: v2.3.2

**Files Created:**
- `pnpm-workspace.yaml` - Workspace configuration with catalog
- `.npmrc` - pnpm configuration
- `package.json` - Root workspace package (populated from empty file)
- `biome.json` - Biome v2.3 linter/formatter configuration
- `.editorconfig` - Editor configuration for consistent formatting
- `.vscode/settings.json` - VS Code settings with Biome integration
- `.vscode/extensions.json` - Recommended VS Code extensions
- `app/ts/README.md` - Workspace documentation
- `pnpm-lock.yaml` - Dependency lockfile

**Files Modified:**
- `.gitignore` - Added TypeScript/Node.js patterns, removed `.vscode/` to allow workspace config

**Key Adjustments from Original Plan:**
1. **Biome Configuration:** Removed unsupported keys (`organizeImports` at top level, `ignore` in files, `noConsoleLog`). Import organization is now under `javascript.organizeImports`, but this was ultimately removed as it's not supported in Biome 2.3.2. The `noConsole` rule replaced `noConsoleLog`.
2. **VS Code Settings:** Changed from `quickfix.biome` to `source.fixAll.biome` (Biome auto-fix recommendation).
3. **Package.json:** Had to create valid package.json before installing pnpm (Corepack validates package.json).

**Validation Results:**
- ✅ All configuration files created and valid
- ✅ pnpm workspace structure correct
- ✅ Biome linting passes (0 errors)
- ✅ Biome formatting passes (0 issues)
- ✅ Python backend regression check passes (ruff + mypy pass)

## Relevant Files

### Existing Files to Modify
- **package.json** (root) - Currently empty; will add workspace metadata and catalog
- **.gitignore** - Will extend with Node.js/TypeScript patterns
- **.editorconfig** - Will create/update for consistent editor settings across Python and TypeScript

### New Files to Create

#### Root Configuration Files
- **pnpm-workspace.yaml** - Workspace package definitions (`app/ts/*`)
- **.npmrc** - pnpm-specific configuration (peers, hoisting, etc.)
- **biome.json** - Biome v2.3 linting and formatting configuration
- **.vscode/settings.json** - VS Code settings for Biome integration
- **.vscode/extensions.json** - Recommended VS Code extensions

## Reference Documentation

Before implementing, thoroughly review:
- **.claude/references/ts/pnpm/** - Workspace setup, catalogs, filtering, monorepo patterns
- **.claude/references/ts/biome/** - Biome v2.3 configuration, lint rules, VCS integration

## Step by Step Tasks

### 1. Verify Node.js Version Requirements

**Context:**
Vite 7 requires Node.js 20.19+ or 22.12+. We must verify compatibility before proceeding.

**Tasks:**
- Run `node --version` to check current Node.js version
- Verify version is >= 20.19.0 or >= 22.12.0
- If version is insufficient, document required upgrade in README
- Check npm version: `npm --version` (should be 10.9+)

**Expected Outcomes:**
- Node.js version meets Vite 7 requirements
- npm is modern enough to support Corepack

**Validation:**
```bash
node --version  # Should show v20.19+ or v22.12+
npm --version   # Should show v10+
```

---

### 2. Install pnpm via Corepack

**Context:**
Corepack is Node.js's official tool for managing package managers. It ensures the entire team uses the exact same pnpm version, preventing "works on my machine" issues. pnpm 10.9+ brings significant performance improvements and better workspace support.

**Reference:** `.claude/references/ts/pnpm/` - Installation and Corepack setup

**Tasks:**
- Enable Corepack: `corepack enable`
- Prepare pnpm latest from v10 range: `corepack prepare pnpm@latest-10 --activate`
- Verify installation: `pnpm --version`
- Ensure version is 10.9.0 or higher
- Document pnpm version in root package.json's `packageManager` field

**Expected Outcomes:**
- Corepack is enabled globally
- pnpm 10.9+ is installed and active
- Team members can run `corepack enable` to auto-install the same version

**Validation:**
```bash
corepack enable
corepack prepare pnpm@latest-10 --activate
pnpm --version  # Should show 10.9.0 or higher
```

---

### 3. Create pnpm Workspace Configuration

**Context:**
pnpm workspaces enable monorepo management with shared dependencies and parallel builds. The catalog feature centralizes version management, ensuring consistency across packages.

**Reference:** `.claude/references/ts/pnpm/` - Workspace configuration and catalogs

**Tasks:**
- Create `pnpm-workspace.yaml` at repository root
- Define workspace packages pattern: `app/ts/*` (mirrors `app/py/*` pattern)
- Add optional `packages/ts/*` for future shared libraries
- Configure catalog with core dependencies and their versions:
  - React 19: `react: ^19.0.0`, `react-dom: ^19.0.0`
  - TypeScript: `typescript: ~5.7.0`
  - Vite: `vite: ^7.0.0`
  - Biome: `@biomejs/biome: ^2.3.0`
  - Material-UI: `@mui/material: ^7.3.0`
  - TanStack Query: `@tanstack/react-query: ^6.0.0`
  - TanStack Form: `@tanstack/react-form: ^0.1.8`
  - Zod: `zod: ^4.0.0`
  - Vitest: `vitest: ^4.0.0`
  - Playwright: `@playwright/test: latest`

**File Content:**
```yaml
packages:
  - 'app/ts/*'
  - 'packages/ts/*'

catalog:
  # Core Framework
  react: ^19.0.0
  react-dom: ^19.0.0

  # TypeScript
  typescript: ~5.7.0
  '@types/react': ^19.0.0
  '@types/react-dom': ^19.0.0

  # Build Tools
  vite: ^7.0.0
  '@vitejs/plugin-react': ^4.3.0

  # Code Quality
  '@biomejs/biome': ^2.3.0

  # UI Library
  '@mui/material': ^7.3.0
  '@emotion/react': ^11.13.0
  '@emotion/styled': ^11.13.0

  # Data Fetching & State
  '@tanstack/react-query': ^6.0.0
  '@tanstack/react-form': ^0.1.8
  '@tanstack/zod-form-adapter': ^0.1.0

  # Validation
  zod: ^4.0.0

  # Testing
  vitest: ^4.0.0
  '@playwright/test': latest
  '@testing-library/react': ^16.0.0
  '@testing-library/user-event': ^14.5.0
  jsdom: ^25.0.0

  # API Client Generation
  openapi-typescript-codegen: ^0.30.0
```

**Expected Outcomes:**
- Workspace properly scoped to `app/ts/*`
- Catalog provides centralized version management
- Future packages can reference catalog versions with `catalog:` protocol

**Validation:**
```bash
cat pnpm-workspace.yaml  # Verify file exists and content is correct
```

---

### 4. Create pnpm Configuration (.npmrc)

**Context:**
`.npmrc` configures pnpm behavior globally for the workspace. Key settings prevent phantom dependencies and ensure consistent behavior across environments.

**Reference:** `.claude/references/ts/pnpm/` - Configuration options

**Tasks:**
- Create `.npmrc` file at repository root
- Configure `auto-install-peers=true` - Automatically install peer dependencies
- Configure `strict-peer-dependencies=false` - Allow flexible peer deps (required for some React 19 packages)
- Configure `shamefully-hoist=false` - Maintain strict dependency isolation (prevent phantom deps)
- Configure `public-hoist-pattern[]=*types*` - Hoist TypeScript type packages for better IDE support
- Configure `save-workspace-protocol=rolling` - Use `workspace:*` for internal packages

**File Content:**
```ini
# Automatically install peer dependencies
auto-install-peers=true

# Allow flexible peer dependencies (needed for React 19 ecosystem)
strict-peer-dependencies=false

# Maintain strict dependency isolation (prevent phantom dependencies)
shamefully-hoist=false

# Hoist type packages for better IDE support
public-hoist-pattern[]=*types*
public-hoist-pattern[]=@types/*

# Use workspace:* protocol for internal packages
save-workspace-protocol=rolling

# Enable dedupe for smaller node_modules
dedupe-peer-dependents=true

# Lock file version
lockfile-version=9.0
```

**Expected Outcomes:**
- pnpm behavior is consistent across all developer machines
- Peer dependencies install automatically
- Phantom dependencies are prevented
- TypeScript types are available for IDE

**Validation:**
```bash
cat .npmrc  # Verify configuration exists
```

---

### 5. Initialize Root package.json

**Context:**
The root package.json acts as the workspace coordinator. It doesn't contain application code but defines workspace-level scripts and metadata.

**Reference:** `.claude/references/ts/pnpm/` - Workspace root package.json patterns

**Tasks:**
- Create/update root `package.json` with:
  - `"name": "agentenv-workspace"` - Workspace identifier
  - `"version": "0.0.0"` - Private workspace, version doesn't matter
  - `"private": true` - Prevent accidental publishing
  - `"type": "module"` - Use ESM modules throughout
  - `"packageManager": "pnpm@10.9.0"` - Lock pnpm version for Corepack
  - `"engines"`: Specify Node.js 20.19+ or 22.12+
  - Add workspace-level scripts:
    - `"dev:client"`: Start client dev server
    - `"build:client"`: Build client for production
    - `"test:client"`: Run client tests
    - `"lint"`: Run Biome across all packages
    - `"format"`: Format all code with Biome
  - Install Biome as dev dependency: `@biomejs/biome: catalog:`

**File Content:**
```json
{
  "name": "agentenv-workspace",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "packageManager": "pnpm@10.9.0",
  "engines": {
    "node": ">=20.19.0 || >=22.12.0",
    "pnpm": ">=10.9.0"
  },
  "scripts": {
    "dev:client": "pnpm --filter client dev",
    "build:client": "pnpm --filter client build",
    "test:client": "pnpm --filter client test",
    "lint": "biome check .",
    "lint:fix": "biome check --write .",
    "format": "biome format --write .",
    "format:check": "biome format ."
  },
  "devDependencies": {
    "@biomejs/biome": "catalog:"
  }
}
```

**Expected Outcomes:**
- Root package.json properly configures workspace
- Package manager version is locked
- Workspace-level scripts are available
- Biome is installed for code quality

**Validation:**
```bash
cat package.json  # Verify content
pnpm install      # Install Biome and validate package.json
```

---

### 6. Configure Biome v2.3

**Context:**
Biome v2.3 is a unified linter and formatter that's 35x faster than ESLint+Prettier. It provides type-aware linting without TypeScript compiler overhead and is 97% Prettier-compatible.

**Reference:** `.claude/references/ts/biome/` - Configuration, rules, monorepo setup

**Tasks:**
- Create `biome.json` at repository root
- Configure VCS integration (Git) with `useIgnoreFile: true`
- Set formatter options:
  - `indentStyle: "space"`, `indentWidth: 2` (matches existing Python settings)
  - `lineWidth: 120` (matches ruff configuration from Python backend)
  - `enabled: true`
- Configure linter with strict rules:
  - Enable `recommended: true` for all rule groups
  - Enable `correctness` group (catch logic errors)
  - Enable `suspicious` group (catch suspicious patterns)
  - Enable `complexity` group (reduce cognitive complexity)
  - Enable `noUnusedVariables: "error"` (catch unused vars)
  - Enable `noUnusedImports: "error"` (catch unused imports)
- Configure import organization (sort imports)
- Enable JavaScript and TypeScript support
- Configure JSON and JSONC support
- Set up monorepo support with multiple configs if needed

**File Content:**
```json
{
  "$schema": "./node_modules/@biomejs/biome/configuration_schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "ignoreUnknown": true,
    "ignore": [
      "node_modules",
      "dist",
      "build",
      ".vite",
      "coverage",
      "*.generated.*",
      "src/api/generated"
    ]
  },
  "formatter": {
    "enabled": true,
    "formatWithErrors": false,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 120,
    "lineEnding": "lf"
  },
  "organizeImports": {
    "enabled": true
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "correctness": {
        "noUnusedVariables": "error",
        "noUnusedImports": "error",
        "useHookAtTopLevel": "error"
      },
      "suspicious": {
        "noExplicitAny": "warn",
        "noConsoleLog": "warn"
      },
      "complexity": {
        "noForEach": "off",
        "useLiteralKeys": "off"
      },
      "style": {
        "useImportType": "error",
        "useNodejsImportProtocol": "error"
      }
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "double",
      "jsxQuoteStyle": "double",
      "trailingCommas": "es5",
      "semicolons": "always",
      "arrowParentheses": "always"
    }
  }
}
```

**Expected Outcomes:**
- Biome is configured for monorepo
- Linting rules are strict (match Python backend quality standards)
- Formatting is consistent with existing codebase
- VCS integration respects .gitignore

**Validation:**
```bash
pnpm biome --version  # Should show v2.3+
pnpm biome check --help  # Verify Biome CLI works
```

---

### 7. Update .gitignore for TypeScript

**Context:**
Extend existing .gitignore with TypeScript/Node.js patterns to prevent committing build artifacts, dependencies, and cache files.

**Tasks:**
- Read existing `.gitignore` to preserve Python patterns
- Add TypeScript/Node.js section with clear comment header
- Add patterns:
  - `node_modules/` - Dependencies
  - `dist/`, `build/` - Build outputs
  - `.vite/` - Vite cache
  - `coverage/` - Test coverage reports
  - `*.tsbuildinfo` - TypeScript incremental build cache
  - `.pnpm-store/` - pnpm cache (usually global, but just in case)
  - `.pnpm-debug.log` - pnpm debug logs
  - `playwright-report/`, `test-results/` - Playwright outputs
  - `.env.local`, `.env.*.local` - Local environment files (keep .env.example)
  - `*.generated.*`, `src/api/generated/` - Auto-generated code (decision: ignore or commit)
- Preserve existing Python patterns (*.pyc, __pycache__, .venv, etc.)

**Expected Outcomes:**
- Git ignores TypeScript build artifacts
- Auto-generated API client is ignored (will be regenerated)
- Local environment files are not committed
- Python patterns remain intact

**Validation:**
```bash
git status  # Should not show node_modules or build artifacts
cat .gitignore  # Verify TypeScript patterns are added
```

---

### 8. Create EditorConfig for Consistent Formatting

**Context:**
EditorConfig ensures all developers use consistent indentation and line endings regardless of their IDE. This complements Biome's formatting rules.

**Tasks:**
- Create `.editorconfig` at repository root (or extend existing)
- Set root = true
- Configure default rules:
  - `indent_style = space`
  - `indent_size = 2` (TypeScript, JSON, YAML)
  - `end_of_line = lf` (Unix line endings)
  - `charset = utf-8`
  - `trim_trailing_whitespace = true`
  - `insert_final_newline = true`
- Add Python-specific overrides (indent_size = 4)
- Add Makefile overrides (indent_style = tab)
- Add Markdown overrides (trim_trailing_whitespace = false for double-space line breaks)

**File Content:**
```ini
# EditorConfig: https://EditorConfig.org
root = true

# Default settings for all files
[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true

# TypeScript, JavaScript, JSON, YAML
[*.{ts,tsx,js,jsx,json,jsonc,yaml,yml}]
indent_style = space
indent_size = 2

# Python
[*.py]
indent_style = space
indent_size = 4

# Makefile (must use tabs)
[Makefile]
indent_style = tab

# Markdown (trailing whitespace has meaning)
[*.md]
trim_trailing_whitespace = false

# Shell scripts
[*.sh]
indent_style = space
indent_size = 2
```

**Expected Outcomes:**
- All editors respect consistent formatting
- TypeScript uses 2-space indentation
- Python maintains 4-space indentation
- Makefile uses tabs

**Validation:**
```bash
cat .editorconfig  # Verify configuration
```

---

### 9. Configure VS Code Settings

**Context:**
VS Code is the most common editor for TypeScript development. Configuring workspace settings ensures Biome is used as the default formatter and integrates properly with the editor.

**Reference:** `.claude/references/ts/biome/` - Editor integration

**Tasks:**
- Create `.vscode/` directory if it doesn't exist
- Create `.vscode/settings.json` with workspace settings:
  - Set Biome as default formatter
  - Enable format on save
  - Disable built-in TypeScript formatter (Biome handles it)
  - Configure TypeScript validation
  - Set up path intellisense for `@/*` aliases
  - Enable Biome quick fixes on save
  - Configure file associations (*.config.ts → TypeScript)

**File Content:**
```json
{
  "editor.defaultFormatter": "biomejs.biome",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "quickfix.biome": "explicit",
    "source.organizeImports.biome": "explicit"
  },
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.preferences.importModuleSpecifier": "non-relative",
  "javascript.preferences.importModuleSpecifier": "non-relative",
  "files.associations": {
    "*.config.ts": "typescript",
    "*.config.js": "javascript"
  },
  "search.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/build": true,
    "**/.vite": true,
    "**/coverage": true
  }
}
```

**Expected Outcomes:**
- VS Code auto-formats with Biome on save
- Imports are organized automatically
- TypeScript errors show in editor
- Search excludes build artifacts

**Validation:**
- Open VS Code and verify settings are applied
- Test format on save with a TypeScript file

---

### 10. Configure VS Code Extensions

**Context:**
Recommended extensions ensure all team members have the same development experience and tooling.

**Tasks:**
- Create `.vscode/extensions.json`
- Add recommended extensions:
  - `biomejs.biome` - Biome linter/formatter
  - `dbaeumer.vscode-eslint` - (Optional) ESLint for migration period
  - `bradlc.vscode-tailwindcss` - (Future) Tailwind CSS if needed
  - `ms-playwright.playwright` - Playwright test runner
  - `vitest.explorer` - Vitest test runner UI
  - `streetsidesoftware.code-spell-checker` - Spell checking
  - `EditorConfig.EditorConfig` - EditorConfig support

**File Content:**
```json
{
  "recommendations": [
    "biomejs.biome",
    "ms-playwright.playwright",
    "vitest.explorer",
    "editorconfig.editorconfig",
    "streetsidesoftware.code-spell-checker"
  ],
  "unwantedRecommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint"
  ]
}
```

**Expected Outcomes:**
- Team members get prompted to install recommended extensions
- Unwanted extensions (Prettier, ESLint) are discouraged
- Consistent development environment

**Validation:**
- Open VS Code and verify extension recommendations appear

---

### 11. Install Biome and Validate Configuration

**Context:**
Now that all configuration is in place, install Biome and verify it works correctly.

**Tasks:**
- Run `pnpm install` to install Biome from catalog
- Verify Biome version: `pnpm biome --version` (should be 2.3+)
- Test Biome CLI:
  - `pnpm biome check --help` - Verify commands are available
  - `pnpm biome format --help` - Verify formatter works
- Create a test TypeScript file to verify Biome:
  - Create `test.ts` with intentional formatting issues
  - Run `pnpm biome format test.ts`
  - Run `pnpm biome check test.ts`
  - Verify Biome formats and lints correctly
- Delete test file after validation

**Expected Outcomes:**
- Biome is installed and working
- Formatting and linting commands execute successfully
- Configuration is valid

**Validation:**
```bash
pnpm install
pnpm biome --version  # Should show v2.3+
echo "const x =   5;  console.log( x )" > test.ts
pnpm biome format test.ts  # Should format the file
pnpm biome check test.ts   # Should show linting issues
rm test.ts
```

---

### 12. Create Initial Workspace Documentation

**Context:**
Document the workspace setup for team members who will join the project or set up their development environment.

**Tasks:**
- Create `app/ts/README.md` with workspace overview:
  - Workspace structure explanation
  - Package manager (pnpm) installation instructions
  - Quick start guide
  - Available workspace scripts
  - Catalog usage explanation
  - Code quality standards
- Add section to root `README.md` (if exists) about TypeScript workspace
- Create `CONTRIBUTING.md` section for TypeScript development

**File Content (app/ts/README.md):**
```markdown
# AgentEnv TypeScript Workspace

Production-ready TypeScript monorepo workspace using pnpm, Vite 7, React 19, and modern tooling.

## Workspace Structure

```
app/ts/
├── client/          # React frontend application
└── (future packages)
```

## Prerequisites

- **Node.js**: 20.19+ or 22.12+
- **pnpm**: 10.9+ (installed via Corepack)

## Getting Started

### 1. Install pnpm

```bash
corepack enable
corepack prepare pnpm@latest-10 --activate
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Run Development Server

```bash
pnpm dev:client
```

## Workspace Scripts

- `pnpm dev:client` - Start client dev server
- `pnpm build:client` - Build client for production
- `pnpm test:client` - Run client tests
- `pnpm lint` - Lint all packages with Biome
- `pnpm format` - Format all code with Biome

## Package Manager: pnpm

This workspace uses **pnpm** for fast, disk-efficient dependency management.

### Catalog Dependencies

Dependencies are centralized in `pnpm-workspace.yaml` catalog. Use `catalog:` protocol:

```json
{
  "dependencies": {
    "react": "catalog:"
  }
}
```

### Filtering

Run commands in specific packages:

```bash
pnpm --filter client dev        # Run dev in client package
pnpm --filter client test       # Run tests in client package
pnpm --filter "@app/*" build    # Build all app/* packages
```

## Code Quality

### Biome (Linter + Formatter)

This workspace uses **Biome v2.3** for unified linting and formatting (35x faster than ESLint+Prettier).

```bash
pnpm lint          # Check all files
pnpm lint:fix      # Fix auto-fixable issues
pnpm format        # Format all code
pnpm format:check  # Check formatting without changes
```

### VS Code Integration

1. Install recommended extensions (prompted on workspace open)
2. Format on save is enabled by default
3. Imports are organized automatically

## Technologies

- **Package Manager**: pnpm 10.9+
- **Build Tool**: Vite 7
- **Framework**: React 19
- **Linter/Formatter**: Biome v2.3
- **Type Checking**: TypeScript 5.7
- **Testing**: Vitest 4 + Playwright
```

**Expected Outcomes:**
- Team members can follow README to set up environment
- Workspace structure is documented
- Code quality standards are clear

**Validation:**
```bash
cat app/ts/README.md  # Verify documentation exists
```

---

## Validation Commands

Execute every command to validate this phase is complete with zero regressions.

### Package Manager Validation
```bash
# Verify pnpm installation
pnpm --version  # Should show 10.9.0 or higher

# Verify workspace structure
pnpm list --depth=-1  # Should show workspace packages

# Verify package.json is valid
pnpm install  # Should complete without errors
```

### Biome Validation
```bash
# Verify Biome is installed
pnpm biome --version  # Should show v2.3.0 or higher

# Test Biome commands
pnpm lint          # Should complete (may show no files yet)
pnpm format:check  # Should complete

# Verify Biome configuration is valid
pnpm biome check --help  # Should show help text
```

### Configuration File Validation
```bash
# Verify all config files exist
test -f pnpm-workspace.yaml && echo "✓ pnpm-workspace.yaml"
test -f .npmrc && echo "✓ .npmrc"
test -f package.json && echo "✓ package.json"
test -f biome.json && echo "✓ biome.json"
test -f .editorconfig && echo "✓ .editorconfig"
test -f .vscode/settings.json && echo "✓ .vscode/settings.json"
test -f .vscode/extensions.json && "✓ .vscode/extensions.json"

# Verify .gitignore has TypeScript patterns
grep -q "node_modules" .gitignore && echo "✓ .gitignore updated"
```

### Node.js Version Validation
```bash
# Verify Node.js meets requirements
node --version  # Should show v20.19+ or v22.12+
```

### Python Backend Regression Check
```bash
# Ensure Python backend still works
make lint          # Python linting should pass
make format-check  # Python formatting should pass
make test          # Python tests should pass (if implemented)
```

## Success Criteria

- ✅ pnpm 10.9+ is installed via Corepack
- ✅ pnpm workspace configuration exists with catalog
- ✅ Root package.json is configured with workspace scripts
- ✅ Biome v2.3 is installed and configured
- ✅ .npmrc configures pnpm behavior correctly
- ✅ .gitignore includes TypeScript/Node.js patterns
- ✅ EditorConfig ensures consistent formatting
- ✅ VS Code settings configure Biome integration
- ✅ All validation commands pass without errors
- ✅ Python backend remains functional (zero regressions)
- ✅ Workspace documentation exists

## Notes

### Why pnpm?

**Performance:**
- 2x faster than npm/yarn
- Hard links save disk space (single copy of each package version globally)
- Efficient CI/CD caching

**Security:**
- Non-flat node_modules prevents phantom dependencies
- Strict dependency resolution catches missing peer deps

**Monorepo:**
- Native workspace support with filtering
- Catalog for centralized version management

### Why Biome?

**Performance:**
- 35x faster than ESLint + Prettier
- Single tool for linting and formatting
- No need to coordinate multiple tools

**Features:**
- 97% Prettier compatible (easy migration)
- Type-aware linting without TypeScript compiler overhead
- Native monorepo support

**Compatibility:**
- Covers 364 rules from ESLint, TypeScript ESLint, and other plugins
- Built-in import organization
- VCS integration respects .gitignore

### Catalog vs Workspace Protocol

**Catalog (`catalog:`):**
- Centralized version management in pnpm-workspace.yaml
- Single source of truth for dependency versions
- Easy to update versions across all packages

**Workspace Protocol (`workspace:*`):**
- For inter-package dependencies within monorepo
- Ensures local packages use each other during development
- Automatically resolves to version numbers on publish

### Next Phase

Phase 2 will build the React client package on top of this foundation, including:
- Client package structure
- Vite 7 configuration
- React 19 application
- Material-UI theming
- Basic development workflow
