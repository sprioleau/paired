import "server-only";
import { cookies } from "next/headers";

/**
 * There are no accounts. Each browser gets a random id in an httpOnly cookie
 * (set by proxy.ts on the first visit), and that id is what may edit the decks
 * the browser made. Page scripts can't read it.
 */
export const OWNER_COOKIE = "paired_owner";

export async function getOwnerId(): Promise<string> {
  const id = (await cookies()).get(OWNER_COOKIE)?.value;
  // proxy.ts sets it before any page or action runs; this only guards odd clients.
  return id && /^[\w-]{16,64}$/.test(id) ? id : "anonymous-visitor-0000";
}
