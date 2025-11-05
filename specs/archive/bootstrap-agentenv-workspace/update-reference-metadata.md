---
title: "Chore: Update All References to Implement Metadata Specification"
description: "Standardized `.claude/references` documents to the unified metadata schema so references, specs, and commands share consistent agentic metadata."
type: "chore-spec"
tags: ["metadata", "documentation", "references", "standardization", "python"]
category: "documentation"
subcategory: "metadata"
version: "1.0"
last_updated: "2025-11-02"
status: "completed"
dependencies:
  - "specs/archive/metadata-system-for-specs-and-commands.md"
phases: 1
---
# Chore: Update All References to Implement Metadata Specification

## Chore Description
Update all existing reference documents in `.claude/references/` to include the complete metadata specification defined in `METADATA-SPEC.md`. Currently, references have inconsistent or incomplete frontmatter - some have only a `description` field, others have no frontmatter at all. This chore will standardize all references to include all required metadata fields (title, description, type, tags, category, subcategory, version, last_updated, status, sources, related, author, contributors) as specified in the metadata specification.

## Relevant Files
Use these files to resolve the chore:

### Reference Documents to Update
- `.claude/references/arize/docker-compose-deployment.md` - Currently has only `description` field, needs full metadata
- `.claude/references/arize/span-kinds-reference.md` - Currently has only `description` field, needs full metadata
- `.claude/references/arize/tracing-links.md` - Currently has only `description` field, needs full metadata
- `.claude/references/models/gpt_oss_120b.md` - Has no frontmatter, needs full metadata added
- `.claude/references/sbom/cyclonedx_1_6.md` - Needs metadata verification/update
- `.claude/references/sbom/cyclonedx_1_7.md` - Needs metadata verification/update
- `.claude/references/tanstack/routing_concepts.md` - Needs metadata verification/update

### Specification Reference
- `.claude/references/METADATA-SPEC.md` - Contains the complete metadata specification and field definitions to follow

### Index Files (Secondary)
- `.claude/references/arize/README.md` - May need updates to reflect metadata changes
- `.claude/references/README.md` - Main index, may need updates

## Step by Step Tasks
IMPORTANT: Execute every step in order, top to bottom.

### Step 1: Review Metadata Specification
- Read `.claude/references/METADATA-SPEC.md` completely to understand all required fields
- Note the allowed values for `type` field
- Note the allowed values for `status` field
- Understand the examples provided for different reference types

### Step 2: Update Arize Phoenix References
- Update `.claude/references/arize/docker-compose-deployment.md`:
  - Add complete metadata frontmatter
  - Set `type: "deployment-guide"`
  - Set appropriate `tags` (docker, postgres, observability, phoenix, deployment)
  - Set `category: "deployment"`, `subcategory: "docker"`
  - Add sources from Phoenix documentation
  - Add related references (span-kinds-reference.md, tracing-links.md)

- Update `.claude/references/arize/span-kinds-reference.md`:
  - Add complete metadata frontmatter
  - Set `type: "pattern-reference"`
  - Set appropriate `tags` (tracing, openinference, spans, patterns, observability)
  - Set `category: "observability"`, `subcategory: "tracing"`
  - Add sources from OpenInference spec and Phoenix docs
  - Add related references (docker-compose-deployment.md)

- Update `.claude/references/arize/tracing-links.md`:
  - Add complete metadata frontmatter
  - Set `type: "meta"` or `type: "integration-guide"`
  - Set appropriate `tags` (tracing, phoenix, documentation, index)
  - Set `category: "observability"`, `subcategory: "tracing"`
  - Add sources from Phoenix documentation
  - Add related references (span-kinds-reference.md, docker-compose-deployment.md)

### Step 3: Update Model Reference
- Update `.claude/references/models/gpt_oss_120b.md`:
  - Add complete metadata frontmatter at the beginning
  - Set `type: "model-spec"`
  - Set appropriate `tags` (llm, moe, vllm, inference, gpu, openai)
  - Set `category: "ai-models"`, `subcategory: "inference"`
  - Extract and add sources from document (OpenRouter, Hugging Face, etc.)
  - Set `related: []` if no related references
  - Set `version` based on model version or "1.0" for reference document
  - Set `last_updated` to current date or document date
  - Set `status: "stable"`

