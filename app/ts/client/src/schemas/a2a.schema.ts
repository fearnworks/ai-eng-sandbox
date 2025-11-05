/**
 * A2A (Agent-to-Agent) Protocol Schema Definitions
 *
 * This file contains Zod schemas for the A2A protocol agent card structure.
 * The agent card provides metadata about an A2A-compliant agent including
 * its skills, capabilities, and protocol information.
 *
 * @see https://github.com/Microsoft/a2a-protocol
 */

import { z } from "zod";

/**
 * Schema for an individual skill provided by an A2A agent.
 * Skills define specific capabilities that the agent can perform.
 */
export const A2ASkillSchema = z.object({
  /** Unique identifier for the skill */
  id: z.string(),
  /** Human-readable name of the skill */
  name: z.string(),
  /** Description of what the skill does */
  description: z.string(),
  /** Tags for categorizing and searching skills */
  tags: z.array(z.string()).optional().default([]),
  /** Example queries that demonstrate how to use this skill */
  examples: z.array(z.string()).optional().default([]),
  /** Supported input content types for this skill */
  inputModes: z.array(z.string()).optional().default([]),
  /** Supported output content types for this skill */
  outputModes: z.array(z.string()).optional().default([]),
});

/**
 * Schema for agent capabilities and feature flags.
 * Defines optional features that the agent supports.
 */
export const A2ACapabilitiesSchema = z.object({
  /** Whether the agent supports streaming responses */
  streaming: z.boolean().optional().default(false),
  /** Whether the agent can send push notifications */
  pushNotifications: z.boolean().optional().default(false),
  /** Whether the agent maintains state transition history */
  stateTransitionHistory: z.boolean().optional().default(false),
});

/**
 * Schema for the complete A2A agent card.
 * The agent card is the primary metadata document for A2A agents.
 */
export const A2AAgentCardSchema = z.object({
  /** Agent name */
  name: z.string(),
  /** Agent description */
  description: z.string(),
  /** Base URL where the agent is accessible */
  url: z.string().url(),
  /** Agent version */
  version: z.string(),
  /** A2A protocol version the agent implements */
  protocolVersion: z.string(),
  /** List of skills provided by the agent */
  skills: z.array(A2ASkillSchema),
  /** Default input content types accepted by the agent */
  defaultInputModes: z.array(z.string()).optional().default([]),
  /** Default output content types produced by the agent */
  defaultOutputModes: z.array(z.string()).optional().default([]),
  /** Optional capabilities and feature flags */
  capabilities: A2ACapabilitiesSchema.optional(),
});

/**
 * TypeScript type for an A2A skill
 */
export type A2ASkill = z.infer<typeof A2ASkillSchema>;

/**
 * TypeScript type for A2A capabilities
 */
export type A2ACapabilities = z.infer<typeof A2ACapabilitiesSchema>;

/**
 * TypeScript type for an A2A agent card
 */
export type A2AAgentCard = z.infer<typeof A2AAgentCardSchema>;
