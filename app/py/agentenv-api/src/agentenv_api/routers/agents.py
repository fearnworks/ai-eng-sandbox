"""Agent orchestration endpoints for AgentEnv API.

This module provides endpoints for agent management and orchestration.
Current implementation provides placeholder endpoints that will be extended
in future phases to include:
- Agent lifecycle management (create, start, stop, delete)
- Agent status monitoring and health checks
- Agent-to-Agent (A2A) communication coordination
- Integration with Pydantic-AI for agent orchestration
- Integration with Mem0 for agent memory management
"""

import asyncio
import json
import logging
import os
import uuid
from collections.abc import AsyncIterator
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field
from pydantic_ai.messages import (
    FunctionToolCallEvent,
    FunctionToolResultEvent,
    PartDeltaEvent,
    TextPartDelta,
)
from pydantic_ai.run import AgentRunResultEvent

from agentenv_api.models.sse_events import (
    CompletionEvent,
    ErrorEvent,
    StatusEvent,
    TextChunkEvent,
    ToolCallEvent,
    ToolResultEvent,
    format_sse,
)

logger = logging.getLogger(__name__)
router = APIRouter()


class AgentsResponse(BaseModel):
    """Response model for agent list endpoint."""

    agents: list[str]


class SendMessageRequest(BaseModel):
    """Request model for sending a message to the A2A agent."""

    text: str = Field(..., min_length=1)


class SendMessageResponse(BaseModel):
    """Response model for A2A agent message."""

    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda x: "".join(
            word.capitalize() if i > 0 else word for i, word in enumerate(x.split("_"))
        ),
    )

    text: str
    trace_id: str | None = Field(None, serialization_alias="traceId")


@router.get("/")
async def list_agents() -> AgentsResponse:  # type: ignore[misc]
    """List all active agents in the environment.

    This is a placeholder endpoint that returns an empty list.
    Future implementation will return actual agent instances with their
    status, configuration, and capabilities.

    Returns:
        AgentsResponse: List of agent identifiers (currently empty).

    """
    # Placeholder: Future implementation will query agent registry
    return AgentsResponse(agents=[])


@router.get("/a2a/info")
async def get_a2a_agent_info() -> dict[str, object]:  # type: ignore[misc]
    """Fetch A2A agent card information from the agentenv-agents service.

    This endpoint proxies the agent card from the A2A-compliant agentenv-agents
    service running at the configured AGENTENV_A2A_URL. The agent card contains
    metadata about the agent including its name, description, version, skills,
    capabilities, and protocol information.

    The agent card follows the A2A (Agent-to-Agent) protocol specification and
    is available at the /.well-known/agent-card.json endpoint.

    Returns:
        dict: Agent card JSON containing agent metadata, skills, and capabilities.

    Raises:
        HTTPException: 503 if agent service is unavailable (connection error).
        HTTPException: 504 if request times out (5 second timeout).
        HTTPException: 502 if agent service returns non-200 status.
        HTTPException: 500 for other unexpected errors.

    """
    agent_url = os.getenv("AGENTENV_A2A_URL", "http://agentenv-agents:8001")
    agent_card_url = f"{agent_url}/.well-known/agent-card.json"

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(agent_card_url)
            response.raise_for_status()
            return response.json()  # type: ignore[no-any-return]

    except httpx.ConnectError as e:
        logger.exception("Failed to connect to agent service at %s", agent_url)
        raise HTTPException(
            status_code=503,
            detail=f"Agent service unavailable at {agent_url}. "
            "Please ensure the agentenv-agents service is running.",
        ) from e

    except httpx.TimeoutException as e:
        logger.exception("Request to agent service timed out")
        raise HTTPException(
            status_code=504,
            detail="Request to agent service timed out after 5 seconds.",
        ) from e

    except httpx.HTTPStatusError as e:
        logger.exception("Agent service returned error status %s", e.response.status_code)
        raise HTTPException(
            status_code=502,
            detail=f"Agent service returned error: {e.response.status_code}",
        ) from e

    except (ValueError, KeyError, TypeError) as e:
        logger.exception("Error parsing agent card response")
        raise HTTPException(
            status_code=500,
            detail="Internal server error while fetching agent information.",
        ) from e


def _extract_task_from_response(result: dict[str, Any]) -> dict[str, Any]:  # type: ignore[explicit-any]
    """Extract task from JSON-RPC response.

    Args:
        result: JSON-RPC response dictionary.

    Returns:
        Task dictionary.

    Raises:
        HTTPException: 502 if response format is invalid.

    """
    if "result" not in result:
        logger.error("Invalid JSON-RPC response format: %s", result)
        raise HTTPException(
            status_code=502,
            detail="Invalid response format from agent service.",
        )
    # The result IS the task directly in the new A2A protocol
    return result["result"]  # type: ignore[no-any-return]


