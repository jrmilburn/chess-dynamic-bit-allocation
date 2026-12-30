import { test, expect, type Page } from "@playwright/test";
import { encode } from "../lib/chess/encoder";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function open(page: Page) {
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
}
async function snapshot(page: Page, name: string) {
  if (!process.env.CAPTURE) return;
  await page.screenshot({
    path: ".impeccable/review/" + name + ".png",
    animations: "disabled",
    fullPage: true,
  });
}

test("export before playback finishes, decode in a clean context", async ({
  page,
  browser,
}) => {
  await open(page);
  await page.getByLabel("Message").fill("All good!");
  await page.locator(".primary").click();
  const save = page.waitForEvent("download");
  await button(page, "Download PGN").click();
  const file = await save;
  await expect(page.locator(".summary")).toBeEmpty();
  await button(page, "Pause").click();
  const clean = await browser.newPage();
  await open(clean);
  await clean.locator(".switch button").last().click();
  await clean.locator("input[type=file]").setInputFiles(await file.path());
  await clean.locator(".primary").click();
  await expect(clean.locator(".decoded")).toBeEmpty();
  await expect(clean.locator(".decoded")).toHaveText("A", { timeout: 4500 });
  await clean.getByLabel("Playback speed").selectOption("Infinity");
  await expect(clean.locator(".decoded")).toHaveText("All good!");
  await expect(clean.locator(".summary")).toHaveText("9 bytes · 17 turns");
  await clean.close();
});

test("multiple files can be reordered", async ({ page }) => {
  await open(page);
  await page.locator(".switch button").last().click();
  const msg = "\0".repeat(7) + "XYZ";
  const list = encode(msg).games.map(({ pgn }, i) => ({
    name: i + ".pgn",
    mimeType: "text/plain",
    buffer: Buffer.from(pgn),
  }));
  await page.locator("input[type=file]").setInputFiles(list.reverse());
  await button(page, "Move file 2 up").click();
  await page.getByLabel("Playback speed").selectOption("Infinity");
  await page.locator(".primary").click();
  await expect(page.locator(".decoded")).toHaveText(msg);
});

test("typing, controls, screenshots and presentation layouts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await snapshot(page, "desktop");
  await page.getByLabel("Message").pressSequentially("p 1234 r");
  await expect(page.getByLabel("Message")).toHaveValue("p 1234 r");
  await page.getByLabel("Message").fill("All good!");
  await page.getByLabel("Playback speed").selectOption("Infinity");
  await page.locator(".primary").click();
  await expect(page.locator(".summary")).toHaveText("9 bytes · 17 turns");
  await snapshot(page, "result");
  await page.setViewportSize({ width: 1280, height: 720 });
  const shortHeight = await page.evaluate(() => document.body.scrollHeight);
  await button(page, "Restart").click();
  await button(page, "Next turn").click();
  await expect(page.locator(".notation")).toContainText("e4");
  await button(page, "Clear").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Message").blur();
  await snapshot(page, "mobile");
  await page.keyboard.press("p");
  await expect(page.locator(".opening-count strong")).toHaveText("20");
  await snapshot(page, "openings");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".opening-count strong")).toHaveText("16");
  await page.keyboard.press("2");
  await expect(page.locator(".mapping>div")).toHaveCount(16);
  await snapshot(page, "mapping");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".lit")).toContainText(encode("Joe").turns[1].san);
  await page.keyboard.press("3");
  await page.keyboard.press("Space");
  await expect(page.locator(".letter-bits")).toHaveText("01000001");
  await expect(
    page.locator('.stage [data-square="e4"] [data-piece="wP"]'),
  ).toHaveCount(1);
  await page.waitForTimeout(650);
  await snapshot(page, "letter");
  await expect(
    page.locator('.stage [data-square="h6"] [data-piece="bN"]'),
  ).toHaveCount(1);
  await page.setViewportSize({ width: 900, height: 900 });
  await page.keyboard.press("4");
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator(".formula")).toContainText("5");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".formula")).toContainText("35");
  await snapshot(page, "capacity");
  await page.keyboard.press("Escape");
  await expect(page.locator(".stage")).toHaveCount(0);
  expect(shortHeight).toBeLessThanOrEqual(720);
});

test("pasted notation, invalid moves and drag-and-drop", async ({ page }) => {
  await open(page);
  await page.locator(".switch button").last().click();
  await page.getByLabel("Playback speed").selectOption("Infinity");
  await page.getByLabel("PGN", { exact: true }).fill("1. a3 h5 *");
  await page.locator(".primary").click();
  await expect(
    page.getByRole("alert").filter({ hasText: "outside" }),
  ).toBeVisible();
  await page
    .getByLabel("PGN", { exact: true })
    .fill("1. e4 {[%clk 0:01]} Nh6 *");
  await page.locator(".primary").click();
  await expect(page.locator(".decoded")).toHaveText("A");
  await button(page, "Clear").click();
  const dataTransfer = await page.evaluateHandle((pgn) => {
    const data = new DataTransfer();
    data.items.add(new File([pgn], "unrelated-name.pgn"));
    return data;
  }, encode("♟️").games[0].pgn);
  await page.locator(".editor").dispatchEvent("drop", { dataTransfer });
  await page.locator(".primary").click();
  await expect(page.locator(".decoded")).toHaveText("♟️");
});
