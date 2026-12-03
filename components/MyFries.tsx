'use client'

import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'
import {
  allCategories,
  categories,
  citiesFor,
  cityPath,
  itemPath,
  localsIn,
  type Category,
} from '@/lib/categories'
import type { City } from '@/lib/cities'
import { directionsUrl, type Item } from '@/lib/items'
import { suggestSpots } from '@/lib/recommend'
import { SHARE_SIZE, sharePath } from '@/lib/share'
import { rankedTaste, useTastes, type Taste } from '@/lib/taste'
import { list } from '@/lib/text'
import { readIds, SPOTS_EVENT, visitorKeys, writeIds } from '@/lib/visitor'
import Disc from './Disc'
import ShareButton, { ShareImageButton } from './ShareButton'

type Props = {
  /** Where the crowd ranks each item, by category: "Crowd #4", "New on the board", "Crowd #3 in LA". */
  crowd: Record<string, Record<number, string>>
}

/** The visitor's picks for one category, best first: only items they've actually compared. */
const myRanking = (category: Category, taste: Taste) =>
  rankedTaste(taste)
    .filter((entry) => entry.comps > 0)
    .flatMap((entry) => {
      const item = category.items.find((i) => i.id === entry.id)
      return item ? [{ item, ...entry }] : []
    })

type Ranking = ReturnType<typeof myRanking>

