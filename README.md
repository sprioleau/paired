# Paired

🃏 Card Matching Game for Kids

Hosted on [Vercel](https://vercel.com). Every push to `main` deploys to production, and
every pull request gets its own preview deployment.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) with React 19, the React Compiler and TypeScript 7
- [Zustand 5](https://zustand.docs.pmnd.rs) for game state
- [Convex](https://convex.dev) for saved decks, and the [GIPHY API](https://developers.giphy.com) for card art in the deck builder
- Sass for styles
- A small hand-written service worker (`public/service-worker.js`) for fast repeat visits
- [Biome](https://biomejs.dev) for linting and formatting
- [Vitest](https://vitest.dev) for unit tests and [Playwright](https://playwright.dev) for end-to-end tests

## Getting started

Use Node 22 (see `.nvmrc`) and pnpm (pinned in `package.json`, `corepack enable` sets it up).

```sh
pnpm install
pnpm dev          # http://localhost:3000
```

Without a Convex deployment the app still runs: saved decks are kept in the server's memory
and the deck builder searches the built-in deck art instead of GIPHY. To work against a real
database, run `pnpm convex:dev` (it signs you in, creates a dev deployment and writes
`NEXT_PUBLIC_CONVEX_URL` to `.env.local`), then set the GIPHY key on that deployment:

```sh
npx convex env set GIPHY_API_KEY <your key>
```

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build to `.next/` |
| `pnpm start` | Serve the production build |
| `pnpm lint` / `pnpm format` | Check / fix with Biome |
| `pnpm typecheck` | Generate Next.js route types, then run `tsc --noEmit` |
| `pnpm test` | Run unit tests |
| `pnpm test:e2e` | Build, serve and run the Playwright suite (desktop and mobile) |

Set `E2E_BASE_URL` to run the Playwright suite against an app that is already running, such as an older build:

```sh
E2E_BASE_URL=http://localhost:5050 pnpm test:e2e
```

## Decks

### Saved decks and the gallery

Anyone can build a deck at `/decks/new`: 8 to 15 different GIFs or stickers from GIPHY
(rated G), a name, a card shape and whether to show it in the gallery. There are no
accounts. Each browser gets a random id in an httpOnly cookie (`src/proxy.ts`), and only
that browser can edit or delete the decks it made. Decks live in Convex (`convex/decks.ts`),
with the same rules checked in the browser and the database (`convex/deckRules.ts`).

On Vercel the build runs `convex deploy` first (`scripts/vercel-build.sh`), using the
`CONVEX_DEPLOY_KEY` environment variable: a production key for production and a preview
key for pull requests, so each preview gets its own empty database. `GIPHY_API_KEY` is
set in Convex, never in Vercel.

### Built-in decks

Each deck lives in `src/decks/<deck-id>.ts` and lists its cards. Every card is dealt twice.
Card art lives in `src/assets/decks/<deck-id>/` as WebP. Next.js fingerprints each file under
`/_next/static/media/`, which is served with `Cache-Control: immutable`.

To add art, convert the originals (GIF, PNG, JPEG or WebP; animation is kept):

```sh
node scripts/optimize-deck-images.ts ~/Downloads/my-deck my-deck
pnpm images:map   # regenerates src/decks/bundledImages.ts
```

### How images load

- `src/assets/imageCache.ts` loads each image URL once per page and keeps the decoded
  image, so every later use paints instantly with no request.
- Deck covers are cached when the deck list shows. A deck's cards start loading when a
  player hovers, focuses or picks it, and the board is dealt only once every face is
  decoded, so a card never flips to a blank face.
- The service worker keeps fingerprinted build files and art cache-first, and the sounds
  stale-while-revalidate.

Components only see a card's `image` URL, so a deck stored elsewhere (for example,
community decks in a database) can supply URLs from its own storage and get the same
preloading.
