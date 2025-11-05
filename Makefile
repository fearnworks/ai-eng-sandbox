.PHONY: help dev api test test-python test-client test-quick lint format format-check clean docker-up docker-down docker-ps docker-logs docker-build docker-validate validate generate-api

help:
	@echo "AgentEnv Development Makefile"
	@echo ""
	@echo "All commands delegate to ./scripts/dev.sh"
	@echo "Run './scripts/dev.sh help' for detailed usage"
	@echo ""
	@echo "Development:"
	@echo "  make dev          - Start API dev server with Phoenix"
	@echo "  make api          - Alias for 'dev'"
	@echo ""
	@echo "Code Quality:"
	@echo "  make format       - Format code with ruff"
	@echo "  make format-check - Check formatting without changes"
	@echo "  make lint         - Run ruff + mypy checks"
	@echo ""
	@echo "Testing:"
	@echo "  make test         - Run ALL tests (Python + TypeScript)"
	@echo "  make test-python  - Run Python tests only"
	@echo "  make test-client  - Run TypeScript tests only"
	@echo "  make test-quick   - Run Python tests without coverage"
	@echo ""
	@echo "API:"
	@echo "  make generate-api - Generate TypeScript API client from OpenAPI"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up    - Start Docker stack"
	@echo "  make docker-down  - Stop Docker stack"
	@echo "  make docker-ps    - Show service status"
	@echo "  make docker-logs  - View logs"
	@echo "  make docker-build - Build API image"
	@echo "  make docker-validate - Run Docker validation"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean        - Remove build artifacts"
	@echo "  make validate     - Validate workspace structure"

dev:
	@./scripts/dev.sh api

api:
	@./scripts/dev.sh api

test:
	@./scripts/run_all_tests.sh

test-python:
	@./scripts/dev.sh test

test-client:
	@pnpm --filter client test:run

test-quick:
	@./scripts/dev.sh test-quick

lint:
	@./scripts/dev.sh lint

format:
	@./scripts/dev.sh format

format-check:
	@./scripts/dev.sh format-check

clean:
	@./scripts/dev.sh clean

docker-up:
	@./scripts/dev.sh docker up

docker-down:
	@./scripts/dev.sh docker down

docker-ps:
	@./scripts/dev.sh docker ps

docker-logs:
	@./scripts/dev.sh docker logs

docker-build:
	@./scripts/dev.sh docker build

docker-validate:
	@./scripts/dev.sh docker validate

validate:
	@./scripts/dev.sh validate

generate-api:
	@pnpm --filter client generate:api
