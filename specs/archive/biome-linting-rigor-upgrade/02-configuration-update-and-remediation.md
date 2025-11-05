# Phase 2: Configuration Update and Remediation

## Phase Description
Replace the existing Biome configuration with the updated schema (2.2.4), increase the function length threshold to 100 lines, and remediate every violation surfaced by the stricter rules while keeping changes scoped to the necessary files.

## Phase Dependencies
Phase 1: Baseline Lint Inventory

## Phase Goals
- Introduce the new `biome.json` with the agreed settings and exclusions.
- Run `pnpm lint` to identify violations introduced by the updated rules.
- Modify only the files flagged by Biome until the lint command passes cleanly.
- Maintain a list of touched files to demonstrate limited scope.

## Relevant Files
- `biome.json`: Replace contents with the schema 2.2.4 configuration and set `noExcessiveLinesPerFunction.maxLines` to 100.
- `app/ts/client/src/**/*.ts[x]`: Apply lint-driven fixes to files that now fail under the new rules.
- `tests or shared utilities containing violations`: Update as needed to comply with the stricter lint settings.
- `specs/biome-linting-rigor-upgrade/target-biome.json`: Source file containing the agreed configuration to copy into `biome.json`.

### New Files
- None

## Step by Step Tasks

### Task Group 1: Configuration Swap
- Overwrite `biome.json` with the provided configuration, ensuring all includes/excludes match the plan.
- Explicitly set `linter.rules.complexity.noExcessiveLinesPerFunction.maxLines` to 100 within the new file.
- Commit or otherwise record the updated configuration for review.

### Task Group 2: Violation Remediation
- Run `pnpm lint` to generate the list of files failing under the new config.
- Update only the flagged files (formatting, safe refactors, suppressions with justification) until the lint command passes.
- Re-run `pnpm lint` and confirm it exits successfully with no unexpected suppressions.

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.
- `pnpm lint`

## Success Criteria
- The repository contains the new `biome.json` configuration with the 100-line function limit.
- `pnpm lint` completes without errors after remediation, demonstrating all surfaced issues were resolved.
- Only the configuration file and lint-impacted source files have been modified in this phase.

## Notes
- Capture before/after diffs for each touched file to help reviewers confirm no unrelated edits slipped in.
- If any violations require temporary suppressions, document the rationale inline and plan their removal post-merge.
