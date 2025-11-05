/**
 * Environment Variable Validation
 *
 * Validates all VITE_ environment variables at runtime using Zod.
 * This provides type-safe access to environment variables with helpful
 * error messages if required variables are missing or invalid.
 *
 * Usage:
 *   import { env } from '@/lib/env';
 *   console.log(env.VITE_API_URL);
 */

import { z } from "zod";

/**
 * Environment variable schema
 *
 * Validates all VITE_ environment variables at runtime.
 * - VITE_API_URL: API endpoint (can be relative path like "/api" or full URL)
 * - VITE_APP_NAME: Application name
 * - VITE_ENABLE_OBSERVABILITY: Enable/disable observability features (string -> boolean)
 */
const envSchema = z.object({
  VITE_API_URL: z
    .string()
    .min(1, "VITE_API_URL is required")
    .describe("API endpoint URL or path (e.g., '/api' or 'http://localhost:8000')"),

  VITE_APP_NAME: z.string().min(1, "VITE_APP_NAME is required").describe("Application name"),

  VITE_ENABLE_OBSERVABILITY: z
    .string()
    .optional()
    .default("false")
    .transform((val) => val === "true")
    .pipe(z.boolean())
    .describe("Enable observability features (Phoenix tracing, etc.)"),

  VITE_PHOENIX_ENDPOINT: z
    .string()
    .optional()
    .default("")
    .describe("Phoenix UI endpoint used by the frontend (e.g., 'http://localhost:6006')"),
});

/**
 * Validated environment variables
 *
 * Use this instead of import.meta.env directly to get:
 * - Type safety (TypeScript will autocomplete and type-check)
 * - Runtime validation (helpful errors if env vars are missing/invalid)
 * - Proper type conversion (string "true" -> boolean true)
 *
 * @throws {z.ZodError} If environment variables are missing or invalid
 */
export const env = envSchema.parse({
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  VITE_ENABLE_OBSERVABILITY: import.meta.env.VITE_ENABLE_OBSERVABILITY,
  VITE_PHOENIX_ENDPOINT: import.meta.env.VITE_PHOENIX_ENDPOINT,
});

/**
 * Type-safe environment variables
 *
 * Inferred from the Zod schema, providing exact TypeScript types.
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Convenience export for the Phoenix endpoint string.
 */
export const phoenixUiEndpoint = env.VITE_PHOENIX_ENDPOINT;
