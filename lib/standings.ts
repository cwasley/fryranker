import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import type { Category } from './categories'
import { DAILY_REVALIDATE, DATA_REVALIDATE, VOTES_TAG, type Freshness } from './data-cache'
import { db } from './db'
import { START_SCORE } from './elo'
import type { Item } from './items'
import { NEW_UNTIL, type MatchupRow, type Ranked } from './rank'

// Client-safe pieces live in `lib/rank.ts` so the ranker doesn't bundle this server module.
export { crowdLabel, NEW_UNTIL, rankLabel, type MatchupRow, type Ranked } from './rank'

export type Standings = {
  /** Established items by points, then new spots by points. */
  items: Ranked[]
  /** How many items have a rank: "#4 of `ranked`". */
  ranked: number
  totalVotes: number
}

export type HeadToHead = { wins: number; losses: number }

type ScoreRow = { id: number; score: number; battles: number }

const queryScores = async (key: Category['key']) =>
  (await db()`SELECT id, score, battles FROM items WHERE category = ${key}`) as ScoreRow[]

/** Every item's score and battle count, shared by every page (see `lib/data-cache.ts`). */
const readScores: Record<Freshness, typeof queryScores> = {
  hourly: unstable_cache(queryScores, ['scores'], {
    revalidate: DATA_REVALIDATE,
    tags: [VOTES_TAG],
  }),
  daily: unstable_cache(queryScores, ['scores-daily'], { revalidate: DAILY_REVALIDATE }),
}

const getScores = cache(async (category: Category, freshness: Freshness) => {
  const rows = await readScores[freshness](category.key)
  return new Map(rows.map((row) => [row.id, row]))
})

/**
 * The board for a scope: the national board (chains only) when `cityKey` is unset, or a city's
 * board (the chains plus that city's local spots). Everyone shares one points scale, so a local
 * spot's points mean the same as a chain's. `totalVotes` always counts every vote in the category.
 */
export const getStandings = cache(
  async (
    category: Category,
    cityKey?: string,
    freshness: Freshness = 'hourly'
  ): Promise<Standings> => {
    const scores = await getScores(category, freshness)
    const withScores = category.items.map((item) => ({
      ...item,
      score: scores.get(item.id)?.score ?? START_SCORE,
      battles: scores.get(item.id)?.battles ?? 0,
      rank: 0,
      isNew: false,
    }))
    const totalVotes = Math.round(withScores.reduce((sum, item) => sum + item.battles, 0) / 2)
    const items = withScores
      .filter((item) => item.city === undefined || item.city === cityKey)
      .map((item) => ({ ...item, isNew: item.battles < NEW_UNTIL }))
      .sort(
        (a, b) =>
          Number(a.isNew) - Number(b.isNew) ||
          b.score - a.score ||
          b.battles - a.battles ||
          a.name.localeCompare(b.name)
      )
    items.forEach((item, index) => (item.rank = index + 1))
    const ranked = items.filter((item) => !item.isNew).length
    return { items, ranked, totalVotes }
  }
)

/** The board a page about these items should rank them on: a local spot's city, else national. */
export const scopeOf = (...items: Item[]) => items.find((item) => item.city)?.city

const pairKey = (a: number, b: number) => (a < b ? `${a}:${b}` : `${b}:${a}`)

type PairRow = { a: number; b: number; a_wins: number; b_wins: number }

const queryMatchups = async (key: Category['key']) =>
  (await db()`
    SELECT a, b, a_wins, b_wins FROM matchups WHERE category = ${key}
  `) as PairRow[]

/** Every pair's head-to-head record, shared by every page (see `lib/data-cache.ts`). */
const readMatchups: Record<Freshness, typeof queryMatchups> = {
  hourly: unstable_cache(queryMatchups, ['matchups'], {
    revalidate: DATA_REVALIDATE,
    tags: [VOTES_TAG],
  }),
  daily: unstable_cache(queryMatchups, ['matchups-daily'], { revalidate: DAILY_REVALIDATE }),
}

export const getMatchups = cache(async (category: Category, freshness: Freshness = 'hourly') => {
  const rows = await readMatchups[freshness](category.key)
  const pairs = new Map(rows.map((row) => [pairKey(row.a, row.b), row]))
  return {
    /** Head-to-head record of `id` against `opponent`, counted since matchups were first logged. */
    record(id: number, opponent: number): HeadToHead {
      const row = pairs.get(pairKey(id, opponent))
      if (!row) return { wins: 0, losses: 0 }
      return row.a === id
        ? { wins: row.a_wins, losses: row.b_wins }
        : { wins: row.b_wins, losses: row.a_wins }
    },
    pairs: rows,
    rows: rows.map((r): MatchupRow => [r.a, r.b, r.a_wins, r.b_wins]),
  }
})

export type Matchups = Awaited<ReturnType<typeof getMatchups>>

/** Matchup pages stay out of search results until their split comes from direct votes. */
export { DIRECT_VOTES as INDEXABLE_MATCHUP_VOTES } from './reveal'

export const MATCHUPS_SINCE = 'November 2026'