def _validate_task_completion(task: dict[str, Any], attempt: int, max_attempts: int) -> None:  # type: ignore[explicit-any]
    """Validate that task completed successfully.

    Args:
        task: Task dictionary.
        attempt: Current polling attempt number.
        max_attempts: Maximum number of polling attempts.

    Raises:
        HTTPException: 504 if timed out, 500 if failed or unexpected status.

    """
    # Status is now nested: task.status.state
    status_obj = task.get("status", {})
    task_status = status_obj.get("state") if isinstance(status_obj, dict) else None

    if task_status != "completed":
        if attempt >= max_attempts:
            logger.error("Task polling timed out after %d seconds", max_attempts)
            raise HTTPException(
                status_code=504,
                detail=f"Agent task timed out after {max_attempts} seconds.",
            )
        if task_status == "failed":
            error_msg = status_obj.get("message", "Unknown error")
            logger.error("Agent task failed: %s", error_msg)
            raise HTTPException(
                status_code=500,
                detail=f"Agent task failed: {error_msg}",
            )
        logger.error("Unexpected task status: %s", task_status)
        raise HTTPException(
            status_code=500,
            detail=f"Unexpected task status: {task_status}",
        )


def _extract_response_text(task: dict[str, Any]) -> str:  # type: ignore[explicit-any]
    """Extract response text from task artifacts.

    Args:
        task: Completed task dictionary.

    Returns:
        Response text string.

    Raises:
        HTTPException: 502 if artifacts are missing or empty.

    """
    artifacts: list[Any] = task.get("artifacts", [])  # type: ignore[explicit-any]
    if not artifacts or not artifacts[0].get("parts"):
        logger.error("No artifacts in completed task: %s", task)
        raise HTTPException(
            status_code=502,
            detail="No response artifacts from agent.",
        )

    response_text: str = artifacts[0]["parts"][0].get("text", "")
    if not response_text:
        logger.error("Empty response text in artifacts: %s", artifacts)
        raise HTTPException(
            status_code=502,
            detail="Empty response from agent.",
        )

    return response_text


@router.post("/a2a/message")
async def send_a2a_message(request: SendMessageRequest) -> SendMessageResponse:  # type: ignore[misc]  # noqa: PLR0914
    """Send a message to the A2A agent and return the response.

    This endpoint converts text prompts into A2A protocol JSON-RPC 2.0 requests,
    sends them to the agentenv-agents service, and polls for task completion.
    The implementation uses synchronous polling with 1-second intervals and a
    30-second timeout to keep the architecture simple.

    Args:
        request: SendMessageRequest containing the text prompt.

    Returns:
        SendMessageResponse with the agent's text response and optional trace ID.

    Raises:
        HTTPException: 503 if agent service is unavailable (connection error).
        HTTPException: 504 if task polling times out after 30 seconds.
        HTTPException: 502 if agent service returns invalid response format.
        HTTPException: 500 if agent returns an error or unexpected state.

    """
    agent_url = os.getenv("AGENTENV_A2A_URL", "http://agentenv-agents:8001")
    rpc_url = agent_url  # FastA2A POST endpoint is at root

    # Construct JSON-RPC 2.0 request following A2A protocol
    message_id = str(uuid.uuid4())

    jsonrpc_request = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "message/send",
        "params": {
            "message": {
                "kind": "message",
                "role": "user",
                "messageId": message_id,
                "parts": [{"kind": "text", "text": request.text}],
            }
        },
    }

    try:
        # Send initial message
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(rpc_url, json=jsonrpc_request)
            response.raise_for_status()
            result = response.json()

            task = _extract_task_from_response(result)
            task_id = task.get("id")
            status_obj = task.get("status", {})
            task_status = status_obj.get("state") if isinstance(status_obj, dict) else None

            # Poll for task completion with 30-second timeout using tasks/get
            max_attempts = 30
            attempt = 0
            poll_interval = 1.0

            while task_status in {"submitted", "working"} and attempt < max_attempts:
                await asyncio.sleep(poll_interval)
                attempt += 1

                # Query task status using tasks/get method
                poll_request = {
                    "jsonrpc": "2.0",
                    "id": 2,
                    "method": "tasks/get",
                    "params": {"id": task_id},
                }
                poll_response = await client.post(rpc_url, json=poll_request)
                poll_response.raise_for_status()
                poll_result = poll_response.json()

                task = _extract_task_from_response(poll_result)
                status_obj = task.get("status", {})
                task_status = status_obj.get("state") if isinstance(status_obj, dict) else None

            # Validate task completed successfully
            _validate_task_completion(task, attempt, max_attempts)

            # Extract response text from artifacts
            response_text = _extract_response_text(task)

            # Trace ID capture from OpenTelemetry context is not yet implemented
            return SendMessageResponse(text=response_text, trace_id=None)

    except httpx.ConnectError as e:
        logger.exception("Failed to connect to agent service at %s", agent_url)
        raise HTTPException(
            status_code=503,
            detail=f"Agent service unavailable at {agent_url}. "
            "Please ensure the agentenv-agents service is running.",
        ) from e

    except httpx.TimeoutException as e:
        logger.exception("Request to agent service timed out")
        raise HTTPException(
            status_code=504,
            detail="Request to agent service timed out.",
        ) from e

    except httpx.HTTPStatusError as e:
        logger.exception("Agent service returned error status %s", e.response.status_code)
        raise HTTPException(
            status_code=502,
            detail=f"Agent service returned error: {e.response.status_code}",
        ) from e

    except (ValueError, KeyError, TypeError) as e:
        logger.exception("Error parsing agent response")
        raise HTTPException(
            status_code=500,
            detail="Internal server error while processing agent response.",
        ) from e


