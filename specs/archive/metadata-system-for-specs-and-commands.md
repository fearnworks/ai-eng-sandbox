---
title: "Feature: Metadata System for Specs and Commands"
description: "Extended the metadata schema to specs and commands with shared base models, enabling rich search across agentic documentation."
type: "feature-spec"
tags: ["metadata", "search", "workbench", "documentation", "python", "frontend"]
category: "documentation"
subcategory: "metadata"
version: "1.0"
last_updated: "2025-11-03"
status: "completed"
dependencies: []
phases: 3
---
# Feature: Metadata System for Specs and Commands

## Feature Description
Extend the existing reference metadata system to support specs and commands with a unified base schema and type-specific extensions. This creates a searchable "agentic memory" system for discovering common patterns, issues, and solutions across the codebase documentation.

## User Story
As an AI agent or developer
I want to search and filter specs and commands using rich metadata
So that I can quickly find relevant patterns, solutions, and common issues when implementing new features

## Problem Statement
The codebase currently has a sophisticated metadata system for references (.claude/references/) but specs and commands lack structured metadata. This makes it difficult to:
- Search for specs addressing similar problems or patterns
- Discover relevant commands for specific tasks
- Build an "agentic memory" of past solutions and common issues
- Filter documentation by type, status, or topic
- Track relationships between specs, commands, and references

## Solution Statement
Implement a base metadata schema with type-specific extensions:
- **BaseMetadata**: Common fields shared across all document types (title, description, tags, category, status, version, last_updated)
- **ReferenceMetadata**: Extends base with sources, related, author, contributors
- **SpecMetadata**: Extends base with dependencies, phases (minimal - focus on search/discovery)
- **CommandMetadata**: Extends base with allowed_tools, requires_args, argument_hint, usage_examples

This approach provides clean inheritance, reduces code duplication, and allows type-specific fields while maintaining consistency.

## Relevant Files
Use these files to implement the feature:

### Backend Core Models
- `app/py/agentenv-api/src/agentenv_api/models/search.py` - Add BaseMetadata and type-specific models with Pydantic
  - Currently contains FileMetadata model for references only
  - Need to refactor to inheritance-based structure
  - Add SpecMetadata and CommandMetadata models

### Backend Services
- `app/py/agentenv-api/src/agentenv_api/services/metadata_parser.py` - Add type detection and validation logic
  - Currently validates only reference metadata
  - Need to detect metadata type based on fields present
  - Route to appropriate validator based on type

- `app/py/agentenv-api/src/agentenv_api/services/search_index.py` - Update to handle all metadata types
  - Currently applies boost scores only for reference fields
  - Need to add boost scoring for spec/command-specific fields
  - Ensure Document dataclass can store any metadata type

### Backend API
- `app/py/agentenv-api/src/agentenv_api/routers/workbench.py` - Already supports metadata via `/workbench/content` and `/workbench/search`
  - No changes needed - endpoints are generic
  - Already return metadata field for any document type

### Backend Tests
- `app/py/agentenv-api/tests/services/test_metadata_parser.py` - Add tests for spec and command metadata parsing
  - Current tests only cover reference metadata
  - Need tests for type detection logic
  - Need tests for spec/command validation

### Frontend Schemas
- `app/ts/client/src/schemas/search.schema.ts` - Add Zod schemas for new metadata types
  - Currently has FileMetadataSchema mirroring backend
  - Need BaseMetadataSchema with type-specific extensions
  - Need SpecMetadataSchema and CommandMetadataSchema

### Frontend Components
- `app/ts/client/src/components/workbench/MetadataCard.tsx` - Update to display type-specific fields
  - Currently displays reference metadata only
  - Need conditional rendering based on metadata type
  - Add sections for spec-specific (dependencies, phases) and command-specific (tools, examples) fields

- `app/ts/client/src/components/workbench/SearchResultCard.tsx` - Add type badges to distinguish document types
  - Currently shows generic metadata chips
  - Need type badge (reference/spec/command) with distinct styling

