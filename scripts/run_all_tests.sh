#!/usr/bin/env bash
set -euo pipefail

# AgentEnv Test Runner
# Runs all test suites with proper exit code tracking and comprehensive reporting
# Exit codes:
#   0 - All tests passed
#   1 - One or more test suites failed

# Configuration
TEST_DIR=".local/.test-results"
FAILED_SUITES=""

# Color output for terminal
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Setup test directory
echo "Running all AgentEnv tests..."
echo "Logs will be saved to ${TEST_DIR}/"
echo ""

mkdir -p "${TEST_DIR}"
rm -f "${TEST_DIR}"/*.log "${TEST_DIR}"/*.exit

# Helper function to run a test suite
# Args: suite_name, test_command
run_test_suite() {
    local suite_name="$1"
    local test_cmd="$2"

    echo "=========================================="
    echo "Running ${suite_name} tests..."
    echo "=========================================="
    echo ""

    # Run test and capture output to log
    # Use PIPESTATUS to capture exit code before tee
    set +e
    eval "${test_cmd}" 2>&1 | tee "${TEST_DIR}/${suite_name}.log"
    local exit_code=${PIPESTATUS[0]}
    set -e

    # Save exit code to file
    echo "${exit_code}" > "${TEST_DIR}/${suite_name}.exit"

    # Track failures
    if [ "${exit_code}" -ne 0 ]; then
        FAILED_SUITES="${FAILED_SUITES} ${suite_name}"
        echo ""
        echo -e "${RED}[FAILED] ${suite_name} tests failed (exit ${exit_code})${NC}"
    else
        echo ""
        echo -e "${GREEN}[PASSED] ${suite_name} tests passed${NC}"
    fi

    echo ""
}

# Python tests
run_test_suite "python" \
    "./scripts/dev.sh test"

# TypeScript tests
run_test_suite "typescript" \
    "pnpm --filter client test:run"

# Generate test summary
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo ""

# Display results for each suite
for suite in python typescript; do
    if [ -f "${TEST_DIR}/${suite}.exit" ]; then
        exit_code=$(cat "${TEST_DIR}/${suite}.exit")
        if [ "${exit_code}" -eq 0 ]; then
            echo -e "  ${GREEN}PASS${NC} ${suite}"
        else
            echo -e "  ${RED}FAIL${NC} ${suite} (exit ${exit_code})"
        fi
    fi
done

echo ""
echo "Test artifacts:"
echo "  - Logs: ${TEST_DIR}/*.log"
echo "  - Exit codes: ${TEST_DIR}/*.exit"
echo ""

# Report failures and exit with appropriate code
if [ -n "${FAILED_SUITES}" ]; then
    echo -e "${RED}[ERROR] The following test suites failed:${FAILED_SUITES}${NC}"
    echo "Review logs in ${TEST_DIR}/ for details"
    exit 1
else
    echo -e "${GREEN}[SUCCESS] All test suites passed${NC}"
    exit 0
fi
