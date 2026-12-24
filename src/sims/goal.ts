// A goal is a short list of conditions on the numbers a simulator reports: "accuracy>=95 neurons<=3".
const rule = /^(\w+)(>=|<=|>|<|=)(-?[\d.]+)$/
export function rules(reach: string) {
  return reach.split(' ').map((r) => {
    const m = r.match(rule)
    if (!m) throw Error('Not a condition: ' + r)
    return [m[1], m[2], +m[3]] as const
  })
}
export const meets = (reach: string, now: Record<string, number>) =>
  rules(reach).every(([name, sign, n]) => {
    const v = now[name]
    if (v === undefined || Number.isNaN(v)) return false
    return sign === '>='
      ? v >= n
      : sign === '<='
        ? v <= n
        : sign === '>'
          ? v > n
          : sign === '<'
            ? v < n
            : v === n
  })
// Repeatable random numbers, so every reader sees the same start.
export function dice(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// The seed for the next step, when every step draws its own numbers
export const reseed = (seed: number) => (Math.imul(seed, 1103515245) + 12345) >>> 0
export const bell = (roll: () => number) =>
  Math.sqrt(-2 * Math.log(1 - roll())) * Math.cos(2 * Math.PI * roll())
