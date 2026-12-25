import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import Disc from '@/components/Disc'
import Faq from '@/components/Faq'
import { grammar, itemFaq } from '@/lib/faq'
import Name from '@/components/Name'
import {
  categoryList,
  cityPath,
  findItem,
  getCategory,
  itemPath,
  matchupPath,
} from '@/lib/categories'
import { getCity } from '@/lib/cities'
import { directionsUrl } from '@/lib/items'
import { DIRECT_VOTES, split } from '@/lib/reveal'
import { matchupRel } from '@/lib/rivalries'
import { getMovement, movementLabel } from '@/lib/movement'
import { getMatchups, getStandings, NEW_UNTIL, rankLabel } from '@/lib/standings'
import { formatCount, longestWord, titleCase } from '@/lib/text'
import { social } from '@/lib/metadata'

export const revalidate = 3600
export const dynamicParams = false

export const generateStaticParams = () =>
  categoryList.flatMap((category) =>
    category.items.map((item) => ({ category: category.key, slug: item.slug }))
  )

async function load(params: PageProps<'/[category]/[slug]'>['params']) {
  const { category: key, slug } = await params
  const category = getCategory(key)
  const item = category && findItem(category, slug)
  if (!category || !item) notFound()
  const city = getCity(item.city)
  const standings = await getStandings(category, city?.key)
  const ranked = standings.items.find((entry) => entry.id === item.id)!
  // "fast food fries" nationally, "fries in Los Angeles" on a city board.
  const scope = city ? `${category.many} in ${city.name}` : category.plural
  const scopeTitle = city
    ? `${titleCase(category.many)} in ${city.name}`
    : titleCase(category.plural)
  return { category, city, standings, ranked, scope, scopeTitle }
}

export async function generateMetadata({
  params,
}: PageProps<'/[category]/[slug]'>): Promise<Metadata> {
  const { category, standings, ranked, scope, scopeTitle } = await load(params)
  const title = ranked.isNew
    ? `${ranked.fullName}: New on the ${scopeTitle} Board`
    : `${ranked.fullName}: Ranked #${ranked.rank} of ${standings.ranked} ${scopeTitle}`
  const description = ranked.isNew
    ? `${ranked.fullName} just joined the ${scope} rankings on FryRanker. Vote head to head to give it a rank. ${ranked.note}`
    : `${ranked.fullName} ${grammar(category).rank} #${ranked.rank} of ${standings.ranked} ${scope} on FryRanker after ${formatCount(ranked.battles)} head-to-head votes. ${ranked.note}`
  const path = itemPath(category, ranked)
  return {
    title,
    description,
    alternates: { canonical: path },
    ...social(title, description, path),
  }
}

