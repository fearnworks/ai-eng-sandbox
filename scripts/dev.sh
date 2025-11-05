#!/usr/bin/env bash
set -euo pipefail

# Unified development script for AgentEnv workspace
# Consolidates all development, testing, formatting, and Docker operations

ACTION="${1:-help}"

# Ensure uv.lock exists before Docker builds
ensure_uv_lock() {
  if [ -f uv.lock ]; then
    return
  fi

  echo "uv.lock not found - generating lockfile with uv..."

  if ! command -v uv >/dev/null 2>&1; then
    echo "Error: uv is required to generate uv.lock."
    echo "Install uv from https://docs.astral.sh/uv/getting-started/ and try again."
    exit 1
  fi

  local uv_cache_dir="${UV_CACHE_DIR:-.uv/cache}"

  mkdir -p "$uv_cache_dir"

  if UV_CACHE_DIR="$uv_cache_dir" uv lock; then
    echo "✓ uv.lock generated"
  else
    echo "✗ Failed to generate uv.lock"
    exit 1
  fi
}

# Format code with ruff
cmd_format() {
  echo "Formatting code with ruff..."
  uv run ruff format .
  echo "✓ Code formatted successfully"
}

# Check formatting without modifying
cmd_format_check() {
  echo "Checking code formatting..."
  uv run ruff format --check .
  echo "✓ Format check passed"
}

# Run linting and type checking
cmd_lint() {
  echo "Running code quality checks..."
  echo ""

  echo "1/2 Running ruff check..."
  uv run ruff check .
  echo "✓ ruff check passed"
  echo ""

  echo "2/2 Running mypy type checking..."
  uv run mypy app/py --exclude 'tests'
  echo "✓ mypy passed"
  echo ""

  echo "✓✓✓ All code quality checks passed!"
}

# Run tests with coverage
cmd_test() {
  echo "Running AgentEnv test suite with coverage..."
  echo ""

  # Run tests for each package separately to avoid import issues
  # Use -n 8 for parallel execution across 8 workers (disable with -n 0 for debugging)
  uv run pytest \
    app/py/agentenv-api/tests \
    app/py/agentenv-cli/tests \
    app/py/agentenv-core/tests \
    --cov=app/py \
    --cov-report=term-missing \
    --cov-report=html \
    -n 8 \
    -v \
    "${@:2}"

  echo ""
  echo "Coverage report generated in htmlcov/index.html"
}

# Run tests without coverage
cmd_test_quick() {
  echo "Running AgentEnv test suite (no coverage)..."
  echo ""

  # Use -n 8 for parallel execution across 8 workers (disable with -n 0 for debugging)
  uv run pytest \
    app/py/agentenv-api/tests \
    app/py/agentenv-cli/tests \
    app/py/agentenv-core/tests \
    -n 8 \
    -v \
    "${@:2}"
}

# Clean build artifacts
cmd_clean() {
  echo "Cleaning build artifacts..."

  find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
  find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
  find . -type d -name .pytest_cache -exec rm -rf {} + 2>/dev/null || true
  find . -type d -name .ruff_cache -exec rm -rf {} + 2>/dev/null || true
  find . -type d -name .mypy_cache -exec rm -rf {} + 2>/dev/null || true
  find . -type d -name htmlcov -exec rm -rf {} + 2>/dev/null || true
  find . -type f -name ".coverage*" -exec rm -f {} + 2>/dev/null || true

  echo "✓ Cleaned build artifacts"
}

# Validate workspace structure
cmd_validate() {
  echo "Validating AgentEnv workspace..."
  echo ""

  FAILED=0

  check() {
    if eval "$1" > /dev/null 2>&1; then
      echo "✓ $2"
    else
      echo "✗ $2"
      FAILED=$((FAILED + 1))
    fi
  }

  echo "Workspace Structure:"
  check "test -f pyproject.toml" "Workspace root pyproject.toml exists"
  check "test -f uv.lock" "Shared lockfile exists"
  check "test -f .python-version" "Python version pinned"
  echo ""

  echo "Packages:"
  check "test -d app/py/agentenv-core" "Core package exists"
  check "test -d app/py/agentenv-api" "API package exists"
  check "test -d app/py/agentenv-cli" "CLI package exists"
  echo ""

  echo "Docker Configuration:"
  check "test -f docker-compose.yml" "Docker Compose config exists"
  check "test -f .env" "Environment file exists"
  check "test -f app/py/agentenv-api/Dockerfile" "API Dockerfile exists"
  echo ""

  if [ $FAILED -eq 0 ]; then
    echo "✓✓✓ All checks passed! Workspace is valid."
    return 0
  else
    echo "✗✗✗ $FAILED check(s) failed."
    return 1
  fi
}

# Start API development server with Phoenix (Docker-only)
cmd_api() {
  echo "Starting AgentEnv development stack (Docker)..."
  echo ""

  ensure_uv_lock

  if [ ! -f .env ]; then
    echo "Warning: .env file not found"
    echo "Copy .env.example to .env and configure it first:"
    echo "  cp .env.example .env"
    echo ""
  fi

  echo "Starting all services in Docker..."
  echo "Services will start with live logs below."
  echo "The API container has volume mounts for hot reload."
  echo "Press Ctrl+C to stop all services."
  echo ""

  docker compose up --build
}