async def _stream_agent_events(query: str) -> AsyncIterator[str]:  # noqa: C901, PLR0912, PLR0915, PLR1702
    """Stream agent execution events as SSE.

    Args:
        query: User query text.

    Yields:
        SSE-formatted event strings.

    """
    # Import here to avoid circular imports
    from agentenv_agents.workbench_agent import create_workbench_agent  # noqa: PLC0415

    text_position = 0
    accumulated_text = []

    try:  # noqa: PLR1702
        # Send initial status event
        yield format_sse(StatusEvent(status="Agent is processing your request"))

        # Create agent and stream events
        agent = create_workbench_agent()

        async for event in agent.run_stream_events(query):
            # Handle text deltas (incremental text generation)
            if isinstance(event, PartDeltaEvent) and isinstance(event.delta, TextPartDelta):
                chunk = event.delta.content_delta
                accumulated_text.append(chunk)
                yield format_sse(
                    TextChunkEvent(chunk=chunk, position=text_position)
                )
                text_position += 1

            # Handle function tool calls
            elif isinstance(event, FunctionToolCallEvent):
                part = event.part
                # Parse args if it's a JSON string
                args_dict = {}
                if part.args:
                    if isinstance(part.args, str):
                        try:
                            args_dict = json.loads(part.args)
                        except json.JSONDecodeError:
                            args_dict = {"raw": part.args}
                    elif isinstance(part.args, dict):
                        args_dict = part.args

                yield format_sse(
                    ToolCallEvent(
                        call_id=part.tool_call_id,
                        tool_name=part.tool_name,
                        arguments=args_dict,
                    )
                )

            # Handle function tool results
            elif isinstance(event, FunctionToolResultEvent):
                # Get the tool return part which contains the actual result
                result_part = event.result
                if hasattr(result_part, "content"):
                    result_data = result_part.content
                    tool_call_id = result_part.tool_call_id
                else:
                    # Fallback for unexpected structure
                    result_data = str(result_part)
                    tool_call_id = "unknown"

                # Convert result to JSON-serializable format
                if hasattr(result_data, "model_dump"):
                    result_data = result_data.model_dump()
                elif not isinstance(result_data, (str, int, float, bool, list, dict, type(None))):
                    result_data = str(result_data)

                yield format_sse(
                    ToolResultEvent(
                        call_id=tool_call_id,
                        result=result_data,
                        success=True,
                    )
                )

            # Handle agent run result event (contains the final response)
            elif isinstance(event, AgentRunResultEvent):
                # Extract the final response text from the agent result
                final_response = event.result.output
                if final_response:
                    # Convert response to string if needed
                    if not isinstance(final_response, str):
                        final_response = str(final_response)
                    accumulated_text.append(final_response)

        # Send completion event with final result
        final_text = "".join(accumulated_text)
        if not final_text:
            final_text = "No response generated"

        yield format_sse(
            CompletionEvent(
                final_result=final_text,
                trace_id=None,  # TODO: Extract from OpenTelemetry context  # noqa: FIX002
            )
        )

    except Exception as e:
        logger.exception("Error during agent streaming")
        yield format_sse(
            ErrorEvent(
                error=str(e),
                code="AGENT_ERROR",
                recoverable=False,
            )
        )


@router.post("/a2a/message/stream")
async def stream_a2a_message(request: SendMessageRequest) -> StreamingResponse:  # type: ignore[misc]
    """Stream agent responses in real-time using Server-Sent Events (SSE).

    This endpoint provides real-time visibility into agent execution including:
    - Tool calls as they happen (list_workbench_files, read_workbench_file, etc.)
    - Incremental text generation
    - Status updates during processing
    - Final completion with full response

    The streaming approach eliminates timeout errors for long-running tasks and
    provides transparency into agent reasoning and tool usage.

    Args:
        request: SendMessageRequest containing the text prompt.

    Returns:
        StreamingResponse with text/event-stream media type.

    Example SSE event flow:
        event: status
        data: {"type":"status","status":"Agent is processing..."}

        event: tool_call
        data: {"type":"tool_call","callId":"123","toolName":"read_workbench_file",...}

        event: tool_result
        data: {"type":"tool_result","callId":"123","result":"...","success":true}

        event: text_chunk
        data: {"type":"text_chunk","chunk":"Based on the file...","position":0}

        event: completion
        data: {"type":"completion","finalResult":"...","traceId":"abc123"}

    """
    return StreamingResponse(
        _stream_agent_events(request.text),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # Disable proxy buffering
        },
    )
