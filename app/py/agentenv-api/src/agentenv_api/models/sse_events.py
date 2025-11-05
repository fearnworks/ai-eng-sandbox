"""Server-Sent Events (SSE) models for A2A streaming communication."""

from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SSEEvent(BaseModel):
    """Base SSE event model."""

    event: str = Field(..., description="Event type identifier")
    data: dict[str, object] = Field(..., description="Event payload data")

    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda x: "".join(
            word.capitalize() if i > 0 else word for i, word in enumerate(x.split("_"))
        ),
    )


class ToolCallEvent(BaseModel):
    """Event emitted when an agent calls a tool."""

    type: Literal["tool_call"] = "tool_call"
    call_id: str = Field(..., description="Unique identifier for this tool call")
    tool_name: str = Field(..., description="Name of the tool being called")
    arguments: dict[str, object] = Field(
        default_factory=dict, description="Arguments passed to the tool"
    )
    timestamp: str = Field(
        default_factory=lambda: datetime.now(UTC).isoformat(),
        description="ISO 8601 timestamp",
    )

    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda x: "".join(
            word.capitalize() if i > 0 else word for i, word in enumerate(x.split("_"))
        ),
    )


class ToolResultEvent(BaseModel):
    """Event emitted when a tool call completes."""

    type: Literal["tool_result"] = "tool_result"
    call_id: str = Field(..., description="ID matching the original tool call")
    result: object = Field(..., description="Tool execution result")
    success: bool = Field(default=True, description="Whether the tool executed successfully")
    error: str | None = Field(None, description="Error message if tool failed")
    timestamp: str = Field(
        default_factory=lambda: datetime.now(UTC).isoformat(),
        description="ISO 8601 timestamp",
    )

    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda x: "".join(
            word.capitalize() if i > 0 else word for i, word in enumerate(x.split("_"))
        ),
    )


class TextChunkEvent(BaseModel):
    """Event emitted for incremental text generation."""

    type: Literal["text_chunk"] = "text_chunk"
    chunk: str = Field(..., description="Text chunk content")
    position: int = Field(..., description="Position in the overall response")
    timestamp: str = Field(
        default_factory=lambda: datetime.now(UTC).isoformat(),
        description="ISO 8601 timestamp",
    )

    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda x: "".join(
            word.capitalize() if i > 0 else word for i, word in enumerate(x.split("_"))
        ),
    )


class StatusEvent(BaseModel):
    """Event emitted for agent status updates."""

    type: Literal["status"] = "status"
    status: str = Field(..., description="Status message")
    timestamp: str = Field(
        default_factory=lambda: datetime.now(UTC).isoformat(),
        description="ISO 8601 timestamp",
    )

    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda x: "".join(
            word.capitalize() if i > 0 else word for i, word in enumerate(x.split("_"))
        ),
    )


class ErrorEvent(BaseModel):
    """Event emitted for error conditions."""

    type: Literal["error"] = "error"
    error: str = Field(..., description="Error message")
    code: str | None = Field(None, description="Error code")
    recoverable: bool = Field(default=False, description="Whether the error is recoverable")
    timestamp: str = Field(
        default_factory=lambda: datetime.now(UTC).isoformat(),
        description="ISO 8601 timestamp",
    )

    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda x: "".join(
            word.capitalize() if i > 0 else word for i, word in enumerate(x.split("_"))
        ),
    )


class CompletionEvent(BaseModel):
    """Event emitted when the stream completes."""

    type: Literal["completion"] = "completion"
    final_result: str = Field(..., description="Final agent response text")
    trace_id: str | None = Field(None, description="OpenTelemetry trace ID")
    usage: dict[str, object] | None = Field(
        None, description="Token usage statistics if available"
    )
    timestamp: str = Field(
        default_factory=lambda: datetime.now(UTC).isoformat(),
        description="ISO 8601 timestamp",
    )

    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda x: "".join(
            word.capitalize() if i > 0 else word for i, word in enumerate(x.split("_"))
        ),
    )


StreamEventType = (
    ToolCallEvent
    | ToolResultEvent
    | TextChunkEvent
    | StatusEvent
    | ErrorEvent
    | CompletionEvent
)


def format_sse(event: StreamEventType) -> str:
    r"""Format an event as an SSE message.

    Args:
        event: Event to format

    Returns:
        Formatted SSE string with event type and JSON data

    Example:
        >>> event = TextChunkEvent(chunk="Hello", position=0)
        >>> format_sse(event)
        'event: text_chunk\\ndata: {"type":"text_chunk",...}\\n\\n'

    """
    event_type = event.type
    data_json = event.model_dump_json(by_alias=True)

    # SSE format: event: <type>\ndata: <json>\n\n
    # Data field must escape newlines in JSON
    data_escaped = data_json.replace("\n", "\\n")

    return f"event: {event_type}\ndata: {data_escaped}\n\n"


def parse_sse_line(line: str) -> tuple[str, str] | None:
    """Parse a single SSE line into field and value.

    Args:
        line: SSE line to parse

    Returns:
        Tuple of (field, value) or None if not a valid SSE line

    Example:
        >>> parse_sse_line("event: text_chunk")
        ('event', 'text_chunk')
        >>> parse_sse_line("data: {...}")
        ('data', '{...}')

    """
    if not line or line.startswith(":"):
        return None

    if ":" not in line:
        return None

    field, _, value = line.partition(":")
    return field.strip(), value.lstrip()
