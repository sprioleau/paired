import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { deckProblems, normalizeDeck } from "./deckRules";
import { deckFields } from "./schema";

const ownerId = v.string();
const GALLERY_LIMIT = 100;

/** What a browser sees of a deck: everything but the owner's id. */
function toPublic(deck: Doc<"decks">, viewer?: string) {
  const { ownerId: owner, ...rest } = deck;
  return { ...rest, isMine: viewer !== undefined && owner === viewer };
}

function check(deck: Parameters<typeof deckProblems>[0]) {
  const normalized = normalizeDeck(deck);
  const problems = deckProblems(normalized);
  if (problems.length > 0) throw new ConvexError(problems.join(" "));
  return normalized;
}

function checkOwner(id: string) {
  // Ids come from localStorage; keep them to a sane, opaque shape.
  if (!/^[\w-]{16,64}$/.test(id)) throw new ConvexError("Unknown device.");
}

/** Your decks first, then the ones other people shared. */
export const gallery = query({
  args: { ownerId },
  handler: async (ctx, args) => {
    const mine = await ctx.db
      .query("decks")
      .withIndex("by_owner", (q) => q.eq("ownerId", args.ownerId))
      .order("desc")
      .take(GALLERY_LIMIT);
    const shared = await ctx.db
      .query("decks")
      .withIndex("by_shared", (q) => q.eq("shared", true))
      .order("desc")
      .take(GALLERY_LIMIT);
    return {
      mine: mine.map((deck) => toPublic(deck, args.ownerId)),
      shared: shared
        .filter((deck) => deck.ownerId !== args.ownerId)
        .map((deck) => toPublic(deck, args.ownerId)),
    };
  },
});

/** Any deck can be played by its id, shared or not. */
export const get = query({
  args: { id: v.string(), ownerId: v.optional(ownerId) },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("decks", args.id);
    if (!id) return null;
    const deck = await ctx.db.get(id);
    return deck ? toPublic(deck, args.ownerId) : null;
  },
});

export const create = mutation({
  args: { ownerId, deck: v.object(deckFields) },
  handler: async (ctx, args): Promise<Id<"decks">> => {
    checkOwner(args.ownerId);
    const deck = check(args.deck);
    return ctx.db.insert("decks", { ...deck, ownerId: args.ownerId, updatedAt: Date.now() });
  },
});

export const update = mutation({
  args: { ownerId, id: v.id("decks"), deck: v.object(deckFields) },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.ownerId !== args.ownerId)
      throw new ConvexError("Only the device that made this deck can change it.");
    const deck = check(args.deck);
    await ctx.db.patch(args.id, { ...deck, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { ownerId, id: v.id("decks") },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.ownerId !== args.ownerId)
      throw new ConvexError("Only the device that made this deck can delete it.");
    await ctx.db.delete(args.id);
  },
});
