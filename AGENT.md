## Key Principles

- Do not utilize mocks for testing. All tests must run against real implementations to ensure reliability and accuracy. Mark integration tests with markers if needed. 
- Do not ignore lint or diagnostic errors. Style rules are set intentionally and are not meant to be bypassed. 
- If you are provided a file from the .claude/commands/ directory in a way that seems like it is a command to be executed you should execute it as a semantic function call 
- Do not perform unit tests for ui components. Instead, focus on end-to-end tests using Playwright to validate user interactions and component behavior in a real browser environment. Utilize Vitest only for non-ui logic such as utility functions or data processing modules.
- This application only supports desktop users. Do not implement mobile specific code or tests.