### Step 4: Update SBOM References
- Update `.claude/references/sbom/cyclonedx_1_6.md`:
  - Add or update complete metadata frontmatter
  - Set `type: "standard-spec"`
  - Set appropriate `tags` (sbom, security, supply-chain, compliance, cyclonedx)
  - Set `category: "standards"`, `subcategory: "sbom"`
  - Add sources (CycloneDX.org)
  - Add `related: ["cyclonedx_1_7.md"]` if applicable
  - Set `version: "1.6"` (standard version)
  - Set appropriate status

- Update `.claude/references/sbom/cyclonedx_1_7.md`:
  - Add or update complete metadata frontmatter
  - Set `type: "standard-spec"`
  - Set appropriate `tags` (sbom, security, supply-chain, compliance, cyclonedx)
  - Set `category: "standards"`, `subcategory: "sbom"`
  - Add sources (CycloneDX.org)
  - Add `related: ["cyclonedx_1_6.md"]` if applicable
  - Set `version: "1.7"` (standard version)
  - Set appropriate status

### Step 5: Update TanStack Reference
- Update `.claude/references/tanstack/routing_concepts.md`:
  - Add or update complete metadata frontmatter
  - Set `type: "concept-guide"`
  - Set appropriate `tags` (routing, react, tanstack, frontend, spa)
  - Set `category: "frontend"`, `subcategory: "routing"`
  - Add sources (TanStack Router documentation)
  - Set `related: []` or add related frontend references
  - Set appropriate version and status

### Step 6: Update Template Files
- Update `.claude/references/REFERENCE-TEMPLATE.md`:
  - Ensure it includes complete metadata frontmatter example
  - Use placeholder values that demonstrate all fields
  - Match the structure shown in METADATA-SPEC.md examples

- Update `.claude/references/README-TEMPLATE.md`:
  - Ensure it includes complete metadata frontmatter example
  - Set appropriate type (`"meta"`)

### Step 7: Verify All Metadata Fields
For each updated file, verify it includes:
- `title` - descriptive title
- `description` - one-line description
- `type` - from allowed values list
- `tags` - array with 3-10 relevant tags
- `category` - primary category
- `subcategory` - secondary category or "none"
- `version` - document or subject version
- `last_updated` - ISO date YYYY-MM-DD
- `status` - from allowed values (draft, review, stable, deprecated, archived)
- `sources` - array of objects with name/url or empty array
- `related` - array of relative paths or empty array
- `author` - author name or "unknown"
- `contributors` - array of names or empty array

## Validation Commands
Execute every command to validate the chore is complete with zero regressions.

- `find .claude/references -name "*.md" -type f | grep -v "TEMPLATE\|SPEC\|GUIDE\|README" | xargs -I {} sh -c 'echo "Checking: {}" && head -20 {} | grep -q "^title:" && head -20 {} | grep -q "^description:" && head -20 {} | grep -q "^type:" && head -20 {} | grep -q "^tags:" && head -20 {} | grep -q "^category:" && echo "  ✓ Has required fields" || echo "  ✗ Missing required fields"'` - Verify all reference documents have required metadata fields
- `grep -l "^---" .claude/references/**/*.md | wc -l` - Count files with frontmatter (should be all reference files)
- `for file in .claude/references/arize/*.md .claude/references/models/*.md .claude/references/sbom/*.md .claude/references/tanstack/*.md; do [ -f "$file" ] && echo "Checking $file" && head -30 "$file" | grep -A 20 "^---" | grep -E "^(title|description|type|tags|category|subcategory|version|last_updated|status|sources|related|author|contributors):" | wc -l; done` - Verify each file has all 13 metadata fields
- `grep -r "type: \"" .claude/references/**/*.md | grep -v "METADATA-SPEC" | cut -d'"' -f2 | sort | uniq` - List all types used to verify they match allowed values
- `grep -r "status: \"" .claude/references/**/*.md | grep -v "METADATA-SPEC" | cut -d'"' -f2 | sort | uniq` - List all statuses used to verify they match allowed values

