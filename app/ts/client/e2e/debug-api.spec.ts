import { test } from "@playwright/test";

test("debug API loading issue", async ({ page }) => {
  // Capture console messages
  const consoleMessages: string[] = [];
  page.on("console", (msg) => {
    consoleMessages.push(`${msg.type()}: ${msg.text()}`);
  });

  // Capture network requests
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("health") || request.url().includes("api")) {
      requests.push(`REQUEST: ${request.method()} ${request.url()}`);
    }
  });

  // Capture network responses
  page.on("response", (response) => {
    if (response.url().includes("health") || response.url().includes("api")) {
      requests.push(`RESPONSE: ${response.status()} ${response.url()}`);
    }
  });

  await page.goto("http://localhost:5173");

  // Wait a few seconds to capture activity
  await page.waitForTimeout(8000);
  consoleMessages.forEach((_msg) => {});
  requests.forEach((_req) => {});
  const apiStatusCard = page.locator("text=API Status").locator("..");
  const _cardText = await apiStatusCard.textContent();
});
