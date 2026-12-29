import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 5197 --strictPort",
    url: "http://127.0.0.1:5197/arch-pull/",
  },
  use: {
    baseURL: "http://127.0.0.1:5197/arch-pull/",
    launchOptions: { executablePath: process.env.ARCHPULL_CHROMIUM },
  },
  projects: [
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, hasTouch: true },
    },
    { name: "desktop", use: { viewport: { width: 1366, height: 850 } } },
  ],
});
