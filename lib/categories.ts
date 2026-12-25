import { fries } from './data/fries'
import { localFries } from './data/local/fries'
import { sauces } from './data/sauces'
import { burgers } from './data/burgers'
import { nuggets } from './data/nuggets'
import { cities, type City } from './cities'
import { nav, navList, type NavCategory } from './nav'
import type { Item } from './items'

export type Insight = { label: string; value: string; hint: string }

export type Category = {
  /** Also the `category` value on this category's rows in `items`, `matchups` and `votes`. */
  key: 'fries' | 'sauces' | 'burgers' | 'nuggets'
  items: Item[]
  /** Where the ranker lives. */
  home: string
  /** Prefix for item, matchup and share pages. */
  base: string
  navLabel: string
  one: string
  many: string
  /** "fast food fries": the phrase people search for. */
  plural: string
  kindLabel: string
  /** Heading for the item page's tag list. */
  ticketTitle: string
  voteApi: string
  storageKey: string
  insights: (top: Item[]) => Insight[]
  matchupTitle: (a: Item, b: Item) => string
}

const countMatches = (items: Item[], pattern: RegExp) =>
  items.filter((item) => item.tags.some((tag) => pattern.test(tag))).length

const leading = (counts: Map<string, number>, fallback: string) => {
  let best = fallback
  let bestCount = 0
  for (const [key, count] of counts) {
    if (count > bestCount) {
      best = key
      bestCount = count
    }
  }
  return best
}

const styleBucket = (style: string) => {
  const s = style.toLowerCase()
  if (s.includes('waffle')) return 'Waffle'
  if (s.includes('curly')) return 'Curly'
  if (s.includes('wedge')) return 'Wedges'
  if (s.includes('tots')) return 'Tots'
  if (s.includes('crinkle')) return 'Crinkle'
  if (s.includes('shoestring') || s.includes('thin')) return 'Shoestring'
  if (s.includes('thick') || s.includes('boardwalk')) return 'Thick Cut'
  if (s.includes('fresh')) return 'Fresh Cut'
  return 'Classic'
}

const fryInsights = (top: Item[]): Insight[] => {
  const styles = new Map<string, number>()
  for (const item of top) {
    const bucket = styleBucket(item.kind)
    styles.set(bucket, (styles.get(bucket) ?? 0) + 1)
  }
  const spice = countMatches(top, /spice|cajun|nacho|pepper|heat|cumin|max seasoning/i)
  const crunch = countMatches(top, /crisp|crispy|snappy|crunch|shell|edges/i)
  const soft = countMatches(top, /soft|fluffy|plush|melt/i)
  return [
    {
      label: 'Texture',
      value:
        crunch > soft
          ? 'Crunch-chaser'
          : soft > crunch
            ? 'Soft-center loyalist'
            : 'Texture-agnostic',
      hint: 'Crunch vs soft',
    },
    {
      label: 'Seasoning',
      value: spice >= 3 ? 'Seasoning-forward' : spice === 2 ? 'Balanced' : 'Clean + classic',
      hint: 'Based on winners',
    },
    { label: 'Style lane', value: leading(styles, 'Mixed bag'), hint: 'Top 5 trend' },
  ]
}

const sauceInsights = (top: Item[]): Insight[] => {
  const heat = countMatches(top, /spice|spicy|heat|hot|fire|diablo|cajun/i)
  const creamy = countMatches(top, /creamy|mayo|ranch/i)
  const tangy = countMatches(top, /tangy|vinegar|mustard|sweet/i)
  return [
    {
      label: 'Texture',
      value: creamy > tangy ? 'Creamy lover' : tangy > creamy ? 'Tangy fan' : 'Texture-agnostic',
      hint: 'Creamy vs tangy',
    },
    {
      label: 'Heat level',
      value: heat >= 3 ? 'Heat-seeker' : heat === 2 ? 'Balanced' : 'Mild & creamy',
      hint: 'Based on winners',
    },
  ]
}

const STACKED = new Set(['double', 'bacon', 'decker'])

const burgerInsights = (top: Item[]): Insight[] => {
  const smash = top.filter((item) => item.build === 'smash').length
  const stacked = top.filter((item) => item.build && STACKED.has(item.build)).length
  const bacon = countMatches(top, /bacon/i)
  return [
    {
      label: 'Patty',
      value: smash >= 3 ? 'Smash devotee' : smash === 0 ? 'Thick + juicy' : 'Patty-agnostic',
      hint: 'Smashed vs thick',
    },
    {
      label: 'Stack',
      value: stacked >= 3 ? 'Go big' : stacked <= 1 ? 'Keep it single' : 'Balanced',
      hint: 'Based on winners',
    },
    {
      label: 'Toppings',
      value: bacon >= 2 ? 'Bacon person' : 'Classic build',
      hint: 'Top 5 trend',
    },
  ]
}

