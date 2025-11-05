# Phase 1: Baseline Lint Inventory

## Phase Description
Establish the current linting baseline before introducing the new Biome configuration. This phase confirms that the workspace is clean under the existing rules and documents exclusions that must remain untouched.

## Phase Dependencies
None - Foundation Phase

## Phase Goals
- Verify `pnpm lint` passes with the current configuration.
- Capture any existing lint warnings or suppressions for future comparison.
- Record generated or excluded paths so they are not accidentally modified later.

## Relevant Files
- `biome.json`: Reference the current ruleset before it is replaced.
- `app/ts/client/src/**/*.ts[x]`: Confirm these files are clean under the existing configuration.
- `generated assets (e.g., routeTree.gen.ts)`: Ensure skips are documented ahead of the configuration swap.
- `specs/biome-linting-rigor-upgrade/target-biome.json`: Review the incoming configuration to understand rule changes that will trigger violations.

### New Files
- None

## Step by Step Tasks

### Task Group 1: Baseline Capture
- Run `pnpm lint` and confirm the command succeeds.
- Note any pre-existing warnings, suppressions, or skipped files reported by the command.
- Document the generated assets and directories that should remain excluded when the new configuration is applied.

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.
- `pnpm lint`

## Success Criteria
- `pnpm lint` succeeds without unexpected errors.
- A clear record of ignored/generated paths is available for use in Phase 2.
- No application code changes are introduced in this phase.

## Notes
- Store the lint output (e.g., as command-line logs) so that Phase 2 can compare results after the configuration update.
