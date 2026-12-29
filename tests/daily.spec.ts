import { test, expect, type Page } from "@playwright/test";

async function answer(page: Page, correct: boolean) {
  const round = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ap:round")!),
  );
  const yes = round.questions[round.index].match === correct;
  await page
    .getByRole("button", {
      name: yes ? "Combinam" : "Não combinam",
      exact: true,
    })
    .click();
  await expect(page.locator(".ap-feedback")).toContainText(
    correct ? "Acertou!" : "Vale revisar.",
  );
  await page
    .getByRole("button", {
      name: round.index === 2 ? "Concluir desafio" : "Próxima decisão",
    })
    .click();
}

test("daily decisions resume, repeat errors and count each day only once", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-03T14:00:00Z"));
  await page.goto("./#painel");
  await page.getByText("Ajustar meta").click();
  await page.getByLabel("Quantos dias por semana?").selectOption("2");
  await page.getByLabel("Quando quer treinar?").selectOption("Depois do café");
  await page.getByText("Pronto", { exact: true }).click();
  await page.getByText("Começar desafio").click();
  await expect(page.locator(".ap-pair")).toBeVisible();
  const missed = await page.locator(".ap-pair div").first().innerText();
  await answer(page, false);
  await page.reload();
  await expect(page.getByText("Decisão 2 de 3")).toBeVisible();
  await answer(page, true);
  await answer(page, true);
  await expect(page.locator(".ap-done")).toContainText("2 de 3 acertos");
  await page.reload();
  await expect(page.locator(".ap-done")).toBeVisible();
  await page.getByText("Voltar ao painel").click();
  await expect(page.locator(".ap-week")).toContainText("1 de 2 dias");
  await expect(page.locator(".ap-week")).toContainText("Depois do café");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("ap:history")!).length,
    ),
  ).toBe(1);
  await page.clock.setFixedTime(new Date("2027-01-04T14:00:00Z"));
  await page.reload();
  await expect(page.locator(".ap-week")).toContainText("0 de 2 dias");
  await page.getByText("Começar desafio").click();
  await expect(page.locator(".ap-pair div").first()).toHaveText(missed);
  await expect(page.locator(".ap-sprint .ap-tag")).toContainText("Revisão");
  await answer(page, true);
  await answer(page, true);
  await answer(page, true);
  await page.getByText("Ver progresso").click();
  await expect(page.locator(".ap-awards")).toContainText("2/7");
});
test("daily practice is available offline and honors São Paulo midnight", async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-02T02:59:00Z"));
  await context.setOffline(true);
  const { pathToFileURL } = await import("node:url");
  const { resolve } = await import("node:path");
  await page.goto(
    pathToFileURL(resolve("portable/ArchPull.html")).href + "#desafio",
  );
  await expect(page.locator(".ap-pair")).toBeVisible();
  const date = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("ap:round")!).date);
  expect(await date()).toBe("2027-01-01");
  await page.clock.setFixedTime(new Date("2027-01-02T03:01:00Z"));
  await page.reload();
  await expect(page.locator(".ap-pair")).toBeVisible();
  expect(await date()).toBe("2027-01-02");
});
