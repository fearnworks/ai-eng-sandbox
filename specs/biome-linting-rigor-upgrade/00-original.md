---
title: "Feature: Biome Linting Rigor Upgrade"
description: "Phased adoption of the updated Biome configuration to tighten linting, align formatting, and automate import hygiene across the TypeScript workspace."
type: "feature-spec"
tags: ["tooling", "biome", "linting", "frontend", "quality"]
category: "platform"
subcategory: "tooling"
version: "1.0"
last_updated: "2025-11-03"
status: "draft"
phases: 3
---
# Feature: Biome Linting Rigor Upgrade

## Feature Description
Adopt the updated Biome configuration (schema 2.2.4) while keeping the impact scoped to `biome.json` and the TypeScript/JavaScript files that need edits to satisfy the new ruleset. The plan focuses on swapping in the config, resolving surfaced violations, and validating the workspace without broader tooling or documentation churn.

## User Story
As a frontend engineer maintaining the AgentEnv TypeScript workspace  
I want Biome to enforce the agreed linting and formatting standards automatically  
So that code quality stays consistent, regressions are caught early, and the team shares a single source of truth for style

## Problem Statement
The existing `biome.json` only enables a subset of recommended rules and lacks the finer-grained file targeting provided in the updated configuration. Without adopting the new config, we miss lint coverage for accessibility and security, and violations stay hidden until caught manually. The rollout needs to be contained so the only changes beyond the config are the files that now fail linting.

## Solution Statement
Replace the current Biome configuration with the provided schema-based settings—raising `noExcessiveLinesPerFunction.maxLines` to 100—and fix only the files that report violations under the new rules. Keep the existing tooling intact, relying on the current lint commands to surface and verify the necessary code changes.

## Relevant Files
Use these files to implement the feature:

- `biome.json#L1`: Replace with the updated configuration (schema 2.2.4) and set `noExcessiveLinesPerFunction.maxLines` to 100.
- `app/ts/client/src/**/*.ts[x]`: Update only the files that fail linting once the new configuration is applied; no other files should change.
- `tests or utilities with lint hits`: Any additional TypeScript/JavaScript files that surface findings should be amended to clear the new rules.



## Implementation Plan
### Phase 1: Prepare and Baseline
Capture the current lint status, understand the differences introduced by the new config, and list the files that will need edits once the rules are applied.

### Phase 2: Apply Configuration
Update `biome.json` to the new schema (including the 100-line function cap), run the linter, and collect the impacted files without modifying unrelated assets.

### Phase 3: Fix Violations and Validate
Address each reported issue in the affected files, rerun linting to confirm a clean result, and execute regression checks already present in the workflow.

## Step by Step Tasks
### Step 1: Baseline Lint Output
- Run `pnpm lint` to record existing issues and identify directories that currently pass.
- Note generated assets already excluded by the provided configuration to avoid accidental edits.

### Step 2: Update Configuration
- Replace `biome.json` with the new schema 2.2.4 content, setting `noExcessiveLinesPerFunction.maxLines` to 100.
- Re-run `pnpm lint` to produce the post-change violation list; capture the file paths and rule names.

### Step 3: Fix Reported Violations
- Update only the files flagged by Biome, prioritizing safe fixes (formatting, naming, rule-compliant refactors).
- Where fixes require behavioral changes, add or adjust tests in the same file set to preserve coverage.
- Re-run `pnpm lint` until the workspace is clean; avoid modifying unaffected files.

### Step 4: Regression Safety Net
- Execute `pnpm --filter client test` to confirm existing test suites still pass after the lint-driven edits.
- Run `pnpm --filter client build` to ensure the production build remains healthy with the updated code.
- Complete the Validation Commands to finalize the rollout.

## Testing Strategy
### Unit Tests
- Use the existing Vitest suites (`pnpm --filter client test`) to verify logic still behaves correctly after lint-driven edits.
- Add targeted tests only if a lint fix significantly changes control flow or data handling.

### Integration Tests
- Build the client (`pnpm --filter client build`) to confirm compilation still succeeds with updated files.
- Trigger any smoke tests already available in the affected packages if changes touched integration points.

### Edge Cases
- Ensure generated files excluded by the new configuration stay untouched.
- Confirm functions near the 100-line limit are either refactored or explicitly suppressed with justifying comments.
- Watch for files that mix tabs/spaces after formatting adjustments and normalize only when Biome flags them.

## Acceptance Criteria
- `biome.json` matches the provided configuration (schema 2.2.4) with `noExcessiveLinesPerFunction.maxLines` updated to 100.
- Only files required to satisfy the new lint rules are modified; unrelated files remain untouched.
- `pnpm lint` passes without errors or unexpected suppressions once fixes are complete.
- Existing test and build commands succeed after the lint-driven changes.

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.
- `pnpm lint`
- `pnpm --filter client test`
- `pnpm --filter client build`
- `cd app/server && uv run pytest`

## Notes
- Capture the list of adjusted files when submitting the PR so reviewers can verify no unrelated churn occurred.
