# Multi-stage Dockerfile for agentenv-agents A2A service
# Mirrors agentenv-api patterns while exposing the FastA2A server.

# Stage 1: Builder - install dependencies with uv
FROM python:3.13-slim AS builder

# Install uv package manager (same approach as api Dockerfile)
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy

WORKDIR /app

# Copy workspace configuration for dependency resolution
COPY pyproject.toml uv.lock ./

# Copy required workspace packages
COPY app/py/agentenv-core/ ./app/py/agentenv-core/
COPY app/py/agentenv-agents/ ./app/py/agentenv-agents/

# Install dependencies (no dev extras) limited to agent package
RUN uv sync --frozen --no-dev --package agentenv-agents

# Stage 2: Runtime - minimal image with virtualenv
FROM python:3.13-slim AS runtime

RUN useradd -m -u 1000 appuser

WORKDIR /app

# Copy virtual environment and source code from builder
COPY --from=builder --chown=appuser:appuser /app/.venv /app/.venv
COPY --from=builder --chown=appuser:appuser /app/app/py/agentenv-agents/src /app/src
COPY --from=builder --chown=appuser:appuser /app/app/py/agentenv-core/src /app/core-src

ENV PATH="/app/.venv/bin:$PATH" \
    PYTHONPATH="/app/src:/app/core-src:$PYTHONPATH"

USER appuser

EXPOSE 8001

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8001/.well-known/agent-card.json').read()"

CMD ["uvicorn", "agentenv_agents.server:app", "--host", "0.0.0.0", "--port", "8001"]

# Stage 3: Development - enables hot reload
FROM runtime AS development

CMD ["uvicorn", "agentenv_agents.server:app", "--host", "0.0.0.0", "--port", "8001", "--reload", "--reload-dir", "/app/src", "--reload-dir", "/app/core-src", "--log-level", "info"]
