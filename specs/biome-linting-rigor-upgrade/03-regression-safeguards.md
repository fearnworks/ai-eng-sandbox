# Phase 3: Regression Safeguards

## Phase Description
Run the existing client and server validation commands to confirm that lint-driven code changes did not introduce regressions. This phase finalizes the rollout by ensuring builds and tests remain healthy.

## Phase Dependencies
Phase 2: Configuration Update and Remediation

## Phase Goals
- Re-validate the client application through automated tests.
- Confirm the production build still compiles successfully.
- Execute the server test suite for cross-language safety.
- Wrap up the migration with documented proof that core workflows remain stable.

## Relevant Files
- `app/ts/client/src/**/*.ts[x]`: Verify lint-driven updates behave correctly under tests.
- `app/server/**`: Ensure server-side workflows are unaffected by the lint/format changes.
- `biome.json`: Reference for reviewers verifying the final configuration state.
- `specs/biome-linting-rigor-upgrade/target-biome.json`: Use as the canonical reference to confirm the applied configuration matches expectations.

### New Files
- None

## Step by Step Tasks

### Task Group 1: Client Verification
- Run `pnpm --filter client test` to execute the client’s Vitest suites.
- Run `pnpm --filter client build` to ensure the production build succeeds with the updated sources.

### Task Group 2: Server Regression Check
- Execute `cd app/server && uv run pytest` to confirm server tests still pass.
- Review command outputs and capture logs for the rollout record.

## Validation Commands
Execute every command to validate this phase is complete with zero regressions.
- `pnpm --filter client test`
- `pnpm --filter client build`
- `cd app/server && uv run pytest`

## Success Criteria
- All validation commands complete successfully without failures or regressions.
- No additional source changes are required after executing the regression checks.
- Logs demonstrate that both client and server toolchains remain stable under the new lint rules.

## Notes
- If any command exposes issues, return to Phase 2 to address the offending files before re-running the suite.