export default function MyFries({ crowd }: Props) {
  const fries = categories.fries
  // The server only sends the crowd's ranks for live categories.
  const shown = allCategories.filter((category) => crowd[category.key])
  const tastes = useTastes(shown)
  const mine = shown.map((category, i) => ({
    category,
    ranking: myRanking(category, tastes[i]),
    picks: tastes[i].comparisons,
  }))
  const keys = visitorKeys(fries)
  const [ready, setReady] = useState(false)
  const [been, setBeen] = useState<Set<number>>(new Set())

  useEffect(() => {
    const load = () => setBeen(readIds(keys.been) ?? new Set())
    /* eslint-disable react-hooks/set-state-in-effect */
    load()
    setReady(true)
    /* eslint-enable react-hooks/set-state-in-effect */
    window.addEventListener(SPOTS_EVENT, load)
    return () => window.removeEventListener(SPOTS_EVENT, load)
  }, [keys.been])

  // Storage is only readable after hydration; render nothing personal until then.
  if (!ready) return <div className="me placeholder" aria-hidden />

  const ranked = mine.filter((entry) => entry.ranking.length)
  const unranked = mine.filter((entry) => !entry.ranking.length).map((entry) => entry.category)
  const picks = mine.reduce((sum, entry) => sum + entry.picks, 0)
  const rankedCount = mine.reduce((sum, entry) => sum + entry.ranking.length, 0)
  const city = citiesFor(fries)[0]
  const tried = city ? localsIn(fries, city.key).filter((item) => been.has(item.id)) : []

  const markBeen = (item: Item) => {
    const next = new Set([...been, item.id])
    const asked = readIds(keys.asked) ?? new Set<number>()
    writeIds(keys.asked, new Set([...asked, item.id]))
    writeIds(keys.been, next)
    setBeen(next)
  }

  const startLinks = unranked.length > 0 && (
    <ul className="me-start">
      {unranked.map((category) => (
        <li key={category.key}>
          <Link href={category.home} className="cond">
            Start ranking {category.many} <span aria-hidden>→</span>
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="me">
      <header className="share-hero">
        <h1 className="cond">
          My <span>fries</span>
        </h1>
        <p>Your picks, your taste and where to eat next. It all stays on this device.</p>
      </header>

      <div className="me-stats">
        <div className="price">
          <b className="cond">{rankedCount}</b>
          <small>Things ranked</small>
        </div>
        <div className="price">
          <b className="cond">{picks}</b>
          <small>Picks made</small>
        </div>
        <div className="price">
          <b className="cond">{tried.length}</b>
          <small>{city ? `${city.short} spots had` : 'Spots had'}</small>
        </div>
      </div>

      {!ranked.length ? (
        <section className="me-empty">
          <h2 className="cond">Nothing ranked yet</h2>
          <p>Play a round of ten picks and your ranking and taste profile show up here.</p>
          {startLinks}
        </section>
      ) : (
        <>
          {ranked.map(({ category, ranking }) => (
            <MyCategory
              key={category.key}
              category={category}
              ranking={ranking}
              crowd={crowd[category.key]}
            >
              {category.key === 'fries' && city && (
                <div className="me-extra">
                  <h3 className="cond">Try next in {city.short}</h3>
                  <TryNext
                    city={city}
                    top={ranking.slice(0, SHARE_SIZE).map((entry) => entry.item)}
                    been={been}
                    onBeen={markBeen}
                  />
                </div>
              )}
            </MyCategory>
          ))}
          {startLinks}
        </>
      )}

      {city && tried.length > 0 && (
        <p className="me-note me-had">
          {city.short} spots you&apos;ve had: {list(tried.map((item) => item.name))}.{' '}
          <Link href={cityPath(fries, city)}>Edit on the {city.short} board</Link>
        </p>
      )}
    </div>
  )
}

type CategoryProps = {
  category: Category
  ranking: Ranking
  crowd: Record<number, string> | undefined
  children?: ReactNode
}

function MyCategory({ category, ranking, crowd, children }: CategoryProps) {
  const top = ranking.slice(0, SHARE_SIZE).map((entry) => entry.item)
  const profile = top.length >= 3 ? category.insights(top) : []
  const path = sharePath(
    category,
    top.map((item) => item.id)
  )
  const row = (entry: Ranking[number], i: number) => (
    <li key={entry.id}>
      <span className="n cond">{i + 1}</span>
      <Link href={itemPath(category, entry.item)}>{entry.item.name}</Link>
      <small>
        {entry.wins}–{entry.losses} · {crowd?.[entry.id] ?? 'Crowd –'}
      </small>
    </li>
  )

  return (
    <section className="me-card">
      <h2 className="cond">Your {category.many}</h2>
      {profile.length > 0 && (
        <div className="me-profile">
          {profile.map((insight) => (
            <div key={insight.label}>
              <small>{insight.label}</small>
              <b className="cond">{insight.value}</b>
            </div>
          ))}
        </div>
      )}
      <ol className="me-rank">{ranking.slice(0, SHARE_SIZE).map(row)}</ol>
      {ranking.length > SHARE_SIZE && (
        <details className="me-more">
          <summary>See all {ranking.length}</summary>
          <ol className="me-rank">
            {ranking.slice(SHARE_SIZE).map((entry, i) => row(entry, i + SHARE_SIZE))}
          </ol>
        </details>
      )}
      {top.length === SHARE_SIZE && (
        <div className="row-actions">
          <ShareImageButton
            className="btn primary"
            label="Share as image"
            path={path}
            text={`My top 5 ${category.many}. What's yours? fryranker.com`}
            filename={`my-${category.one}-order.png`}
          />
          <ShareButton
            className="btn"
            label="Share link"
            path={path}
            title={`My top 5 ${category.many}`}
            text={`My top 5 ${category.many}: ${list(top.map((item) => item.name))}. What's yours?`}
          />
        </div>
      )}
      {children}
    </section>
  )
}

type TryNextProps = {
  city: City
  top: Item[]
  been: Set<number>
  onBeen: (item: Item) => void
}

function TryNext({ city, top, been, onBeen }: TryNextProps) {
  const fries = categories.fries
  const suggestions = suggestSpots(
    top,
    localsIn(fries, city.key).filter((item) => !been.has(item.id))
  )
  if (!suggestions.length) {
    return (
      <p className="me-note">
        You&apos;ve had every spot on the {city.name} board. Suggest one we&apos;re missing on the{' '}
        <Link href={cityPath(fries, city)}>{city.short} board</Link>.
      </p>
    )
  }
  return (
    <ul className="me-try">
      {suggestions.map(({ item, reason }) => (
        <li key={item.id}>
          <Disc category={fries} item={item} />
          <div>
            <Link href={itemPath(fries, item)}>
              <b>{item.name}</b>
            </Link>
            <small>
              {item.place?.neighborhood} · {item.kind}
            </small>
            <p>{reason}</p>
            <span className="me-try-acts">
              <a href={directionsUrl(item)} target="_blank" rel="noopener">
                Directions
              </a>
              <button type="button" onClick={() => onBeen(item)}>
                I&apos;ve had it
              </button>
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
