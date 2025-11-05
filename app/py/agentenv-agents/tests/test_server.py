"""Tests for the FastA2A server exposing the workbench agent."""

from __future__ import annotations

import asyncio

import pytest
from agentenv_agents import create_a2a_app
from agentenv_agents.server import WORKBENCH_SKILLS
from httpx import AsyncClient


@pytest.mark.anyio
async def test_agent_card_includes_workbench_skill() -> None:
    """Agent card should expose the configured workbench skill."""
    app = create_a2a_app()
    async with AsyncClient(app=app, base_url="http://testserver") as client:
        response = await client.get("/.well-known/agent.json")

    assert response.status_code == 200
    data = response.json()
    skill_ids = {skill["id"] for skill in data.get("skills", [])}
    expected_ids = {skill_config["id"] for skill_config in WORKBENCH_SKILLS}

    assert expected_ids.issubset(skill_ids)
    assert data.get("name") == "AgentEnv Workbench Assistant"


@pytest.mark.anyio
async def test_message_send_executes_task_and_returns_artifacts() -> None:
    """message/send should create a task that completes and yields artifacts."""
    app = create_a2a_app()

    async with AsyncClient(app=app, base_url="http://testserver") as client:
        send_response = await client.post(
            "/rpc",
            json={
                "jsonrpc": "2.0",
                "id": 1,
                "method": "message/send",
                "params": {
                    "message": {
                        "role": "user",
                        "parts": [{"kind": "text", "text": "Summarize AgentEnv in one sentence."}],
                    }
                },
            },
        )

        assert send_response.status_code == 200
        payload = send_response.json()
        task = payload["result"]["task"]
        task_id = task["id"]
        state = task["status"]["state"]

        # Poll for completion in case execution continues asynchronously.
        for _ in range(30):
            if state == "completed":
                break
            await asyncio.sleep(0.5)
            poll_response = await client.post(
                "/rpc",
                json={
                    "jsonrpc": "2.0",
                    "id": 2,
                    "method": "tasks/get",
                    "params": {"task_id": task_id},
                },
            )
            assert poll_response.status_code == 200
            task = poll_response.json()["result"]["task"]
            state = task["status"]["state"]

        assert state == "completed"
        artifacts = task.get("artifacts", [])
        assert artifacts, "Expected at least one artifact in completed task"

        text_artifacts = [a for a in artifacts if a.get("kind") == "text"]
        assert text_artifacts, "Expected text artifact in task output"
        assert text_artifacts[0].get("text")
