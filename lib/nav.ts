/**
 * What the site header needs to know about each category. Kept apart from `lib/categories.ts` so
 * the header, which is on every page, doesn't ship every item's data to the browser.
 */
export const nav = {
  fries: { key: 'fries', home: '/', base: '/fries', navLabel: 'Fries' },
  sauces: { key: 'sauces', home: '/sauces', base: '/sauces', navLabel: 'Sauces' },
  burgers: { key: 'burgers', home: '/burgers', base: '/burgers', navLabel: 'Burgers' },
  nuggets: { key: 'nuggets', home: '/nuggets', base: '/nuggets', navLabel: 'Nuggets' },
} as const

export type NavCategory = (typeof nav)[keyof typeof nav]

export const navList: NavCategory[] = Object.values(nav)
