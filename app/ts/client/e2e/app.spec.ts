import { expect, test } from "@playwright/test";

test.describe("App E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home page before each test
    await page.goto("/");
  });

  test("has correct page title", async ({ page }) => {
    await expect(page).toHaveTitle(/Vite \+ React \+ TS/);
  });

  test("displays application heading", async ({ page }) => {
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();
  });

  test("displays welcome message", async ({ page }) => {
    const welcomeText = page.getByText(/Welcome to your TypeScript React application/i);
    await expect(welcomeText).toBeVisible();
  });

  test('renders "Get Started" button', async ({ page }) => {
    const button = page.getByRole("button", { name: /Get Started/i });
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
  });

  test("displays environment information", async ({ page }) => {
    // Check section header
    const envHeading = page.getByText(/Environment Information/i);
    await expect(envHeading).toBeVisible();

    // Check environment details are present
    await expect(page.getByText(/Environment:/i)).toBeVisible();
    await expect(page.getByText(/API URL:/i)).toBeVisible();
    await expect(page.getByText(/React Version:/i)).toBeVisible();
    await expect(page.getByText(/Material-UI Version:/i)).toBeVisible();
  });

  test("button click interaction (placeholder)", async ({ page }) => {
    const button = page.getByRole("button", { name: /Get Started/i });

    // Click the button
    await button.click();

    // NOTE: Add assertions here when button has actual functionality
    // For now, just verify it can be clicked without errors
  });

  test("visual regression - home page", async ({ page }) => {
    // Wait for page to be fully loaded
    await page.waitForLoadState("networkidle");

    // Take screenshot for visual regression
    await expect(page).toHaveScreenshot("home-page.png", {
      fullPage: true,
      animations: "disabled", // Disable animations for consistent screenshots
    });
  });

  test("responsive layout - mobile viewport", async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE

    // Verify content is still visible
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();

    const button = page.getByRole("button", { name: /Get Started/i });
    await expect(button).toBeVisible();

    // Take mobile screenshot
    await expect(page).toHaveScreenshot("home-page-mobile.png", {
      fullPage: true,
      animations: "disabled",
    });
  });
});
