"""Health check endpoints for AgentEnv API."""

from datetime import UTC, datetime

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class HealthResponse(BaseModel):
    """Health check response model."""

    status: str
    timestamp: str


@router.get("/")
async def health_check() -> HealthResponse:
    """Return basic health check status.

    Returns:
        HealthResponse: Current health status and timestamp.

    """
    return HealthResponse(
        status="healthy",
        timestamp=datetime.now(UTC).isoformat(),
    )


@router.get("/ready")
async def readiness_check() -> HealthResponse:
    """Readiness probe endpoint.

    Checks if the service is ready to accept traffic.
    Currently returns ready status as a placeholder.
    Future implementations may include database connectivity checks.

    Returns:
        HealthResponse: Current readiness status and timestamp.

    """
    # Placeholder: In future, check database connectivity and other dependencies
    return HealthResponse(
        status="ready",
        timestamp=datetime.now(UTC).isoformat(),
    )
