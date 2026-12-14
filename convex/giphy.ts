import { ConvexError, v } from "convex/values";
import { action } from "./_generated/server";

const PAGE_SIZE = 24;

/** The parts of a GIPHY result the builder needs. */
export interface GiphyResult {
  giphyId: string;
  title: string;
  kind: "gif" | "sticker";
  /** Card-sized (200px wide) WebP, falling back to the GIF. */
  image: string;
  width: number;
  height: number;
}

interface Rendition {
  url?: string;
  webp?: string;
  width?: string;
  height?: string;
}

interface GiphyItem {
  id: string;
  title?: string;
  images?: Record<string, Rendition | undefined>;
}

export function toResult(item: GiphyItem, kind: "gif" | "sticker"): GiphyResult | null {
  const rendition = item.images?.fixed_width ?? item.images?.fixed_height;
  const image = rendition?.webp ?? rendition?.url;
  if (!image) return null;
  return {
    giphyId: item.id,
    title: item.title ?? "",
    kind,
    image,
    width: Number(rendition?.width ?? 200),
    height: Number(rendition?.height ?? 200),
  };
}

/**
 * Searches GIPHY's GIFs or stickers, or lists what's trending when the search
 * is empty. Everything is rated G, GIPHY's setting for content that suits all
 * ages. The API key stays on the server.
 */
export const search = action({
  args: {
    query: v.string(),
    kind: v.union(v.literal("gif"), v.literal("sticker")),
    offset: v.optional(v.number()),
  },
  handler: async (_ctx, args) => {
    const apiKey = process.env.GIPHY_API_KEY;
    if (!apiKey) throw new ConvexError("GIPHY isn't set up yet.");

    const query = args.query.trim().slice(0, 50);
    const type = args.kind === "sticker" ? "stickers" : "gifs";
    const endpoint = query ? "search" : "trending";
    const params = new URLSearchParams({
      api_key: apiKey,
      limit: String(PAGE_SIZE),
      offset: String(Math.max(0, Math.min(args.offset ?? 0, 4999))),
      rating: "g",
      bundle: "messaging_non_clips",
    });
    if (query) {
      params.set("q", query);
      params.set("lang", "en");
    }

    const response = await fetch(`https://api.giphy.com/v1/${type}/${endpoint}?${params}`);
    if (!response.ok) throw new ConvexError(`GIPHY search failed (${response.status}).`);
    const body = (await response.json()) as {
      data: GiphyItem[];
      pagination?: { offset: number; count: number; total_count: number };
    };

    const results = body.data
      .map((item) => toResult(item, args.kind))
      .filter((result): result is GiphyResult => result !== null);
    const page = body.pagination;
    const nextOffset =
      page && page.offset + page.count < Math.min(page.total_count, 5000) && page.count > 0
        ? page.offset + page.count
        : null;
    return { results, nextOffset };
  },
});