### Frontend Search UI
- `app/ts/client/src/components/workbench/SearchPanel.tsx` (or equivalent) - Add document type filter dropdown
  - Add filter UI for document type (All, References, Specs, Commands)
  - Pass filter to search query
  - Persist filter state

### New Files

#### Specification Documents
- `.claude/references/specs/SPEC-METADATA-SPEC.md` - Metadata specification for spec files
  - Define required and optional fields for specs
  - Provide examples of spec metadata
  - Document validation rules

- `.claude/references/commands/COMMAND-METADATA-SPEC.md` - Metadata specification for command files
  - Define required and optional fields for commands
  - Provide examples of command metadata
  - Document allowed_tools field and usage_examples format

## Implementation Plan

### Phase 1: Foundation - Backend Models and Specs
Create the base metadata model structure and specification documents to establish the schema contracts.

### Phase 2: Core Implementation - Parser and Search
Implement type detection, validation, and search integration for the new metadata types.

### Phase 3: Integration - Frontend and Migration
Build frontend components to display the metadata and migrate existing command files.

## Step by Step Tasks

### 1. Create SPEC-METADATA-SPEC.md
- Define the spec metadata schema with base fields plus dependencies and phases
- Provide complete examples for feature-spec, defect-spec, and chore-spec types
- Document validation rules and field requirements
- Include search/discovery usage examples

### 2. Create COMMAND-METADATA-SPEC.md
- Define the command metadata schema with base fields plus command-specific fields
- Document allowed_tools, requires_args, argument_hint, and usage_examples fields
- Provide complete examples for different command types
- Include migration guide from current command frontmatter format

### 3. Implement BaseMetadata Pydantic Model
- Create BaseMetadata class with common fields: title, description, type, tags, category, subcategory, version, last_updated, status
- Add validation for base fields (ISO date format, status enum, etc.)
- Ensure backward compatibility with existing FileMetadata

### 4. Implement Type-Specific Metadata Models
- Create ReferenceMetadata(BaseMetadata) with sources, related, author, contributors
- Create SpecMetadata(BaseMetadata) with dependencies (list[str]), phases (int)
- Create CommandMetadata(BaseMetadata) with allowed_tools, requires_args, argument_hint, usage_examples
- Add type literals for each (type: Literal["model-spec", "api-reference", ...] for references, etc.)

### 5. Add Type Detection Logic to Metadata Parser
- Implement detect_metadata_type(metadata: dict) → str function
- Detect type based on presence of type-specific fields (sources → reference, allowed_tools → command, dependencies/phases → spec)
- Add validate_metadata_by_type(metadata: dict, detected_type: str) function
- Update extract_file_metadata() to use type detection and route to appropriate validator

### 6. Write Backend Tests for New Metadata Types
- Test type detection logic with various metadata combinations
- Test SpecMetadata validation with valid and invalid data
- Test CommandMetadata validation with valid and invalid data
- Test graceful error handling for malformed metadata
- Test backward compatibility with existing reference metadata

### 7. Update Search Index for All Metadata Types
- Update Document dataclass to store metadata type
- Add boost scoring for spec-specific fields (dependencies, phases)
- Add boost scoring for command-specific fields (allowed_tools)
- Ensure search results include metadata type for filtering

### 8. Create Frontend Zod Schemas
- Create BaseMetadataSchema with common fields
- Create ReferenceMetadataSchema extending base
- Create SpecMetadataSchema extending base with dependencies and phases
- Create CommandMetadataSchema extending base with command-specific fields
- Add discriminated union type for FileMetadata

### 9. Update MetadataCard Component
- Add type detection based on metadata.type field
- Add conditional rendering for reference-specific sections (sources, author, contributors)
- Add conditional rendering for spec-specific sections (dependencies, phases)
- Add conditional rendering for command-specific sections (allowed_tools, usage_examples)
- Style type-specific sections distinctly

### 10. Add Document Type Filter to Search UI
- Add dropdown/select for document type filter (All, References, Specs, Commands)
- Wire filter to search query state
- Update search API call to include type filter parameter
- Persist filter selection in URL params or local state

