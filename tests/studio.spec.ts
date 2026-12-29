import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

test("interview keeps notes, answers and a diagram across reloads", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByText("Fazer diagnóstico").click();
  await page.getByText("Iniciar simulado").click();
  await page.getByText("Estimar capacidade").click();
  await expect(page.getByText("100 eventos/s", { exact: true })).toBeVisible();
  await page.getByLabel("Eventos por dia").fill("864000000");
  await expect(
    page.getByText("10.000 eventos/s", { exact: true }),
  ).toBeVisible();
  await page.getByText("Inserir nas notas").click();
  await page.locator(".ap-choice").nth(1).click();
  await page.getByText("Próxima", { exact: true }).click();
  await page.getByText("Desenhar solução").click();
  await page.getByRole("button", { name: "Cache", exact: true }).click();
  await page.getByText("Conectar", { exact: true }).click();
  await page.locator("g[aria-label=API]").click();
  await page.reload();
  await expect(page.locator(".ap-board line")).toHaveCount(3);
  const download = page.waitForEvent("download");
  await page.getByText("Exportar SVG").click();
  expect((await download).suggestedFilename()).toBe("pedidos.svg");
  await page.getByText("Retomar simulado").click();
  await expect(page.locator("textarea")).toHaveValue(/10.000 eventos/);
  for (const [index, answer] of [0, 1, 1].entries()) {
    await page.locator(".ap-choice").nth(answer).click();
    await page
      .getByText(index === 2 ? "Ver resultado" : "Próxima", { exact: true })
      .click();
  }
  await expect(page.getByText("3 de 4 decisões corretas")).toBeVisible();
  await page.getByText("Meu plano").click();
  await expect(
    page.locator(".ap-skill").filter({ hasText: "Contratos" }),
  ).toHaveText("Contratos0/1");
  await page.getByText("Rever", { exact: true }).click();
  await expect(page.getByText("3 de 4 decisões corretas")).toBeVisible();
});

test("library saves favorites and daily training works without a new theme", async ({
  page,
}) => {
  await page.goto("./#biblioteca");
  await page.getByLabel("Buscar tema").fill("kafka");
  await page.getByLabel("Favoritar Apache Kafka").click();
  await page.reload();
  await page.getByText("Favoritos").click();
  await expect(page.locator(".ap-lesson")).toHaveCount(1);
  await page.getByText("Apache Kafka", { exact: true }).click();
  await page.locator(".context-card-btn").click();
  await expect(page.locator(".info-card-btn")).toBeVisible();
  await page.goto("./#diario");
  await expect(page.locator(".cal-action button").first()).toBeEnabled();
});

test("pricing shows a contact dialog without initiating checkout", async ({
  page,
}) => {
  await page.goto("./#planos");
  for (const button of await page.getByText("Tenho interesse").all()) {
    await button.click();
    await expect(page.locator("dialog a")).toHaveAttribute("href", /^mailto:/);
    await page.getByLabel("Fechar").click();
  }
  await expect(page.locator(".ap-prices article")).toHaveCount(4);
});

test("portable file includes the theme library offline", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await page.goto(
    pathToFileURL(resolve("portable/ArchPull.html")).href + "#biblioteca",
  );
  await expect(page.locator(".ap-lesson")).toHaveCount(15);
  await page.getByText("Apache Kafka", { exact: true }).click();
  await expect(page.locator(".context-card-btn")).toBeVisible();
});
