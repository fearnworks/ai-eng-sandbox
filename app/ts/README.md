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
