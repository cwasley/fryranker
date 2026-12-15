import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import FryMap from '@/components/FryMap'
import JsonLd from '@/components/JsonLd'
import MenuBoard from '@/components/MenuBoard'
import Ranker from '@/components/Ranker'
import SuggestSpot from '@/components/SuggestSpot'
import { categoryList, citiesFor, cityPath, getCategory, itemPath } from '@/lib/categories'
import { getCity } from '@/lib/cities'
import { directionsUrl, isLocal, withoutAbout } from '@/lib/items'
import { social } from '@/lib/metadata'
import { placeSearchEnabled } from '@/lib/places'
import { absoluteUrl } from '@/lib/site'
import { glyphSvg } from '@/lib/glyphs'
import { getMovement } from '@/lib/movement'
import { getMatchups, getStandings, rankLabel } from '@/lib/standings'
import { visitorKeys } from '@/lib/visitor'
import { formatCount, titleCase } from '@/lib/text'

export const revalidate = 3600
export const dynamicParams = false

export const generateStaticParams = () =>
  categoryList.flatMap((category) =>
    citiesFor(category).map((city) => ({ category: category.key, city: city.key }))
  )

type Params = PageProps<'/[category]/in/[city]'>['params']

async function load(params: Params) {
  const { category: key, city: cityKey } = await params
  const category = getCategory(key)
  const city = getCity(cityKey)
  if (!category || !city || !citiesFor(category).includes(city)) notFound()
  const standings = await getStandings(category, city.key)
  const locals = standings.items.filter(isLocal)
  return { category, city, standings, locals }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category, city, locals } = await load(params)
  const ranked = locals.filter((item) => !item.isNew)
  const title = `Best ${titleCase(category.many)} in ${city.name}: ${locals.length} Local Spots vs the Chains`
  const lead =
    ranked.length >= 2
      ? `${ranked[0].name} leads ${city.name}'s local ${category.many}, then ${ranked[1].name}.`
      : `${locals.length} local spots just joined ${city.name}'s ${category.many} board.`
  const description = `${lead} Vote head to head between local spots and the big chains to settle the city's best ${category.many}.`
  const path = cityPath(category, city)
  return {
    title,
    description,
    alternates: { canonical: path },
    ...social(title, description, path),
  }
}

export default async function CityPage({ params }: { params: Params }) {
  const { category, city, standings, locals } = await load(params)
  const matchups = await getMatchups(category)
  const moves = await getMovement(category, standings.items)
  const path = cityPath(category, city)
  const podium = locals.slice(0, 3).filter((item) => !item.isNew).length
  const pins = [
    '',
    'The bigger pin is the top spot. ',
    'Bigger pins are the top two. ',
    'Bigger pins are the top three. ',
  ]

  return (
    <main className="page">
      <Breadcrumbs
        trail={[
          { name: category.navLabel, href: category.home },
          { name: city.name, href: path },
        ]}
      />
      <header className="share-hero">
        <h1 className="cond">
          Best {category.many} in <span>{city.short}</span>
        </h1>
        <p>{locals.length} local spots take on the chains, one matchup at a time.</p>
      </header>

      <Ranker
        categoryKey={category.key}
        standings={standings.items.map(withoutAbout)}
        totalVotes={standings.totalVotes}
        matchups={matchups.rows}
        cityKey={city.key}
      />

      <section className="menu" aria-label={`${titleCase(category.many)} in ${city.name}`}>
        <div className="menu-wrap">
          <MenuBoard
            category={category}
            items={locals}
            moves={moves}
            title={`${city.short} locals`}
            sub={`Ranked against each other and the chains. Tap a spot for where to find it.`}
          />
          <MenuBoard
            category={category}
            items={standings.items.slice(0, locals.length)}
            moves={moves}
            title={`${city.short}'s full board`}
            sub={`Locals and chains together, by points. ${formatCount(standings.totalVotes)} votes so far.`}
          />
        </div>
      </section>

      <section className="map-section" aria-labelledby="map-title">
        <h2 id="map-title" className="cond">
          The {city.short} fry map
        </h2>
        <p>{pins[podium]}Tap a pin to vote or get directions.</p>
        <FryMap
          center={{ lat: city.lat, lng: city.lng }}
          beenKey={visitorKeys(category).been}
          spots={locals.flatMap((item) =>
            item.place
              ? [
                  {
                    id: item.id,
                    name: item.name,
                    neighborhood: item.place.neighborhood,
                    kind: item.kind,
                    lat: item.place.lat,
                    lng: item.place.lng,
                    label: rankLabel(item),
                    podium: !item.isNew && locals.indexOf(item) < 3,
                    isNew: item.isNew,
                    glyph: glyphSvg(category, item),
                    href: itemPath(category, item),
                    voteHref: `${path}?with=${item.slug}`,
                    directions: directionsUrl(item) ?? '',
                  },
                ]
              : []
          )}
        />
      </section>

      <section className="spots" aria-labelledby="where">
        <h2 id="where" className="cond">
          Where to find them
        </h2>
        <ul>
          {locals.map((item) => (
            <li key={item.id}>
              <Link href={itemPath(category, item)}>
                <b>{item.name}</b>
                <small>
                  {item.place?.neighborhood} · {item.kind}
                </small>
              </Link>
              <a href={directionsUrl(item)} target="_blank" rel="noopener">
                Directions
              </a>
            </li>
          ))}
        </ul>
        <div className="suggest-wrap">
          <p>Missing a spot? Tell us and we&apos;ll check it out.</p>
          <SuggestSpot
            categoryKey={category.key}
            cityKey={city.key}
            cityName={city.name}
            search={placeSearchEnabled()}
          />
        </div>
        <p className="about">
          <Link href="/how-it-works">How the rankings work</Link>
        </p>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `Best ${category.many} in ${city.name}`,
          itemListOrder: 'https://schema.org/ItemListOrderDescending',
          numberOfItems: locals.length,
          itemListElement: locals.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.fullName,
            url: absoluteUrl(itemPath(category, item)),
          })),
        }}
      />
    </main>
  )
}
