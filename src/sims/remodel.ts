// The numbers behind the simulators of “Change It While It Runs”

// ——— Two versions at one table
export type Table = { fresh: number; format: boolean; broken: number; sent: number; best: number }
export const seats = (): Table => ({ fresh: 0, format: false, broken: 0, sent: 0, best: 0 })
/** An hour passes: every server sends one message to every other one */
export function hour(t: Table, both: boolean): Table {
  const old = 10 - t.fresh,
    // Old ones never understand the new format. New ones understand the old one only if they were taught to.
    wrong =
      (t.format ? t.fresh * old : 0) +
      (both ? 0 : old * t.fresh + (t.format ? 0 : t.fresh * Math.max(0, t.fresh - 1)))
  return { ...t, sent: t.sent + 90, broken: t.broken + wrong }
}

// ——— Fields come and go
export const shelf = [
  { no: 1, name: 'name', was: 'Mira' },
  { no: 2, name: 'brightness', was: '9.1' },
  { no: 3, name: 'color', was: 'red' },
  { no: 4, name: 'seen by', was: 'Pilar' },
] as const
export function shelves(s: { no: number; must: boolean }) {
  // “color” is gone, and “sky” is new. Which number does it get?
  const fresh = shelf.filter((f) => f.name !== 'color').filter((f) => f.no !== s.no),
    clash = shelf.find((f) => f.no === s.no && f.name !== 'color')
  // The new program reads an old message
  const newReads = [
      ...fresh.map((f) => ({ name: f.name as string, say: f.was as string, bad: false })),
      ...(clash ? [{ name: clash.name as string, say: '?', bad: true }] : []),
      s.no <= 4
        ? { name: 'sky', say: shelf[s.no - 1].was as string, bad: true }
        : { name: 'sky', say: s.must ? 'missing: refused!' : 'not known', bad: s.must },
    ],
    // The old program reads a new message
    oldReads = shelf.map((f) =>
      f.no === s.no
        ? { name: f.name as string, say: 'clear', bad: true }
        : f.name === 'color'
          ? { name: 'color', say: 'not known', bad: false }
          : { name: f.name as string, say: f.was as string, bad: false },
    )
  return { newReads, oldReads, wrong: [...newReads, ...oldReads].filter((r) => r.bad).length }
}

// ——— Move house without closing
export type Move = 'both' | 'copy' | 'compare' | 'read' | 'stop'
export function house(order: readonly Move[]) {
  const at = (m: Move) => order.indexOf(m),
    has = (m: Move) => at(m) >= 0,
    before = (a: Move, b: Move) => has(a) && (!has(b) || at(a) < at(b)),
    // What’s written between the copy and the double writing exists only in the old house
    gap = has('copy') && !before('both', 'copy') ? 1200 : 0,
    empty = has('read') && !before('copy', 'read') ? 40_000_000 : 0,
    // Comparing helps only if the furniture is there already and nobody reads it yet
    odd = has('read') && !(before('copy', 'compare') && before('compare', 'read')) ? 37 : 0,
    early = has('compare') && !before('copy', 'compare'),
    // Whoever stops the old one before everybody reads the new one shows old things
    stale = has('stop') && !before('read', 'stop') ? 9000 : 0
  return { missing: gap + empty, odd, stale, early, done: order.length === 5 }
}

// ——— Compare in the dark
export function dark(s: { share: number; hours: number; same: boolean }) {
  const asked = (s.share / 100) * 3000 * 3600 * s.hours,
    // Three real mistakes, and how often one meets them
    real = [
      { say: 'Stars without a color are missing', every: 4_000 },
      { say: 'The southernmost stars are in the wrong place', every: 900_000 },
      { say: 'A name with an accent isn’t found', every: 40_000_000 },
    ].map((r) => ({ ...r, times: Math.floor(asked / r.every) })),
    noise = s.same ? 0 : Math.round(asked * 0.12)
  return { asked, real, found: real.filter((r) => r.times > 0).length, noise, load: s.share }
}

// ——— One mountain first
export type Flaw = 'crash' | 'leak' | 'month'
export const flaws: Record<Flaw, { say: string; after: number }> = {
  crash: { say: 'crashes right at the start', after: 0.1 },
  leak: { say: 'fills up its memory, for 30 hours', after: 1.25 },
  month: { say: 'counts wrong on the second night', after: 2 },
}
export function waves(s: { first: number; wait: number; flaw: Flaw }) {
  // Wave after wave, each one twice as large, until all five mountains have it
  const at: { day: number; n: number }[] = []
  let n = 0,
    day = 0,
    size = s.first
  while (n < 5) {
    n = Math.min(5, n + size)
    at.push({ day, n })
    size = Math.max(1, n)
    day += s.wait
  }
  const seen = flaws[s.flaw].after,
    hit = [...at].reverse().find((w) => w.day <= seen)!.n
  return { at, hit, days: at.at(-1)!.day }
}

// ——— Split while it’s full
export function splitting(s: { copy: number; write: number; close: number }) {
  // 256 GB have to move. Meanwhile, new things are written (MB per second).
  const line: number[] = []
  let left = 256_000,
    t = 0,
    end = Infinity
  const net = s.copy - s.write
  for (let h = 0; h <= 12; h += 0.25)
    line.push(net > 0 ? Math.max(0, 256 - (net * h * 3600) / 1000) : 256)
  if (net > 0) {
    t = (left - s.close) / net
    end = t / 3600
  }
  left = s.close
  return {
    line,
    hours: end,
    // During the last bit, nobody may write
    pause: net > 0 ? (left / s.copy) * 1000 + 40 : 0,
    // The disk manages 400 MB a second for everything together
    slow: Math.max(0, (s.copy + s.write * 2 - 300) / 3),
  }
}

// ——— Switch it off for good
export type Step = 'count' | 'write' | 'pause' | 'help'
export function goodbye(s: { on: readonly Step[]; months: number }) {
  const has = (x: Step) => s.on.includes(x)
  // 48 universities still use the old way. A general mail reaches a few of them.
  let left = 48 - Math.min(14, s.months * 4)
  if (has('count') && has('write')) left -= Math.min(18, s.months * 5)
  if (has('help')) left -= Math.min(8, s.months * 2)
  // An hour without it, announced: now even those notice who never read anything
  if (has('pause') && s.months >= 3) left = Math.min(left, has('count') ? 0 : 3)
  return { left: Math.max(0, left), known: has('count') }
}

// ——— A new catalog by spring
export function catalogue(s: { first: number; grow: number; stop: boolean }) {
  // 8,000 ranges. One in 40 has an old peculiarity that nobody remembers. Two waves a week.
  const sizes: number[] = []
  let done = 0,
    size = s.first,
    hurt = 0,
    fixed = false,
    weeks = 0
  while (done < 8000 && sizes.length < 400) {
    const n = Math.min(size, 8000 - done)
    sizes.push(n)
    done += n
    weeks += 0.5
    if (!fixed) {
      hurt += Math.floor(done / 40) - Math.floor((done - n) / 40)
      if (hurt > 0 && s.stop) {
        fixed = true
        weeks += 1
      }
    }
    size = Math.round(size * s.grow)
  }
  return { sizes, hurt, weeks, waves: sizes.length }
}
