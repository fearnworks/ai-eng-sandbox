"""Tests for health check endpoints."""

import asyncio
from datetime import datetime

import pytest
from agentenv_api.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_health_endpoint() -> None:
    """Test health check endpoint returns 200 and correct response."""
    response = client.get("/health/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data


def test_health_timestamp_format() -> None:
    """Test health check returns valid ISO format timestamp."""
    response = client.get("/health/")
    assert response.status_code == 200
    data = response.json()
    timestamp = data["timestamp"]

    # Validate ISO format by parsing
    parsed_time = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
    assert parsed_time is not None


def test_ready_endpoint() -> None:
    """Test readiness probe endpoint returns 200 and correct response."""
    response = client.get("/health/ready")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ready"
    assert "timestamp" in data


def test_ready_timestamp_format() -> None:
    """Test readiness check returns valid ISO format timestamp."""
    response = client.get("/health/ready")
    assert response.status_code == 200
    data = response.json()
    timestamp = data["timestamp"]

    # Validate ISO format by parsing
    parsed_time = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
    assert parsed_time is not None


def test_health_response_schema() -> None:
    """Test health response matches expected Pydantic schema."""
    response = client.get("/health/")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data["status"], str)
    assert isinstance(data["timestamp"], str)
    assert len(data) == 2  # Only status and timestamp fields


def test_ready_response_schema() -> None:
    """Test readiness response matches expected Pydantic schema."""
    response = client.get("/health/ready")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data["status"], str)
    assert isinstance(data["timestamp"], str)
    assert len(data) == 2  # Only status and timestamp fields


@pytest.mark.asyncio
async def test_concurrent_health_requests() -> None:
    """Test that multiple concurrent health check requests succeed."""

    async def make_request() -> int:
        with TestClient(app) as test_client:
            response = test_client.get("/health/")
            return response.status_code

    # Make 10 concurrent requests
    tasks = [make_request() for _ in range(10)]
    results = await asyncio.gather(*tasks)

    # All requests should return 200
    assert all(status == 200 for status in results)


def test_health_timestamps_are_recent() -> None:
    """Test that health check timestamps are recent (within last minute)."""
    response = client.get("/health/")
    assert response.status_code == 200
    data = response.json()
    timestamp = datetime.fromisoformat(data["timestamp"].replace("Z", "+00:00"))
    now = datetime.now(timestamp.tzinfo)

    # Timestamp should be within the last minute
    time_diff = (now - timestamp).total_seconds()
    assert 0 <= time_diff < 60
