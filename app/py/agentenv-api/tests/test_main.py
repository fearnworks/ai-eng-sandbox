"""Tests for main FastAPI application."""

from agentenv_api.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_read_root() -> None:
    """Test root endpoint returns correct response."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert "version" in data
    assert data["version"] == "0.1.0"


def test_root_response_schema() -> None:
    """Test root endpoint response matches expected schema."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data["message"], str)
    assert isinstance(data["version"], str)
    assert len(data["message"]) > 0


def test_app_metadata() -> None:
    """Test FastAPI app has correct metadata."""
    assert app.title == "AgentEnv API"
    assert app.version == "0.1.0"
    assert "Agent Workbench" in app.description


def test_app_routes_configured() -> None:
    """Test that health and agents routers are included."""
    routes = [route.path for route in app.routes]
    assert any("/health" in route for route in routes)
    assert any("/agents" in route for route in routes)


def test_openapi_schema() -> None:
    """Test that OpenAPI schema is available."""
    response = client.get("/openapi.json")
    assert response.status_code == 200
    schema = response.json()
    assert schema["info"]["title"] == "AgentEnv API"
    assert schema["info"]["version"] == "0.1.0"
