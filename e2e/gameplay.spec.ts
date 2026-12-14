import { expect, type Page, test } from "@playwright/test";
import { card, cards, pairsOf, readBoard, score, startDeck } from "./helpers";

const FRUITS = "Fruits";

async function playAllPairs(page: Page) {
  const names = await readBoard(page);
  for (const [a, b] of pairsOf(names)) {
    await card(page, a).click();
    await card(page, b).click();
    await expect(card(page, b)).toHaveClass(/matched/);
    // The game clears the selection again ~1s after each turn, so a real player pauses here.
    await page.waitForTimeout(1100);
  }
  return names;
}

test.beforeEach(async ({ page }) => {
  await startDeck(page, FRUITS);
  await expect(cards(page)).toHaveCount(16);
});

test("a matching pair stays face up and scores 10 points", async ({ page }) => {
  const names = await readBoard(page);
  const [a, b] = pairsOf(names)[0];
  await expect(score(page)).toHaveText("0");

  await card(page, a).click();
  await expect(card(page, a)).toHaveClass(/selected/);
  await card(page, b).click();

  await expect(card(page, a)).toHaveClass(/matched/);
  await expect(card(page, b)).toHaveClass(/matched/);
  await expect(score(page)).toHaveText("10");
  await expect(page.locator(".card.selected")).toHaveCount(0);
});

test("a mismatched pair flips back after a moment and scores nothing", async ({ page }) => {
  const names = await readBoard(page);
  const b = names.findIndex((n) => n !== names[0]);

  await card(page, 0).click();
  await card(page, b).click();
  await expect(page.locator(".card.selected")).toHaveCount(2);

  // A third card can't be turned while two are face up.
  const c = names.findIndex((_, i) => i !== 0 && i !== b);
  await card(page, c).click({ force: true });
  await expect(card(page, c)).not.toHaveClass(/selected/);

  await expect(page.locator(".card.selected")).toHaveCount(0, { timeout: 3000 });
  await expect(page.locator(".card.matched")).toHaveCount(0);
  await expect(score(page)).toHaveText("0");
});

test("clicking the same card twice doesn't count as a match", async ({ page }) => {
  await readBoard(page);
  await card(page, 0).click();
  await card(page, 0).click({ force: true });
  await expect(page.locator(".card.selected")).toHaveCount(1);
  await expect(page.locator(".card.matched")).toHaveCount(0);
});

test("hide and show matches", async ({ page }) => {
  const names = await readBoard(page);
  const [a, b] = pairsOf(names)[0];
  await card(page, a).click();
  await card(page, b).click();
  await expect(card(page, a)).toHaveClass(/matched/);

  await page.getByRole("button", { name: /hide matches/i }).click();
  await expect(card(page, a)).toBeHidden();
  await expect(card(page, b)).toBeHidden();
  await expect(page.getByRole("button", { name: /show matches/i })).toBeVisible();

  await page.getByRole("button", { name: /show matches/i }).click();
  await expect(card(page, a)).toBeVisible();
});

test("reset game clears the score and deals again", async ({ page }) => {
  const names = await readBoard(page);
  const [a, b] = pairsOf(names)[0];
  await card(page, a).click();
  await card(page, b).click();
  await expect(score(page)).toHaveText("10");

  await page
    .locator(".toolbar")
    .getByRole("button", { name: /reset game/i })
    .click();
  await expect(score(page)).toHaveText("0");
  await expect(page.locator(".card.matched")).toHaveCount(0);
  await expect(cards(page)).toHaveCount(16);
});

test("sound button toggles background music label", async ({ page }) => {
  const button = page.locator(".toolbar button").last();
  await expect(button).toHaveText(/on/i);
  await button.click();
  await expect(button).toHaveText(/off/i);
  await button.click();
  await expect(button).toHaveText(/on/i);
});

test("select deck returns to the deck list", async ({ page }) => {
  await page
    .locator(".toolbar")
    .getByRole("button", { name: /select deck/i })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Select a deck!" })).toBeVisible();
});

test("finding every pair shows the win screen", async ({ page }) => {
  await playAllPairs(page);
  await expect(score(page)).toHaveText("80");
  const finished = page.locator(".game-finished");
  await expect(finished).toBeVisible();
  await expect(finished).toContainText("Great Job! You found all of the matches!");

  // The win screen covers the board: nothing from the board pokes through it.
  const covered = await page.evaluate(() =>
    [...document.querySelectorAll(".cards .card")].every((el) => {
      const r = el.getBoundingClientRect();
      const x = Math.min(Math.max(r.left + r.width / 2, 1), window.innerWidth - 1);
      const y = Math.min(Math.max(r.top + r.height / 2, 1), window.innerHeight - 1);
      return document.elementFromPoint(x, y)?.closest(".game-finished, .confetti") != null;
    }),
  );
  expect(covered).toBe(true);
  const backdrop = await finished.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(backdrop).toBe("rgb(255, 255, 255)");

  await finished.getByRole("button", { name: /reset game/i }).click();
  await expect(finished).toBeHidden();
  await expect(score(page)).toHaveText("0");
  await expect(page.locator(".card.matched")).toHaveCount(0);
});

test("from the win screen, select deck goes back to the deck list", async ({ page }) => {
  await playAllPairs(page);
  const finished = page.locator(".game-finished");
  await finished.getByRole("button", { name: /select deck/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(finished).toBeHidden();
});

test("cards can be played with the keyboard", async ({ page }) => {
  const names = await readBoard(page);
  const [a, b] = pairsOf(names)[0];
  await card(page, a).focus();
  await page.keyboard.press("Enter");
  await card(page, b).focus();
  await page.keyboard.press("Enter");
  await expect(card(page, b)).toHaveClass(/matched/);
});
