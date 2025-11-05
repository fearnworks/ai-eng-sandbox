# Client Package

React 19 frontend application with Vite 7, Material-UI v7, and TanStack Query.

## Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite 7
- **UI Library**: Material-UI v7
- **Data Fetching**: TanStack Query v5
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
- `pnpm test` - Run unit tests in watch mode
- `pnpm test:run` - Run unit tests once
- `pnpm test:ui` - Run tests with visual UI
- `pnpm test:coverage` - Run tests with coverage report
- `pnpm test:e2e` - Run E2E tests
- `pnpm test:e2e:ui` - Run E2E tests with UI
- `pnpm test:e2e:debug` - Debug E2E tests
- `pnpm test:e2e:report` - Show last E2E test report
- `pnpm test:forms` - Run form-specific tests (unit + integration)

## Testing

### Testing Stack

- **Unit/Integration Tests**: Vitest 4 + Testing Library
- **E2E Tests**: Playwright
- **Coverage**: Vitest Coverage (v8 provider)
- **Target Coverage**: 80% lines, functions, branches, statements

### Running Tests

```bash
# Unit tests (watch mode)
pnpm test

# Unit tests (single run)
pnpm test:run

# Unit tests with UI
pnpm test:ui

# Unit tests with coverage
pnpm test:coverage

# E2E tests
pnpm test:e2e

# E2E tests with UI
pnpm test:e2e:ui

# E2E tests debug mode
pnpm test:e2e:debug

# View E2E test report
pnpm test:e2e:report
```

### Writing Tests

**Unit Tests**

Place unit tests in `tests/unit/` directory with `.test.ts` or `.test.tsx` extension.

```typescript
import { describe, test, expect } from 'vitest';
import { render, screen } from '../utils/test-utils';
import MyComponent from '@/components/MyComponent';

describe('MyComponent', () => {
  test('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText(/expected text/i)).toBeInTheDocument();
  });
});
```

**E2E Tests**

Place E2E tests in `e2e/` directory with `.spec.ts` extension.

```typescript
import { test, expect } from '@playwright/test';

test('user flow description', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Expected Title/);
});
```

### Test Coverage

View coverage reports:
- HTML: `coverage/index.html`
- Terminal: Displayed after `pnpm test:coverage`

Coverage thresholds (80% required):
- Lines
- Functions
- Branches
- Statements

### Debugging Tests

**Vitest:**
- Use `test.only()` to run single test
- Use `test.skip()` to skip tests
- Use VS Code Vitest extension for debugging

**Playwright:**
- Use `--debug` flag for step-through debugging
- Use `--ui` for interactive UI mode
- View traces with `npx playwright show-trace trace.zip`

### Installing Playwright Browsers

If E2E tests fail due to missing browsers, use the install script:

```bash
# From repository root
./scripts/install.sh playwright

# Or directly
cd app/ts/client
npx playwright install chromium firefox webkit
```

To verify all installations:

```bash
./scripts/install.sh verify
```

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

## Forms

### Form Architecture

Forms use **TanStack Form** for state management and **Zod v4** for validation.

**Key Components:**
- `useForm` - Form hook with validation and submission
- `FormTextField` - Material-UI text field integrated with form state
- `FormSubmitButton` - Submit button with loading states
- Zod schemas - Runtime validation with TypeScript types

### Creating a New Form

1. **Define Zod Schema:**

```typescript
// src/schemas/myform.schema.ts
import * as z from "zod";

export const MyFormSchema = z.object({
  field1: z.string().min(1),
  field2: z.number().min(0),
});

export type MyFormData = z.infer<typeof MyFormSchema>;
```

2. **Create Form Component:**

```typescript
// src/components/forms/MyForm.tsx
import { useForm } from "@tanstack/react-form";
import { zodValidator } from "@tanstack/zod-form-adapter";
import { FormTextField } from "@/lib/formHooks";
import { FormSubmitButton } from "@/components/forms/FormSubmitButton";
import { MyFormSchema } from "@/schemas/myform.schema";

export function MyForm() {
  const form = useForm({
    defaultValues: { field1: "", field2: 0 },
    onSubmit: async ({ value }) => {
      // Handle submission
    },
    validatorAdapter: zodValidator(),
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
      <form.Field
        name="field1"
        validators={{ onChange: MyFormSchema.shape.field1 }}
        validatorAdapter={zodValidator()}
      >
        {(field) => (
          <FormTextField
            form={form}
            name="field1"
            label="Field 1"
            required
          />
        )}
      </form.Field>
      <FormSubmitButton form={form}>Submit</FormSubmitButton>
    </form>
  );
}
```

### Validation Patterns

**Field-Level Validation:**
```typescript
<form.Field
  name="email"
  validators={{
    onChange: ({ value }) => {
      if (!value.includes('@')) return 'Invalid email';
    },
  }}
  validatorAdapter={zodValidator()}
>
  {(field) => <FormTextField form={form} name="email" label="Email" />}
</form.Field>
```

**Linked Fields (e.g., Password Confirmation):**
```typescript
<form.Field
  name="confirmPassword"
  validators={{
    onChangeListenTo: ['password'],
    onChange: ({ value, fieldApi }) => {
      if (value !== fieldApi.form.getFieldValue('password')) {
        return 'Passwords do not match';
      }
    },
  }}
  validatorAdapter={zodValidator()}
>
  {(field) => (
    <FormTextField
      form={form}
      name="confirmPassword"
      label="Confirm"
      type="password"
    />
  )}
</form.Field>
```

**Async Validation:**
```typescript
validators={{
  onChangeAsync: async ({ value }) => {
    const exists = await checkUsernameExists(value);
    return exists ? 'Username taken' : undefined;
  },
  onChangeAsyncDebounceMs: 500,
}}
```

### Integration with Mutations

Forms integrate with TanStack Query mutations:

```typescript
const createItem = useCreateItem();

const form = useForm({
  defaultValues: {...},
  onSubmit: async ({ value }) => {
    await createItem.mutateAsync(value);
    form.reset();
  },
});
```
