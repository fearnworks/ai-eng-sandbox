"""FastAPI application entry point for AgentEnv API."""

import logging
import time
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from agentenv_core.config import get_settings
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agentenv_api.routers import agents, health, workbench
from agentenv_api.routers.workbench import ALLOWED_DIRECTORIES, WORKBENCH_BASE_PATH, set_search_index
from agentenv_api.services.search_index import SearchIndex

logger = logging.getLogger(__name__)


class RootResponse(BaseModel):
    """Root endpoint response model."""

    message: str
    version: str


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Manage application lifespan events.

    Handles startup and shutdown logic:
    - Startup: Build search index, log startup information
    - Shutdown: Log graceful shutdown message

    Note: Tracing is configured by agentenv-agents via setup_telemetry() which includes
    OpenInferenceSpanProcessor for proper span kind annotation in Phoenix.
    """
    # Startup
    settings = get_settings()
    logger.info(
        "AgentEnv API starting",
        extra={"environment": settings.environment, "app_name": settings.app_name},
    )

    # Build search index
    logger.info("Building workbench search index...")
    start_time = time.time()

    index = SearchIndex(
        workbench_path=Path(WORKBENCH_BASE_PATH),
        allowed_dirs=ALLOWED_DIRECTORIES,
    )
    index.build_index()

    # Make index available to router
    set_search_index(index)

    build_time = time.time() - start_time
    logger.info(
        "Search index built",
        extra={
            "documents": index.document_count,
            "unique_terms": len(index.inverted_index),
            "build_time_s": f"{build_time:.2f}",
        },
    )

    yield
    # Shutdown
    logger.info("AgentEnv API shutting down gracefully")


app = FastAPI(
    title="AgentEnv API",
    description="AI Engineering Environment - Agent Workbench API",
    version="0.1.0",
    lifespan=lifespan,
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Frontend dev server
        "http://localhost:3000",  # Alt frontend dev server
        "http://localhost:63315",  # Vitest browser tests
        "http://localhost:63316",  # Vitest E2E tests
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> RootResponse:
    """Root endpoint returning API version and status information.

    Returns:
        RootResponse: API version and welcome message.

    """
    return RootResponse(
        message="AgentEnv API - AI Engineering Environment - HOT RELOAD WORKS!",
        version="0.1.0",
    )


app.include_router(health.router, prefix="/health", tags=["health"])
app.include_router(agents.router, prefix="/agents", tags=["agents"])
app.include_router(workbench.router, prefix="/workbench-files", tags=["workbench"])