### 11. Update SearchResultCard with Type Badges
- Add type badge component with distinct colors (blue=reference, green=spec, purple=command)
- Position badge prominently in search result card
- Update card styling to accommodate badge

### 12. Migrate Command Files to Include Metadata
- Add metadata frontmatter to `.claude/commands/create-reference.md`
- Add metadata frontmatter to `.claude/commands/prime.md`
- Add metadata frontmatter to `.claude/commands/prime-reference-links.md`
- Add metadata frontmatter to `.claude/commands/split-spec.md`
- Add metadata frontmatter to remaining command files (defect.md, feature.md, implement.md, task.md)
- Validate all command metadata parses correctly

### 13. Run Validation Commands
- Run backend tests to ensure zero regressions
- Run frontend type checking and tests
- Manually test search with type filter
- Manually test metadata card display for all types
- Verify command files render correctly with metadata

## Testing Strategy

### Unit Tests
- Metadata parser type detection with various field combinations
- Pydantic validation for each metadata type (valid/invalid cases)
- Graceful error handling for malformed frontmatter
- Backward compatibility with existing reference metadata

### Integration Tests
- Search index correctly indexes all metadata types
- Search API returns correct results when filtered by type
- Metadata boost scoring works for all types
- File content API returns correct metadata for specs/commands

### Edge Cases
- Files with no frontmatter (should work as before)
- Files with partial metadata (missing optional fields)
- Files with invalid metadata (should log warning, not crash)
- Mixed content (spec that looks like reference, etc.)
- Empty arrays and null values in metadata fields

## Acceptance Criteria
- [x] BaseMetadata model implemented with type-specific extensions
- [x] SPEC-METADATA-SPEC.md and COMMAND-METADATA-SPEC.md created with complete examples
- [x] Metadata parser detects and validates all three metadata types
- [x] Search index handles all metadata types with appropriate boost scoring
- [x] Frontend displays type-specific metadata in MetadataCard
- [x] Search UI includes document type filter (All/References/Specs/Commands)
- [x] All .claude/commands/ files have valid metadata frontmatter
- [x] All backend tests pass including new metadata type tests
- [x] Frontend type checking passes with new schemas
- [x] Zero breaking changes to existing reference metadata functionality
- [x] Search can discover specs by tags/keywords (agentic memory use case)

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

- `cd app/server && uv run pytest tests/services/test_metadata_parser.py -v` - Validate metadata parser handles all types
- `cd app/server && uv run pytest tests/services/test_search_index.py -v` - Validate search indexing for all types
- `cd app/server && uv run pytest` - Run all backend tests to ensure zero regressions
- `cd app/server && uv run mypy src/agentenv_api` - Validate type safety in backend
- `cd app/client && pnpm type-check` - Validate frontend TypeScript types
- `cd app/client && pnpm test:run` - Run frontend tests
- `make lint` - Validate code style compliance
- `make format-check` - Validate code formatting

## Notes

### Design Rationale
- **Base schema + extensions**: Chosen for clean inheritance, reduced duplication, and type safety
- **Minimal spec metadata**: Focus on search/discovery (tags, keywords) rather than project management (assignee, hours). Specs are primarily for agents to learn from past patterns and solutions.
- **Rich command metadata**: Commands benefit from tool declarations and usage examples for discoverability
- **Migrate commands first**: Commands are simpler, fewer files, and higher value (frequently searched by agents)

### Future Considerations
- Spec migration can happen gradually - existing specs without metadata continue working
- Consider adding full-text search within spec content (beyond metadata)
- Consider adding relationship graph visualization (dependencies, related references)
- Consider adding metadata validation CLI tool for pre-commit hooks
- Consider adding metadata statistics dashboard (count by type, status distribution, etc.)

### Dependencies
- No new Python dependencies required (python-frontmatter already installed)
- No new npm dependencies required (zod already in use)

### Backward Compatibility
- All existing reference files continue working unchanged
- Specs and commands without metadata display content normally (no metadata card shown)
- Search continues working for files without metadata (content-based search)
- Gradual migration path - no breaking changes
