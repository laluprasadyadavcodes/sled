// A4 to A8: sign up and log in with GitHub or Google, and passwords for older
// accounts. GitHub and Google cannot be automated, so these stop where the
// browser leaves for them. Coming back is checked by hand (docs/auth-setup.md).
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const email = `sled-e2e-auth-${randomUUID().slice(0, 8)}@example.com`;
const password = randomUUID();
let userId: string | undefined;

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

test.describe.configure({ mode: "serial" });
test.beforeAll(async () => {
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  userId = data.user.id;
});
test.afterAll(async () => {
  if (userId) await admin.auth.admin.deleteUser(userId);
});

/** Presses a button that leaves for GitHub or Google, and returns the address it leaves for. */
async function leaveWith(page: Page, name: "GitHub" | "Google") {
  await page.route("**/auth/v1/authorize**", (route) => route.fulfill({ body: "left Sled" }));
  await page.getByRole("button", { name: `Continue with ${name}` }).click();
  await page.waitForURL("**/auth/v1/authorize**");
  return new URL(page.url()).searchParams;
}

async function logIn(page: Page, withPassword: string) {
  await page.goto("/login");
  await page.getByText("Log in with a password").click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(withPassword);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("A4: sign up needs a real site address, and keeps what was typed", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Your site").fill("myapp");
  await page.getByRole("button", { name: "Continue with GitHub" }).click();
  await expect(page.getByText("Use a full web address")).toBeVisible();
  await expect(page.getByLabel("Your site")).toHaveValue("myapp");
  await expect(page.getByLabel("Password")).toHaveCount(0);
});

test("A5: sign up goes to the chosen provider and remembers the site", async ({ page, baseURL }) => {
  await page.goto("/signup");
  await page.getByLabel("Your site").fill("myapp.com");
  const params = await leaveWith(page, "Google");
  expect(params.get("provider")).toBe("google");
  expect(params.get("redirect_to")).toBe(`${baseURL}/auth/callback`);

  const cookies = await page.context().cookies(`${baseURL}/auth/callback`);
  const pending = cookies.find((cookie) => cookie.name === "sled_pending_signup");
  expect(pending?.httpOnly).toBe(true);
  expect(decodeURIComponent(pending!.value)).toContain("myapp.com");
});

test("A6: log in goes to the chosen provider", async ({ page }) => {
  await page.goto("/login");
  expect((await leaveWith(page, "GitHub")).get("provider")).toBe("github");
});

test("A7: an older account's password works, a wrong one does not", async ({ page }) => {
  await logIn(page, "not-the-password");
  await expect(page.getByText("Wrong email or password.")).toBeVisible();

  await logIn(page, password);
  await expect(page).toHaveURL(/\/app(\/new)?$/);
  // Signed in, the login page sends you back to the app.
  await page.goto("/login");
  await expect(page).toHaveURL(/\/app(\/new)?$/);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/app");
  await expect(page).toHaveURL(/\/login$/);
});

test("A8: cancelling, or a made-up code, comes back to the login page", async ({ page }) => {
  for (const path of ["/auth/callback?error=access_denied", "/auth/callback?code=made-up"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login\?problem=1$/);
    await expect(page.getByText("That login didn't finish.")).toBeVisible();
  }
});
