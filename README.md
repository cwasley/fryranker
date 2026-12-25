# FryRanker

The definitive fast food fry (and sauce) rankings, decided one head-to-head vote at a time. Live at [fryranker.com](https://fryranker.com).

## Stack

- Next.js 16 App Router, React 19, TypeScript, plain CSS (`app/globals.css`)
- Neon Postgres through `@neondatabase/serverless`
- Vercel hosting, Web Analytics and Speed Insights (both cookieless)

## Getting started

```bash
yarn
vercel env pull .env.local   # TEST_DATABASE_URL and friends
yarn dev
```

There are two databases, both branches of one Neon project:

- **Production** (`main` branch, `DATABASE_URL`): used only when `VERCEL_ENV` is `production`.
- **Test** (`preview` branch, `TEST_DATABASE_URL`): used by preview deploys and `yarn dev`. It started as a copy of production and drifts from it. To refresh it, use "Reset from parent" on the `preview` branch in the Neon console.

Outside production the app reads only `TEST_DATABASE_URL` and fails if it's missing, so testing can't reach the real votes. Without Vercel access, ask Collin for the test connection string and put it in `.env.local` as `TEST_DATABASE_URL`.

[preview.fryranker.com](https://preview.fryranker.com) shows the latest push to the `preview` git branch. Other branches get their own `*.vercel.app` preview links.

## Scripts

| Command              | What it does                                                                            |
| -------------------- | --------------------------------------------------------------------------------------- |
| `yarn dev`           | Dev server                                                                              |
| `yarn build`         | Sets up this environment's database (see below), then the production build              |
| `yarn lint`          | ESLint                                                                                  |
| `yarn typecheck`     | Route types plus `tsc`                                                                  |
| `yarn format`        | Prettier                                                                                |
| `yarn db:setup`      | Creates any missing tables and adds rows for new items in the test database. Idempotent |
| `yarn db:setup:prod` | The same against the production database                                                |
| `yarn live-check`    | Checks the live site (see Monitoring). `--quick` skips the database                     |

Every Vercel build runs `scripts/setup-db.ts` first. It picks the database by `VERCEL_ENV`, like the app, so preview builds set up the test database and production builds set up production. Adding an item is just a data entry: the next deploy adds its row.

`lib/schema.ts` holds the schema. Every category's scores live in one `items` table, keyed by category and id. Setup drops the old per-category `fries` and `sauces` tables, so don't reuse those names.

## How it works

- **Items** live in `lib/data/fries.ts`, `lib/data/sauces.ts`, `lib/data/burgers.ts` and `lib/data/nuggets.ts`. `lib/categories.ts` describes each category (table, URLs, copy, taste-profile thresholds).
- **New categories** can be tested on preview first: set the category's entry in `live` (`lib/categories.ts`) to `process.env.VERCEL_ENV !== 'production'`. In production its pages, share links, preview images and vote route then 404, and it's left out of the header, sitemap and My Fries. Setup still adds its rows to `items`, which nothing reads until it's live.
- **Scores** live in one `items` table keyed by `(category, id)`, with a `source` column (`chain` or `local`) ready for local spots. New categories don't need a table of their own.
- **Votes** go to `POST /api/vote` (fries), `POST /api/sauces/vote`, `POST /api/burgers/vote` or `POST /api/nuggets/vote`. One transaction logs the vote, updates both Elo scores in `items`, and bumps the pair's head-to-head record in `matchups`. Each visitor (IP plus browser) is limited to 30 votes a minute, and each IP address to 120 (`RATE_LIMIT_PER_MINUTE`, `RATE_LIMIT_PER_IP_PER_MINUTE`). Vercel BotID (basic level, free on Hobby) checks every vote invisibly: `instrumentation-client.ts` protects `/api/vote` and `/api/*/vote` only, and `recordVote` in `lib/vote.ts` answers 403 before touching the database when the request is judged automated, which the ranker shows as an unsaved pick. A new category's vote route must match those paths and call `recordVote`. In `next dev` the check always passes. On Vercel, previews and production both run it, so `curl` and other tools outside the site are refused there; vote from the site in a browser.
- **Pages** are statically rendered and refreshed in the background (ISR):
  - `/`, `/sauces`, `/burgers` and `/nuggets` (hidden in production until launch): the ranker and global standings
  - `/fries/<slug>`, `/sauces/<slug>`, `/burgers/<slug>`, `/nuggets/<slug>`: one page per item with its rank and head-to-head odds
  - `/fries/<a>/vs/<b>`: matchup pages, rendered on first visit. They stay `noindex` until a pair has 10 direct votes, and links to them carry `rel="nofollow"` until then. The hand-picked rivalries in `lib/rivalries.ts` (McDonald's vs Five Guys, Big Mac vs Whopper…) are indexed from the start, listed under "The big matchups" on their board and in the sitemap; their split still comes from the rankings until they have 10 direct votes
  - `/top/<category>/<ids>`: the share link for someone's personal top 5 (`noindex`)
  - `/how-it-works`: how points and percentages are worked out
- **Cached reads**: scores, head-to-head records, weekly movement and merch counts are read through Next's data cache (`lib/data-cache.ts`), so every page shares one copy instead of querying Neon each time it re-renders. The copy lasts up to an hour; a vote marks it stale at most once every 30 minutes (a merch tap marks the merch counts stale each time), so the next page view picks it up. This keeps crawlers walking the matchup pages from using up Neon's monthly compute, which took the site down on Nov 30, 2026. Matchup pages, their preview images and the sitemap read a separate daily copy that votes don't touch, and pages rebuild at most hourly (matchups daily): every rebuild and refresh is a cache write, and the Hobby plan pauses the site past 200,000 a month.
- **Rounds**: picks come 10 at a time. Each pick shows how the crowd sees that matchup (`lib/reveal.ts`: the pair's own split once it has 10 direct votes, the rankings' prediction before that), and each round ends in a receipt with the visitor's top 5 and a share link.
- **Local spots** live in `lib/data/local/` with a `city` (from `lib/cities.ts`) and a `place`. The national board stays chains only; `/fries/in/<city>` ranks the chains plus that city's spots on the same points scale, and every matchup there includes a local. "Never had X" skips a pair without voting and is remembered on the device. The home page links visitors to their city board when Vercel's IP location puts them inside its radius (`/api/where`; nothing is stored).
- **Suggested spots**: the city board's "Suggest a spot" form posts to `/api/suggest` (5 an hour per IP, with a honeypot field for bots) and lands in `spot_suggestions` as pending. Nothing is published automatically: `yarn spots:prod` lists what's waiting, grouped by name with counts, and a spot goes live once it's added to `lib/data/local/` (then `yarn spots:prod --added <ids>`). With `FOURSQUARE_API_KEY` set (a Foursquare Places service key), the form searches real restaurants through `/api/places` instead of free text.
- **Review page**: `/admin/spots` (not linked, kept out of search) lists suggested spots to approve or reject, plus merch interest. It needs an `ADMIN_PASSWORD` environment variable in Vercel (Preview and Production); until then it says it isn't set up. Approved spots are copied as a list and added to `lib/data/local/` by hand, then marked added (`yarn spots:prod --added <ids>`).
- **Environment variables**: `DATABASE_URL` (production), `TEST_DATABASE_URL` (previews and local), and optional `ADMIN_PASSWORD` (review page), `FOURSQUARE_API_KEY` (place search in the suggest form), `RATE_LIMIT_SALT`, `HEALTH_CHECK_TOKEN` (the live check's key to `/api/health`). Secrets live in Vercel and `.env.local` only, never in the repo.
- **Taste profiles** stay in the visitor's `localStorage` and never reach the server.
- **Link previews** are generated per page (`opengraph-image.tsx`) from `lib/og.tsx`.

## Monitoring

`.github/workflows/live-check.yml` runs `scripts/live-check.mts` on GitHub Actions. No other service is involved.

- **Hourly (quick)**: the home page, sauces board, a fry page, a sauce page, a matchup, the LA board and a share page load with their content; the preview image each one advertises is a real image; the sitemap loads. Pages come from cache, so this barely touches the database.
- **Burgers and nuggets**: when the home page's header links to `/burgers` or `/nuggets`, that board and one of its item pages get the same check. While a board is hidden, the check instead expects its page to 404, so a production run passes and a leak fails.
- **Every 3 hours (full)**: also `GET /api/health`, which fails if Neon doesn't answer and reports the busiest hour of votes in the last 4. More than 300 votes in an hour fails as likely spam (real traffic peaked at 40 in Nov 2026). The endpoint wakes Neon, which is why it runs less often, and it answers only `Authorization: Bearer $HEALTH_CHECK_TOKEN`; anyone else gets a 404 before any query. Keep it that way, or calling it in a loop would spend the month's compute.
- **Alerts**: a failure opens a GitHub issue assigned to the repo owner (label `uptime` or `live-check`), so GitHub emails it. A failing hourly check doesn't comment again, so an outage sends one email; the next passing check of the same kind closes the issue.
- **Vote bots**: refused votes show in the Vercel dashboard under Firewall, traffic filtered to BotID. They never reach the database, so the vote-rate alert above only counts votes that passed.
- `HEALTH_CHECK_TOKEN` must match in Vercel (Production and Preview) and in the repo's Actions secrets.
- To check a preview: run the workflow by hand with `site` set (for example `https://preview.fryranker.com`); it reports in the run summary and opens no issue. Locally: `SITE_URL=… HEALTH_CHECK_TOKEN=… yarn live-check`.
- GitHub starts scheduled runs late, sometimes by hours, and turns schedules off after 60 days without a commit to the repo.
- **SEO**: `sitemap.ts` and `robots.ts` build from the data. Every page sets a canonical URL on `fryranker.com`, and the pages carry JSON-LD (WebSite, ItemList, BreadcrumbList, FAQPage). `robots.ts` keeps crawlers off the ranker's `?with=` and `?a=` links, which are copies of a board. Each board's intro links its city boards, since the ranker only shows that link to nearby visitors after load.
- **Design**: the "Drive-Thru" system in `app/globals.css`, with drawn glyphs from `lib/glyphs.ts` instead of emoji. Follows the system light or dark setting. Archivo is OFL-licensed; the static TTFs the preview cards need are in `assets/fonts/` with the license.
