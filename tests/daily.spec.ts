import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

test("only two modes and three illustrated decisions per day", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-02T02:59:00Z"));
  await page.goto("./");
  await expect(page.locator("main article")).toHaveCount(2);
  await page.getByText("Começar", { exact: true }).click();
  for (let i = 0; i < 3; i++) {
    await expect(page.locator(".steps")).toContainText(i + 1 + "/3");
    await expect(page.locator(".options svg.machine")).toHaveCount(3);
    await page.locator(".options button").first().click();
    await expect(page.locator(".valid")).toHaveCount(1);
    if (i === 0) {
      await page.reload();
      await expect(page.locator(".verdict")).toBeVisible();
    }
    await page.locator(".verdict button").click();
  }
  await expect(page.locator(".finish")).toBeVisible();
  await page.reload();
  await expect(page.locator(".finish")).toBeVisible();
  await expect(page.locator(".options")).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2027-01-02T03:00:00Z"));
  await page.reload();
  await expect(page.locator(".steps")).toHaveText("1/3");
  await expect(page.locator(".streak")).toHaveText("1 dia");
});
test("old completed round is still counted in portable mode", async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-03T12:00:00Z"));
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve("portable/ArchPull.html")).href);
  await page.evaluate(() =>
    localStorage.setItem(
      "ap:history",
      JSON.stringify([
        { id: "sprint", date: "2027-01-03", score: 2, total: 3 },
      ]),
    ),
  );
  await page.reload();
  await page.getByText("Concluído", { exact: true }).click();
  await expect(page.locator(".finish")).toContainText("2 de 3");
  await page.getByText("Voltar ao início").click();
  await page.getByText("Jogar").click();
  await expect(page.getByLabel(/Rota das requisições/)).toBeVisible();
  await page.getByRole("button", { name: "Manual do jogo" }).click();
  await expect(page.getByRole("dialog").locator("li")).toHaveCount(8);
  await page.getByRole("button", { name: "Fechar manual" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
