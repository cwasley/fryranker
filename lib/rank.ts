import type { Item } from './items'

/**
 * Ranking types and labels the browser needs too. Kept apart from `lib/standings.ts`, which reads
 * the database and Next's data cache and must stay on the server.
 */
export type Ranked = Item & {
  score: number
  battles: number
  /** Position among the board's established items. New spots come after them. */
  rank: number
  /** Too few votes for a rank yet (new chains and local spots alike). */
  isNew: boolean
}

/** Items show as "New" instead of a rank until they have this many votes. */
export const NEW_UNTIL = 15

/** "#4", or "New" for a spot still being ranked. */
export const rankLabel = (item: Ranked) => (item.isNew ? 'New' : `#${item.rank}`)

/** Where the crowd puts an item: "Crowd #4", "Crowd #3 in LA", "New on the board", "New in LA". */
export const crowdLabel = (item: Ranked, city?: string) =>
  item.isNew
    ? `New ${city ? `in ${city}` : 'on the board'}`
    : `Crowd #${item.rank}${city ? ` in ${city}` : ''}`

/** Compact `[a, b, aWins, bWins]` rows for the client, which looks up splits as people vote. */
export type MatchupRow = [number, number, number, number]
