import { expect, test } from "@playwright/test";

test("a server page reads the session (signed out)", async ({ page }) => {
  const response = await page.goto("/app");
  expect(response?.status()).toBe(200);
  await expect(page.getByTestId("session-status")).toHaveText("Not signed in");
});
