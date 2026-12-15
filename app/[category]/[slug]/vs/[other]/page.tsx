import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import Disc from '@/components/Disc'
import Name from '@/components/Name'
import { findItem, getCategory, itemPath, matchupPath } from '@/lib/categories'
import { sameBoard } from '@/lib/items'
import { source, split, type Split } from '@/lib/reveal'
import { indexableMatchup, matchupRel } from '@/lib/rivalries'
import { getMatchups, getStandings, rankLabel, scopeOf, type Ranked } from '@/lib/standings'
import { formatCount, longestWord } from '@/lib/text'
import { social } from '@/lib/metadata'

export const revalidate = 86400

// Rendered on first request, then cached for a day: there are about 2,000 pairs, and crawlers
// walk them all, so each rebuild is a cache write. They read the daily copy of the vote data,
// which votes don't mark stale (lib/data-cache.ts).
export const generateStaticParams = () => []

type Params = PageProps<'/[category]/[slug]/vs/[other]'>['params']

async function load(params: Params) {
  const { category: key, slug, other } = await params
  const category = getCategory(key)
  const a = category && findItem(category, slug)
  const b = category && findItem(category, other)
  // A local spot is only ranked on its own city's board, so two cities' spots have no matchup.
  if (!category || !a || !b || a.id === b.id || !sameBoard(a, b)) notFound()
  const canonical = matchupPath(category, a, b)
  if (canonical !== `${category.base}/${slug}/vs/${other}`) permanentRedirect(canonical)

  const [standings, matchups] = await Promise.all([
    getStandings(category, scopeOf(a, b), 'daily'),
    getMatchups(category, 'daily'),
  ])
  const left = standings.items.find((item) => item.id === a.id)!
  const right = standings.items.find((item) => item.id === b.id)!
  const { wins, losses } = matchups.record(left.id, right.id)
  return {
    category,
    standings,
    matchups,
    left,
    right,
    canonical,
    split: split(left, right, wins, losses),
  }
}

function headline(left: Ranked, right: Ranked, { pct, direct, known, fresh }: Split) {
  if (fresh) return `No votes yet: ${left.name} and ${right.name} start even.`
  if (!known) return `${left.name} and ${right.name} are dead even so far.`
  const leader = pct >= 50 ? left : right
  const share = Math.max(pct, 100 - pct)
  const other = leader === left ? right.name : left.name
  return direct
    ? `${share}% of voters pick ${leader.name} over ${other}.`
    : `${leader.name} beats ${other} ${share}% of the time.`
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category, standings, left, right, canonical, split: s } = await load(params)
  const title = `${category.matchupTitle(left, right)}: Which Is Better?`
  const lead = headline(left, right, s)
  const description = !s.fresh
    ? `${lead} Based on ${formatCount(s.direct ? s.votes : standings.totalVotes)} votes on FryRanker, where ${left.name} is ${rankLabel(left)} and ${right.name} is ${rankLabel(right)}.`
    : `${lead} Pick one on FryRanker to start the ${category.plural} rankings.`
  return {
    title,
    description,
    alternates: { canonical },
    ...social(title, description, canonical),
    robots: indexableMatchup(category, left, right, s.votes)
      ? undefined
      : { index: false, follow: true },
  }
}

export default async function MatchupPage({ params }: { params: Params }) {
  const { category, standings, matchups, left, right, split: s } = await load(params)
  const others = standings.items.filter((o) => o.id !== left.id && o.id !== right.id).slice(0, 8)
  const votesBetween = (a: Ranked, b: Ranked) => {
    const { wins, losses } = matchups.record(a.id, b.id)
    return wins + losses
  }

  const row = (label: string, a: string, b: string, aWins: boolean | null) => (
    <div>
      <span>
        <b className={`cond${aWins === true ? ' win' : ''}`}>{a}</b>
      </span>
      <small>{label}</small>
      <span>
        <b className={`cond${aWins === false ? ' win' : ''}`}>{b}</b>
      </span>
    </div>
  )

  const side = (item: Ranked, pct: number) => (
    <Link className="vs-side" href={itemPath(category, item)}>
      <Disc category={category} item={item} />
      <span
        className="nm cond"
        style={{ '--chars': longestWord(item.name) } as React.CSSProperties}
      >
        <Name text={item.name} />
      </span>
      {s.known && <span className="pc cond">{pct}%</span>}
    </Link>
  )
  const bothNew = left.isNew && right.isNew

  return (
    <main className="page">
      <Breadcrumbs
        trail={[
          { name: category.navLabel, href: category.home },
          { name: left.name, href: itemPath(category, left) },
          { name: `vs ${right.name}`, href: matchupPath(category, left, right) },
        ]}
      />
      <header className="vs-head">
        <p className="kicker">{headline(left, right, s)}</p>
        <h1 className="cond">
          <Name text={left.name} /> <em>vs</em> <Name text={right.name} />
        </h1>
      </header>

      <div className="vs-pair">
        {side(left, s.pct)}
        <span className="or-s cond" aria-hidden>
          or
        </span>
        {side(right, 100 - s.pct)}
      </div>

      <div className="split">
        {s.known && (
          <div className="bar">
            <b style={{ width: `${s.pct}%` }} />
          </div>
        )}
        <p>{source(s, standings.totalVotes)}</p>
      </div>

      <div className="tape">
        {row('Rank', rankLabel(left), rankLabel(right), bothNew ? null : left.rank < right.rank)}
        {row(
          'Points',
          String(left.score),
          String(right.score),
          left.score === right.score ? null : left.score > right.score
        )}
        {row('Votes', formatCount(left.battles), formatCount(right.battles), null)}
        {row(category.kindLabel, left.kind, right.kind, null)}
      </div>

      <div className="note-row">
        <p>
          <b>{left.name}</b>
          {left.note}
        </p>
        <p>
          <b>{right.name}</b>
          {right.note}
        </p>
      </div>

      <div className="row-actions">
        <a className="btn primary" href={`${category.home}?a=${left.slug}&b=${right.slug}`}>
          Settle it yourself
        </a>
      </div>

      <section className="more">
        <h2 className="cond">More {left.name} matchups</h2>
        {others.map((o) => (
          <Link
            key={o.id}
            href={matchupPath(category, left, o)}
            rel={matchupRel(category, left, o, votesBetween(left, o))}
          >
            vs {o.name}
          </Link>
        ))}
      </section>
    </main>
  )
}