# Docker commands
cmd_docker() {
  local DOCKER_CMD="${2:-help}"

  case "$DOCKER_CMD" in
    up|build|validate)
      ensure_uv_lock
      ;;
  esac

  case "$DOCKER_CMD" in
    up)
      echo "Starting AgentEnv Docker stack..."
      if [ ! -f .env ]; then
        echo "Warning: .env file not found"
        echo "Copy .env.example to .env and configure it first:"
        echo "  cp .env.example .env"
        echo ""
      fi

      docker compose up --build -d

      echo ""
      echo "Waiting for services to be healthy..."
      sleep 10

      docker compose ps

      echo ""
      echo "✓ AgentEnv stack started"
      echo ""
      echo "Services:"
      echo "  - API: http://localhost:8000"
      echo "  - API Docs: http://localhost:8000/docs"
      echo "  - Phoenix UI: http://localhost:6006"
      ;;

    down)
      echo "Stopping AgentEnv Docker stack..."
      docker compose down
      echo "✓ Stack stopped"
      ;;

    logs)
      SERVICE="${3:-}"
      if [ -n "$SERVICE" ]; then
        docker compose logs -f "$SERVICE"
      else
        docker compose logs -f
      fi
      ;;

    ps|status)
      docker compose ps
      ;;

    restart)
      SERVICE="${3:-}"
      if [ -n "$SERVICE" ]; then
        echo "Restarting $SERVICE..."
        docker compose restart "$SERVICE"
        echo "✓ $SERVICE restarted"
      else
        echo "Restarting all services..."
        docker compose restart
        echo "✓ All services restarted"
      fi
      ;;

    build)
      TAG="${3:-latest}"
      echo "Building agentenv-api:${TAG}..."
      docker build -f app/py/agentenv-api/Dockerfile -t "agentenv-api:${TAG}" .
      echo ""
      echo "✓ Build complete"
      docker images "agentenv-api:${TAG}" --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
      ;;

    validate)
      echo "Running Docker validation suite..."
      echo ""

      # Build and test
      docker build -f app/py/agentenv-api/Dockerfile -t agentenv-api:test . >/dev/null 2>&1

      IMAGE_SIZE=$(docker images agentenv-api:test --format "{{.Size}}")
      echo "✓ Build successful - Image size: ${IMAGE_SIZE}"

      # Start test container
      docker run -d -p 8001:8000 \
        -e PHOENIX_ENDPOINT=http://localhost:6006 \
        -e ENVIRONMENT=dev \
        --name agentenv-api-validation \
        agentenv-api:test >/dev/null

      # Wait and test
      sleep 3

      if curl -sf http://localhost:8001/health/ >/dev/null 2>&1 && \
         curl -sf http://localhost:8001/ >/dev/null 2>&1 && \
         curl -sf http://localhost:8001/agents/ >/dev/null 2>&1; then
        echo "✓ All endpoints responding"
        echo "✓✓✓ Docker validation passed!"
      else
        echo "✗ Endpoint validation failed"
        docker logs agentenv-api-validation
        docker stop agentenv-api-validation >/dev/null 2>&1
        docker rm agentenv-api-validation >/dev/null 2>&1
        exit 1
      fi

      # Cleanup
      docker stop agentenv-api-validation >/dev/null 2>&1
      docker rm agentenv-api-validation >/dev/null 2>&1
      ;;

    *)
      echo "Usage: $0 docker <command> [options]"
      echo ""
      echo "Commands:"
      echo "  up              - Start full Docker stack"
      echo "  down            - Stop Docker stack"
      echo "  ps              - Show service status"
      echo "  logs [svc]      - View logs"
      echo "  restart [svc]   - Restart services"
      echo "  build [tag]     - Build API image"
      echo "  validate        - Run validation tests"
      exit 1
      ;;
  esac
}

case "$ACTION" in
  # Development
  api|start)
    cmd_api
    ;;

  # Code quality
  format)
    cmd_format
    ;;

  format-check)
    cmd_format_check
    ;;

  lint)
    cmd_lint
    ;;

  # Testing
  test)
    cmd_test "$@"
    ;;

  test-quick)
    cmd_test_quick "$@"
    ;;

  # Utilities
  clean)
    cmd_clean
    ;;

  validate)
    cmd_validate
    ;;

  # Docker
  docker)
    cmd_docker "$@"
    ;;

  # Help
  help|--help|-h)
    echo "AgentEnv Development Script"
    echo ""
    echo "Usage: $0 <command> [options]"
    echo ""
    echo "Development:"
    echo "  api             - Start API dev server with Phoenix"
    echo "  start           - Alias for 'api'"
    echo ""
    echo "Code Quality:"
    echo "  format          - Format code with ruff"
    echo "  format-check    - Check formatting without modifying"
    echo "  lint            - Run ruff + mypy checks"
    echo ""
    echo "Testing:"
    echo "  test            - Run tests with coverage"
    echo "  test-quick      - Run tests without coverage"
    echo ""
    echo "Docker:"
    echo "  docker up       - Start Docker stack"
    echo "  docker down     - Stop Docker stack"
    echo "  docker ps       - Show service status"
    echo "  docker logs     - View logs"
    echo "  docker build    - Build API image"
    echo "  docker validate - Run Docker tests"
    echo ""
    echo "Utilities:"
    echo "  clean           - Remove build artifacts"
    echo "  validate        - Validate workspace structure"
    echo "  help            - Show this help"
    echo ""
    echo "Examples:"
    echo "  $0 api                    # Start dev server"
    echo "  $0 test                   # Run tests"
    echo "  $0 lint                   # Check code quality"
    echo "  $0 docker up              # Start Docker stack"
    echo "  $0 docker logs agentenv-api  # View API logs"
    ;;

  *)
    echo "Unknown command: $ACTION"
    echo "Run '$0 help' for usage information"
    exit 1
    ;;
esac
