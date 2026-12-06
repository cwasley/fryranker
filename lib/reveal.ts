import { expected } from './elo'

/** Below this many direct votes, a pair's split comes from the overall rankings instead. */
export const DIRECT_VOTES = 10

type Side = { score: number; battles: number }

export type Split = {
  /** Share of the crowd that sides with the pick, 0–100. */
  pct: number
  /** True when `pct` comes from votes on this exact pair. */
  direct: boolean
  votes: number
  /**
   * False when the split says nothing: neither side has a vote yet, or the rankings have the two
   * level. Its 50% is then a starting point, not a finding, so never show it as one.
   */
  known: boolean
  /** Neither side has a single vote. */
  fresh: boolean
}

export function split(pick: Side, other: Side, wins: number, losses: number): Split {
  const votes = wins + losses
  const fresh = pick.battles === 0 && other.battles === 0
  if (votes >= DIRECT_VOTES) {
    return { pct: Math.round((wins / votes) * 100), direct: true, votes, known: true, fresh }
  }
  const pct = Math.round(expected(pick.score, other.score) * 100)
  return { pct, direct: false, votes, known: !fresh && pct !== 50, fresh }
}

/**
 * `rel` for a link to a matchup page. A pair below `DIRECT_VOTES` is `noindex`, so crawlers are
 * asked not to follow it: there are about 2,000 such pages, and walking them spends crawl budget
 * the item and board pages need, and helped cause the Nov 30 outage.
 */
export const matchupRel = (directVotes: number) =>
  directVotes >= DIRECT_VOTES ? undefined : 'nofollow'

export const isHotTake = (s: Split) => s.known && s.pct < 50

/** The stamp on the pick, or nothing when there's no crowd to side with yet. */
export function badge(s: Split) {
  if (!s.known) return null
  if (isHotTake(s)) return `Hot take · ${s.pct}%`
  return s.direct ? `${s.pct}% agree` : 'Crowd pick'
}

export function verdict(s: Split, pick: string) {
  if (s.direct) {
    return isHotTake(s)
      ? `Bold. Only ${s.pct}% of voters take ${pick} here.`
      : `You and ${s.pct}% of voters.`
  }
  if (s.fresh) return 'No votes on either yet. Yours is the first.'
  if (!s.known) return 'Dead even in the rankings. Yours breaks the tie.'
  return isHotTake(s)
    ? `Bold. ${pick} only wins this ${s.pct}% of the time.`
    : `The rankings back you. ${pick} wins this ${s.pct}% of the time.`
}

/** Where a split comes from, for the line under a matchup's bar. */
export function source(s: Split, totalVotes: number) {
  if (s.direct) return `From ${s.votes.toLocaleString('en-US')} votes on this exact matchup.`
  const after = `Direct votes take over once this pair has ${DIRECT_VOTES}.`
  if (s.fresh) return `Neither has a vote yet, so there's no split to show. ${after}`
  const basis = `all ${totalVotes.toLocaleString('en-US')} votes so far`
  return s.known ? `Based on ${basis}. ${after}` : `Dead even on ${basis}. ${after}`
}
