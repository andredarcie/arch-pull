import { test, expect, type Page } from "@playwright/test";
import {
  build,
  cached,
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
  await page.getByLabel("Banco de dados nível 1").click();
  await expect(page.locator(".db-info button")).toBeDisabled();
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
  await expect(page.locator(".pad.built:not(.db-tower)")).toHaveCount(0);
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
      await page.getByLabel("Banco de dados nível 1").click();
      await page.locator(".db-info button").click();
      await expect(page.getByLabel("Banco de dados nível 2")).toBeVisible();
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

test("one DB connection blocks concurrent writes, then invalidates cache on commit", () => {
  const s = fresh();
  s.coins = 1000;
  build(s, 0, "API");
  build(s, 1, "Pedidos");
  start(s);
  s.reads.entries.A.expires = 8;
  s.reads.entries.B.expires = 8;
  s.timer = 20;
  s.traffic = [
    { id: 0, type: "POST", distance: 224 },
    { id: 1, type: "POST", distance: 220 },
  ];
  step(s, 0.01);
  expect(s.db.queries).toHaveLength(1);
  expect(s.db.blocked).toBeGreaterThan(0);
  expect(s.traffic).toHaveLength(1);
  expect(cached(s, "A")).toBe(true);
  expect(s.served).toBe(0);
  sell(s, 1);
  expect(s.blocks[1]).toBeTruthy();
  for (let i = 0; i < 43; i++) step(s, 1 / 60);
  expect(s.db.writes).toBe(1);
  expect(cached(s, "A")).toBe(false);
  expect(cached(s, "B")).toBe(true);
  expect(s.served).toBe(1);
  expect(s.effects.some((e) => e.status === 201)).toBe(true);
});
test("cache hits skip the database", () => {
  const s = fresh();
  build(s, 0, "API");
  build(s, 1, "Cache");
  start(s);
  s.reads.entries.A.expires = 8;
  s.reads.entries.B.expires = 8;
  s.timer = 20;
  s.traffic = [{ id: 0, type: "GET", distance: 210 }];
  step(s, 0.01);
  expect(s.db.hits).toBe(1);
  expect(s.db.queries).toHaveLength(0);
  expect(s.served).toBe(1);
});
test("in-flight read survives pause and reload", async ({ page }) => {
  await page.goto("./#arena");
  await place(page, 1, "API");
  await page.getByText("Iniciar onda").click();
  await advance(page, 50);
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await page.reload();
  await expect(page.locator(".db-tower small")).toHaveText("BD 1/1");
  await page.getByText("Retomar").click();
  await advance(page, 550);
  await page.getByLabel("Banco de dados nível 1").click();
  await expect(page.locator(".db-info")).toContainText("1Leituras");
});

function readScenario() {
  const s = fresh();
  s.coins = 1000;
  build(s, 0, "API");
  build(s, 1, "Cache");
  start(s);
  s.timer = 20;
  s.reads.entries.A.expires = 8;
  return s;
}
test("static files skip the DB and a balance never uses a product entry", () => {
  const s = readScenario();
  s.traffic = [
    { id: 0, type: "GET", resource: "file", distance: 210 },
    { id: 1, type: "GET", resource: "balance", distance: 210 },
  ];
  step(s, 0.01);
  expect(s.reads.files).toBe(1);
  expect(s.db.queries).toHaveLength(0);
  expect(s.blocks[0]?.cool).toBe(0.14);
  step(s, 0.15);
  expect(s.db.queries[0].resource).toBe("balance");
  step(s, 0.43);
  expect(s.reads.balances).toBe(1);
  expect(s.db.hits).toBe(0);
  expect(s.db.reads).toBe(1);
});
test("cache isolates products and expires eight seconds after fill", () => {
  const s = readScenario();
  s.traffic = [{ id: 0, type: "GET", resource: "B", distance: 210 }];
  step(s, 0.01);
  expect(s.db.queries[0].resource).toBe("B");
  step(s, 0.43);
  expect(cached(s, "B")).toBe(true);
  s.traffic = [{ id: 1, type: "GET", resource: "B", distance: 210 }];
  step(s, 0.01);
  expect(s.db.hits).toBe(1);
  for (let i = 0; i < 800; i++) step(s, 0.01);
  expect(cached(s, "B")).toBe(false);
  s.traffic = [{ id: 2, type: "GET", resource: "B", distance: 210 }];
  step(s, 0.01);
  expect(s.db.queries).toHaveLength(1);
});
test("two GETs wait separately from jobs, the second times out under overload", () => {
  const s = readScenario();
  build(s, 2, "API");
  build(s, 3, "API");
  build(s, 5, "Pedidos");
  s.db.queries.push({
    type: "POST",
    source: 5,
    remaining: 0.68,
    duration: 0.68,
  });
  s.traffic = [0, 1, 2].map((id) => ({
    type: "GET",
    resource: "balance",
    id,
    distance: 340,
  }));
  step(s, 0.01);
  expect(s.reads.pending).toHaveLength(2);
  expect(waiting(s)).toBe(0);
  expect(s.traffic).toHaveLength(1);
  const first = s.reads.pending[0].source;
  sell(s, first);
  expect(s.blocks[first]).toBeTruthy();
  for (let i = 0; i < 69; i++) step(s, 0.01);
  expect(s.db.queries[0].source).toBe(first);
  for (let i = 0; i < 33; i++) step(s, 0.01);
  expect(s.reads.timeouts).toBe(1);
  expect(s.errors).toBe(1);
  expect(s.effects.at(-1)?.status).toBe(503);
});
