export type BurgerBuild = 'single' | 'double' | 'smash' | 'bacon' | 'decker' | 'ring' | 'slider'

export type Item = {
  /** With the category, the primary key in `items`. Never renumber: votes and matchups reference it. */
  id: number
  /** URL segment for the item's page. Never change one that has shipped: it breaks inbound links. */
  slug: string
  name: string
  fullName: string
  /** Fry or nugget style, or the restaurant for sauces and burgers. */
  kind: string
  /** Sauce color for its dipping-cup glyph. */
  color?: string
  /** A burger's build, for its glyph. */
  build?: BurgerBuild
  tags: string[]
  note: string
  /** A few sentences for the item's page: what it is and what sets it apart. Facts only. */
  about?: string
  /**
   * Set for local spots: the city whose board they're on (a key from `lib/cities.ts`). Chains leave
   * it unset and appear on the national board.
   */
  city?: string
  /** Where to find a local spot. */
  place?: { neighborhood: string; address: string; lat: number; lng: number }
}

export const isLocal = (item: Item) => item.city !== undefined

/** The item minus its About text (only its own page shows it), for props sent to the browser. */
export const withoutAbout = <T extends Item>(item: T): T => ({ ...item, about: undefined })

/** Opens the spot in the visitor's maps app. No API key: it's a plain search link. */
export const directionsUrl = (item: Item) =>
  item.place &&
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.name}, ${item.place.address}`)}`

/**
 * Whether these items share a board: no two are local spots from different cities. Chains are on
 * every board.
 */
export const sameBoard = (...items: Item[]) =>
  new Set(items.flatMap((item) => (item.city === undefined ? [] : [item.city]))).size <= 1