export default async function ItemPage({ params }: PageProps<'/[category]/[slug]'>) {
  const { category, city, standings, ranked, scope } = await load(params)
  const matchups = await getMatchups(category)
  const moved = (await getMovement(category, standings.items)).get(ranked.id)
  const total = standings.ranked
  const toGo = NEW_UNTIL - ranked.battles

  const opponents = standings.items
    .filter((other) => other.id !== ranked.id)
    .map((other) => {
      const { wins, losses } = matchups.record(ranked.id, other.id)
      return { other, split: split(ranked, other, wins, losses) }
    })
  const favored = opponents.filter((o) => !o.other.isNew && o.split.pct > 50).length
  const above = standings.items[ranked.rank - 2]
  const below = standings.items[ranked.rank]
  // Where `kind` is a style rather than the restaurant, it leads the list.
  const styled = category.key === 'fries' || category.key === 'nuggets'
  const tags = styled ? [ranked.kind, ...ranked.tags] : ranked.tags
  const faq = itemFaq({
    category,
    ranked,
    total,
    scope,
    favored,
    totalVotes: standings.totalVotes,
    leader: standings.items[0],
    neighbors: [above, below],
    record: (other) => matchups.record(ranked.id, other.id),
  })

  return (
    <main className="page">
      <Breadcrumbs
        trail={[
          { name: category.navLabel, href: category.home },
          ...(city ? [{ name: city.name, href: cityPath(category, city) }] : []),
          { name: ranked.name, href: itemPath(category, ranked) },
        ]}
      />
      <div className="item-cols">
        <div>
          <header className="hero">
            <Disc category={category} item={ranked} />
            <div>
              <p className="rank">
                {ranked.isNew
                  ? `New on the board · ${scope}`
                  : `#${ranked.rank} of ${total} ${scope}`}
                {moved ? (
                  <span className={`mv ${moved > 0 ? 'up' : 'down'}`}>
                    {' '}
                    {movementLabel(moved)} this week
                  </span>
                ) : null}
              </p>
              <h1
                className="cond"
                style={{ '--chars': longestWord(ranked.fullName) } as React.CSSProperties}
              >
                <Name text={ranked.fullName} />
              </h1>
            </div>
          </header>

          <div className="prices">
            <div className="price">
              <b className="cond">{rankLabel(ranked)}</b>
              <small>Rank</small>
            </div>
            <div className="price">
              <b className="cond">{ranked.score}</b>
              <small>Points</small>
            </div>
            <div className="price">
              <b className="cond">{ranked.battles ? formatCount(ranked.battles) : 'None'}</b>
              <small>{ranked.battles ? 'Votes' : 'Votes yet'}</small>
            </div>
          </div>

          {ranked.isNew ? (
            <p className="lede">
              {ranked.name} is new to the board. It gets a rank after {NEW_UNTIL} votes, so{' '}
              {toGo === 1 ? 'one more vote does it' : `${toGo} more votes do it`}. Had{' '}
              {grammar(category).them}? Vote below.
            </p>
          ) : (
            <p className="lede">
              Ranked #{ranked.rank} of {total}
              {above && (
                <>
                  , behind <Link href={itemPath(category, above)}>{above.name}</Link>
                </>
              )}
              {below && (
                <>
                  {above ? ' and ahead of ' : ', ahead of '}
                  <Link href={itemPath(category, below)}>{below.name}</Link>
                </>
              )}
              . Going by every vote so far, {ranked.name} would beat {favored} of the other{' '}
              {total - 1}.
            </p>
          )}

          <section className="order-ticket">
            <h2 className="cond">{category.ticketTitle}</h2>
            <ul>
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <p>{ranked.note}</p>
          </section>

          {ranked.about && (
            <section className="story">
              <h2 className="cond">About {ranked.fullName}</h2>
              <p>{ranked.about}</p>
            </section>
          )}

          {ranked.place && (
            <section className="order-ticket">
              <h2 className="cond">Where to get them</h2>
              <p>
                {ranked.place.address} · {ranked.place.neighborhood}
              </p>
              <a className="btn" href={directionsUrl(ranked)} target="_blank" rel="noopener">
                Get directions
              </a>
            </section>
          )}

          <a
            className="btn primary"
            href={`${city ? cityPath(category, city) : category.home}?with=${ranked.slug}`}
          >
            Vote on {ranked.name}
          </a>

          <Faq title={`${ranked.name} questions`} entries={faq} />
        </div>

        <section className="odds" aria-labelledby="h2h">
          <h2 id="h2h" className="cond">
            Head to head
          </h2>
          <p>
            {ranked.battles
              ? `How often ${ranked.name} wins each matchup, based on all the votes.`
              : `${ranked.name} has no votes yet, so these odds come only from how the others have done.`}{' '}
            A pair switches to its own direct votes once it has {DIRECT_VOTES}.
          </p>
          <ol>
            {opponents.map(({ other, split: s }) => (
              <li key={other.id}>
                <Link
                  href={matchupPath(category, ranked, other)}
                  rel={matchupRel(category, ranked, other, s.votes)}
                >
                  <Disc category={category} item={other} />
                  <span>
                    <span className="who">
                      vs {other.name}
                      <small>{rankLabel(other)}</small>
                    </span>
                    <span className="meter">{s.known && <i style={{ width: `${s.pct}%` }} />}</span>
                  </span>
                  {s.known ? (
                    <b className="cond">
                      {s.pct}%<small>{s.direct ? `${s.votes} votes` : 'wins'}</small>
                    </b>
                  ) : (
                    <b className="cond">
                      Even
                      <small>{ranked.battles && !s.fresh ? 'so far' : 'no votes'}</small>
                    </b>
                  )}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  )
}
