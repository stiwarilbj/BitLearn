// The read and the attempt to claim a seat are separate events for each buyer.
export function reservations(schedule: string, guarded: boolean) {
  const seen: Record<string, number> = {},
    confirmed: string[] = []
  let remaining = 1
  return [...schedule].map((buyer) => {
    const read = seen[buyer] === undefined
    if (read) seen[buyer] = remaining
    else if ((guarded ? remaining : seen[buyer]) > 0) {
      confirmed.push(buyer)
      remaining = 0
    }
    return {
      buyer,
      remaining,
      confirmed: [...confirmed],
      action: read ? 'Saw ' + remaining : confirmed.includes(buyer) ? 'Confirmed' : 'Sold out',
    }
  })
}

export function waterfall(rtt: number, server: number, mode: number) {
  const phases = [mode === 0 ? rtt : 0, mode === 2 ? 0 : rtt, mode === 2 ? 0 : rtt, rtt, server]
  return { phases, total: phases.reduce((a, b) => a + b, 0) }
}

// Each entry represents a leaf record. Count candidates after the seek, excluding tree navigation and table fetches.
export const orders = ['A', 'B', 'C'].flatMap((customer) =>
  Array.from({ length: 4 }, (_, i) => ({ customer, day: i + 1 })),
)
export function lookup(plan: number, owner: string, day: number) {
  const entries = plan === 0 ? [...orders].sort((a, b) => a.day - b.day) : orders
  const match = (row: (typeof orders)[number]) => row.customer === owner && row.day >= day
  const rows = entries.map((row, i) => ({
    ...row,
    index: i,
    hit: match(row),
    seen: plan === 0 || (plan === 1 ? row.customer === owner : match(row)),
  }))
  return { rows, examined: rows.filter((r) => r.seen).length, returned: rows.filter((r) => r.hit).length }
}
export function prices(ttl: number, update: number, invalidate: boolean) {
  let cache = 0,
    expires = 0
  return Array.from({ length: 13 }, (_, time) => {
    const source = time < update ? 10 : 16
    if (time === update && invalidate) expires = time
    const hit = time < expires
    if (!hit) {
      cache = source
      expires = time + ttl
    }
    return { time, source, cache, hit, stale: cache !== source, expires }
  })
}

export function backlog(workers: number, slots: number, burst: number) {
  let queued = 0
  return Array.from({ length: 10 }, (_, i) => {
    const arrivals = i < 4 ? burst : 2
    const available = queued + arrivals
    const done = Math.min(available, workers)
    const lost = Math.max(0, available - done - slots)
    queued = available - done - lost
    return { arrivals, done, lost, queued }
  })
}
export function drawRound<T>(pool: T[], count: number) {
  const remaining = [...pool]
  return Array.from(
    { length: Math.min(count, pool.length) },
    () => remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0],
  )
}
