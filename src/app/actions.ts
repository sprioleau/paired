"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult, CardKind, DeckInput, SearchPage } from "@/data";
import { getOwnerId } from "@/server/owner";
import { getStore } from "@/server/store";

function message(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export async function searchImages(
  query: string,
  kind: CardKind,
  offset = 0,
): Promise<ActionResult<SearchPage>> {
  try {
    return { ok: true, value: await getStore().search(query, kind, offset) };
  } catch (error) {
    return { ok: false, error: message(error, "Search didn't work. Try again.") };
  }
}

/** Creates a deck, or updates it when `id` is given. Returns the deck's id. */
export async function saveDeck(id: string | null, deck: DeckInput): Promise<ActionResult<string>> {
  try {
    const ownerId = await getOwnerId();
    const store = getStore();
    let savedId = id;
    if (id) await store.update(ownerId, id, deck);
    else savedId = await store.create(ownerId, deck);
    revalidatePath("/");
    return { ok: true, value: savedId as string };
  } catch (error) {
    return { ok: false, error: message(error, "Saving didn't work. Try again.") };
  }
}

export async function deleteDeck(id: string): Promise<ActionResult> {
  try {
    await getStore().remove(await getOwnerId(), id);
    revalidatePath("/");
    return { ok: true, value: undefined };
  } catch (error) {
    return { ok: false, error: message(error, "Deleting didn't work. Try again.") };
  }
}
