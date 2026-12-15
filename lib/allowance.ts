import type { db } from './db'

/** One counter in `vote_events`: a hashed key, its scope, and how many it allows per window. */
export type Allowance = { key: string; scope: string; limit: number }

/** Windows an allowance can count over. `vote_events` keeps two days of rows. */
export type Window = '1 minute' | '30 minutes' | '1 hour' | '1 day'

/**
 * Counts one use against every allowance, or none if any is used up. The check and the insert run
 * in one transaction that first takes a lock on `lockKey`, so a burst of parallel requests from
 * one client is counted one at a time instead of all reading the same count before any insert.
 * Resolves to whether the use was allowed.
 */
export async function claim(
  sql: ReturnType<typeof db>,
  lockKey: string,
  allowances: Allowance[],
  window: Window
) {
  const keys = allowances.map((a) => a.key)
  const scopes = allowances.map((a) => a.scope)
  const limits = allowances.map((a) => a.limit)
  const [, inserted] = await sql.transaction([
    // Held until the transaction ends. Other uses with the same lock key wait here.
    sql`SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0))`,
    sql`
      INSERT INTO vote_events (key, scope)
      SELECT v.key, v.scope FROM unnest(${keys}::text[], ${scopes}::text[]) AS v (key, scope)
      WHERE NOT EXISTS (
        SELECT 1
        FROM unnest(${keys}::text[], ${scopes}::text[], ${limits}::int[]) AS a (key, scope, max)
        WHERE (
          SELECT COUNT(*) FROM vote_events e
          WHERE e.key = a.key AND e.scope = a.scope AND e.created_at > NOW() - ${window}::interval
        ) >= a.max
      )
      RETURNING id
    `,
  ])
  return (inserted as unknown[]).length > 0
}
