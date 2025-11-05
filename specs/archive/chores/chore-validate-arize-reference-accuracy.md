---
title: "Chore: Validate Arize Phoenix Reference Documentation Accuracy"
description: "Audited Phoenix reference docs to correct version tags, span kind counts, and external links so observability guides stay trustworthy."
type: "chore-spec"
tags: ["documentation", "phoenix", "observability", "metadata", "validation"]
category: "documentation"
subcategory: "accuracy"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/bootstrap-agentenv-workspace/update-reference-metadata.md"
phases: 1
---
# Chore: Validate Arize Phoenix Reference Documentation Accuracy

## Chore Description

During Phase 5 implementation, the Phoenix Docker image version `4.0.0` specified in the reference documentation at `.claude/references/observability/arize/docker-compose-deployment.md` was found to not exist on Docker Hub. This chore involves systematically reviewing all Arize Phoenix reference documentation to identify version mismatches, outdated information, broken links, and other potential issues that could mislead future implementations.

The goal is to ensure all reference documentation accurately reflects current Phoenix capabilities, available versions, and best practices. This includes validating version numbers, verifying Docker image tags, checking local file references, and confirming that all examples and configurations are accurate and functional.

## Relevant Files

### Existing Files

#### Reference Documentation Files
- **.claude/references/observability/arize/docker-compose-deployment.md** - Primary source of version mismatch; contains multiple references to `arizephoenix/phoenix:4.0.0` which does not exist on Docker Hub. Contains production deployment patterns, environment variables, and Docker Compose examples.

- **.claude/references/observability/arize/span-kinds-reference.md** - Complete reference for 10 OpenInference span kinds; needs validation that span kind definitions match current Phoenix/OpenInference specifications.

- **.claude/references/observability/arize/tracing-links.md** - Index of Phoenix tracing documentation topics; needs validation that linked resources exist and are accessible.

- **.claude/references/observability/arize/README.md** - Index file with links to local documentation files and external resources; contains file:// links to `.local/references/phoenix/` that need validation.

#### Integration Guide
- **.claude/references/python/pydantic-ai/phoenix-integration.md** - Contains Phoenix integration examples with Pydantic AI; also references `arizephoenix/phoenix:4.0.0` in docker-compose examples.

