import DeckSelect from "@/components/DeckSelect";
import type { Gallery } from "@/data";
import { getOwnerId } from "@/server/owner";
import { getStore } from "@/server/store";

export default async function HomePage() {
  let gallery: Gallery = { mine: [], shared: [] };
  let status: "ready" | "error" = "ready";
  try {
    gallery = await getStore().gallery(await getOwnerId());
  } catch {
    status = "error";
  }
  return (
    <DeckSelect
      mine={gallery.mine}
      shared={gallery.shared}
      status={status}
    />
  );
}
