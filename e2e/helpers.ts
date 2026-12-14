import { expect, type Locator, type Page } from "@playwright/test";

export const DECKS = [
  { id: "favorite-characters", title: "Zara's Favorite Characters", size: 10 },
  { id: "pokemon", title: "Zoe's Favorite Pokémon", size: 12 },
  { id: "sonic", title: "Alexis' Favorite Sonic Characters", size: 10 },
  { id: "emojis", title: "Emojis", size: 10 },
  { id: "paw-patrol", title: "Paw Patrol", size: 9 },
  { id: "fruits", title: "Fruits", size: 8 },
  { id: "disney", title: "Disney", size: 12 },
  { id: "numbers-zero-ten", title: "Numbers 0-10", size: 11 },
] as const;

export const cards = (page: Page) => page.locator(".cards .card");
export const card = (page: Page, index: number) => cards(page).nth(index);
export const score = (page: Page) => page.locator(".scoreboard__text span");

/** Reads the card names in board order once the board has settled after its shuffle. */
export async function readBoard(page: Page): Promise<string[]> {
  let previous = "";
  let names: string[] = [];
  await expect(async () => {
    names = await cards(page).evaluateAll((els) =>
      els.map((el) => el.querySelector("[data-name]")?.getAttribute("data-name") ?? ""),
    );
    const snapshot = names.join(",");
    const stable = snapshot === previous && names.length > 0;
    previous = snapshot;
    expect(stable).toBe(true);
  }).toPass({ intervals: [300, 300, 300, 500, 1000] });
  return names;
}

/** Returns the [first, second] board indexes of every pair. */
export function pairsOf(names: string[]): Array<[number, number]> {
  const seen = new Map<string, number>();
  const pairs: Array<[number, number]> = [];
  names.forEach((name, index) => {
    const first = seen.get(name);
    if (first === undefined) seen.set(name, index);
    else pairs.push([first, index]);
  });
  return pairs;
}

/** The image a card or deck cover shows, whether it is drawn with <img> or a CSS background. */
export async function imageUrlOf(locator: Locator): Promise<string> {
  return locator.evaluate((el) => {
    const img = el instanceof HTMLImageElement ? el : el.querySelector("img");
    if (img) return img.currentSrc || img.src;
    const target = el.matches("[data-name]") ? el : (el.querySelector("[data-name]") ?? el);
    const bg = getComputedStyle(target).backgroundImage;
    return bg.match(/url\("?(.*?)"?\)/)?.[1] ?? "";
  });
}

export async function startDeck(page: Page, title: string) {
  await page.goto("/");
  const deck = page.locator(".deck-select__deck", { hasText: title });
  await deck.locator(".deck-select__cover-image").click();
  await expect(page).toHaveURL(/\/play$/);
}
