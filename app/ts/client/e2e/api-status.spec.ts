import { expect, test } from "@playwright/test";

test.describe("API Status", () => {
  test("should display API status on dashboard", async ({ page }) => {
    await page.goto("http://localhost:5173");

    // Wait for the API Status card to be visible
    await expect(page.getByText("API Status")).toBeVisible();

    // Wait for the status badge to appear (should show HEALTHY or error)
    // Give it up to 5 seconds since there's a 30s refetch interval
    const statusBadge = page.locator("text=/HEALTHY|ERROR/i");
    await expect(statusBadge).toBeVisible({ timeout: 10000 });

    // Verify the loading spinner is no longer present
    const loadingSpinner = page.locator('[role="progressbar"]');
    await expect(loadingSpinner).not.toBeVisible();

    // Check for timestamp
    await expect(page.getByText(/Last checked:/i)).toBeVisible();
  });

  test("should not be stuck in loading state", async ({ page }) => {
    await page.goto("http://localhost:5173");

    // Wait a moment for initial render
    await page.waitForTimeout(1000);

    // The loading spinner should disappear within 5 seconds
    const loadingSpinner = page.locator('[role="progressbar"]');
    await expect(loadingSpinner).not.toBeVisible({ timeout: 5000 });
  });
});
