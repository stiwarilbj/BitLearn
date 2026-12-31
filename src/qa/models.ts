export function fare(age: number, cutoff: number, fixed: boolean) {
  const expected = age <= cutoff ? 4 : 8
  const charged = age < cutoff || (fixed && age === cutoff) ? 4 : 8
  return { expected, charged, pass: expected === charged }
}
export const factors = [
  ['Phone', 'Kiosk'],
  ['EN', 'FR'],
  ['Card', 'Cash'],
]
export const triples = Array.from({ length: 8 }, (_, i) => factors.map((f, j) => f[(i >> j) & 1]))
export function coverage(rows: number[]) {
  return [
    [0, 1],
    [0, 2],
    [1, 2],
  ].map(([i, j]) =>
    factors[i].flatMap((a) =>
      factors[j].map((b) => ({
        label: a + ' + ' + b,
        hits: rows.filter((id) => triples[id][i] === a && triples[id][j] === b).length,
      })),
    ),
  )
}
export function fixtures(rows: string[], fresh: boolean, elapsed: number) {
  let held = false
  return rows.map((action) => {
    if (fresh) held = false
    const start = Number(!held || elapsed >= 5)
    if (action === 'Reserve') held = true
    return { action, start, finish: action === 'Reserve' ? 0 : start, pass: start === 1 }
  })
}
// The supported domain is integer ages 0 through 17.
export const rules = ['age < 12', 'age ≤ 13', 'age ≥ 12', 'age < 13']
export function mutation(age: number) {
  const original = age <= 12
  return [age < 12, age <= 13, age >= 12, age < 13].map((mutant) => original !== mutant)
}
export function duplicate(xs: number[]) {
  const seen = new Set<number>()
  for (const x of xs) {
    if (seen.has(x)) return x
    seen.add(x)
  }
}
export function shrink(xs: number[], id: number) {
  return xs.map((_, i) => xs.filter((_, j) => j !== i)).find((list) => duplicate(list) === id) ?? xs
}
export function contract(source: string, v2: boolean, strict: boolean) {
  let obj
  try {
    obj = JSON.parse(source)
  } catch {
    return [{ name: 'Syntax', issue: 'Invalid JSON' }]
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj))
    return [{ name: 'Receipt', issue: 'Expected a JSON object' }]
  const keys = ['order', 'cents', ...(v2 ? ['currency'] : [])]
  return [...keys, ...Object.keys(obj).filter((k) => !keys.includes(k))].map((name) => {
    const x = obj[name]
    const issue = !keys.includes(name)
      ? strict
        ? 'Unknown field'
        : 'Ignored'
      : x === undefined
        ? 'Missing'
        : name === 'cents'
          ? Number.isSafeInteger(x) && x >= 0
            ? ''
            : 'Need whole cents ≥ 0'
          : name === 'order'
            ? typeof x === 'string' && x.trim()
              ? ''
              : 'Need a nonempty ID'
            : typeof x === 'string' && /^[A-Z]{3}$/.test(x)
              ? ''
              : 'Need three capital letters'
    return { name, issue }
  })
}
export function race(actions: number[], atomic: boolean) {
  let seats = 1,
    sold = 0
  const snapshots: (number | undefined)[] = [undefined, undefined],
    done = [false, false]
  const log = actions.map((buyer) => {
    if (done[buyer]) throw Error('Buyer already finished')
    const seen = snapshots[buyer]
    let event
    if (seen === undefined) {
      snapshots[buyer] = seats
      event = 'Read ' + seats
    } else {
      const before = atomic ? seats : seen
      done[buyer] = true
      event = before ? 'Confirmed' : 'Refused'
      if (before) {
        sold++
        seats = before - 1
      }
    }
    return { buyer, event, seats, sold }
  })
  return { log, seats, sold, done, snapshots }
}
export const jobs = ['Tariff', 'Refund', 'Storage', 'Booking', 'Email', 'Receipt']
export function schedule(lanes: number[], durations: number[], setup: number) {
  const sums = [0, 0, 0]
  const starts = lanes.map((lane, i) => {
    const at = sums[lane] || setup
    sums[lane] = at + durations[i]
    return at
  })
  const finish = Math.max(...sums)
  const busy = sums.reduce((a, b) => a + b, 0)
  return { starts, sums, finish, busy, idle: 3 * finish - busy }
}
