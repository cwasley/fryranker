import { timingSafeEqual } from 'node:crypto'
import { db } from '@/lib/db'

/** How far back the busiest hour of votes is measured. The full live check runs every 3 hours. */
const WINDOW_HOURS = 4

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

function authorized(request: Request) {
  const token = process.env.HEALTH_CHECK_TOKEN
  const given = request.headers.get('authorization')?.replace(/^Bearer /, '')
  if (!token || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * `GET /api/health` for the live check (`scripts/live-check.mts`): whether the database answers,
 * and the busiest hour of votes lately. Every call wakes Neon, so only the check's token gets an
 * answer. Anyone else gets a 404 before any query, or calling it in a loop would spend the month's
 * compute.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return new Response('Not found', { status: 404 })
  try {
    const [row] = (await db()`
      SELECT COALESCE(MAX(votes), 0)::int AS busiest FROM (
        SELECT COUNT(*) AS votes FROM votes
        WHERE created_at > NOW() - make_interval(hours => ${WINDOW_HOURS})
        GROUP BY date_trunc('hour', created_at)
      ) hours
    `) as { busiest: number }[]
    return json({ ok: true, busiestHour: row.busiest, windowHours: WINDOW_HOURS })
  } catch {
    return json({ ok: false, error: 'The database did not answer' }, 503)
  }
}
