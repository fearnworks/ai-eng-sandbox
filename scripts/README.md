# Development Scripts

Utility scripts for AgentEnv workspace development and deployment.

## Available Scripts

### `dev.sh` - Development Workflow

Unified development script for all common tasks.

**Usage:**
```bash
./scripts/dev.sh <command> [options]
```

**Commands:**

**Development:**
- `api` - Start API dev server with Phoenix observability
- `start` - Alias for 'api'

**Code Quality:**
- `format` - Format code with ruff
- `format-check` - Check formatting without modifying
- `lint` - Run ruff + mypy checks

**Testing:**
- `test` - Run tests with coverage
- `test-quick` - Run tests without coverage

**Docker:**
- `docker up` - Start Docker stack
- `docker down` - Stop Docker stack
- `docker ps` - Show service status
- `docker logs [service]` - View logs
- `docker build [tag]` - Build API image
- `docker validate` - Run Docker validation tests

**Utilities:**
- `clean` - Remove build artifacts
- `validate` - Validate workspace structure
- `help` - Show help

**Examples:**
```bash
./scripts/dev.sh api                    # Start dev server
./scripts/dev.sh test                   # Run tests with coverage
./scripts/dev.sh lint                   # Check code quality
./scripts/dev.sh docker up              # Start Docker stack
./scripts/dev.sh docker logs agentenv-api  # View API logs
```

---

### `install.sh` - Dependency Installation

Installation script for all project dependencies.

**Usage:**
```bash
./scripts/install.sh <command>
```

**Commands:**
- `all` - Install all dependencies (Python + TypeScript + Playwright)
- `python` - Install Python dependencies with uv
- `typescript` - Install TypeScript dependencies with pnpm
- `playwright` - Install Playwright browsers
- `playwright-no-deps` - Install Playwright browsers without system dependencies
- `verify` - Verify all installations
- `help` - Show help

**Examples:**
```bash
./scripts/install.sh all                # Install everything
./scripts/install.sh playwright         # Install just Playwright browsers
./scripts/install.sh verify             # Check what's installed
```

**Quick Start:**
```bash
# 1. Install all dependencies
./scripts/install.sh all

# 2. Verify installations
./scripts/install.sh verify

# 3. Start development
./scripts/dev.sh api
```

---

### `validate-spec-metadata.py` - Spec Metadata Validator

Validates that all spec files have complete, valid metadata conforming to SPEC-METADATA-SPEC.md.

**Usage:**
```bash
./scripts/validate-spec-metadata.py
```

**What It Checks:**
- Finds all markdown files in `specs/`
- Validates presence of all required metadata fields
- Checks type and status enum values are valid
- Validates ISO date format (YYYY-MM-DD) for `last_updated`
- Verifies title prefix matches spec type (Feature:, Defect:, etc.)
- Validates tags array is populated (warns if < 3 tags)
- Checks dependency paths resolve to existing files
- Validates phases is a positive integer

**Severity Levels:**
- **Error**: Missing required fields, invalid values, broken dependencies
- **Warning**: Empty tags, incorrect title prefix, empty description
- **Info**: Low tag count (< 3 tags recommended)

**Output:**
- ✅ Success if all metadata valid (exit code 0)
- ❌ Error report grouped by severity (exit code 1 if errors)
- Summary statistics (total specs, errors, warnings, info)

**Example Output:**
```
🔍 Validating spec metadata...
Found 55 spec files

❌ Found 2 errors:

  File: specs/workbench-search-api.md
  Field: type
  Error: Invalid type 'feature'. Must be one of: feature-spec, defect-spec, chore-spec, spike-spec

⚠️  Found 1 warnings:

  File: specs/metadata-card-ui.md
  Field: tags
  Error: Only 2 tags (recommended 3-10 for better discoverability)

Total specs checked: 55
Errors: 2
Warnings: 1
Info: 0
```

**Use Cases:**
- **Pre-commit**: Validate metadata before committing specs
- **CI/CD**: Ensure specs follow metadata standards
- **Documentation**: Audit spec metadata quality and completeness
- **Migration**: Track progress of adding metadata to existing specs

**Integration:**
```bash
# Add to pre-commit hook
./scripts/validate-spec-metadata.py || exit 1

# Run in CI/CD (fails with exit code 1 if validation errors found)
./scripts/validate-spec-metadata.py
```

---

### `validate-related-links.py` - Documentation Link Validator

Validates that all related document links in markdown frontmatter resolve to existing files.

**Usage:**
```bash
./scripts/validate-related-links.py
```

**What It Checks:**
- Finds all markdown files in `.claude/` and `specs/`
- Parses YAML frontmatter `related` field
- Resolves relative paths using same logic as frontend
- Validates that resolved paths point to existing files
- Detects path traversal attempts outside project root

**Output:**
- ✅ Success if all links valid (exit code 0)
- ❌ Error report if broken links found (exit code 1)
- Summary statistics (total links, broken links, percentage)

**Example Output:**
```
🔍 Validating related document links...
Found 171 markdown files

❌ Found 2 broken links:

  Source: .claude/references/METADATA-SPEC.md
  Link: GUIDE.md
  Resolved to: .claude/references/GUIDE.md
  Error: File not found

Total links checked: 158
Broken links: 2 (1.3%)
```

**Use Cases:**
- **Pre-commit**: Check links before committing changes
- **CI/CD**: Fail build if broken links detected
- **Development**: Audit documentation quality
- **Refactoring**: Verify links after moving files

**Integration:**
```bash
# Add to pre-commit hook
./scripts/validate-related-links.py || exit 1

# Run in CI/CD (already fails with exit code 1 if issues found)
./scripts/validate-related-links.py
```

---

## Script Conventions

All scripts follow these conventions:

1. **Shebang**: `#!/usr/bin/env bash`
2. **Error handling**: `set -euo pipefail`
3. **Help command**: All scripts support `help`, `--help`, and `-h`
4. **Exit codes**: 0 for success, non-zero for errors
5. **Output formatting**:
   - `✓` for success messages
   - `✗` for error messages
   - `⚠` for warnings

## Adding New Scripts

When adding new scripts to this directory:

1. Use the template structure from existing scripts
2. Make the script executable: `chmod +x scripts/your-script.sh`
3. Document the script in this README
4. Add usage examples
5. Follow the naming convention: lowercase with hyphens

## Troubleshooting

### Permission Denied

If you get "Permission denied" errors:
```bash
chmod +x scripts/*.sh
```

### Script Not Found

Always run scripts from repository root:
```bash
# Correct
./scripts/dev.sh api

# Incorrect
cd scripts && ./dev.sh api
```

### Playwright Browser Installation

If Playwright browser installation fails with sudo errors:
```bash
# Try without system dependencies
./scripts/install.sh playwright-no-deps

# Or install manually
cd app/ts/client
npx playwright install --no-shell chromium firefox webkit
```
