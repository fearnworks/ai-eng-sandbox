#!/usr/bin/env bash
set -euo pipefail

# Installation script for AgentEnv dependencies
# Handles Playwright browsers, Python deps, and workspace setup

ACTION="${1:-help}"

# Install Playwright browsers
cmd_playwright() {
  echo "Installing Playwright browsers..."
  echo ""

  if [ ! -d "app/ts/client/node_modules/@playwright" ]; then
    echo "Error: Playwright not installed in workspace"
    echo "Run 'pnpm install' first"
    exit 1
  fi

  cd app/ts/client

  echo "Installing Chromium, Firefox, and WebKit..."
  pnpm exec playwright install chromium firefox webkit

  echo ""
  echo "✓ Playwright browsers installed successfully"
  echo ""
  echo "Browser locations:"
  pnpm exec playwright --version
}

# Install Playwright browsers without system dependencies
cmd_playwright_no_deps() {
  echo "Installing Playwright browsers (without system deps)..."
  echo ""

  if [ ! -d "app/ts/client/node_modules/@playwright" ]; then
    echo "Error: Playwright not installed in workspace"
    echo "Run 'pnpm install' first"
    exit 1
  fi

  cd app/ts/client

  echo "Installing Chromium, Firefox, and WebKit..."
  pnpm exec playwright install --no-shell chromium firefox webkit

  echo ""
  echo "✓ Playwright browsers installed successfully (without system deps)"
  echo ""
  echo "Note: Tests may fail if system dependencies are missing"
  echo "Browser locations:"
  pnpm exec playwright --version
}

# Install Python dependencies
cmd_python() {
  echo "Installing Python dependencies..."
  echo ""

  if ! command -v uv &> /dev/null; then
    echo "Error: uv not found"
    echo "Install uv: https://docs.astral.sh/uv/getting-started/installation/"
    exit 1
  fi

  echo "Syncing Python dependencies with uv..."
  uv sync

  echo ""
  echo "✓ Python dependencies installed"
}

# Install TypeScript dependencies
cmd_typescript() {
  echo "Installing TypeScript dependencies..."
  echo ""

  if ! command -v pnpm &> /dev/null; then
    echo "Error: pnpm not found"
    echo "Enable Corepack: corepack enable"
    exit 1
  fi

  echo "Installing workspace dependencies with pnpm..."
  pnpm install

  echo ""
  echo "✓ TypeScript dependencies installed"
}

# Install all dependencies
cmd_all() {
  echo "Installing all AgentEnv dependencies..."
  echo ""

  # Python
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "1/3 Python Dependencies"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  cmd_python
  echo ""

  # TypeScript
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "2/3 TypeScript Dependencies"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  cmd_typescript
  echo ""

  # Playwright
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "3/3 Playwright Browsers"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  if cmd_playwright_no_deps; then
    echo ""
  else
    echo ""
    echo "⚠ Playwright browser installation had issues"
    echo "Try running: ./scripts/install.sh playwright"
  fi

  echo ""
  echo "✓✓✓ All dependencies installed!"
  echo ""
  echo "Next steps:"
  echo "  - Run tests: pnpm --filter client test:run"
  echo "  - Start dev server: ./scripts/dev.sh api"
  echo "  - View E2E tests: pnpm --filter client test:e2e"
}

# Verify installations
cmd_verify() {
  echo "Verifying AgentEnv installations..."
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

  echo "System Tools:"
  check "command -v uv" "uv installed"
  check "command -v pnpm" "pnpm installed"
  check "command -v node" "Node.js installed"
  check "command -v python3" "Python installed"
  echo ""

  echo "Python Environment:"
  check "uv run python -c 'import fastapi'" "FastAPI available"
  check "uv run python -c 'import pydantic_ai'" "Pydantic AI available"
  check "uv run python -c 'import pytest'" "pytest available"
  echo ""

  echo "TypeScript Workspace:"
  check "test -d app/ts/client/node_modules" "Client dependencies installed"
  check "test -f pnpm-lock.yaml" "pnpm lockfile exists"
  echo ""

  echo "Playwright:"
  check "test -d app/ts/client/node_modules/@playwright" "Playwright installed"
  if command -v pnpm &> /dev/null && [ -d "app/ts/client/node_modules/@playwright" ]; then
    if cd app/ts/client && pnpm exec playwright --version > /dev/null 2>&1; then
      BROWSERS=$(pnpm exec playwright install --dry-run 2>&1 || true)
      if echo "$BROWSERS" | grep -q "is already installed"; then
        echo "✓ Playwright browsers installed"
      else
        echo "✗ Playwright browsers not installed"
        FAILED=$((FAILED + 1))
      fi
      cd - > /dev/null
    else
      echo "✗ Playwright executable not working"
      FAILED=$((FAILED + 1))
    fi
  else
    echo "✗ Cannot verify Playwright browsers"
    FAILED=$((FAILED + 1))
  fi
  echo ""

  if [ $FAILED -eq 0 ]; then
    echo "✓✓✓ All installations verified!"
    return 0
  else
    echo "✗✗✗ $FAILED check(s) failed"
    echo ""
    echo "To fix issues:"
    echo "  - Python: ./scripts/install.sh python"
    echo "  - TypeScript: ./scripts/install.sh typescript"
    echo "  - Playwright: ./scripts/install.sh playwright"
    echo "  - All: ./scripts/install.sh all"
    return 1
  fi
}

case "$ACTION" in
  playwright)
    cmd_playwright
    ;;

  playwright-no-deps)
    cmd_playwright_no_deps
    ;;

  python|py)
    cmd_python
    ;;

  typescript|ts|pnpm)
    cmd_typescript
    ;;

  all|deps|dependencies)
    cmd_all
    ;;

  verify|check)
    cmd_verify
    ;;

  help|--help|-h)
    echo "AgentEnv Installation Script"
    echo ""
    echo "Usage: $0 <command>"
    echo ""
    echo "Commands:"
    echo "  all                  - Install all dependencies (Python + TS + Playwright)"
    echo "  python               - Install Python dependencies with uv"
    echo "  typescript           - Install TypeScript dependencies with pnpm"
    echo "  playwright           - Install Playwright browsers"
    echo "  playwright-no-deps   - Install Playwright browsers without system deps"
    echo "  verify               - Verify all installations"
    echo "  help                 - Show this help"
    echo ""
    echo "Examples:"
    echo "  $0 all                    # Install everything"
    echo "  $0 playwright             # Install just Playwright browsers"
    echo "  $0 verify                 # Check what's installed"
    echo ""
    echo "Quick start:"
    echo "  1. Run: $0 all"
    echo "  2. Run: $0 verify"
    echo "  3. Start dev: ./scripts/dev.sh api"
    ;;

  *)
    echo "Unknown command: $ACTION"
    echo "Run '$0 help' for usage information"
    exit 1
    ;;
esac
