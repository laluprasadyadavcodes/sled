import { expect, test } from "@playwright/test";

test("the home page asks the question", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Which post brought them" })).toBeVisible();
});

test("someone who came through a link sees their own ref", async ({ page }) => {
  await page.goto("/?ref=hackernews-1");
  await expect(page.getByRole("heading", { level: 1, name: "Which post brought you" })).toBeVisible();
  await expect(page.locator(".hero-ref")).toContainText("hackernews-1");
});

test("the link maker follows the app's own rules", async ({ page }) => {
  await page.goto("/");
  const place = page.getByLabel(/Where are you posting/);
  await place.fill("r/SideProject");
  await expect(page.getByRole("status")).toContainText("https://myapp.com/?ref=sideproject-1");
  await place.fill("LinkedIn");
  await expect(page.getByText("Agree?")).toBeVisible();
});

test("the ranking re-sorts by signups when it is seen", async ({ page }) => {
  await page.goto("/");
  await page.locator(".rank-list").scrollIntoViewIfNeeded();
  await page.locator(".rank-list").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(page.getByRole("button", { name: "signed up" })).toHaveAttribute("aria-pressed", "true");
});

test("the theme drops the dot, changes, and is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: /theme/ }).click();
  await expect(page.locator(".ball")).toBeAttached();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".ball")).toHaveCount(0);
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
});

test("a wrong address asks which page", async ({ page }) => {
  const response = await page.goto("/nowhere");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Which page?" })).toBeVisible();
});

test("the privacy page is linked from the home page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { name: "What does Sled keep?" })).toBeVisible();
});

test("no code to paste is shown before signing up", async ({ page }) => {
  for (const path of ["/", "/login", "/signup"]) {
    await page.goto(path);
    await expect(page.getByText(/data-campaign|sled\.signup|<script/)).toHaveCount(0);
    await expect(page.locator("a[href$='.js'], pre")).toHaveCount(0);
  }
});

test("the followed link ends up highlighted as you scroll", async ({ page }) => {
  await page.goto("/");
  const size = () => page.locator(".trip-link span").evaluate((el) => getComputedStyle(el).backgroundSize);
  expect(await size()).toMatch(/^0/);
  await page.locator(".trip").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + scrollY - innerHeight));
  await expect.poll(size).toMatch(/^100%/);
});

test("with less motion, everything is there without scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const step of await page.locator(".trip li h3").all()) await expect(step).toHaveCSS("opacity", "1");
  expect(await page.locator(".trip").evaluate((el) => el.clientHeight / innerHeight)).toBeLessThan(2);
});
