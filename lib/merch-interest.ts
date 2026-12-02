import { unstable_cache } from 'next/cache'
import { DATA_REVALIDATE, MERCH_TAG } from './data-cache'
import { db } from './db'

/** "Want this?" counts by design id, cached like the vote data (see `lib/data-cache.ts`). */
export const getMerchInterest = unstable_cache(
  async (): Promise<Record<string, number>> => {
    const rows = (await db()`SELECT design, count FROM merch_interest`) as {
      design: string
      count: number
    }[]
    return Object.fromEntries(rows.map((row) => [row.design, row.count]))
  },
  ['merch-interest'],
  { revalidate: DATA_REVALIDATE, tags: [MERCH_TAG] }
)