const nuggetInsights = (top: Item[]): Insight[] => {
  const styles = new Map<string, number>()
  for (const item of top) styles.set(item.kind, (styles.get(item.kind) ?? 0) + 1)
  const hand = styles.get('Hand-breaded') ?? 0
  const spicy = styles.has('Spicy')
  return [
    {
      label: 'Breading',
      value:
        hand >= 3
          ? 'Hand-breaded fan'
          : styles.has('Grilled')
            ? 'Breading optional'
            : 'Classic crunch',
      hint: 'Based on winners',
    },
    {
      label: 'Heat',
      value: spicy ? 'Brings the heat' : 'Saves it for the sauce',
      hint: 'Spicy vs mild',
    },
    { label: 'Style lane', value: leading(styles, 'Mixed bag'), hint: 'Top 5 trend' },
  ]
}

export const categories: Record<Category['key'], Category> = {
  fries: {
    ...nav.fries,
    items: [...fries, ...localFries],
    one: 'fry',
    many: 'fries',
    plural: 'fast food fries',
    kindLabel: 'Cut',
    ticketTitle: "What you're getting",
    voteApi: '/api/vote',
    storageKey: 'fryranker',
    insights: fryInsights,
    matchupTitle: (a, b) => `${a.name} vs ${b.name} Fries`,
  },
  sauces: {
    ...nav.sauces,
    items: sauces,
    one: 'sauce',
    many: 'sauces',
    plural: 'fast food sauces',
    kindLabel: 'From',
    ticketTitle: "What's in the cup",
    voteApi: '/api/sauces/vote',
    storageKey: 'sauceranker',
    insights: sauceInsights,
    matchupTitle: (a, b) => `${a.fullName} vs ${b.fullName}`,
  },
  burgers: {
    ...nav.burgers,
    items: burgers,
    one: 'burger',
    many: 'burgers',
    plural: 'fast food burgers',
    kindLabel: 'From',
    ticketTitle: "What's on it",
    voteApi: '/api/burgers/vote',
    storageKey: 'burgerranker',
    insights: burgerInsights,
    matchupTitle: (a, b) => `${a.fullName} vs ${b.fullName}`,
  },
  nuggets: {
    ...nav.nuggets,
    items: nuggets,
    one: 'nugget',
    many: 'nuggets',
    plural: 'fast food chicken nuggets',
    kindLabel: 'Style',
    ticketTitle: "What's in the box",
    voteApi: '/api/nuggets/vote',
    storageKey: 'nuggetranker',
    insights: nuggetInsights,
    matchupTitle: (a, b) => `${a.name} vs ${b.name} Nuggets`,
  },
}

/**
 * Which categories the site shows. To test a new one on preview first, set it to
 * `process.env.VERCEL_ENV !== 'production'`: in production every page, matchup, share link,
 * preview image, vote, sitemap entry and the nav tab then 404s or disappears. Server-only: the
 * browser has no `VERCEL_ENV`, so client components get the live categories from server props.
 */
const live: Record<Category['key'], boolean> = {
  fries: true,
  sauces: true,
  burgers: true,
  nuggets: process.env.VERCEL_ENV !== 'production',
}

/** Every category, live or not. Only database setup uses this, so rows exist before launch. */
export const allCategories = Object.values(categories)

/** The categories the site shows. */
export const categoryList = allCategories.filter((category) => live[category.key])

export const getCategory = (key: string): Category | undefined =>
  Object.hasOwn(categories, key) && live[key as Category['key']]
    ? categories[key as Category['key']]
    : undefined

/** Header tabs for the live categories, for the layout to pass to `SiteHeader`. */
export const liveNav: NavCategory[] = navList.filter((c) => live[c.key])

export const itemPath = (category: Category, item: Item) => `${category.base}/${item.slug}`

/** Matchup pages list the pair in slug order so each pair has one URL. */
export const matchupPath = (category: Category, a: Item, b: Item) => {
  const [first, second] = a.slug < b.slug ? [a, b] : [b, a]
  return `${category.base}/${first.slug}/vs/${second.slug}`
}

export const findItem = (category: Category, slug: string) =>
  category.items.find((item) => item.slug === slug)

/** Local spots on a city's board. */
export const localsIn = (category: Category, cityKey: string) =>
  category.items.filter((item) => item.city === cityKey)

/** Cities where this category has local spots. */
export const citiesFor = (category: Category) =>
  cities.filter((city) => category.items.some((item) => item.city === city.key))

/** The city board's URL, e.g. `/fries/in/los-angeles`. */
export const cityPath = (category: Category, city: City) => `${category.base}/in/${city.key}`
