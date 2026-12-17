import { type NextRequest, NextResponse } from "next/server";

const OWNER_COOKIE = "paired_owner";
const TWO_YEARS = 60 * 60 * 24 * 365 * 2;

/**
 * Gives each browser an anonymous id the first time it visits (see
 * src/server/owner.ts). Set here so pages and server actions can rely on it.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(OWNER_COOKIE)) return NextResponse.next();

  const id = crypto.randomUUID();
  // Make it visible to this same request too, so the first page render already knows it.
  request.cookies.set(OWNER_COOKIE, id);
  const response = NextResponse.next({ request });
  response.cookies.set(OWNER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: TWO_YEARS,
    path: "/",
  });
  return response;
}

export const config = {
  // Pages and server actions only, not static files.
  matcher: ["/((?!_next/|sounds/|favicon|logo|manifest|robots|service-worker).*)"],
};
