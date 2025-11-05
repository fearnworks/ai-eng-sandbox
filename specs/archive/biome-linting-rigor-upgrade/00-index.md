# Biome Linting Rigor Upgrade - Phase Index

## Overview
Incrementally adopt the updated Biome configuration (schema 2.2.4) while limiting code churn to `biome.json` and the TypeScript/JavaScript files that surface violations. Each phase builds confidence that the stricter lint rules integrate cleanly without destabilizing the workspace.

## Phase Breakdown

### Phase 1: Baseline Lint Inventory
**File:** `01-baseline-lint-inventory.md`  
**Dependencies:** None  
**Goals:** Capture current lint status, document existing exclusions, and confirm the workspace is clean before swapping configurations.  
**Validation:** `pnpm lint`

### Phase 2: Configuration Update and Remediation
**File:** `02-configuration-update-and-remediation.md`  
**Dependencies:** Phase 1  
**Goals:** Replace `biome.json` with the new schema (function limit 100), run the stricter lint rules, and fix every reported violation while keeping the diff limited to affected files.  
**Validation:** `pnpm lint`

### Phase 3: Regression Safeguards
**File:** `03-regression-safeguards.md`  
**Dependencies:** Phase 2  
**Goals:** Re-run client tests/build and server pytest suite to ensure lint-driven code edits did not introduce regressions or broken builds.  
**Validation:** `pnpm --filter client test`, `pnpm --filter client build`, `cd app/server && uv run pytest`

## Execution Order

Execute phases in numerical order:
1. Phase 1: Baseline Lint Inventory
2. Phase 2: Configuration Update and Remediation
3. Phase 3: Regression Safeguards

## Original Spec

The complete original specification is available in `00-original.md` for reference.

## Notes
- Keep a running list of files touched in Phases 2 and 3 to demonstrate the scope stayed limited to lint-driven changes.
- If new lint suppressions are required, record the rationale in commit messages for Phase 2 deliverables.
- Use `specs/biome-linting-rigor-upgrade/target-biome.json` as the canonical reference when updating `biome.json`.
