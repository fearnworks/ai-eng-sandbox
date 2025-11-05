"""Manual verification script for the AgentEnv workbench agent."""

from __future__ import annotations

import logging

from agentenv_agents import query_workbench_sync

logger = logging.getLogger("verify_workbench_agent")


def main() -> int:
    """Execute a verification query and log the response.

    Returns:
        Exit status code compatible with CLI expectations.

    """
    prompt = "Summarize the AgentEnv workspace structure in two sentences."
    logger.info("Prompt: %s", prompt)

    response = query_workbench_sync(prompt)
    logger.info("Response:\n%s", response)
    return 0


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    raise SystemExit(main())
