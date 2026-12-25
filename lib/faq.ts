import type { FaqEntry } from '@/components/Faq'
import { matchupPath, type Category } from './categories'
import { DIRECT_VOTES, split } from './reveal'
import { matchupRel } from './rivalries'
import { NEW_UNTIL, type HeadToHead, type Ranked } from './standings'
import { formatCount, list, votes } from './text'

/** Fries and nuggets take "they" ("Five Guys Fries are"); a sauce or burger, "it" ("Cane's Sauce is"). */
export const grammar = (category: Category) =>
  category.key === 'fries' || category.key === 'nuggets'
    ? { are: 'Are', them: 'them', theyre: "they're", theyd: "they'd", get: 'get', rank: 'rank' }
    : { are: 'Is', them: 'it', theyre: "it's", theyd: "it'd", get: 'gets', rank: 'ranks' }

type ItemFaqInput = {
  category: Category
  ranked: Ranked
  /** Established items on the board. */
  total: number
  /** "fast food fries", or "fries in Los Angeles" on a city board. */
  scope: string
  /** How many of the others it would beat. */
  favored: number
  totalVotes: number
  leader: Ranked
  neighbors: (Ranked | undefined)[]
  record: (other: Ranked) => HeadToHead
}

/** Answers come from live votes, so they stay true as the board moves. */
export function itemFaq({
  category,
  ranked,
  total,
  scope,
  favored,
  totalVotes,
  leader,
  neighbors,
  record,
}: ItemFaqInput): FaqEntry[] {
  const g = grammar(category)

  if (ranked.isNew) {
    return [
      {
        q: `${g.are} ${ranked.fullName} good?`,
        a: `Too early to say. ${ranked.fullName} ${g.are.toLowerCase()} new to the board with ${ranked.battles ? `${votes(ranked.battles)} so far` : 'no votes yet'}, and ${g.get} a rank after ${NEW_UNTIL}.`,
      },
    ]
  }

  const verdict =
    ranked.rank === 1
      ? `By the votes, ${g.theyre} the best there is.`
      : ranked.rank <= 5
        ? 'Voters think so.'
        : ranked.rank > (total * 2) / 3
          ? `Voters aren't sold.`
          : `${g.theyre[0].toUpperCase()}${g.theyre.slice(1)} in the middle of the pack.`

  const compare = (other: Ranked): FaqEntry => {
    const { wins, losses } = record(other)
    const s = split(ranked, other, wins, losses)
    const answer = s.pct > 55 ? 'Yes.' : s.pct < 45 ? 'No.' : "It's close."
    const detail = s.direct
      ? `${s.pct}% of the ${formatCount(s.votes)} people who voted on this exact matchup picked ${ranked.name}.`
      : `Going by all ${formatCount(totalVotes)} votes, ${ranked.name} wins this matchup ${s.pct}% of the time. Direct votes take over once the pair has ${DIRECT_VOTES}.`
    return {
      q: `${g.are} ${ranked.fullName} better than ${other.fullName}?`,
      a: `${answer} ${detail}`,
      link: {
        href: matchupPath(category, ranked, other),
        label: 'See the matchup',
        rel: matchupRel(category, ranked, other, s.votes),
      },
    }
  }

  const top = ranked.id === leader.id ? neighbors[1] : leader
  const rival = neighbors.find((item) => item && !item.isNew && item.id !== top?.id)

  return [
    {
      q: `${g.are} ${ranked.fullName} good?`,
      a: `${verdict} FryRanker voters rank ${g.them} #${ranked.rank} of ${total} ${scope}, with ${ranked.score} points after ${formatCount(ranked.battles)} votes. Going by every vote so far, ${g.theyd} beat ${favored} of the other ${total - 1}.`,
    },
    ...(top && !top.isNew ? [compare(top)] : []),
    ...(rival ? [compare(rival)] : []),
  ]
}

/** The ranker page's questions: who leads, who trails, how it works. */
export function boardFaq(category: Category, items: Ranked[], ranked: number, totalVotes: number) {
  const [first] = items
  const last = items[ranked - 1]
  const runnersUp = items.slice(1, Math.min(ranked, 3)).map((item) => item.name)
  return [
    ranked
      ? {
          q: `Who has the best ${category.plural}?`,
          a: `${first.name} is #1 right now, with ${first.score} points after ${formatCount(first.battles)} votes.${runnersUp.length === 2 ? ` ${list(runnersUp)} round out the top three.` : ''}`,
        }
      : {
          q: `Who has the best ${category.plural}?`,
          a: `Nobody yet. This board is new, and each ${category.one} gets a rank after ${NEW_UNTIL} votes. Pick between two at a time to decide it.`,
        },
    ...(ranked >= 2
      ? [
          {
            q: `Which ${category.plural} rank last?`,
            a: `${last.name} is at the bottom, #${last.rank} of ${ranked} with ${last.score} points. Every vote moves the board, so that can change.`,
          },
        ]
      : []),
    {
      q: `How are the ${category.many} ranked?`,
      a: `Two at a time. You pick the one you'd rather have, and the winner takes points from the loser, more for an upset. ${totalVotes ? `After ${formatCount(totalVotes)} votes, those points set the order` : 'Those points set the order'} on the menu board.`,
      link: { href: '/how-it-works', label: 'How the rankings work' },
    },
    {
      q: `Can I make my own ${category.one} ranking?`,
      a: `Yes. Every 10 picks ends in a receipt with your own top 5, which you can share as a link or an image.`,
    },
  ] satisfies FaqEntry[]
}
