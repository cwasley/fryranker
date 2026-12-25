import { categories, findItem, type Category } from './categories'
import type { Item } from './items'
import { DIRECT_VOTES } from './reveal'

/**
 * Matchups people search for ("McDonald's fries vs Five Guys"), by slug. Their pages are indexed
 * from day one and linked from their board. Every other pair stays `noindex` until it has
 * `DIRECT_VOTES` real votes. Until then a rivalry's split comes from the rankings, and its page
 * says so, like any other pair's. Never add a local spot: it has no national board.
 */
const picks: Record<Category['key'], [string, string][]> = {
  fries: [
    ['mcdonalds', 'five-guys'],
    ['mcdonalds', 'burger-king'],
    ['mcdonalds', 'wendys'],
    ['mcdonalds', 'in-n-out'],
    ['mcdonalds', 'chick-fil-a'],
    ['in-n-out', 'five-guys'],
    ['in-n-out', 'whataburger'],
    ['five-guys', 'shake-shack'],
    ['wendys', 'burger-king'],
    ['chick-fil-a', 'popeyes'],
    ['chick-fil-a', 'raising-canes'],
    ['chick-fil-a', 'arbys'],
    ['popeyes', 'kfc'],
  ],
  sauces: [
    ['chick-fil-a-sauce', 'canes-sauce'],
    ['canes-sauce', 'zax-sauce'],
    ['chick-fil-a-sauce', 'polynesian'],
    ['sweet-and-sour', 'bbq'],
    ['fire-sauce', 'diablo-sauce'],
  ],
  burgers: [
    ['big-mac', 'whopper'],
    ['big-mac', 'quarter-pounder-with-cheese'],
    ['quarter-pounder-with-cheese', 'daves-single'],
    ['whopper', 'daves-single'],
    ['double-double', 'five-guys-cheeseburger'],
    ['double-double', 'shackburger'],
    ['double-double', 'whataburger'],
  ],
  nuggets: [
    ['mcdonalds', 'chick-fil-a'],
    ['mcdonalds', 'wendys'],
    ['mcdonalds', 'burger-king'],
    ['mcdonalds', 'kfc'],
    ['wendys', 'wendys-spicy'],
    ['chick-fil-a', 'chick-fil-a-grilled'],
    ['chick-fil-a', 'kfc'],
  ],
}

// Resolved once at startup, so a typo or a renamed slug fails the build instead of a page.
const resolved = Object.fromEntries(
  Object.entries(picks).map(([key, pairs]) => {
    const category = categories[key as Category['key']]
    return [
      key,
      pairs.map(([a, b]): [Item, Item] => {
        const first = findItem(category, a)
        const second = findItem(category, b)
        if (!first || !second || first.city || second.city || a === b) {
          throw new Error(`Rivalry ${key}: ${a} vs ${b} needs two different national items`)
        }
        return [first, second]
      }),
    ]
  })
) as Record<Category['key'], [Item, Item][]>

/** The category's hand-picked rivalries, in the order its board lists them. */
export const rivalriesFor = (category: Category) => resolved[category.key]

const isRivalry = (category: Category, a: Item, b: Item) =>
  resolved[category.key].some(
    ([x, y]) => (x.id === a.id && y.id === b.id) || (x.id === b.id && y.id === a.id)
  )

/** Search may show a matchup page: a hand-picked rivalry, or a pair with enough direct votes. */
export const indexableMatchup = (category: Category, a: Item, b: Item, directVotes: number) =>
  directVotes >= DIRECT_VOTES || isRivalry(category, a, b)

/** `rel` for a link to a matchup page: `nofollow` exactly when that page is `noindex`. */
export const matchupRel = (category: Category, a: Item, b: Item, directVotes: number) =>
  indexableMatchup(category, a, b, directVotes) ? undefined : 'nofollow'
