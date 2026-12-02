/**
 * Shared, cached reads of the vote data. Every page used to run its own queries each time it
 * re-rendered, so crawlers walking the ~2,000 matchup pages kept the Neon database awake and used
 * up its monthly compute (the site went down on Nov 30, 2026). Now every page reads the same
 * cached copy, which refreshes at most once an hour, or soon after a vote, when the database is
 * awake anyway.
 */

/** Tag on cached scores, head-to-head records and movement. `recordVote` marks it stale. */
export const VOTES_TAG = 'votes'

/** Tag on cached merch counts. A "Want this?" tap marks it stale. */
export const MERCH_TAG = 'merch'

/** Seconds a cached read lasts when nothing marks it stale. */
export const DATA_REVALIDATE = 3600
