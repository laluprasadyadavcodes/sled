// A4 to A7: email and password sign up, log in, wrong password, log out.
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

test.describe.configure({ mode: "serial" });

const email = `sled-e2e-auth-${randomUUID().slice(0, 8)}@example.com`;
const password = randomUUID();

test.afterAll(async () => {
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false },
  });
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const user = data?.users.find((u) => u.email === email);
  if (user) await admin.auth.admin.deleteUser(user.id);
});

async function fill(page: Page, path: "/login" | "/signup", pass: string) {
  await page.goto(path);
  if (path === "/signup") await page.getByLabel("Your site").fill("myapp.com");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(pass);
  await page.getByRole("button", { name: path === "/login" ? "Log in" : "Create account" }).click();
}

test("A4: bad input shows a message for each field", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("doesn't look like an email address")).toBeVisible();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();
  await expect(page.getByText("Add your project's address")).toBeVisible();
});

test("A5: sign up goes straight to the code, with no email to confirm", async ({ page }) => {
  await fill(page, "/signup", password);
  await expect(page).toHaveURL(/\/app\/c\/[0-9a-f-]{36}\/setup$/);
  await expect(page.getByRole("heading", { name: "Two things to paste." })).toBeVisible();
  await expect(page.getByText("In the <head> of every page")).toBeVisible();
  await page.getByRole("radio", { name: "Next.js" }).check();
  await expect(page.getByText("In app/layout.tsx")).toBeVisible();

  // Signed in, the login page sends you back to the app.
  await page.goto("/login");
  await expect(page).toHaveURL(/\/app$/);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/app");
  await expect(page).toHaveURL(/\/login$/);
});

test("A6: the same email cannot sign up twice", async ({ page }) => {
  await fill(page, "/signup", password);
  await expect(page.getByText("There's already an account with this email.")).toBeVisible();
});

test("A7: a wrong password is refused, the right one logs in", async ({ page }) => {
  await fill(page, "/login", "not-the-password");
  await expect(page.getByText("Wrong email or password.")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);

  await fill(page, "/login", password);
  await expect(page).toHaveURL(/\/app$/);
});
