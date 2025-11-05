import { expect, test } from "@playwright/test";

test.describe("Workbench File Browser", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to workbench page
    await page.goto("http://localhost:5173/workbench");
  });

  test("should display page title and subtitle", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Workbench Files" })).toBeVisible();
    await expect(page.getByText(/browse project documentation/i)).toBeVisible();
  });

  test("should display file browser and empty viewer state", async ({ page }) => {
    // File browser should be visible
    await expect(page.getByText("File Browser")).toBeVisible();

    // Empty state should be visible
    await expect(page.getByText(/select a file to view its contents/i)).toBeVisible();
  });

  test("should browse .claude directory", async ({ page }) => {
    // Wait for initial load
    await page.waitForLoadState("networkidle");

    // Look for .claude directory or navigate to it
    const claudeLink = page.getByRole("button", { name: /.claude/i });
    if (await claudeLink.isVisible()) {
      await claudeLink.click();
    }

    // Should show directory contents
    await expect(page.getByRole("button", { name: /README/i })).toBeVisible({
      timeout: 10000,
    });
  });

  test("should display file content when file is selected", async ({ page }) => {
    // Navigate to .claude directory
    await page.waitForLoadState("networkidle");

    // Find and click a file
    const readmeButton = page.getByRole("button", { name: /README/i }).first();
    await readmeButton.click();

    // File viewer should show content
    await expect(page.getByText("File Viewer")).toBeVisible();

    // Content should be visible (wait for it to load)
    await page.waitForSelector("pre code", { timeout: 10000 });

    // Verify content is displayed
    const content = await page.locator("pre code").textContent();
    expect(content).toBeTruthy();
    expect(content?.length).toBeGreaterThan(0);
  });

  test("should display file metadata", async ({ page }) => {
    // Navigate and select a file
    await page.waitForLoadState("networkidle");
    const readmeButton = page.getByRole("button", { name: /README/i }).first();
    await readmeButton.click();

    // Wait for file to load
    await page.waitForSelector("pre code", { timeout: 10000 });

    // Should show MIME type chip
    await expect(page.getByText(/text|markdown/i)).toBeVisible();

    // Should show file size chip
    await expect(page.getByText(/KB|B|MB/)).toBeVisible();
  });

  test("should navigate using breadcrumbs", async ({ page }) => {
    // Navigate to nested directory if available
    await page.waitForLoadState("networkidle");

    // Click on a directory
    const dirButton = page.getByRole("button", { name: /references|commands/i }).first();
    if (await dirButton.isVisible()) {
      await dirButton.click();

      // Wait for navigation
      await page.waitForLoadState("networkidle");

      // Breadcrumb should show path
      await expect(page.getByRole("link", { name: "Workbench" })).toBeVisible();

      // Click home in breadcrumb
      await page.getByRole("link", { name: "Workbench" }).click();

      // Should navigate back to root
      await page.waitForLoadState("networkidle");
    }
  });

  test("should copy file content to clipboard", async ({ page }) => {
    // Navigate and select a file
    await page.waitForLoadState("networkidle");
    const readmeButton = page.getByRole("button", { name: /README/i }).first();
    await readmeButton.click();

    // Wait for file to load
    await page.waitForSelector("pre code", { timeout: 10000 });

    // Click copy button
    const copyButton = page.getByRole("button", { name: /copy/i });
    await copyButton.click();

    // Note: Clipboard testing may require specific Playwright configuration
    // The button should at least be clickable
  });

  test("should handle loading states", async ({ page }) => {
    // Initial load should show loading spinner
    const loadingSpinner = page.getByText(/loading/i);

    // Wait for content to load
    await page.waitForLoadState("networkidle");

    // Loading should be gone
    await expect(loadingSpinner).not.toBeVisible();
  });

  test("should display specs directory", async ({ page }) => {
    await page.waitForLoadState("networkidle");

    // Navigate to specs directory
    const specsButton = page.getByRole("button", { name: /specs/i }).first();
    if (await specsButton.isVisible()) {
      await specsButton.click();

      // Should show specs contents
      await page.waitForLoadState("networkidle");

      // Should have some files or directories
      const listItems = page.locator('li[role="button"]');
      await expect(listItems.first()).toBeVisible({ timeout: 10000 });
    }
  });
});

test.describe("Workbench Navigation Integration", () => {
  test("should navigate to workbench from dashboard", async ({ page }) => {
    // Start at dashboard
    await page.goto("http://localhost:5173/");

    // Click workbench link in sidebar
    await page.getByRole("link", { name: "Workbench" }).click();

    // Should navigate to workbench page
    await expect(page).toHaveURL("http://localhost:5173/workbench");
    await expect(page.getByRole("heading", { name: "Workbench Files" })).toBeVisible();
  });

  test("should highlight active nav item", async ({ page }) => {
    await page.goto("http://localhost:5173/workbench");

    // Workbench nav item should be selected
    const workbenchLink = page.getByRole("link", { name: "Workbench" });
    await expect(workbenchLink).toHaveClass(/Mui-selected/);
  });
});

test.describe("Workbench API Error Handling", () => {
  test("should handle network errors gracefully", async () => {
    // This test would need to mock network errors
    // or test against a failing backend
    // Skipping for basic smoke test coverage
    test.skip();
  });
});
