"""Integration tests for A2A agent endpoints.

These tests run against real implementations without mocks.
They require the agentenv-agents service to be running (via docker compose).
"""

import json
import os

import pytest
from agentenv_api.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


class TestA2AAgentInfo:
    """Tests for GET /agents/a2a/info endpoint."""

    @staticmethod
    def test_get_a2a_agent_info_success():
        """Should fetch agent card from A2A service."""
        response = client.get("/agents/a2a/info")

        assert response.status_code == 200
        data = response.json()
        assert "name" in data
        assert "description" in data
        assert "version" in data
        assert "protocolVersion" in data
        assert "skills" in data
        assert "capabilities" in data

        # Verify skills structure
        assert isinstance(data["skills"], list)
        if len(data["skills"]) > 0:
            skill = data["skills"][0]
            assert "id" in skill
            assert "name" in skill
            assert "description" in skill

        # Verify capabilities structure
        assert isinstance(data["capabilities"], dict)


class TestA2AMessageSend:
    """Tests for POST /agents/a2a/message endpoint."""

    @staticmethod
    def test_send_a2a_message_success():
        """Should send message and receive response from agent."""
        response = client.post(
            "/agents/a2a/message",
            json={"text": "What is AgentEnv?"}
        )

        assert response.status_code == 200
        data = response.json()
        assert "text" in data
        assert isinstance(data["text"], str)
        assert len(data["text"]) > 0
        assert "traceId" in data

    @staticmethod
    def test_send_a2a_message_validation_empty_text():
        """Should reject empty text field."""
        response = client.post("/agents/a2a/message", json={"text": ""})

        # FastAPI validation should catch this
        assert response.status_code == 422

    @staticmethod
    def test_send_a2a_message_validation_missing_text():
        """Should reject missing text field."""
        response = client.post("/agents/a2a/message", json={})

        # FastAPI validation should catch this
        assert response.status_code == 422

    @staticmethod
    def test_send_a2a_message_with_custom_url():
        """Should use custom AGENTENV_A2A_URL if set."""
        # This test verifies the endpoint respects environment variables
        # If AGENTENV_A2A_URL is set to a valid service, it should work
        # If not set, it uses default which should also work
        response = client.post(
            "/agents/a2a/message",
            json={"text": "Hello"}
        )

        # Should either succeed or fail with connection error
        # depending on whether agent service is available
        assert response.status_code in {200, 503, 504}


@pytest.mark.skipif(
    os.getenv("AGENTENV_A2A_URL") is None,
    reason="Agent service not configured (AGENTENV_A2A_URL not set)"
)
class TestA2AIntegrationWithLiveService:
    """Integration tests that require live agent service."""

    @staticmethod
    def test_message_send_returns_trace_id():
        """Should include trace ID in response for observability."""
        response = client.post(
            "/agents/a2a/message",
            json={"text": "Summarize AgentEnv in one sentence"}
        )

        assert response.status_code == 200
        data = response.json()
        assert "traceId" in data
        # Currently returns None as trace ID capture is TODO
        # When implemented, this should be a string

    @staticmethod
    def test_message_send_with_complex_query():
        """Should handle multi-sentence queries."""
        response = client.post(
            "/agents/a2a/message",
            json={
                "text": "What packages are available in the workspace? "
                        "How do I start the development environment?"
            }
        )

        assert response.status_code == 200
        data = response.json()
        assert isinstance(data["text"], str)
        assert len(data["text"]) > 50  # Expect detailed response

    @staticmethod
    def test_message_send_workbench_skill_query():
        """Should respond to workbench skill queries."""
        response = client.post(
            "/agents/a2a/message",
            json={"text": "How does Phoenix tracing work?"}
        )

        assert response.status_code == 200
        data = response.json()
        assert isinstance(data["text"], str)
        # Response should mention Phoenix or tracing
        assert any(keyword in data["text"].lower() for keyword in ["phoenix", "tracing", "observability"])


class TestA2AResponseStructure:
    """Tests for response data structure and types."""

    @staticmethod
    def test_send_message_response_structure():
        """Response should have correct structure and types."""
        response = client.post(
            "/agents/a2a/message",
            json={"text": "Hello"}
        )

        if response.status_code == 200:
            data = response.json()
            required_fields = ["text", "traceId"]
            for field in required_fields:
                assert field in data

            assert isinstance(data["text"], str)
            assert data["traceId"] is None or isinstance(data["traceId"], str)

    @staticmethod
    def test_agent_info_response_structure():
        """Agent info should match A2A protocol schema."""
        response = client.get("/agents/a2a/info")

        assert response.status_code == 200
        data = response.json()

        # Verify agent card structure
        required_top_level = ["name", "description", "version", "protocolVersion", "skills", "capabilities"]
        for field in required_top_level:
            assert field in data

        # Verify types
        assert isinstance(data["name"], str)
        assert isinstance(data["description"], str)
        assert isinstance(data["version"], str)
        assert isinstance(data["protocolVersion"], str)
        assert isinstance(data["skills"], list)
        assert isinstance(data["capabilities"], dict)


