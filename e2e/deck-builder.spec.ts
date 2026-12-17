import { expect, type Page, test } from "@playwright/test";
import { cards } from "./helpers";

// Without a database configured, the server keeps decks in memory and "search"
// looks through the built-in deck art, which is what these tests run against.

async function addCards(page: Page, count: number) {
  const results = page.locator(".builder__result:not(.added)");
  for (let i = 0; i < count; i++) await results.first().click();
}

async function createDeck(page: Page, title: string, { shared = true, shape = "Circle" } = {}) {
  await page.goto("/");
  await page.getByRole("link", { name: /create a deck/i }).click();
  await expect(page).toHaveURL(/\/decks\/new$/);
  await page.getByLabel("Deck name").fill(title);
  await page.getByText(shape, { exact: true }).click();
  if (!shared) await page.getByLabel(/show this deck in the gallery/i).uncheck();
  await addCards(page, 8);
  await page.getByRole("button", { name: "Save deck" }).click();
  await expect(page).toHaveURL(/\/$/);
}

test("a deck needs a name and at least 8 different cards", async ({ page }) => {
  await page.goto("/decks/new");
  await addCards(page, 3);
  await expect(page.locator(".builder__count")).toHaveText("3 of 8–15");
  await page.getByRole("button", { name: "Save deck" }).click();
  const problems = page.locator(".builder__problems");
  await expect(problems).toContainText("Give your deck a name.");
  await expect(problems).toContainText("Add 5 more cards.");
  await expect(page).toHaveURL(/\/decks\/new$/);
});

test("a deck stops at 15 cards, and cards can be removed again", async ({ page }) => {
  await page.goto("/decks/new");
  await addCards(page, 15);
  await expect(page.locator(".builder__count")).toHaveText("15 of 8–15");
  await expect(page.locator(".builder__result:not(.added)").first()).toBeDisabled();

  await page.locator(".builder__remove").first().click();
  await expect(page.locator(".builder__count")).toHaveText("14 of 8–15");
  // Clicking an added result takes it out too.
  await page.locator(".builder__result.added").first().click();
  await expect(page.locator(".builder__count")).toHaveText("13 of 8–15");
});

test("search narrows the results", async ({ page }) => {
  await page.goto("/decks/new");
  await page.getByLabel("Search GIPHY").fill("pikachu");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.locator(".builder__result")).toHaveCount(2);
});

test("a saved deck shows under Your decks and plays in its shape", async ({ page }) => {
  await createDeck(page, "Circle friends");
  const mine = page.getByRole("region", { name: "Your decks" });
  await expect(mine.getByRole("heading", { name: "Circle friends" })).toBeVisible();
  await expect(mine).toContainText("In the gallery");

  await mine.getByRole("button", { name: "Play Circle friends" }).click();
  await expect(page).toHaveURL(/\/play\/saved-/);
  await expect(cards(page)).toHaveCount(16);
  await expect(page.locator(".cards")).toHaveAttribute("data-shape", "circle");

  // The shape can be changed while playing.
  await page.getByRole("button", { name: /card shape: circle/i }).click();
  await expect(page.locator(".cards")).toHaveAttribute("data-shape", "square");

  // The link works on its own, e.g. after a reload or when sent to someone.
  await page.reload();
  await expect(cards(page)).toHaveCount(16);
});

test("your deck can be edited and deleted, but not by another browser", async ({
  page,
  browser,
}) => {
  await createDeck(page, "Edit me", { shape: "Square" });
  await page.getByRole("link", { name: "Edit Edit me" }).click();
  await expect(page.getByLabel("Deck name")).toHaveValue("Edit me");
  await expect(page.locator(".builder__count")).toHaveText("8 of 8–15");
  const editUrl = page.url();

  await page.getByLabel("Deck name").fill("Edited");
  await page.getByRole("button", { name: "Save deck" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Play Edited" })).toBeVisible();

  // Someone else sees the shared deck in the gallery but can't edit it.
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto("/");
  const gallery = otherPage.getByRole("region", { name: "Gallery" });
  await expect(gallery.getByRole("button", { name: "Play Edited" })).toBeVisible();
  await expect(otherPage.getByRole("link", { name: "Edit Edited" })).toHaveCount(0);
  await otherPage.goto(editUrl);
  await expect(
    otherPage.getByText("Only the device that made this deck can edit it."),
  ).toBeVisible();
  await other.close();

  await page.goto(editUrl);
  await page.getByRole("button", { name: "Delete deck" }).click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Play Edited" })).toHaveCount(0);
});

test("a deck kept on this device stays out of other people's gallery", async ({
  page,
  browser,
}) => {
  await createDeck(page, "Just mine", { shared: false });
  await expect(page.getByRole("region", { name: "Your decks" })).toContainText(
    "Only on this device",
  );
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto("/");
  await expect(otherPage.getByRole("button", { name: "Play Just mine" })).toHaveCount(0);
  await other.close();
});
