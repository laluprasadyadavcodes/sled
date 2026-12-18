// The signed-in flow: C1, C2, L1, L3, L4, L5, L6, S3, A1, A3 and E1.
import { expect, test, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { STATE } from "./global-setup";

const DEMO_PORT = 4100;
const SLED = `http://localhost:${process.env.E2E_PORT ?? 3100}`;

test.describe.configure({ mode: "serial" });

test("A1: /app sends a signed-out visitor to login", async ({ page }) => {
  await page.goto("/app");
  await expect(page).toHaveURL(/\/login$/);
});

test.describe("signed in", () => {
  test.use({ storageState: STATE, permissions: ["clipboard-read", "clipboard-write"] });

  let campaignUrl = "";
  let demo: ChildProcess | undefined;
  test.afterAll(() => demo?.kill());

  async function newPost(page: Page, place: string) {
    // Next.js keeps the last screen in the page, hidden, so look only at what shows.
    const link = page.getByTestId("new-link").filter({ visible: true });
    const before = (await link.count()) ? ((await link.textContent()) ?? "").trim() : "";
    await page.getByLabel("Where are you posting?").filter({ visible: true }).fill(place);
    await page.getByRole("button", { name: "Make link" }).click();
    // Wait for the new link, not the one from the previous post.
    await expect(link).toContainText("ref=");
    await expect(link).not.toHaveText(before);
    return (await link.textContent())!.trim();
  }

  test("C2: bad campaign input shows a message and saves nothing", async ({ page }) => {
    await page.goto("/app/new");
    for (const [name, url] of [["", "https://myapp.com"], ["X", "myapp"], ["X", "javascript:alert(1)"]]) {
      await page.locator("input[name=name]").fill(name);
      await page.locator("input[name=url]").fill(url);
      await page.getByRole("button", { name: "Create campaign" }).click();
      await expect(page.getByRole("alert").first()).toBeVisible();
      await expect(page).toHaveURL(/\/app\/new$/);
    }
  });

  test("C1 + L1 to L5 + E1: campaign, links, and a real visit and signup from another site", async ({ page, browser }) => {
    // C1
    await page.goto("/app/new");
    await page.locator("input[name=name]").fill("E1 demo");
    await page.locator("input[name=url]").fill(`http://localhost:${DEMO_PORT}`);
    await page.getByRole("button", { name: "Create campaign" }).click();
    // The code comes first, then the dashboard.
    await expect(page).toHaveURL(/\/app\/c\/[0-9a-f-]{36}\/setup$/);
    campaignUrl = page.url().replace(/\/setup$/, "");
    await expect(page.locator(".paste-here").getByText(`data-campaign="${campaignUrl.split("/").pop()}"`)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Is it working?" })).toBeVisible();
    await page.getByRole("link", { name: "Go to your dashboard" }).click();
    await expect(page).toHaveURL(campaignUrl);
    const campaignId = campaignUrl.split("/").pop()!;
    await expect(page.getByText("Make a link for your first post.")).toBeVisible();

    // L1 + L2
    const web1 = await newPost(page, "r/webdev");
    expect(web1).toBe(`http://localhost:${DEMO_PORT}/?ref=webdev-1`);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(web1);
    const web2 = await newPost(page, " R/WebDev");
    expect(web2).toContain("ref=webdev-2");
    const x1 = await newPost(page, "X");
    expect(x1).toContain("ref=x-1");

    // L3: HTML in a place name stays text
    let alerted = false;
    page.on("dialog", (d) => {
      if (d.type() === "alert") alerted = true;
      return d.type() === "confirm" ? d.accept() : d.dismiss();
    });
    await newPost(page, "<img src=x onerror=alert(1)>");
    await page.reload();
    await expect(page.getByRole("button", { name: /<img src=x onerror=alert\(1\)>/ })).toBeVisible();
    expect(alerted).toBe(false);

    // L5: delete webdev-2, the next r/webdev link is webdev-3
    await page.getByRole("button", { name: /r\/webdev/ }).click();
    const post2 = page.getByRole("listitem").filter({ hasText: "webdev-2" });
    await post2.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "webdev-2" })).toHaveCount(0);
    expect(await newPost(page, "r/webdev")).toContain("ref=webdev-3");

    // E1: demo site on another address
    demo = spawn("node", ["demo/server.mjs"], {
      env: { ...process.env, PORT: String(DEMO_PORT), SLED_URL: SLED, DEMO_CAMPAIGN: campaignId },
      stdio: "ignore",
    });
    await new Promise((r) => setTimeout(r, 800));

    const a = await browser.newContext();
    const pa = await a.newPage();
    const visit = pa.waitForResponse((r) => r.url().endsWith("/api/visit"));
    await pa.goto(web1);
    expect(await (await visit).json()).toEqual({ ok: true });
    await pa.getByRole("button", { name: "Sign up (fake)" }).click();
    await expect(pa.getByRole("status")).toHaveText("Signed up. Sled counted it.");
    await a.close();

    const b = await browser.newContext();
    const pb = await b.newPage();
    const visitX = pb.waitForResponse((r) => r.url().endsWith("/api/visit"));
    await pb.goto(x1);
    expect(await (await visitX).json()).toEqual({ ok: true });
    await b.close();

    // L5: a visit to the deleted link is ignored
    const c = await browser.newContext();
    const pc = await c.newPage();
    const visitOld = pc.waitForResponse((r) => r.url().endsWith("/api/visit"));
    await pc.goto(web2);
    expect(await (await visitOld).json()).toEqual({ ok: false });
    await c.close();

    // Dashboard: r/webdev 1 visit 1 signup first, X 1 visit 0 signups.
    await page.reload();
    const rows = page.locator("tbody > tr").filter({ has: page.locator("th[scope=row]") });
    await expect(rows.first()).toContainText("r/webdev");
    await expect(rows.first().locator("td")).toHaveText(["1", "1", "1"]);
    await expect(page.getByRole("heading", { name: "webdev-1!" })).toBeVisible();
    const xRow = rows.filter({ hasText: /^X/ });
    await expect(xRow.locator("td")).toHaveText(["1", "1", "0"]);

    // The setup page has its answer too.
    await page.goto(`${campaignUrl}/setup`);
    await expect(page.getByRole("heading", { name: "It works!" })).toBeVisible();
    await page.goto(campaignUrl);

    // L4: "I posted it" on the place with the HTML name
    await page.getByRole("button", { name: /<img/ }).click();
    await page.getByRole("button", { name: "I posted it" }).first().click();
    await expect(page.getByRole("button", { name: "I posted it" })).toHaveCount(0);
  });

  test("S3: someone else's campaign ID shows Not found", async ({ page }) => {
    await page.goto("/app/c/00000000-0000-4000-8000-000000000000");
    await expect(page.getByRole("heading", { name: "Not found." })).toBeVisible();
  });

  test("L6: deleting a campaign needs its name typed", async ({ page }) => {
    await page.goto(campaignUrl);
    await page.getByText("Delete this campaign").click();
    const button = page.getByRole("button", { name: "Delete campaign" });
    await expect(button).toBeDisabled();
    await page.getByRole("textbox").last().fill("E1 demo");
    await button.click();
    await expect(page).toHaveURL(/\/app$/);
    await page.goto(campaignUrl);
    await expect(page.getByRole("heading", { name: "Not found." })).toBeVisible();
  });
});
