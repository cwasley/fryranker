@AGENTS.md

# Working in this repo

`README.md` covers setup and how the site works. This file covers what's easy to get wrong.

## Data

- Item `id`s, with the category, are the primary key in `items`, and `matchups`/`votes` reference them. Add new ids; never renumber.
- Never name a table `fries` or `sauces`. Those were the old per-category score tables, and every build's setup drops them.
- Item `slug`s are public URLs (item, matchup and share pages). Never change a shipped slug. If one must change, add a permanent redirect in `next.config.ts`.
- Adding an item: append it to `lib/data/*.ts`. Every Vercel build runs `scripts/setup-db.ts` first against that environment's database (previews: test, production: production), which inserts its row. Locally, `yarn db:setup` does the same for the test database.
- Production uses `DATABASE_URL`; preview deploys and local dev use `TEST_DATABASE_URL` (the Neon `preview` branch). `lib/database-url.ts` picks by `VERCEL_ENV` and must never fall back to `DATABASE_URL` outside production: the Neon integration sets `DATABASE_URL` for every environment, so a fallback would point testing at the real votes. Never script votes against production.
- Head-to-head records (`matchups`) start in November 2026. Older votes only moved Elo scores, so pages must not present records as all-time.
- Never seed fake votes or matchups. Until a pair has `DIRECT_VOTES` real votes, its split comes from the rankings (`lib/reveal.ts`), and the copy says so ("The rankings back you", "Based on all N votes").

## Branches and releases

- Day-to-day work goes on the `preview` git branch, never `main`. Pull first (`git pull --rebase origin preview`), then commit and push. preview.fryranker.com (test database, kept out of search by `robots.ts`) updates about a minute later. Max and Collin both push to `preview`, so never force-push it.
- Only Collin moves `main`, about once a week, by fast-forwarding it to `preview` (`git push origin preview:main`). Don't squash or rebase that release: `preview` must keep sharing history with `main`, or every later release conflicts.
- `preview` is GitHub's default branch, so Dependabot's security PRs target it. Merge them into `preview` like any other change; nothing merges into `main` directly. Vercel's production branch is still `main`.
- Before a release, rehearse its database changes on fresh data: in the Neon console use "Reset from parent" on the `preview` branch, redeploy `preview`, and read the setup lines at the top of its build log. The production build runs the same setup against the real database.
- The Vercel account is on the Hobby plan, so Max can't be a member or open build logs. A failed build shows as a red check on the commit in GitHub; Collin sends the log.

## Rendering

- Pages use ISR (`export const revalidate`), not Cache Components, so a crawler's first visit to an uncached URL gets full HTML instead of a loading fallback.
- Pages read the database only through the data cache (`unstable_cache` with the tags in `lib/data-cache.ts`). A page query that skips it lets crawlers keep Neon awake until the month's compute runs out, which took the site down on Nov 30, 2026. Writes mark the tag stale with `revalidateTag`, votes at most once per `VOTE_REFRESH_WINDOW` (`refreshStandings` in `lib/vote.ts`).
- Every page rebuild and data refresh is an ISR write, and the Hobby plan pauses every site on the team past 200,000 a month (Dec 15, 2026: 75% used). Don't set a page's `revalidate` below its data's (`DATA_REVALIDATE`, an hour): it only rebuilds the same data. The ~2,000 matchup pages, their preview images and the sitemap read the `'daily'` copy (`getStandings(..., 'daily')`), which votes don't refresh; keep new pages crawlers walk in bulk on it too.
- `/api/health` wakes Neon on every call, so it answers only `HEALTH_CHECK_TOKEN` and the live check calls it every 3 hours, not hourly. Keep the hourly check off the database. See Monitoring in the README.
- Server Components by default. `'use client'` only on `Ranker`, `ShareButton`, `SiteHeader`, `SuggestSpot`, `FryMap`, `MyFries`, `MerchGrid` and `AdminSpots` (and `DailyMatchup`, parked: not on any page).
- The first matchup is picked after hydration: the ranker's HTML is cached and shared, so it can't contain a random pair.
- No `runtime = 'edge'` (it's deprecated). OG cards and icons read the static Archivo TTFs in `assets/fonts/` from disk. Satori can't use the variable woff2 from `next/font`, and never fetch assets from the site itself: it sits behind the Vercel firewall.

## Design

The "Drive-Thru" system, chosen over three review rounds (mockups in `~/Desktop/fryranker_review/round3/`).

- Archivo via `next/font` with the `wdth` axis. `.cond` (width 62, weight 900, uppercase) is the display style.
- Glyphs (`lib/glyphs.ts`) replace emoji: one drawn shape per fry cut, a dipping cup per sauce filled with its `color`. Their colors are inline so the same SVG works in preview cards.
- Don't say "Elo" in the UI. Scores are "points" and splits are "wins X% of the time". Only `/how-it-works` names the system.
- The pick reveal is the ketchup squiggle plus a crossed-out loser. Picks come in rounds of 10 that end in a receipt.

## Conventions

- Yarn. Prettier owns formatting (`yarn format`).
- Mobile-first CSS: base styles target phones, `min-width` queries widen.
- Colors come from the tokens at the top of `app/globals.css`, each redefined under `prefers-color-scheme: dark`. No theme toggle; the system setting wins.
- Before pushing: `yarn lint`, `yarn typecheck`, `yarn build`. `main` auto-deploys to production.
- Keep `vercel.json`. The Vercel project's Framework Preset isn't Next.js, so this file's `"framework": "nextjs"` is what makes the build work; without it the deploy fails looking for a `public` output directory.
