/**
 * Shared, cached reads of the vote data. Every page used to run its own queries each time it
 * re-rendered, so crawlers walking the ~2,000 matchup pages kept the Neon database awake and used
 * up its monthly compute (the site went down on Nov 30, 2026). Now every page reads the same
 * cached copy, which refreshes at most once an hour, or soon after a vote, when the database is
 * awake anyway.
 *
 * Every refresh rewrites the cached data and, on their next view, every page built from it, and
 * the Hobby plan allows 200,000 of those writes a month (8 KB units) before Vercel pauses the
 * site. So votes refresh the copy at most once per `VOTE_REFRESH_WINDOW`, pages wait an hour
 * between rebuilds (shorter only rebuilt them from the same data), and the matchup pages and their
 * preview images, about 4,000 entries crawlers walk, read a daily copy votes don't touch.
 */

/** Tag on cached scores, head-to-head records and movement. `recordVote` marks it stale. */
export const VOTES_TAG = 'votes'

/** Tag on cached merch counts. A "Want this?" tap marks it stale. */
export const MERCH_TAG = 'merch'

/** Seconds a cached read lasts when nothing marks it stale. */
export const DATA_REVALIDATE = 3600

/** Seconds the daily copy lasts. Votes never mark it stale. */
export const DAILY_REVALIDATE = 86400

/** Shortest time between two vote-driven refreshes, across all voters. */
export const VOTE_REFRESH_WINDOW = '30 minutes'

/** Which copy a page reads: the hourly one votes refresh, or the daily one they don't. */
export type Freshness = 'hourly' | 'daily'