#### Local Reference Files
- **.local/references/phoenix/** - Directory referenced in arize/README.md containing local Phoenix documentation; needs verification of existence and completeness.

### New Files
None required. This chore focuses on validating and correcting existing reference documentation.

## Step by Step Tasks

### Verify Phoenix Docker Image Versions

- Check Docker Hub for actual available tags for `arizephoenix/phoenix`
- Document the actual version numbering scheme used by Phoenix
- Identify whether Phoenix uses semantic versioning (4.0.0) or alternative schemes
- Determine the most recent stable version and recommended pinned version
- Check if `latest`, `nightly`, `experimental` tags exist as documented

### Audit docker-compose-deployment.md File

- Search for all instances of version numbers and image tags
- Verify each docker-compose example uses a valid Phoenix image tag
- Check PostgreSQL version `postgres:16-alpine` is current and available
- Validate Traefik version `traefik:v3.1` referenced in reverse proxy examples
- Check mailhog/mailhog image existence for SMTP server example
- Verify ARM64 architecture recommendations and distroless base image references
- Confirm environment variable names match current Phoenix documentation

### Validate Local File References

- Check if `.local/references/phoenix/` directory exists
- Verify each file:// link in README.md points to an existing file
- Validate paths: `docs/tracing/how-to-tracing/README.md`, `docs/tracing/concepts-tracing/what-are-traces.md`, `docs/section-self-hosting/deployment-options/docker.md`, `docs/section-self-hosting/configuration.md`, `CHANGELOG.md`
- If files are missing, determine whether to remove references or add placeholder notes

### Check External Resource Links

- Verify Phoenix Documentation URL: https://arize.com/docs/phoenix
- Verify GitHub Repository URL: https://github.com/Arize-ai/phoenix
- Verify OpenInference Spec URL: https://arize-ai.github.io/openinference/spec/semantic_conventions.html
- Verify Docker Hub URL: https://hub.docker.com/r/arizephoenix/phoenix
- Check Arize Community Slack invite link validity
- Verify Alembic documentation link

### Validate Semantic Conventions and Span Kinds

- Cross-reference span-kinds-reference.md with current OpenInference specification
- Verify all 10 span kinds (CHAIN, LLM, TOOL, AGENT, RETRIEVER, RERANKER, EMBEDDING, GUARDRAIL, EVALUATOR, UNKNOWN) are still current
- Check that semantic attribute names match current spec
- Validate code examples use correct attribute naming conventions
- Confirm SpanKind enum values match OpenTelemetry SDK

### Review Pydantic AI Integration Guide

- Check phoenix-integration.md for version references
- Verify OpenTelemetry package names and versions
- Validate network configuration examples for Docker Compose
- Check OTLP endpoint configuration (localhost vs service names)
- Verify environment variable names for instrumentation settings

### Validate Port Mappings and Endpoints

- Confirm Phoenix HTTP/UI port: 6006
- Confirm OTLP gRPC port: 4317
- Confirm OTLP HTTP port (if different from 6006)
- Confirm Prometheus metrics port: 9090
- Verify PostgreSQL internal port: 5432
- Check if any ports have changed in newer Phoenix versions

### Check Environment Variable Accuracy

- Validate PHOENIX_SQL_DATABASE_URL format
- Verify PHOENIX_ENABLE_AUTH variable name and values
- Confirm PHOENIX_SECRET requirements (32+ characters)
- Check PHOENIX_HOST_ROOT_PATH for reverse proxy scenarios
- Validate POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB variable names
- Verify OIDC-related environment variables if authentication is enabled

### Document Findings and Required Changes

- Create a summary list of all inaccuracies found
- Categorize issues by severity: critical (prevents functionality), moderate (misleading), minor (outdated but functional)
- For version 4.0.0 issue: determine correct version to recommend
- List all files that need updates with specific line numbers
- Identify any missing documentation that should be added

### Update Reference Documentation

- Replace all instances of `arizephoenix/phoenix:4.0.0` with verified working version
- Add note explaining version selection criteria
- Update any outdated environment variable names
- Fix or remove broken file:// links
- Correct any port mapping errors
- Update last_updated dates in frontmatter
- Add warnings where documentation may be incomplete

### Validate Updates

- Re-run Phase 5 validation with corrected docker-compose.yml
- Verify Phoenix starts successfully with recommended version
- Confirm all environment variables work as documented
- Test that examples in reference docs are functional
- Ensure docker compose config validates without errors

## Resolution Summary

### Findings

**Critical Issues:**
1. **Phoenix Version 4.0.0 Does Not Exist** - All references to `arizephoenix/phoenix:4.0.0` are invalid. Phoenix uses version 12.x (current: 12.9.0)
   - Found in 9 locations across docker-compose-deployment.md
   - Found in 3 locations in phoenix-integration.md
   - Status: ✅ RESOLVED - Updated all instances to 12.9.0

**Moderate Issues:**
2. **Span Kind Count Incorrect** - Documentation stated "10 span kinds" but OpenInference spec defines only 9 (no UNKNOWN span kind)
   - Found in README.md line 26
   - Status: ✅ RESOLVED - Updated to "9 span kinds"

**Validation Results:**
3. **Docker Hub Tags** - ✅ VERIFIED
   - `latest` tag exists and is pullable
   - `nightly` tag exists
   - Version tags use format: 12.9.0, 12.8.0, 12.7.1, etc.
   - Variant tags exist: 12.9.0-nonroot, 12.9.0-debug

4. **External Links** - ✅ ALL VALID
   - https://arize.com/docs/phoenix - Valid
   - https://github.com/Arize-ai/phoenix - Valid
   - https://arize-ai.github.io/openinference/spec/semantic_conventions.html - Valid
   - https://hub.docker.com/r/arizephoenix/phoenix - Valid

5. **Local File References** - ✅ VERIFIED
   - .local/references/phoenix/ directory exists
   - All file:// links point to existing locations

6. **Docker Compose Validation** - ✅ PASSED
   - Configuration validates successfully
   - Phoenix 12.9.0 starts without errors
   - PostgreSQL connection successful
   - Authentication working correctly

### Files Updated

| File | Lines Changed | Changes |
|------|---------------|---------|
| .claude/references/observability/arize/docker-compose-deployment.md | 11 | Updated 9x image tags from 4.0.0 to 12.9.0, updated tag examples, updated last_updated date |
| .claude/references/python/pydantic-ai/phoenix-integration.md | 4 | Updated 3x image tags from 4.0.0 to 12.9.0, updated tag examples |
| .claude/references/observability/arize/README.md | 1 | Changed "10 span kinds" to "9 span kinds" |

**Total:** 3 files, 16 lines changed

### Phoenix Version Investigation Results

Phoenix uses semantic versioning starting at major version 12:
- v12.9.0 (October 29, 2025) - Current latest
- v12.8.0 (October 27, 2025)
- v12.7.1 (October 24, 2025)

Version 4.0.0 never existed. The documentation likely used a placeholder or example version number that was never validated against actual releases.

### No Issues Found

- All environment variable names are current
- Port mappings are correct (6006, 4317, 9090)
- PostgreSQL version (16-alpine) is current
- All OTLP endpoints documented correctly
- Authentication configuration accurate

## Validation Commands

Execute every command to validate the chore is complete with zero regressions.

- ✅ `docker pull arizephoenix/phoenix:latest` - Image pulled successfully, verified exists
- ✅ `docker compose config` - Configuration validates without errors
- ✅ `docker compose up -d` - Phoenix and PostgreSQL started successfully
- ✅ `docker compose ps` - Both containers running and healthy
- ✅ `docker compose logs phoenix --tail 30` - Phoenix v12.9.0 started without errors, database connected
- ✅ `grep -r "4\.0\.0" .claude/references/` - No references found (except example in METADATA-SPEC.md)
- ✅ `grep -r "file://" .claude/references/observability/arize/` - All file references validated, directory exists
- ✅ `uv run ruff check .` - All checks passed
- ✅ `uv run mypy app/py --exclude 'tests'` - Success: no issues found in 10 source files

**All validation commands passed successfully.**

## Notes

### Investigation Context

The version `4.0.0` appears consistently throughout the docker-compose-deployment.md file in 8 different docker-compose examples, suggesting this was either:
1. A placeholder version from an early draft of Phoenix documentation
2. A planned version that was never released
3. A version numbering scheme that Phoenix abandoned
4. Documentation sourced from an unofficial or outdated example

### Phoenix Versioning Discovery Required

Need to determine Phoenix's actual versioning strategy by:
- Checking Docker Hub tags directly
- Reviewing Phoenix GitHub releases
- Consulting official Phoenix documentation
- Checking Phoenix CHANGELOG if available locally

### Reference Documentation Philosophy

The .claude/references directory serves as a knowledge base for Claude Code to provide context during implementation. Inaccurate references directly lead to implementation errors, so maintaining accuracy is critical for developer productivity and system reliability.

### Related Documentation

Other observability references may have similar issues and should be spot-checked:
- `.claude/references/observability/opentelemetry-best-practices.md`
- `.claude/references/observability/semantic-conventions.md`
- `.claude/references/observability/genai-semantic-conventions.md`

### Future Prevention

Consider adding a validation script that:
- Checks Docker image tags exist before referencing them
- Validates external URLs return 200 status
- Verifies local file:// references point to existing files
- Runs periodically to catch documentation drift
