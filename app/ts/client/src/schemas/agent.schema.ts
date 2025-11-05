import * as z from "zod";

/**
 * Schema for creating a new agent
 */
export const CreateAgentFormSchema = z.object({
  name: z
    .string({
      error: "Agent name is required",
    })
    .min(1, "Agent name cannot be empty")
    .max(100, "Agent name must be less than 100 characters")
    .trim(),

  description: z.string().max(500, "Description must be less than 500 characters").trim().optional().or(z.literal("")),
});

export type CreateAgentFormData = z.infer<typeof CreateAgentFormSchema>;

/**
 * Schema for editing an existing agent
 */
export const EditAgentFormSchema = z.object({
  id: z.string().uuid("Invalid agent ID"),

  name: z
    .string({
      error: "Agent name is required",
    })
    .min(1, "Agent name cannot be empty")
    .max(100, "Agent name must be less than 100 characters")
    .trim(),

  description: z.string().max(500, "Description must be less than 500 characters").trim().optional().or(z.literal("")),
});

export type EditAgentFormData = z.infer<typeof EditAgentFormSchema>;

/**
 * Example: Password confirmation schema (for future authentication forms)
 * Demonstrates linked field validation
 */
const PASSWORD_VALIDATION_MESSAGES = {
  uppercase: "Include at least one uppercase letter",
  lowercase: "Include at least one lowercase letter",
  numeric: "Include at least one digit",
} as const;

export const PasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, PASSWORD_VALIDATION_MESSAGES.uppercase)
      .regex(/[a-z]/, PASSWORD_VALIDATION_MESSAGES.lowercase)
      .regex(/[0-9]/, PASSWORD_VALIDATION_MESSAGES.numeric),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    // biome-ignore lint/security/noSecrets: referencing schema field name, not a credential
    path: ["confirmPassword"],
  });

export type PasswordFormData = z.infer<typeof PasswordFormSchema>;