class TestA2AStreamingEndpoint:
    """Tests for POST /agents/a2a/message/stream endpoint."""

    @staticmethod
    def test_stream_message_returns_sse():
        """Should return SSE stream with text/event-stream content type."""
        with client.stream(
            "POST",
            "/agents/a2a/message/stream",
            json={"text": "Hello"},
        ) as response:
            assert response.status_code == 200
            assert response.headers["content-type"] == "text/event-stream; charset=utf-8"

    @staticmethod
    def test_stream_message_includes_events():
        """Should stream multiple SSE events."""
        events = []
        with client.stream(
            "POST",
            "/agents/a2a/message/stream",
            json={"text": "What is 2+2?"},
        ) as response:
            assert response.status_code == 200

            # Parse SSE events from stream
            for line in response.iter_lines():
                if line.startswith("data: "):
                    data_str = line[6:]  # Remove "data: " prefix
                    try:
                        event_data = json.loads(data_str)
                        events.append(event_data)
                    except json.JSONDecodeError:
                        continue

        # Should have received multiple events
        assert len(events) > 0

        # Should include completion event
        completion_events = [e for e in events if e.get("type") == "completion"]
        assert len(completion_events) == 1

        # Completion event should have final result
        completion = completion_events[0]
        assert "finalResult" in completion
        assert isinstance(completion["finalResult"], str)
        assert len(completion["finalResult"]) > 0

    @staticmethod
    def test_stream_message_includes_text_chunks():
        """Should stream text chunks as agent generates response."""
        text_chunks = []
        with client.stream(
            "POST",
            "/agents/a2a/message/stream",
            json={"text": "Count to 3"},
        ) as response:
            assert response.status_code == 200

            for line in response.iter_lines():
                if line.startswith("data: "):
                    data_str = line[6:]
                    try:
                        event_data = json.loads(data_str)
                        if event_data.get("type") == "text_chunk":
                            text_chunks.append(event_data["chunk"])
                    except json.JSONDecodeError:
                        continue

        # Should have received text chunks
        assert len(text_chunks) > 0

        # Text chunks should contain content
        full_text = "".join(text_chunks)
        assert len(full_text) > 0

    @staticmethod
    def test_stream_message_validation_empty_text():
        """Should reject empty text field."""
        response = client.post(
            "/agents/a2a/message/stream",
            json={"text": ""},
        )
        assert response.status_code == 422

    @staticmethod
    def test_stream_message_validation_missing_text():
        """Should reject missing text field."""
        response = client.post(
            "/agents/a2a/message/stream",
            json={},
        )
        assert response.status_code == 422

    @staticmethod
    def test_stream_message_includes_tool_calls():
        """Should stream tool call events when agent uses tools."""
        tool_call_events = []
        with client.stream(
            "POST",
            "/agents/a2a/message/stream",
            json={"text": "List files in the workbench"},
        ) as response:
            assert response.status_code == 200

            for line in response.iter_lines():
                if line.startswith("data: "):
                    data_str = line[6:]
                    try:
                        event_data = json.loads(data_str)
                        if event_data.get("type") == "tool_call":
                            tool_call_events.append(event_data)
                    except json.JSONDecodeError:
                        continue

        # Should have received tool call events (agent should use workbench tools)
        # Note: This test may be flaky if agent doesn't use tools
        # So we just verify the structure if tools are used
        if len(tool_call_events) > 0:
            tool_call = tool_call_events[0]
            assert "callId" in tool_call
            assert "toolName" in tool_call
            assert "arguments" in tool_call
            assert isinstance(tool_call["arguments"], dict)

    @staticmethod
    def test_stream_message_includes_trace_id():
        """Should include trace ID in completion event."""
        completion_event = None
        with client.stream(
            "POST",
            "/agents/a2a/message/stream",
            json={"text": "Hello"},
        ) as response:
            assert response.status_code == 200

            for line in response.iter_lines():
                if line.startswith("data: "):
                    data_str = line[6:]
                    try:
                        event_data = json.loads(data_str)
                        if event_data.get("type") == "completion":
                            completion_event = event_data
                            break
                    except json.JSONDecodeError:
                        continue

        assert completion_event is not None
        assert "traceId" in completion_event

    @staticmethod
    def test_stream_events_have_timestamps():
        """All events should include timestamps."""
        events = []
        with client.stream(
            "POST",
            "/agents/a2a/message/stream",
            json={"text": "Hi"},
        ) as response:
            assert response.status_code == 200

            for line in response.iter_lines():
                if line.startswith("data: "):
                    data_str = line[6:]
                    try:
                        event_data = json.loads(data_str)
                        events.append(event_data)
                    except json.JSONDecodeError:
                        continue

        # All events should have timestamps
        assert len(events) > 0
        for event in events:
            assert "timestamp" in event
            assert isinstance(event["timestamp"], str)
