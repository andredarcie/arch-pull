import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const prototype = AudioBufferSourceNode.prototype;
    const start = prototype.start,
      stop = prototype.stop;
    prototype.start = function (...args) {
      const el = document.documentElement;
      const key = this.loop ? "music" : "sounds";
      el.dataset[key] = String(Number(el.dataset[key] || 0) + 1);
      return start.apply(this, args);
    };
    prototype.stop = function (...args) {
      if (this.loop) document.documentElement.dataset.stopped = "yes";
      return stop.apply(this, args);
    };
  });
});
test("portable game, effects and independent music pause", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await page.goto(
    pathToFileURL(resolve("portable/ArchPull.html")).href + "#arena",
  );
  const root = page.locator("html");
  await page.getByLabel("Terreno 3", { exact: true }).click();
  await page.locator(".store button").filter({ hasText: "API" }).click();
  await expect(root).toHaveAttribute("data-sounds", "2");
  await page.getByText("Iniciar onda").click();
  await expect(root).toHaveAttribute("data-music", "1");
  await page.getByText("Pausar").click();
  await expect(root).toHaveAttribute("data-stopped", "yes");
  await page.getByLabel("Música").click();
  await page.getByText("Retomar").click();
  await expect(page.getByLabel("Música")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.getByLabel("Música").click();
  await expect(root).toHaveAttribute("data-music", "2");
});
test("challenge sounds can be muted across reloads", async ({ page }) => {
  await page.goto("./#desafio");
  await page.locator(".options button").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-sounds", "1");
  await page.getByLabel("Efeitos sonoros").click();
  await page.reload();
  await page.locator(".verdict button").click();
  await page.locator(".options button").first().click();
  await expect(page.getByLabel("Efeitos sonoros")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  expect(await page.locator("html").getAttribute("data-sounds")).toBeNull();
});
test("legacy life counter migrates and a rejected request shows HTTP 503", async ({
  page,
}) => {
  await page.goto("./#arena");
  await page.getByLabel("Terreno 3", { exact: true }).click();
  await page.locator(".store button").filter({ hasText: "API" }).click();
  await page.goto("./#inicio");
  await page.locator(".lobby").waitFor();
  await page.evaluate(() => {
    const game = JSON.parse(localStorage.getItem("ap:defense-v1")!);
    delete game.errors;
    Object.assign(game, {
      hp: 4,
      mode: "paused",
      traffic: [{ distance: 2000, id: 0, type: "POST" }],
    });
    localStorage.setItem("ap:defense-v1", JSON.stringify(game));
  });
  await page.goto("./#arena");
  await expect(page.locator(".budget")).toContainText("6/10");
  await page.getByText("Retomar").click();
  await expect(page.locator(".budget")).toContainText("7/10");
  await expect(page.locator(".reject")).toBeVisible();
  await expect(page.locator(".budget")).toHaveCSS("color","rgb(255, 255, 255)");
});
