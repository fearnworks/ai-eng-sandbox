# Multi-stage Dockerfile for agentenv-api
# Optimized for Python 3.13 and UV package manager

# Stage 1: Builder - Install dependencies
FROM python:3.13-slim AS builder

# Install UV package manager
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

# Set UV environment variables for optimization
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy

# Create app directory
WORKDIR /app

# Copy workspace configuration files first (for layer caching)
COPY pyproject.toml uv.lock ./

# Copy workspace packages (core, agents, and api)
COPY app/py/agentenv-core/ ./app/py/agentenv-core/
COPY app/py/agentenv-agents/ ./app/py/agentenv-agents/
COPY app/py/agentenv-api/ ./app/py/agentenv-api/

# Install dependencies with frozen lockfile
RUN uv sync --frozen --no-dev --package agentenv-api

# Stage 2: Runtime - Minimal production image
FROM python:3.13-slim AS runtime

# Create non-root user first (before copying files)
RUN useradd -m -u 1000 appuser

# Create app directory and set ownership
WORKDIR /app

# Copy Python virtual environment from builder with proper ownership
COPY --from=builder --chown=appuser:appuser /app/.venv /app/.venv

# Copy application source code with proper ownership
COPY --from=builder --chown=appuser:appuser /app/app/py/agentenv-api/src /app/src
COPY --from=builder --chown=appuser:appuser /app/app/py/agentenv-core/src /app/core-src
COPY --from=builder --chown=appuser:appuser /app/app/py/agentenv-agents/src /app/agents-src

# Set Python path to use virtual environment
ENV PATH="/app/.venv/bin:$PATH" \
    PYTHONPATH="/app/src:/app/core-src:/app/agents-src:$PYTHONPATH"

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 8000

# Health check configuration
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health/').read()"

# Run the FastAPI application
CMD ["uvicorn", "agentenv_api.main:app", "--host", "0.0.0.0", "--port", "8000"]

# Stage 3: Development - Hot reload enabled
FROM runtime AS development

# Run with hot reload enabled
# --reload: Enable auto-reload on code changes
# --reload-dir: Watch both api and core source directories
# --log-level: Use info level for development visibility
# Note: Volume mounts in docker-compose.yml will override /app/src and /app/core-src
CMD ["uvicorn", "agentenv_api.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload", "--reload-dir", "/app/src", "--reload-dir", "/app/core-src", "--log-level", "info"]
