import { createHash } from 'node:crypto'
import { checkBotId } from 'botid/server'
import { revalidateTag } from 'next/cache'
import { getCategory, type Category } from './categories'
import { VOTE_REFRESH_WINDOW, VOTES_TAG } from './data-cache'
import { db } from './db'
import { GLOBAL_K } from './elo'
import { claim, type Allowance } from './allowance'
import { sameBoard } from './items'

/** Votes a minute from one visitor (IP plus browser). */
const DEFAULT_LIMIT_PER_MINUTE = 30
/**
 * Votes a minute from one IP address, across every browser on it. Higher than the visitor limit
 * so people sharing a network (phone carriers, offices, campuses) don't block each other, but it
 * stops a script from dodging the visitor limit by sending a new user agent with each vote.
 */
const DEFAULT_IP_LIMIT_PER_MINUTE = 120

export function clientKeys(request: Request, scope: string) {
  // On Vercel, x-forwarded-for is set by the platform, so clients can't spoof it.
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = forwarded || request.headers.get('x-real-ip')?.trim() || 'unknown'
  const ua = request.headers.get('user-agent') || 'unknown'
  const salt = process.env.RATE_LIMIT_SALT || process.env.DATABASE_URL || 'fallback-salt'
  const hash = (value: string) => createHash('sha256').update(`${salt}|${value}`).digest('hex')
  return {
    visitor: { key: hash(`${scope}|${ip}|${ua}`), scope },
    network: { key: hash(`${scope}|ip|${ip}`), scope: `${scope}:ip` },
  }
}

/** One site-wide allowance: votes refresh the cached standings at most once per window. */
const REFRESH: Allowance = { key: 'standings', scope: 'refresh', limit: 1 }

/**
 * Pages read cached standings (lib/data-cache.ts). Marks them stale so the next visitor's page
 * picks up this vote while the database is awake anyway, unless another vote already did within
 * `VOTE_REFRESH_WINDOW`: every refresh rewrites the cache and the pages built from it, and
 * Vercel's Hobby plan pauses the site past 200,000 cache writes a month. A vote that skips the
 * refresh still shows up by the next one, or within the hour. The vote is already saved, so a
 * failure here is logged and doesn't fail it.
 */
async function refreshStandings(sql: ReturnType<typeof db>) {
  try {
    if (await claim(sql, `refresh:${REFRESH.key}`, [REFRESH], VOTE_REFRESH_WINDOW)) {
      revalidateTag(VOTES_TAG, 'max')
    }
  } catch (error) {
    console.error('Error refreshing standings after a vote:', error)
  }
}

/** Everything one vote writes, in order. The second statement returns the two updated rows. */
export function voteStatements(
  sql: ReturnType<typeof db>,
  category: Category,
  winnerId: number,
  loserId: number
) {
  return [
    // Locking both rows first makes the read-modify-write below safe under concurrent votes.
    sql`
      SELECT id FROM items
      WHERE category = ${category.key} AND id IN (${winnerId}, ${loserId})
      ORDER BY id FOR UPDATE
    `,
    sql`
      WITH d AS (
        SELECT ROUND(${GLOBAL_K} * (1 - 1 / (1 + POWER(10, (l.score - w.score) / 400.0))))::int AS delta
        FROM items w, items l
        WHERE w.category = ${category.key} AND w.id = ${winnerId}
          AND l.category = ${category.key} AND l.id = ${loserId}
      ),
      -- The vote log keeps the points that changed hands, so standings can be rewound in time.
      logged AS (
        INSERT INTO votes (category, winner, loser, delta)
        SELECT ${category.key}, ${winnerId}, ${loserId}, delta FROM d
      )
      UPDATE items t
      SET score = t.score + CASE WHEN t.id = ${winnerId} THEN d.delta ELSE -d.delta END,
          battles = t.battles + 1
      FROM d WHERE t.category = ${category.key} AND t.id IN (${winnerId}, ${loserId})
      RETURNING t.id, t.score, t.battles
    `,
    sql`
      INSERT INTO matchups (category, a, b, a_wins, b_wins)
      VALUES (
        ${category.key}, LEAST(${winnerId}::int, ${loserId}::int), GREATEST(${winnerId}::int, ${loserId}::int),
        CASE WHEN ${winnerId}::int < ${loserId}::int THEN 1 ELSE 0 END,
        CASE WHEN ${winnerId}::int < ${loserId}::int THEN 0 ELSE 1 END
      )
      ON CONFLICT (category, a, b) DO UPDATE
      SET a_wins = matchups.a_wins + EXCLUDED.a_wins, b_wins = matchups.b_wins + EXCLUDED.b_wins
    `,
  ]
}

/** Vercel BotID's verdict. Needs the client setup in instrumentation-client.ts. */
async function fromBot() {
  try {
    const { isBot } = await checkBotId()
    return isBot
  } catch (error) {
    // The rate limits still apply. Refusing here would turn a Vercel hiccup into lost votes.
    console.error('BotID check failed:', error)
    return false
  }
}

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

export async function recordVote(request: Request, categoryKey: string) {
  const category = getCategory(categoryKey)
  if (!category) return json({ error: 'Unknown category' }, 404)

  const body = await request.json().catch(() => null)
  const winnerId = body?.winnerId
  const loserId = body?.loserId
  const ids = new Set(category.items.map((item) => item.id))
  if (!ids.has(winnerId) || !ids.has(loserId) || winnerId === loserId) {
    return json({ error: 'Invalid winner or loser ID' }, 400)
  }
  // Local spots only meet chains and spots from their own city (the ranker never offers more).
  if (!sameBoard(...category.items.filter((item) => item.id === winnerId || item.id === loserId))) {
    return json({ error: 'Those two are on different city boards' }, 400)
  }

  if (await fromBot()) return json({ error: 'Vote not accepted' }, 403)

  const sql = db()
  const keys = clientKeys(request, category.key)
  const limit = Number(process.env.RATE_LIMIT_PER_MINUTE || DEFAULT_LIMIT_PER_MINUTE)
  const ipLimit = Number(process.env.RATE_LIMIT_PER_IP_PER_MINUTE || DEFAULT_IP_LIMIT_PER_MINUTE)

  try {
    // Counts the vote against both limits in one locked step, so a burst sent in parallel can't
    // all pass the check before any of it is counted.
    const allowed = await claim(
      sql,
      keys.network.key,
      [
        { ...keys.visitor, limit },
        { ...keys.network, limit: ipLimit },
      ],
      '1 minute'
    )
    if (!allowed) {
      return json({ error: 'Rate limited. Please slow down.' }, 429, { 'Retry-After': '60' })
    }

    const [, updated] = await sql.transaction(voteStatements(sql, category, winnerId, loserId))

    await refreshStandings(sql)

    if (Math.random() < 0.01) {
      await sql`DELETE FROM vote_events WHERE created_at < NOW() - INTERVAL '2 days'`
    }

    const rows = updated as { id: number; score: number; battles: number }[]
    const winner = rows.find((row) => row.id === winnerId)
    const loser = rows.find((row) => row.id === loserId)
    if (!winner || !loser) return json({ error: 'Item not found' }, 404)

    return json({
      success: true,
      updates: {
        winner: { id: winnerId, newScore: winner.score, battles: winner.battles },
        loser: { id: loserId, newScore: loser.score, battles: loser.battles },
      },
    })
  } catch (error) {
    console.error('Error recording vote:', error)
    return json({ error: 'Failed to record vote' }, 500)
  }
}
