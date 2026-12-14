import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const cardShape = v.union(
  v.literal("leaf"),
  v.literal("rounded"),
  v.literal("circle"),
  v.literal("square"),
);

export const deckCard = v.object({
  giphyId: v.string(),
  kind: v.union(v.literal("gif"), v.literal("sticker")),
  title: v.string(),
  image: v.string(),
});

export const deckFields = {
  title: v.string(),
  shape: cardShape,
  coverIndex: v.number(),
  shared: v.boolean(),
  cards: v.array(deckCard),
};

export default defineSchema({
  decks: defineTable({
    ...deckFields,
    /**
     * The anonymous id the creating browser keeps in localStorage. There are no
     * accounts, so this is what lets that browser edit the deck. It is never
     * sent back to other browsers.
     */
    ownerId: v.string(),
    updatedAt: v.number(),
  })
    .index("by_owner", ["ownerId", "updatedAt"])
    .index("by_shared", ["shared", "updatedAt"]),
});
