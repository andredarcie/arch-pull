import { test, expect, type Page } from "@playwright/test";
import {
  build,
  fresh,
  sell,
  step,
  start,
  upgrade,
  waiting,
} from "../src/play/engine";

async function advance(page: Page, ms: number) {
  await page.evaluate((t) => window.advanceTime?.(t), ms);
}
async function place(page: Page, pad: number, name: string) {
  await page.getByLabel("Terreno " + pad, { exact: true }).click();
  await page.locator(".store button").filter({ hasText: name }).click();
}
test("build, play, pause, sell, restore and reset", async ({ page }) => {
  await page.goto("./#arena");
  await expect(page.getByText("Iniciar onda")).toBeDisabled();
  await place(page, 3, "API");
  await place(page, 5, "Cache");
  await page.getByText("Iniciar onda").click();
  await advance(page, 7000);
  await page.getByText("Pausar").click();
  const status = () =>
    page.evaluate(() => JSON.parse(window.render_game_to_text!()).game);
  expect((await status()).served).toBeGreaterThan(0);
  const paused = await status();
  await advance(page, 4000);
  expect((await status()).clock).toBe(paused.clock);
  await page.reload();
  await page.getByText("Retomar").click();
  await advance(page, 50000);
  await expect(page.locator(".hud")).toContainText("Onda 2/8");
  await page.getByLabel("Cache 5 nível 1").click();
  await page.getByText("Vender", { exact: false }).first().click();
  await expect(page.getByLabel("Terreno 5")).toBeVisible();
  await page.getByLabel("Recomeçar").click();
  await page.locator("dialog .push").click();
  await expect(page.locator(".pad.built")).toHaveCount(0);
});
test("eight waves can be won with specialized services", async ({ page }) => {
  await page.goto("./#arena");
  await place(page, 3, "API");
  await place(page, 5, "Cache");
  for (let w = 1; w <= 8; w++) {
    if (w === 3) await place(page, 2, "Pedidos");
    if (w === 4) {
      await place(page, 6, "Worker");
      await place(page, 1, "Fila");
    }
    if (w === 5) {
      await page.getByLabel("API 3 nível 1").click();
      await page.getByText(/Evoluir ·/).click();
    }
    if (w === 6) {
      await page.getByLabel("Pedidos 2 nível 1").click();
      await page.getByText(/Evoluir ·/).click();
    }
    if (w === 7) {
      await page.getByLabel("Worker 6 nível 1").click();
      await page.getByText(/Evoluir ·/).click();
    }
    if (w === 8) await place(page, 9, "API");
    await page.getByText("Iniciar onda").click();
    await advance(page, 90000);
    if (w < 8)
      await expect(page.locator(".hud")).toContainText(
        "Onda " + (w + 1) + "/8",
      );
  }
  await expect(page.locator(".end")).toContainText("Sistema estável");
});
test("queue backpressure and the last worker", () => {
  const s = fresh();
  s.coins = 1000;
  build(s, 2, "API");
  build(s, 1, "Fila");
  build(s, 5, "Worker");
  s.blocks[1]!.queued = 5;
  sell(s, 5);
  sell(s, 1);
  expect(waiting(s)).toBe(5);
  expect(s.blocks[5]).not.toBeNull();
  upgrade(s, 1);
  start(s);
  step(s, 0.01);
  expect(waiting(s)).toBe(4);
  expect(s.served).toBe(1);
});
test("single API overload ends the game", () => {
  const s = fresh();
  build(s, 2, "API");
  for (let i = 0; i < 8 && s.mode === "ready"; i++) {
    start(s);
    for (let tick = 0; tick < 5400 && String(s.mode) === "running"; tick++)
      step(s, 1 / 60);
  }
  expect(s.mode).toBe("lost");
  expect(s.errors).toBe(10);
  expect(s.effects.at(-1)?.status).toBe(503);
});