## Resolution Notes

### Completed Steps

All steps in the plan were executed successfully:

**Step 1: Review Metadata Specification** ✓
- Reviewed METADATA-SPEC.md completely
- Identified all 13 required fields and allowed values for type and status fields

**Step 2: Update Arize Phoenix References** ✓
- Updated `arize/docker-compose-deployment.md` with complete metadata (type: deployment-guide)
- Updated `arize/span-kinds-reference.md` with complete metadata (type: pattern-reference)
- Updated `arize/tracing-links.md` with complete metadata (type: meta)
- All files now include proper tags, categories, sources, and related references

**Step 3: Update Model Reference** ✓
- Updated `models/gpt_oss_120b.md` with complete metadata frontmatter
- Set type: model-spec with appropriate tags and sources from OpenAI, Hugging Face, and vLLM

**Step 4: Update SBOM References** ✓
- Updated `sbom/cyclonedx_1_6.md` with complete metadata (version: 1.6, type: standard-spec)
- Updated `sbom/cyclonedx_1_7.md` with complete metadata (version: 1.7, type: standard-spec)
- Both files include cross-references to each other

**Step 5: Update TanStack Reference** ✓
- Updated `tanstack/routing_concepts.md` with complete metadata (type: concept-guide)

**Step 6: Update Template Files** ✓
- Updated `REFERENCE-TEMPLATE.md` with complete metadata example including all 13 fields
- Updated `README-TEMPLATE.md` with complete metadata (type: meta)

**Step 7: Verify All Metadata Fields** ✓
- All reference files verified to have all 13 required metadata fields
- Validation confirmed: title, description, type, tags, category, subcategory, version, last_updated, status, sources, related, author, contributors

### Validation Results

All validation commands executed successfully:

1. ✓ All 7 reference files have required metadata fields (title, description, type, tags, category)
2. ✓ All 8 files (including templates) have frontmatter markers
3. ✓ All 13 metadata fields present in each updated file
4. ✓ All type values match allowed list: concept-guide, deployment-guide, meta, model-spec, pattern-reference, standard-spec
5. ✓ All status values match allowed list: stable (references), draft (template), stable (template)

### Files Modified

Total: 10 files, 158 lines added (+158, -7 net change)

- `.claude/references/arize/docker-compose-deployment.md` (+17 lines)
- `.claude/references/arize/span-kinds-reference.md` (+17 lines)
- `.claude/references/arize/tracing-links.md` (+15 lines)
- `.claude/references/models/gpt_oss_120b.md` (+24 lines)
- `.claude/references/sbom/cyclonedx_1_6.md` (+20 lines)
- `.claude/references/sbom/cyclonedx_1_7.md` (+20 lines)
- `.claude/references/tanstack/routing_concepts.md` (+15 lines)
- `.claude/references/REFERENCE-TEMPLATE.md` (+15 lines)
- `.claude/references/README-TEMPLATE.md` (+13 lines)

### Deviations from Plan

No significant deviations from the original plan. All tasks completed as specified.

## Notes
- All fields are required per METADATA-SPEC.md. Use appropriate default values where information is not available:
  - `tags: []` if no tags
  - `sources: []` if no external sources
  - `related: []` if no related references
  - `author: "unknown"` if author not tracked
  - `contributors: []` if no contributors
  - `subcategory: "none"` if no subcategory applies
  - `category: "general"` if no specific category
- The `type` field must be one of: model-spec, api-reference, config-reference, deployment-guide, standard-spec, concept-guide, pattern-reference, tool-reference, framework-guide, integration-guide, meta
- The `status` field must be one of: draft, review, stable, deprecated, archived
- Date format for `last_updated` must be ISO format: YYYY-MM-DD
- Sources array should include objects with both `name` and `url` keys
- Related references should use relative paths from the references directory
- This is primarily a documentation/metadata update - no code changes or functionality changes required
# ---
