import { convexTest } from "convex-test";
import { describe, expect, it, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

// convex-test loads the functions from this map (what import.meta.glob would build).
const modules = {
  "./_generated/api.js": () => import("./_generated/api.js"),
  "./_generated/server.js": () => import("./_generated/server.js"),
  "./schema.ts": () => import("./schema"),
  "./deckRules.ts": () => import("./deckRules"),
  "./decks.ts": () => import("./decks"),
  "./giphy.ts": () => import("./giphy"),
};

const OWNER = "owner-aaaaaaaaaaaaaaaa";
const OTHER = "owner-bbbbbbbbbbbbbbbb";

function makeDeck(count = 8, overrides = {}) {
  return {
    title: "  Dinosaurs  ",
    shape: "rounded" as const,
    coverIndex: 0,
    shared: false,
    cards: Array.from({ length: count }, (_, i) => ({
      giphyId: `id${i}`,
      kind: "gif" as const,
      title: `Dino ${i}`,
      image: `https://media${i % 5}.giphy.com/media/id${i}/200w.webp`,
    })),
    ...overrides,
  };
}

describe("decks", () => {
  it("saves a deck, trims its name and shows it only to its owner until shared", async () => {
    const t = convexTest(schema, modules);
    const id = await t.mutation(api.decks.create, { ownerId: OWNER, deck: makeDeck() });

    const mine = await t.query(api.decks.gallery, { ownerId: OWNER });
    expect(mine.mine).toHaveLength(1);
    expect(mine.mine[0]).toMatchObject({ title: "Dinosaurs", isMine: true });
    expect(mine.mine[0]).not.toHaveProperty("ownerId");

    expect((await t.query(api.decks.gallery, { ownerId: OTHER })).shared).toHaveLength(0);

    await t.mutation(api.decks.update, { ownerId: OWNER, id, deck: makeDeck(8, { shared: true }) });
    const theirs = await t.query(api.decks.gallery, { ownerId: OTHER });
    expect(theirs.shared).toHaveLength(1);
    expect(theirs.shared[0].isMine).toBe(false);
    expect(theirs.mine).toHaveLength(0);
  });

  it("refuses decks with too few, too many or repeated cards, or images from elsewhere", async () => {
    const t = convexTest(schema, modules);
    await expect(
      t.mutation(api.decks.create, { ownerId: OWNER, deck: makeDeck(7) }),
    ).rejects.toThrow(/at least 8/);
    await expect(
      t.mutation(api.decks.create, { ownerId: OWNER, deck: makeDeck(16) }),
    ).rejects.toThrow(/up to 15/);
    const repeated = makeDeck(8);
    repeated.cards[1] = { ...repeated.cards[0] };
    await expect(t.mutation(api.decks.create, { ownerId: OWNER, deck: repeated })).rejects.toThrow(
      /different image/,
    );
    const elsewhere = makeDeck(8);
    elsewhere.cards[0] = { ...elsewhere.cards[0], image: "https://example.com/cat.gif" };
    await expect(t.mutation(api.decks.create, { ownerId: OWNER, deck: elsewhere })).rejects.toThrow(
      /only use images from GIPHY/,
    );
    await expect(
      t.mutation(api.decks.create, { ownerId: OWNER, deck: makeDeck(15) }),
    ).resolves.toBeTruthy();
  });

  it("only lets the owner edit or delete a deck", async () => {
    const t = convexTest(schema, modules);
    const id = await t.mutation(api.decks.create, { ownerId: OWNER, deck: makeDeck() });
    await expect(
      t.mutation(api.decks.update, { ownerId: OTHER, id, deck: makeDeck() }),
    ).rejects.toThrow(/Only the device/);
    await expect(t.mutation(api.decks.remove, { ownerId: OTHER, id })).rejects.toThrow(
      /Only the device/,
    );
    await t.mutation(api.decks.remove, { ownerId: OWNER, id });
    expect(await t.query(api.decks.get, { id })).toBeNull();
  });

  it("returns any deck by id, and null for an unknown id", async () => {
    const t = convexTest(schema, modules);
    const id = await t.mutation(api.decks.create, { ownerId: OWNER, deck: makeDeck() });
    expect(await t.query(api.decks.get, { id, ownerId: OTHER })).toMatchObject({ isMine: false });
    expect(await t.query(api.decks.get, { id: "not-an-id" })).toBeNull();
  });
});

describe("giphy.search", () => {
  it("asks GIPHY for G-rated stickers and keeps the card-sized WebP", async () => {
    vi.stubEnv("GIPHY_API_KEY", "test-key");
    const fetchMock = vi.fn(async (_url: string) =>
      Response.json({
        data: [
          {
            id: "abc",
            title: "Happy dog",
            images: {
              fixed_width: {
                url: "https://media1.giphy.com/media/abc/200w.gif",
                webp: "https://media1.giphy.com/media/abc/200w.webp",
                width: "200",
                height: "150",
              },
            },
          },
          { id: "no-images" },
        ],
        pagination: { offset: 0, count: 2, total_count: 40 },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const t = convexTest(schema, modules);

    const page = await t.action(api.giphy.search, { query: "dog", kind: "sticker" });

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe("/v1/stickers/search");
    expect(url.searchParams.get("rating")).toBe("g");
    expect(url.searchParams.get("q")).toBe("dog");
    expect(page.results).toEqual([
      {
        giphyId: "abc",
        title: "Happy dog",
        kind: "sticker",
        image: "https://media1.giphy.com/media/abc/200w.webp",
        width: 200,
        height: 150,
      },
    ]);
    expect(page.nextOffset).toBe(2);
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("shows trending GIFs when the search is empty", async () => {
    vi.stubEnv("GIPHY_API_KEY", "test-key");
    const fetchMock = vi.fn(async (_url: string) => Response.json({ data: [] }));
    vi.stubGlobal("fetch", fetchMock);
    const t = convexTest(schema, modules);
    const page = await t.action(api.giphy.search, { query: "  ", kind: "gif" });
    expect(new URL(fetchMock.mock.calls[0][0]).pathname).toBe("/v1/gifs/trending");
    expect(page).toEqual({ results: [], nextOffset: null });
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
});
