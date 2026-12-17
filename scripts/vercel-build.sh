#!/usr/bin/env bash
# Vercel's build command (see vercel.json).
#
# With CONVEX_DEPLOY_KEY set, `convex deploy` pushes the Convex functions to the
# deployment that key belongs to (production, or a fresh preview per branch),
# sets NEXT_PUBLIC_CONVEX_URL to it, then runs the Next.js build. Without the
# key the app still builds; decks are then kept in the server's memory only.
set -euo pipefail

if [[ -n "${CONVEX_DEPLOY_KEY:-}" ]]; then
  npx convex deploy --cmd "pnpm build" --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL
else
  echo "CONVEX_DEPLOY_KEY is not set: building without a database." >&2
  pnpm build
fi
