"""Pydantic models for workbench search API.

This module defines all data models used by the search API including metadata
parsing, search results, and search responses.
"""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class SourceReference(BaseModel):
    """Reference source with name and URL.

    Used for attribution in ReferenceMetadata sources field.
    """

    name: str = Field(..., description="Source name")
    url: str = Field(..., description="Source URL")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "name": "OpenAI Documentation",
                    "url": "https://openai.com/gpt-oss",
                }
            ]
        }
    )


class BaseMetadata(BaseModel):
    """Base metadata fields shared across all document types.

    All document types (references, specs, commands) inherit these common fields.
    """

    title: str = Field(..., description="Short descriptive title")
    description: str = Field(..., description="Brief one-line description")
    type: str = Field(..., description="Document type")
    tags: list[str] = Field(..., description="Keywords for search and categorization")
    category: str = Field(..., description="Primary category")
    subcategory: str = Field(..., description="Secondary category")
    version: str = Field(..., description="Document version")
    last_updated: str = Field(..., description="Last update date (ISO format YYYY-MM-DD)")
    status: str = Field(..., description="Document status")


class ReferenceMetadata(BaseMetadata):
    """Metadata for reference documents.

    All fields conform to the METADATA-SPEC.md specification.
    """

    type: Literal[
        "model-spec",
        "api-reference",
        "config-reference",
        "deployment-guide",
        "standard-spec",
        "concept-guide",
        "pattern-reference",
        "tool-reference",
        "framework-guide",
        "integration-guide",
        "meta",
    ] = Field(..., description="Reference document type")
    status: Literal["draft", "review", "stable", "deprecated", "archived"] = Field(..., description="Document status")
    sources: list[SourceReference] = Field(..., description="Attribution sources")
    related: list[str] = Field(..., description="Relative paths to related documents")
    author: str = Field(..., description="Primary author")
    contributors: list[str] = Field(..., description="Additional contributors")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "title": "GPT-OSS 120B Reference",
                    "description": "Open-weight 120B MoE reasoning LLM deployment reference",
                    "type": "model-spec",
                    "tags": ["llm", "moe", "vllm", "inference", "gpu"],
                    "category": "ai-models",
                    "subcategory": "inference",
                    "version": "1.0",
                    "last_updated": "2025-01-15",
                    "status": "stable",
                    "sources": [{"name": "OpenAI Docs", "url": "https://openai.com/gpt-oss"}],
                    "related": ["models/gpt_oss_20b.md"],
                    "author": "AI Team",
                    "contributors": [],
                }
            ]
        }
    )


class SpecMetadata(BaseMetadata):
    """Metadata for specification documents (feature specs, defect specs, etc.).

    All fields conform to the SPEC-METADATA-SPEC.md specification.
    Focus on search/discovery rather than project management.
    """

    type: Literal["feature-spec", "defect-spec", "chore-spec", "spike-spec"] = Field(
        ..., description="Spec document type"
    )
    status: Literal["draft", "ready", "in-progress", "completed", "archived"] = Field(
        ..., description="Implementation status"
    )
    dependencies: list[str] = Field(default_factory=list, description="Relative paths to dependent specs or references")
    phases: int = Field(default=1, description="Number of implementation phases", ge=1)

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "title": "Feature: Workbench Search API",
                    "description": "Implement full-text search for workbench files with BM25 ranking",
                    "type": "feature-spec",
                    "tags": ["search", "api", "backend", "bm25", "workbench"],
                    "category": "workbench",
                    "subcategory": "search",
                    "version": "1.0",
                    "last_updated": "2025-11-03",
                    "status": "completed",
                    "dependencies": ["workbench-files-api.md"],
                    "phases": 5,
                }
            ]
        }
    )


