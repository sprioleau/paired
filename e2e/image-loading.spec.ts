import { expect, test } from "@playwright/test";
import { card, cards, imageUrlOf, pairsOf, readBoard, startDeck } from "./helpers";

// These check the image-loading fix, so they only describe the current build.

test("every card face and the card back are decoded before the board is dealt", async ({
  page,
  context,
}) => {
  await page.goto("/");
  // A slow phone connection, so the board would appear before the art finishes loading.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 100,
    downloadThroughput: (4 * 1024 * 1024) / 8,
    uploadThroughput: (1024 * 1024) / 8,
  });
  // Note whether the card back was already decoded at the moment the board first appears.
  await page.evaluate(() => {
    const w = window as unknown as { backReadyOnDeal?: boolean };
    const observer = new MutationObserver(() => {
      const back = document.querySelector(".card__back");
      if (!back) return;
      observer.disconnect();
      const src = getComputedStyle(back).backgroundImage.match(/url\("?(.*?)"?\)/)?.[1] ?? "";
      const img = new Image();
      img.src = src;
      w.backReadyOnDeal = src.includes("card-back") && img.complete && img.naturalWidth > 0;
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
  await page
    .locator(".deck-select__deck", { hasText: "Alexis' Favorite Sonic Characters" })
    .locator(".deck-select__cover-image")
    .click();
  await expect(cards(page)).toHaveCount(20, { timeout: 30_000 });
  const faces = await Promise.all((await cards(page).all()).map((c) => imageUrlOf(c)));
  expect(
    await page.evaluate(() => (window as unknown as { backReadyOnDeal?: boolean }).backReadyOnDeal),
  ).toBe(true);
  const urls = faces;

  // An image already in the page's memory cache is complete the moment its src is set.
  const complete = await page.evaluate(
    (list) =>
      list.map((src) => {
        const img = new Image();
        img.src = src;
        return img.complete && img.naturalWidth > 0;
      }),
    urls,
  );
  expect(complete).toEqual(urls.map(() => true));
});

test("card art is downloaded once per visit, however much the board is reshuffled", async ({
  page,
}) => {
  await startDeck(page, "Fruits");
  const names = await readBoard(page);
  const [a, b] = pairsOf(names)[0];
  await card(page, a).click();
  await card(page, b).click();
  await expect(card(page, b)).toHaveClass(/matched/);

  const reset = page.locator(".toolbar").getByRole("button", { name: /reset game/i });
  for (let i = 0; i < 3; i++) {
    await reset.click();
    await page.waitForTimeout(700);
  }
  await page
    .locator(".toolbar")
    .getByRole("button", { name: /select deck/i })
    .click();
  // Same deck again, without reloading the page.
  await page
    .locator(".deck-select__deck", { hasText: "Fruits" })
    .locator(".deck-select__cover-image")
    .click();
  await expect(page).toHaveURL(/\/play$/);
  await readBoard(page);

  // Resource Timing lists every image fetch; a transferSize above 0 means bytes
  // came over the network rather than from a cache.
  const downloads = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter((e) => /\/(assets|images|_next\/static\/media)\/.+\.(webp|gif|png)$/.test(e.name))
      .filter((e) => (e as PerformanceResourceTiming).transferSize > 0)
      .map((e) => new URL(e.name).pathname),
  );
  expect(downloads.length).toBeGreaterThan(0);
  const repeated = downloads.filter((path, i) => downloads.indexOf(path) !== i);
  expect(repeated).toEqual([]);
});

test("card art comes from fingerprinted, immutable URLs", async ({ page, request }) => {
  await startDeck(page, "Fruits");
  const url = await imageUrlOf(cards(page).first());
  expect(url).toMatch(/\/_next\/static\/media\/.+\.[\w-]{8,}\.webp$/);
  const response = await request.get(url);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/webp");
  expect(response.headers()["cache-control"]).toContain("immutable");
});
