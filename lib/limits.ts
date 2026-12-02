import { claim } from './allowance'
import { clientKeys } from './vote'
import type { db } from './db'

/**
 * A per-IP allowance for actions other than votes, counted in `vote_events` under its own scope
 * (old rows are swept after two days, so windows up to a day work).
 */
export async function allow(
  sql: ReturnType<typeof db>,
  request: Request,
  scope: string,
  limit: number,
  window: '1 minute' | '1 hour' | '1 day'
) {
  const { network } = clientKeys(request, scope)
  return claim(sql, network.key, [{ ...network, limit }], window)
}
