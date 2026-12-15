import type { MetadataRoute } from 'next'
import { categoryList, citiesFor, cityPath, itemPath, matchupPath } from '@/lib/categories'
import { sameBoard } from '@/lib/items'
import { absoluteUrl } from '@/lib/site'
import { indexableMatchup, rivalriesFor } from '@/lib/rivalries'
import { getMatchups } from '@/lib/standings'

// Daily, and from the same copy as the matchup pages, so a matchup is listed the day its page
// stops saying noindex.
export const revalidate = 86400

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/how-it-works'), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl('/privacy'), changeFrequency: 'yearly', priority: 0.2 },
    { url: absoluteUrl('/merch'), changeFrequency: 'monthly', priority: 0.2 },
  ]
  for (const category of categoryList) {
    entries.push({ url: absoluteUrl(category.home), changeFrequency: 'hourly', priority: 1 })
    for (const city of citiesFor(category)) {
      entries.push({
        url: absoluteUrl(cityPath(category, city)),
        changeFrequency: 'hourly',
        priority: 0.9,
      })
    }
    for (const item of category.items) {
      entries.push({
        url: absoluteUrl(itemPath(category, item)),
        changeFrequency: 'daily',
        priority: 0.8,
      })
    }
    const matchups = await getMatchups(category, 'daily')
    const paths = new Set(rivalriesFor(category).map(([a, b]) => matchupPath(category, a, b)))
    for (const pair of matchups.pairs) {
      const a = category.items.find((item) => item.id === pair.a)
      const b = category.items.find((item) => item.id === pair.b)
      if (
        a &&
        b &&
        sameBoard(a, b) &&
        indexableMatchup(category, a, b, pair.a_wins + pair.b_wins)
      ) {
        paths.add(matchupPath(category, a, b))
      }
    }
    for (const path of paths) {
      entries.push({ url: absoluteUrl(path), changeFrequency: 'weekly', priority: 0.5 })
    }
  }
  return entries
}
