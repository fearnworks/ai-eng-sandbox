# AgentEnv

Reference implementation for concepts covered in the huntsville ai session : [SW Engineering With AI Agents ](https://hsv.ai/event/sw-engineering-with-ai-agents/)

Prompting LLMs is one thing. Building reliable AI-assisted engineering workflows is another. This session covers a practical demonstration of several recent papers we’ve covered in our virtual paper review series to demonstrate a complete agentic engineering workbench.
Live demonstration featuring:

- Arize Phoenix for observability,
- Pydantic-AI for agent framework,
- Playwright MCP for tool integration,
- Claude Code and Codex for IDE integration,
- A2A agent implementation

Interactive session with Q&A throughout. We’ll discuss implementation decisions and explore how these systems integrate in practice. GitHub repository with quickstart instructions provided – clone and adapt it to build your own workbench.

## App Packages
- **app/py/agentenv-core** – Shared Python utilities for workspace configuration, environment loading, and Phoenix/OpenTelemetry tracing decorators.
- **app/py/agentenv-agents** – Pydantic-AI agent implementations, OpenAI integration helpers, execution wrappers, and the FastA2A-compatible server.
- **app/py/agentenv-api** – FastAPI application exposing health endpoints and agent orchestration routes while wiring in observability from `agentenv-core`.
- **app/py/agentenv-cli** – Click/Rich command-line package that surfaces workspace diagnostics (`agentenv info`) and scaffolds agent management commands.
- **app/ts/client** – React 19 workbench UI built with Vite, Material UI, TanStack Query, Vitest, and Playwright.
- **app/ts/README.md** – TypeScript workspace guide describing pnpm tooling, build scripts, and lint/format conventions.

## Key Files 
- .claude/ - Folder containing most of the elements we'll be discussing 
- .claude/commands : slash commands and prompt templates 
- .claude/references : reference material and context packs 
- app/ : Sandbox app for the agents to poke and prod during demo. 
- specs/ : Specifications and past history. 
- Makefile : prebuilt commands to simplify agent flows. If you don't have make the agent should be able to rebuild for your target toolchain fairly easily 
- AGENT.md : base "system prompt" level commands 
- pyproject.toml : Contains uv monorepo and some intentionally strict static analysis 
- biome.json : Similar strict static rules for ts 
- package.json / pnpm-workspace : monorepo setup for ts 
