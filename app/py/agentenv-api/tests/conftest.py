"""Pytest configuration for agentenv-api tests."""

import os
from pathlib import Path

import pytest
from agentenv_api.routers.workbench import ALLOWED_DIRECTORIES, WORKBENCH_BASE_PATH, set_search_index
from agentenv_api.services.search_index import SearchIndex


def pytest_configure(config):
    """Configure pytest - runs before any tests or fixtures."""
    _ = config  # pytest hook requires this signature
    # Set workbench base path to project root for tests
    # Path: tests -> agentenv-api -> py -> app -> ai-eng-sandbox (root)
    project_root = Path(__file__).resolve().parent.parent.parent.parent.parent
    os.environ["WORKBENCH_BASE_PATH"] = str(project_root)


@pytest.fixture(scope="session", autouse=True)
def initialize_search_index():
    """Initialize search index for integration tests.

    This fixture automatically runs once per test session before any integration
    tests that use the search endpoint. It builds the search index and sets it
    on the workbench router.
    """
    # Build search index
    index = SearchIndex(
        workbench_path=Path(WORKBENCH_BASE_PATH),
        allowed_dirs=ALLOWED_DIRECTORIES,
    )
    index.build_index()

    # Make index available to router
    set_search_index(index)

    yield

    # Cleanup
    set_search_index(None)
