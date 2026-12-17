import { expect, test } from "@playwright/test";
import { cards, DECKS, imageUrlOf, readBoard, startDeck } from "./helpers";

test("lists every deck with its title and cover image", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Paired" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Select a deck!" })).toBeVisible();

  // Only the built-in decks: saved decks from other tests may be listed below them.
  const builtIn = page.getByRole("list", { name: "Paired decks" });
  const titles = builtIn.locator(".deck-select__title");
  await expect(titles).toHaveText(DECKS.map((d) => d.title));

  const covers = builtIn.locator(".deck-select__cover-image");
  for (const index of DECKS.keys()) {
    const cover = covers.nth(index);
    const name = await cover.getAttribute("data-name");
    expect(name).toBeTruthy();
    const url = await imageUrlOf(cover);
    // Old builds served /images/<deck>/<name>.gif, new ones /assets/<name>-<hash>.webp.
    expect(url).toMatch(new RegExp(`/${name}[-.]`));
  }
});

test("cover images load", async ({ page }) => {
  await page.goto("/");
  const covers = page
    .getByRole("list", { name: "Paired decks" })
    .locator(".deck-select__cover-image");
  await expect(covers).toHaveCount(DECKS.length);
  const urls = await Promise.all((await covers.all()).map((c) => imageUrlOf(c)));
  const loaded = await page.evaluate(
    (list) =>
      Promise.all(
        list.map(
          (src) =>
            new Promise<boolean>((resolve) => {
              const img = new Image();
              img.onload = () => resolve(img.naturalWidth > 0);
              img.onerror = () => resolve(false);
              img.src = src;
            }),
        ),
      ),
    urls,
  );
  expect(loaded).toEqual(urls.map(() => true));
});

for (const deck of DECKS) {
  test(`choosing ${deck.title} deals ${deck.size} pairs from that deck`, async ({ page }) => {
    await startDeck(page, deck.title);
    await expect(cards(page)).toHaveCount(deck.size * 2);
    const names = await readBoard(page);
    const counts = new Map<string, number>();
    for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
    expect(counts.size).toBe(deck.size);
    expect([...counts.values()].every((c) => c === 2)).toBe(true);

    const url = await imageUrlOf(cards(page).first());
    expect(url).toMatch(new RegExp(`/${names[0]}[-.]`));
  });
}

test("opening /play directly deals the default deck", async ({ page }) => {
  await page.goto("/play");
  await expect(cards(page)).toHaveCount(20);
  const names = await readBoard(page);
  expect(names).toContain("peppa");
  await expect(page.locator(".toolbar")).toBeVisible();
});

test("unknown routes render the header but no page content", async ({ page }) => {
  await page.goto("/does-not-exist");
  await expect(page.getByRole("heading", { name: "Paired" })).toBeVisible();
  await expect(page.locator(".deck-select")).toHaveCount(0);
  await expect(cards(page)).toHaveCount(0);
});

test("a deck picked further down the list opens the board at the top", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 560 });
  // Numbers 0-10 is the last deck, so clicking it scrolls the list.
  await startDeck(page, "Numbers 0-10");
  await expect(cards(page).first()).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole("button", { name: /hide matches/i })).toBeInViewport();
});

test("the card size picker resizes the board and is remembered", async ({ page }) => {
  await startDeck(page, "Fruits");
  const board = page.locator(".cards");
  await expect(board).toHaveAttribute("data-size", "large");
  const before = (await cards(page).first().boundingBox())?.width ?? 0;

  // Drag the handle all the way to the small end; it snaps to the first step.
  const slider = page.getByRole("slider", { name: "Card size" });
  const box = await slider.boundingBox();
  if (!box) throw new Error("no slider");
  await page.mouse.move(box.x + box.width - 10, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 12, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(board).toHaveAttribute("data-size", "small");
  await expect
    .poll(async () => (await cards(page).first().boundingBox())?.width ?? 0)
    .toBeLessThan(before);

  await page.reload();
  await expect(page.locator(".cards")).toHaveAttribute("data-size", "small");
  await expect(page.getByRole("slider", { name: "Card size" })).toHaveValue("0");
  await expect(page.getByRole("slider", { name: "Card size" })).toHaveAttribute(
    "aria-valuetext",
    "Small",
  );
});
