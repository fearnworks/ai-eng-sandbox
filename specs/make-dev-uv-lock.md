# defect: make dev fails when uv.lock is missing

## defect Description
Running `make dev` in a fresh clone fails during the Docker build stage because both Python service Dockerfiles expect `uv.lock` to exist. On an untouched workspace the file is absent (it's gitignored and only created after `uv sync`), so Docker reports `failed to calculate checksum ... "/uv.lock": not found` and the development stack never starts. Expected behavior is that `make dev` bootstraps everything required and brings up the stack without manual pre-steps.

## Problem Statement
Ensure `make dev` can succeed on a clean checkout by handling the missing `uv.lock` prerequisite automatically so the Docker builds for `agentenv-api` and `agentenv-agents` no longer fail.

## Solution Statement
Add a pre-flight bootstrap in `scripts/dev.sh` so `make dev` (and `./scripts/dev.sh api`) check for `uv.lock`, run `uv lock` or `uv sync` to generate it if missing, and surface clear messaging. Keep the Dockerfiles unchanged so they continue to leverage the lockfile once present. Update docs to note that `make dev` now prepares the lock automatically.

## Steps to Reproduce
1. In the repo root, remove any existing lock: `rm -f uv.lock`
2. Run `make dev`
3. Observe Docker aborting with `COPY pyproject.toml uv.lock ./` → `/uv.lock: not found`

## Root Cause Analysis
- `uv.lock` is intentionally gitignored, so new checkouts do not contain it.
- `scripts/dev.sh` runs `docker compose up --build` without first generating `uv.lock`.
- Both service Dockerfiles copy `uv.lock` and run `uv sync --frozen`, so the build fails before any container starts.

## Relevant Files
Use these files to fix the defect:

- `scripts/dev.sh`: owns the `make dev` workflow that needs the bootstrap guard.
- `app/py/agentenv-api/Dockerfile`: currently copies `uv.lock`; verify build assumptions remain valid.
- `app/py/agentenv-agents/Dockerfile`: same dependency on the lockfile as the API Dockerfile.
- `docs/getting-started.md`: mention the improved bootstrap so onboarding steps stay accurate.

## Step by Step Tasks
IMPORTANT: Execute every step in order, top to bottom.

### Step 1 - Introduce uv.lock bootstrap in scripts/dev.sh
- Add a helper (e.g., `ensure_uv_lock`) that checks for `uv.lock` and runs `uv lock` or `uv sync` with clear logging when the file is absent.
- Invoke the helper at the start of `cmd_api` (and any other entrypoints that require the lock) before calling Docker.
- Handle failure cases gracefully by surfacing actionable errors if `uv` is missing or the lock generation fails.
- Status: Completed – added `ensure_uv_lock` with local cache handling and wired it into `cmd_api` plus Docker subcommands that perform builds.

### Step 2 - Update developer documentation
- Document in `docs/getting-started.md` (and, if helpful, `README.md`) that `make dev` now generates `uv.lock` automatically and that running it once will prepare the workspace.
- Status: Completed – README and Getting Started Guide now explain the automatic lockfile generation on `make dev`.

### Step 3 - Smoke test make dev workflow
- Remove `uv.lock` to simulate a clean clone, run `make dev`, and confirm the script generates the lock then the stack builds successfully.
- Verify both Python service images build without the previous checksum error and that containers reach a running state.
- Status: Blocked in sandbox – removal + `make dev` triggered the new helper, but `uv lock` failed due to restricted network access to PyPI and Docker daemon access is disallowed here. Manual run on a connected machine is still recommended.

### Step 4 - Run Validation Commands
- Execute every command listed in the Validation Commands section to confirm the defect is fixed with zero regressions.
- Status: Partially blocked – attempted required commands, but network and Docker socket restrictions prevented completion. Documented failures for follow-up validation on a full dev workstation.

## Validation Commands
Execute every command to validate the defect is fixed with zero regressions.

- `rm -f uv.lock`
- `make dev` *(fails in sandbox: PyPI unreachable while generating lockfile)*
- `docker compose ps` *(fails in sandbox: Docker socket permission denied)*
- `docker compose down` *(fails in sandbox: Docker socket permission denied)*
- `uv run pytest app/py/agentenv-api/tests -q` *(fails in sandbox: dependency downloads blocked by restricted network)*

## Notes
- If future automation requires the lock for other scripts (lint/test), consider reusing the same helper so all entrypoints stay consistent.
- All validation failures stem from the restricted execution environment; rerun the commands locally once network and Docker access are available.
