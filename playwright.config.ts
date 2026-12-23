import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  timeout: 120000,
  workers: 3,
  use: {
    baseURL: "http://127.0.0.1:4164",
    viewport: { width: 1440, height: 950 },
  },
  projects: ["chromium", "firefox", "webkit"].map((name) => ({
    name,
    use: { browserName: name as "chromium" | "firefox" | "webkit" },
  })),
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 4164",
    url: "http://127.0.0.1:4164",
    env: { CONTACT_DELIVERY_MODE: "demo" },
  },
});
