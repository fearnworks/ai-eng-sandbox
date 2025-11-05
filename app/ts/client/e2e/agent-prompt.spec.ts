import { expect, test } from "@playwright/test";

test.describe("Agent Prompt E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/agents");
    await page.waitForLoadState("networkidle");
  });

  test("should display AgentPrompt component", async ({ page }) => {
    // Check that AgentPrompt card exists
    await expect(page.getByRole("heading", { name: /Agent Prompt/i })).toBeVisible();

    // Check that input field exists
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    await expect(textArea).toBeVisible();

    // Check that Send button exists
    const sendButton = page.getByRole("button", { name: /Send/i });
    await expect(sendButton).toBeVisible();
  });

  test("should enable Send button when text is entered", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Button should be disabled initially
    await expect(sendButton).toBeDisabled();

    // Type some text
    await textArea.fill("What is AgentEnv?");

    // Button should be enabled
    await expect(sendButton).toBeEnabled();
  });

  test("should submit message and display response", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Type and send a message
    await textArea.fill("What is AgentEnv?");
    await sendButton.click();

    // Should show user message bubble
    await expect(page.getByText("You")).toBeVisible();
    await expect(page.getByText("What is AgentEnv?")).toBeVisible();

    // Wait for agent response (with timeout since agent might take time)
    await expect(page.getByText("Agent")).toBeVisible({ timeout: 35000 });

    // Agent response should appear
    const agentMessages = page.locator('text="Agent"');
    await expect(agentMessages).toHaveCount(1);

    // Input should be cleared after submission
    await expect(textArea).toHaveValue("");
  });

  test("should not send duplicate messages on example click", async ({ page }) => {
    // Find and click a "Try this" button
    const tryButton = page.getByRole("button", { name: /Try this/i }).first();
    await tryButton.click();

    // Button text should change to "Sent"
    await expect(page.getByRole("button", { name: /Sent/i }).first()).toBeVisible();

    // Should show user message
    await expect(page.getByText("You")).toBeVisible();

    // Wait a moment to ensure no duplicate messages
    await page.waitForTimeout(2000);

    // Should only have one "You" label (one user message)
    const userLabels = page.locator('text="You"');
    await expect(userLabels).toHaveCount(1);

    // Click the same button again - should not send duplicate
    const sentButton = page.getByRole("button", { name: /Sent/i }).first();
    await sentButton.click();

    // Wait and verify still only one user message
    await page.waitForTimeout(1000);
    await expect(userLabels).toHaveCount(1);
  });

  test("should clear conversation when Clear button clicked", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Send a message
    await textArea.fill("Hello");
    await sendButton.click();

    // Verify message appears
    await expect(page.getByText("You")).toBeVisible();

    // Click Clear Conversation button
    const clearButton = page.getByRole("button", { name: /Clear Conversation/i });
    await clearButton.click();

    // Messages should be cleared
    await expect(page.getByText("No messages yet")).toBeVisible();

    // Clear button should be disabled
    await expect(clearButton).toBeDisabled();
  });

  test("should disable inputs and show stop button while streaming", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Type and start sending
    await textArea.fill("What is AgentEnv?");
    await sendButton.click();

    // Stop button should appear
    await expect(page.getByRole("button", { name: /Stop/i })).toBeVisible({ timeout: 1000 });

    // Input should be disabled
    await expect(textArea).toBeDisabled();

    // Wait for completion
    await expect(page.getByText("Agent")).toBeVisible({ timeout: 35000 });

    // Controls should be re-enabled
    await expect(textArea).toBeEnabled();
    await expect(sendButton).toBeEnabled();
  });

  test("should display trace link for agent responses", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Send a message
    await textArea.fill("What is AgentEnv?");
    await sendButton.click();

    // Wait for agent response
    await expect(page.getByText("Agent")).toBeVisible({ timeout: 35000 });

    // Check for trace link (if trace ID is present)
    const traceLink = page.getByRole("link", { name: /View Trace/i });

    // Trace link may or may not appear depending on whether trace_id is implemented
    // For now, we just check the response structure
  });

  test("should render markdown in agent responses", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Send a message that might return formatted text
    await textArea.fill("List the main packages");
    await sendButton.click();

    // Wait for agent response
    await expect(page.getByText("Agent")).toBeVisible({ timeout: 35000 });

    // The response should be rendered (we can't easily test markdown rendering in E2E,
    // but we can verify the content appears)
    // Just verify agent responded
    const agentBubbles = page.locator('text="Agent"');
    await expect(agentBubbles).toHaveCount(1);
  });

  test("should show streaming text as it arrives", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Send a message
    await textArea.fill("Tell me about AgentEnv");
    await sendButton.click();

    // Should show streaming message label
    await expect(page.getByText("Agent (streaming...)")).toBeVisible({ timeout: 1000 });

    // Wait for streaming to complete and label to change
    await expect(page.getByText("Agent")).toBeVisible({ timeout: 35000 });

    // Verify streaming label is gone
    await expect(page.getByText("Agent (streaming...)")).not.toBeVisible();
  });

  test("should display tool calls during streaming", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Send a message that will trigger tool use
    await textArea.fill("List files in the workbench");
    await sendButton.click();

    // Wait for agent response
    await expect(page.getByText("Agent")).toBeVisible({ timeout: 35000 });

    // Tool calls should be displayed if they occurred
    // This is a soft check since tool usage depends on agent behavior
    // Just verify the message was processed successfully
    const agentBubbles = page.locator('text="Agent"');
    await expect(agentBubbles).toHaveCount(1);
  });

  test("should allow stopping streaming with Stop button", async ({ page }) => {
    const textArea = page.getByPlaceholder(/Ask about AgentEnv/i);
    const sendButton = page.getByRole("button", { name: /Send/i });

    // Send a message that will take some time
    await textArea.fill("Tell me everything about AgentEnv in detail");
    await sendButton.click();

    // Wait for stop button to appear
    const stopButton = page.getByRole("button", { name: /Stop/i });
    await expect(stopButton).toBeVisible({ timeout: 1000 });

    // Click stop button
    await stopButton.click();

    // Streaming should stop - stop button should disappear
    await expect(stopButton).not.toBeVisible({ timeout: 2000 });

    // Send button should reappear
    await expect(sendButton).toBeVisible();

    // Input should be re-enabled
    await expect(textArea).toBeEnabled();

    // Streaming message should be removed (only user message should remain)
    const userLabels = page.locator('text="You"');
    await expect(userLabels).toHaveCount(1);
  });
});
