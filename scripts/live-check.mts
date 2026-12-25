/**
 * Checks the live site: `node scripts/live-check.mts [--quick] [--report report.md]`.
 *
 * - `--quick` (hourly): the key pages load with their content, and the preview image each one
 *   advertises is a real PNG. Pages are served from cache, so this barely touches the database.
 * - Full (every 3 hours): also `/api/health`, which fails if Neon doesn't answer or votes spike.
 *   It wakes the database, which is why it runs less often. Needs `HEALTH_CHECK_TOKEN`.
 *
 * `SITE_URL` picks the site (default production). Exits 1 if anything fails.
 * `.github/workflows/live-check.yml` runs it and opens an issue on failure.
 */
import { writeFileSync } from 'node:fs'

const SITE = (process.env.SITE_URL || 'https://fryranker.com').replace(/\/$/, '')
const quick = process.argv.includes('--quick')
const reportAt = process.argv.indexOf('--report')
const reportPath = reportAt === -1 ? undefined : process.argv[reportAt + 1]

/** Votes in one hour that look like spam rather than people. Real traffic peaked at 40 (Nov 2026). */
const SPIKE_PER_HOUR = 300

const PAGES: { path: string; text: string }[] = [
  { path: '/', text: 'Best Fast Food Fries' },
  { path: '/sauces', text: 'Best Fast Food Sauces' },
  { path: '/fries/five-guys', text: 'Five Guys Fries' },
  { path: '/sauces/chick-fil-a-sauce', text: 'Chick-fil-A Sauce' },
  { path: '/fries/five-guys/vs/mcdonalds', text: 'Five Guys' },
  { path: '/fries/in/los-angeles', text: 'Los Angeles' },
  { path: '/top/fries/1-0-2-3-4', text: 'FryRanker' },
]

/**
 * Boards added after launch, their own page first. Checked like `PAGES` whenever the site's header
 * links to them. If one is hidden (see `live` in lib/categories.ts), its page must 404, so a hidden
 * board can't leak unnoticed.
 */
const BOARDS: (typeof PAGES)[] = [
  [
    { path: '/burgers', text: 'Best Fast Food Burgers' },
    { path: '/burgers/whopper', text: 'Burger King Whopper' },
  ],
  [
    { path: '/nuggets', text: 'Best Fast Food Chicken Nuggets' },
    { path: '/nuggets/mcdonalds', text: 'Chicken McNuggets' },
  ],
]

const get = (url: string, init: RequestInit = {}) =>
  fetch(url, {
    ...init,
    headers: { 'User-Agent': 'fryranker-live-check', ...init.headers },
    signal: AbortSignal.timeout(30_000),
  })

/** A failure message, or undefined when the check passes. */
type Check = { name: string; run: () => Promise<string | undefined> }

const pageCheck = ({ path, text }: (typeof PAGES)[number]): Check => ({
  name: path,
  run: async () => {
    const res = await get(SITE + path)
    if (res.status !== 200) return `status ${res.status}`
    const html = await res.text()
    if (!html.includes(text)) return `"${text}" missing from the page`
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1]?.replaceAll('&amp;', '&')
    if (!image) return 'no preview image in the page'
    // Images are checked on this site even when the page names the production address.
    const imageUrl = new URL(image)
    const img = await get(SITE + imageUrl.pathname + imageUrl.search)
    const type = img.headers.get('content-type') ?? ''
    const bytes = (await img.arrayBuffer()).byteLength
    if (img.status !== 200 || !type.startsWith('image/') || bytes < 1000) {
      return `preview image ${imageUrl.pathname}: status ${img.status}, ${type}, ${bytes} bytes`
    }
  },
})

const sitemapCheck: Check = {
  name: '/sitemap.xml',
  run: async () => {
    const res = await get(`${SITE}/sitemap.xml`)
    if (res.status !== 200) return `status ${res.status}`
    if (!(await res.text()).includes('<urlset')) return 'not a sitemap'
  },
}

const healthCheck: Check = {
  name: '/api/health (database and vote rate)',
  run: async () => {
    const token = process.env.HEALTH_CHECK_TOKEN
    if (!token) return 'HEALTH_CHECK_TOKEN is not set'
    const res = await get(`${SITE}/api/health`, { headers: { Authorization: `Bearer ${token}` } })
    const body = (await res.json().catch(() => null)) as {
      ok?: boolean
      busiestHour?: number
      error?: string
    } | null
    if (res.status !== 200 || !body?.ok) {
      return `status ${res.status}${body?.error ? `: ${body.error}` : ''}`
    }
    if ((body.busiestHour ?? 0) > SPIKE_PER_HOUR) {
      return `${body.busiestHour} votes in one hour (alert above ${SPIKE_PER_HOUR}). Check /admin and vote_events for spam.`
    }
  },
}

/** Runs a check, retrying once after a pause so one slow response doesn't raise an alert. */
async function attempt(check: Check) {
  const once = () => check.run().catch((error: unknown) => String(error))
  const first = await once()
  if (!first) return undefined
  await new Promise((resolve) => setTimeout(resolve, 15_000))
  return once()
}

const hiddenCheck = (path: string): Check => ({
  name: `${path} (hidden until launch)`,
  run: async () => {
    const res = await get(SITE + path)
    if (res.status !== 404) return `status ${res.status}, expected 404 while it is hidden`
  },
})

/** Undefined when the home page doesn't load: its own check reports that. */
const home = await get(`${SITE}/`)
  .then((res) => (res.ok ? res.text() : undefined))
  .catch(() => undefined)

const boardChecks =
  home === undefined
    ? []
    : BOARDS.flatMap((pages) =>
        home.includes(`href="${pages[0].path}"`)
          ? pages.map(pageCheck)
          : [hiddenCheck(pages[0].path)]
      )

const checks = [
  ...PAGES.map(pageCheck),
  ...boardChecks,
  sitemapCheck,
  ...(quick ? [] : [healthCheck]),
]
const results = await Promise.all(
  checks.map(async (check) => ({ name: check.name, failure: await attempt(check) }))
)
const failed = results.filter((result) => result.failure)
const kind = quick ? 'Quick check' : 'Full check'
const lines = [
  `# ${kind} ${failed.length ? 'failed' : 'passed'} on ${SITE} at ${new Date().toISOString()}`,
  '',
  ...results.map(({ name, failure }) =>
    failure ? `- FAIL ${name}: ${failure}` : `- PASS ${name}`
  ),
]
const report = `${lines.join('\n')}\n`
if (reportPath) writeFileSync(reportPath, report)
process.stdout.write(report)
process.exitCode = failed.length ? 1 : 0
