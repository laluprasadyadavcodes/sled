import { defineConfig } from "@playwright/test";

// Set E2E_PORT to test against a dev server that is already running (for example 3000).
const port = Number(process.env.E2E_PORT ?? 3100);

// Tests that sign in need the Supabase keys from .env.local.
process.loadEnvFile?.(".env.local");

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  globalTeardown: "./e2e/global-teardown.ts",
  use: {
    baseURL: `http://localhost:${port}`,
    // Uses the Google Chrome already installed on this computer,
    // so no extra browser download is needed.
    channel: "chrome",
  },
  webServer: {
    command: `npx next dev -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
