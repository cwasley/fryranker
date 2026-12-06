import type { Metadata } from 'next'
import Link from 'next/link'
import Faq from '@/components/Faq'
import JsonLd from '@/components/JsonLd'
import { boardFaq } from '@/lib/faq'
import MenuBoard from '@/components/MenuBoard'
import Ranker from '@/components/Ranker'
import {
  citiesFor,
  cityPath,
  itemPath,
  localsIn,
  matchupPath,
  type Category,
} from '@/lib/categories'
import { withoutAbout } from '@/lib/items'
import { rivalriesFor } from '@/lib/rivalries'
import { absoluteUrl, site } from '@/lib/site'
import { getMovement } from '@/lib/movement'
import { getMatchups, getStandings, NEW_UNTIL } from '@/lib/standings'
import { formatCount, list, roundedCount, titleCase } from '@/lib/text'
import { social } from '@/lib/metadata'

export async function rankerMetadata(category: Category): Promise<Metadata> {
  const { items, ranked, totalVotes } = await getStandings(category)
  const [first, second, third] = items
  const title = totalVotes
    ? `Best ${titleCase(category.plural)}, Ranked by ${roundedCount(totalVotes)} Votes | ${site.name}`
    : `Best ${titleCase(category.plural)}, Ranked by Your Votes | ${site.name}`
  const description =
    ranked >= 3
      ? `${first.name} leads the ${category.plural} rankings, then ${list([second.name, third.name])}. Pick between two ${category.many} at a time and see where all ${items.length} land.`
      : `Which ${category.plural} are best? Pick between two at a time to rank all ${items.length}, including the ${list([first.fullName, second.fullName, third.fullName])}.`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: category.home },
    ...social(title, description, category.home),
  }
}

export default async function RankerPage({ category }: { category: Category }) {
  const [{ items, ranked, totalVotes }, matchups] = await Promise.all([
    getStandings(category),
    getMatchups(category),
  ])
  const half = Math.ceil(items.length / 2)
  const [first, second, third] = items
  const updated = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/Los_Angeles',
  })
  const moves = await getMovement(category, items)

  return (
    <main className="page">
      <h1 className="sr-only">
        The best {category.plural}, ranked by{' '}
        {totalVotes ? `${formatCount(totalVotes)} head-to-head votes` : 'head-to-head votes'}
      </h1>
      <Ranker
        categoryKey={category.key}
        standings={items.map(withoutAbout)}
        totalVotes={totalVotes}
        matchups={matchups.rows}
      />

      <section id="menu" className="menu" aria-label={`All ${category.plural}`}>
        <div className="menu-wrap">
          <MenuBoard
            category={category}
            items={items.slice(0, half)}
            moves={moves}
            title="Today's menu"
            sub={`${totalVotes ? `${formatCount(totalVotes)} votes so far.` : 'No votes yet.'} Tap any ${category.one} for its matchups.`}
          />
          <MenuBoard
            category={category}
            items={items.slice(half)}
            moves={moves}
            title="Also serving"
            sub="Points go up with every win and down with every loss."
          />
        </div>
      </section>

      <section className="intro" aria-labelledby="intro-title">
        <h2 id="intro-title" className="cond">
          The best {category.plural}, by the numbers
        </h2>
        {ranked >= 3 ? (
          <p>
            {formatCount(totalVotes)} head-to-head votes put{' '}
            <Link href={itemPath(category, first)}>{first.fullName}</Link> at the top of the{' '}
            {category.plural} rankings with {first.score} points, ahead of{' '}
            {list([second.name, third.name])}. Every vote moves the board. Updated {updated}.
          </p>
        ) : (
          <p>
            The {category.plural} board is new. Each {category.one} gets a rank after {NEW_UNTIL}{' '}
            votes, and {totalVotes ? `${formatCount(totalVotes)} are in so far` : 'none are in yet'}
            . Pick between two at a time to set the order. Updated {updated}.
          </p>
        )}
        {/* The ranker only links a city board to visitors it places nearby, after load, so this is
            the board's one link crawlers can see from the national pages. */}
        {citiesFor(category).map((city) => (
          <p key={city.key} className="intro-city">
            Near {city.name}? <Link href={cityPath(category, city)}>The {city.short} board</Link>{' '}
            ranks {localsIn(category, city.key).length} local spots against the chains.
          </p>
        ))}
      </section>
      <section className="more" aria-labelledby="rivalries-title">
        <h2 id="rivalries-title" className="cond">
          The big matchups
        </h2>
        {rivalriesFor(category).map(([a, b]) => (
          <Link key={matchupPath(category, a, b)} href={matchupPath(category, a, b)}>
            {a.name} vs {b.name}
          </Link>
        ))}
      </section>
      <Faq
        title={`${category.navLabel} questions`}
        entries={boardFaq(category, items, ranked, totalVotes)}
      />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `Best ${category.plural}`,
          itemListOrder: 'https://schema.org/ItemListOrderDescending',
          numberOfItems: items.length,
          itemListElement: items.map((item) => ({
            '@type': 'ListItem',
            position: item.rank,
            name: item.fullName,
            url: absoluteUrl(itemPath(category, item)),
          })),
        }}
      />
    </main>
  )
}