class CommandMetadata(BaseMetadata):
    """Metadata for command files (.claude/commands/*.md).

    All fields conform to the COMMAND-METADATA-SPEC.md specification.
    Accepts both 'allowed-tools' (legacy) and 'allowed_tools' field names.
    Supports both YAML array format and comma-separated string format for allowed_tools.
    """

    type: Literal["command"] = Field(..., description="Always 'command' for command files")
    status: Literal["draft", "stable", "deprecated", "archived"] = Field(..., description="Command status")
    allowed_tools: list[str] = Field(
        default_factory=list,
        description="List of allowed Claude Code tools",
        alias="allowed-tools",
    )
    requires_args: bool = Field(default=False, description="Whether command requires arguments")
    argument_hint: str | None = Field(None, description="Hint for required arguments (e.g., '[topic] [url]')")
    usage_examples: list[str] = Field(default_factory=list, description="Example command invocations")

    @field_validator("allowed_tools", mode="before")
    @classmethod
    def parse_allowed_tools(cls, v: str | list[str]) -> list[str]:
        """Parse allowed_tools from either list or comma-separated string.

        Supports both formats:
        - YAML array: ["Bash", "Read", "Write"]
        - Comma-separated string: "Bash, Read, Write"

        Returns:
            List of allowed tool names.

        """
        if isinstance(v, str):
            # Split comma-separated string and strip whitespace
            return [tool.strip() for tool in v.split(",") if tool.strip()]
        return v

    model_config = ConfigDict(
        populate_by_name=True,  # Accept both field name and alias
        json_schema_extra={
            "examples": [
                {
                    "title": "Create Reference Documentation",
                    "description": "Research a topic and create comprehensive reference documentation",
                    "type": "command",
                    "tags": ["documentation", "research", "metadata", "references"],
                    "category": "documentation",
                    "subcategory": "creation",
                    "version": "1.0",
                    "last_updated": "2025-11-03",
                    "status": "stable",
                    "allowed-tools": ["Bash", "Read", "WebFetch", "Write", "Glob", "Grep", "Task"],
                    "requires_args": True,
                    "argument_hint": "[topic-name] [optional-urls]",
                    "usage_examples": [
                        "/create-reference OpenTelemetry Collector",
                        "/create-reference Kubernetes operators https://kubernetes.io/docs/",
                    ],
                }
            ]
        },
    )


# Union type for all metadata types (for type checking and serialization)
FileMetadata = ReferenceMetadata | SpecMetadata | CommandMetadata


class SearchMatch(BaseModel):
    """Location and context of a search query match within a file."""

    line: int = Field(..., description="Line number of match (1-indexed)")
    column: int = Field(..., description="Column number of match (0-indexed)")
    length: int = Field(..., description="Length of matched text in characters")
    context: str = Field(..., description="Context snippet around match (3-5 lines)")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "line": 42,
                    "column": 15,
                    "length": 8,
                    "context": "line 41\nline 42 contains the search term here\nline 43",
                }
            ]
        }
    )


class SearchResult(BaseModel):
    """Individual search result representing a matching file."""

    path: str = Field(..., description="File path relative to workbench root")
    name: str = Field(..., description="File name")
    type: Literal["file", "directory"] = Field(..., description="Entry type")
    score: float = Field(..., description="Relevance score (TF-IDF)")
    snippet: str | None = Field(None, description="Context snippet around best match")
    metadata: FileMetadata | None = Field(None, description="Parsed metadata if markdown file with frontmatter")
    matches: list[SearchMatch] = Field(..., description="All match locations in file")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "path": ".claude/references/models/gpt-oss.md",
                    "name": "gpt-oss.md",
                    "type": "file",
                    "score": 0.85,
                    "snippet": "...deployment with vLLM and GPU optimization...",
                    "metadata": {
                        "title": "GPT-OSS 120B Reference",
                        "description": "Open-weight 120B MoE reasoning LLM",
                        "type": "model-spec",
                        "tags": ["llm", "moe"],
                        "category": "ai-models",
                        "subcategory": "inference",
                        "version": "1.0",
                        "last_updated": "2025-01-15",
                        "status": "stable",
                        "sources": [],
                        "related": [],
                        "author": "AI Team",
                        "contributors": [],
                    },
                    "matches": [
                        {
                            "line": 42,
                            "column": 15,
                            "length": 8,
                            "context": "deployment context",
                        }
                    ],
                }
            ]
        }
    )


class SearchResponse(BaseModel):
    """Response from search API endpoint with paginated results."""

    query: str = Field(..., description="Original search query")
    filters: dict[str, str | list[str]] = Field(..., description="Applied metadata filters")
    total: int = Field(..., description="Total number of results")
    results: list[SearchResult] = Field(..., description="Paginated result list")
    took_ms: int = Field(..., description="Query execution time in milliseconds")
    has_more: bool = Field(..., description="Whether more results available for pagination")

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "query": "deployment docker",
                    "filters": {"status": "stable", "tags": ["docker", "deployment"]},
                    "total": 15,
                    "results": [
                        {
                            "path": ".claude/references/deployment/docker-compose.md",
                            "name": "docker-compose.md",
                            "type": "file",
                            "score": 0.92,
                            "snippet": "...production Docker deployment...",
                            "metadata": None,
                            "matches": [
                                {
                                    "line": 10,
                                    "column": 5,
                                    "length": 6,
                                    "context": "docker context",
                                }
                            ],
                        }
                    ],
                    "took_ms": 45,
                    "has_more": True,
                }
            ]
        }
    )
