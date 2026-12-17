import { expect, test } from "@playwright/test";

test("the home page loads", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
});

test("the 3D scene draws and follows scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const canvas = page.getByRole("img", { name: /408 coloured threads/ });
  await expect(canvas).toBeVisible();
  // Wait for the intro, then check the canvas has pixels that are not sky.
  await page.waitForTimeout(3000);
  const inked = () =>
    canvas.evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 64) if (Math.abs(d[i] - 184) > 40) n++;
      return n;
    });
  expect(await inked()).toBeGreaterThan(50);
  await expect(page.getByRole("heading", { name: "Every click leaves a thread." })).toBeVisible();

  // Scroll to the end: the coils and the ending appear.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.getByText("r/webdev brought the most signups")).toBeVisible();
  await expect(page.getByText("14 signups from 140 visits")).toBeVisible();
});
