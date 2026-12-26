// The calculations behind the fifth unit of Cloud-Native Architecture: breathe in, breathe out

// ——— Nothing in the pockets. Five things that a copy of the shop could carry around.
export const goods = [
  { key: 'basket', name: 'Ana’s basket', cost: 3, matters: true },
  { key: 'login', name: 'Who’s logged in', cost: 3, matters: true },
  { key: 'photo', name: 'A photo for the card', cost: 4, matters: true },
  { key: 'timer', name: 'Remind Ben at 8 pm', cost: 2, matters: true },
  // Read fifty times for each page. If it’s lost, it’s simply fetched again.
  { key: 'prices', name: 'A copy of the prices', cost: 50, matters: false },
] as const
export type Good = (typeof goods)[number]['key']
export const pockets = (outside: readonly Good[], closed: number) => ({
  ms: 12 + goods.reduce((n, g) => n + (outside.includes(g.key) ? g.cost : 0), 0),
  lost: closed ? goods.filter((g) => g.matters && !outside.includes(g.key)).length * closed : 0,
})

// ——— Count the line, not the sweat. An hour with a rush, minute by minute.
export type Scaler = { by: 'cpu' | 'line'; per: number; calm: number }
export const letters = Array.from({ length: 60 }, (_, m) =>
  m >= 12 && m < 24 ? 90 : m >= 34 && m < 38 ? 60 : 9,
)
const each = 10
export function hour({ by, per, calm }: Scaler) {
  let line = 0,
    coming: number[] = [],
    copies = 1,
    low = 0,
    turns = 0,
    paid = 0
  const lines: number[] = [],
    crew: number[] = [],
    sweat: number[] = []
  let came = 0,
    ready = 0,
    wait = 0
  // How many letters had come by the end of each minute, as long as they aren’t done
  const open: [minute: number, upto: number][] = []
  for (const [m, n] of letters.entries()) {
    // Somebody who was called a minute ago starts now.
    const fresh = coming.filter((c) => c <= 0).length
    copies += fresh
    coming = coming.filter((c) => c > 0).map((c) => c - 1)
    line += n
    const done = Math.min(line, copies * each)
    line -= done
    came += n
    ready += done
    open.push([m, came])
    while (open.length && open[0][1] <= ready) wait = Math.max(wait, m - open.shift()![0])
    // The work consists of waiting for somebody else’s service, so nobody ever sweats.
    const cpu = 6 + 18 * (done / (copies * each))
    const want = Math.max(
      1,
      Math.min(30, by === 'cpu' ? Math.ceil((copies * cpu) / 70) : Math.ceil((line + n) / per)),
    )
    if (want > copies + coming.length) {
      coming.push(...Array(want - copies - coming.length).fill(0))
      turns++
      low = 0
    } else if (want < copies) {
      if (++low > calm) {
        copies = want
        turns++
        low = 0
      }
    } else low = 0
    lines.push(line)
    crew.push(copies)
    sweat.push(cpu)
    paid += copies
  }
  // What’s still there after an hour has waited at least until now, and has some more ahead of it.
  if (open.length) wait = Math.max(wait, letters.length - open[0][0] + line / (copies * each))
  return { lines, crew, sweat, wait, paid, turns }
}

// ——— Keep a chair warm. Machines with eight seats, and a new one needs 90 seconds.
export type Chairs = { spare: number; rush: number; polite: boolean; at: number }
export const seats = 8
export const staff = 20
export const boot = 90
export function chairs({ spare, rush, polite, at }: Chairs) {
  const before = Math.ceil((staff + spare) / seats),
    room = before * seats,
    // The rush comes at second 30. A new machine is ordered at once if something doesn’t fit.
    came = at >= 30,
    free = room - staff - spare,
    taken = polite ? Math.min(spare, Math.max(0, rush - free)) : 0,
    waiting = Math.max(0, rush - free - taken),
    more = Math.ceil((waiting + taken) / seats),
    there = came && at >= 30 + boot
  const machines = before + (came && there ? more : 0)
  const sit = staff + (came ? rush - (there ? 0 : waiting) : 0),
    keep = spare - (came && !there ? taken : 0)
  return {
    machines,
    before,
    list: Array.from({ length: machines * seats }, (_, i) =>
      i < staff
        ? ('shop' as const)
        : i < sit
          ? ('new' as const)
          : i < sit + keep
            ? ('chair' as const)
            : ('free' as const),
    ),
    standing: came && !there ? waiting : 0,
    wait: waiting ? boot : 0,
    coming: came && !there ? more : 0,
  }
}

// ——— Slower, please. Three stations in a row, with a box of ten in front of each.
export const speeds = [12, 6, 8] as const
export type Pull = { pull: [boolean, boolean, boolean]; second: boolean; at: number }
export function belt({ pull, second, at }: Pull) {
  // The shop, the binding table, the wrapping table and the courier. Boxes are between them.
  const box = [0, 0, 0],
    rate = [12, 12, second ? 12 : 6, 9]
  const fell = [0, 0, 0]
  let out = 0,
    held = 0
  for (let m = 0; m < at; m++) {
    // From back to front, so that room gets free before somebody fills it
    const gone = Math.min(box[2], rate[3])
    box[2] -= gone
    out += gone
    for (const i of [1, 0]) {
      let n = Math.min(box[i], rate[i + 1])
      if (pull[i + 1]) n = Math.min(n, 10 - box[i + 1])
      box[i] -= n
      box[i + 1] += n
    }
    let n = rate[0]
    if (pull[0]) {
      n = Math.min(n, 10 - box[0])
      held += rate[0] - n
    }
    box[0] += n
    for (const i of [0, 1, 2]) {
      fell[i] += Math.max(0, box[i] - 10)
      box[i] = Math.min(10, box[i])
    }
  }
  return { box, fell, lost: fell.reduce((a, b) => a + b, 0), out, held, rate }
}

// ——— How many at once? The bank can take some calls at a time, and that changes without notice.
export const room = Array.from({ length: 60 }, (_, i) => (i < 20 ? 40 : i < 42 ? 14 : 30))
export type Limit = { how: 'fixed' | 'feel'; limit: number; spare: number }
export function feel({ how, limit, spare }: Limit) {
  let l = how === 'fixed' ? limit : 10
  const limits: number[] = [],
    times: number[] = []
  let served = 0,
    could = 0
  for (const r of room) {
    // As long as there’s room, an answer takes 50 ms. After that, everybody waits for everybody.
    const ms = 50 * Math.max(1, l / r)
    limits.push(l)
    times.push(ms)
    served += Math.min(l, r)
    could += r
    if (how === 'feel') l = Math.max(1, Math.min(80, l * Math.max(0.5, 50 / ms) + spare))
  }
  // The first ten seconds are for getting to know each other.
  const later = times.slice(10)
  return {
    limits,
    times,
    ms: later.reduce((a, b) => a + b, 0) / later.length,
    idle: Math.round(100 - (100 * served) / could),
  }
}

// ——— The jam that stays. Orders per second, a dip of two minutes, and callers who try again.
export type Jam = { load: number; tries: number; door: number; opens: number }
export const can = 300
export function jam({ load, tries, door, opens }: Jam) {
  // Forty minutes in steps of 20 seconds. The dip is from minute 5 to 7. The door is half shut from minute 12.
  const good: number[] = [],
    asked: number[] = [],
    turned: number[] = []
  let again: number[] = Array(tries).fill(0)
  for (let i = 0; i < 120; i++) {
    const min = i / 3,
      room = min >= 5 && min < 7 ? can * 0.3 : can,
      shut = min >= 12 && min < 12 + opens,
      come = shut ? (load * door) / 100 : load
    again[0] = come
    const all = again.reduce((a, b) => a + b, 0),
      // Too many at once: the shop works on requests whose callers have already given up.
      ok = all <= room ? all : room * (room / all) ** 1.6,
      fails = all ? 1 - ok / all : 0
    good.push(ok)
    asked.push(all)
    turned.push(load - come)
    again = [0, ...again.slice(0, -1).map((n) => n * fails)]
  }
  const end = good.slice(-9).reduce((a, b) => a + b, 0) / 9
  return { good, asked, end, well: +(end > load * 0.97), turned: turned.reduce((a, b) => a + b, 0) * 20 }
}

// ——— Dealt like cards. Fifty-six customers, eight copies, and one customer who breaks what they touch.
export const pairsOf = (n: number, k: number): number[][] => {
  const out: number[][] = []
  const go = (from: number, hand: number[]) => {
    if (hand.length === k) return void out.push(hand)
    for (let i = from; i < n; i++) go(i + 1, [...hand, i])
  }
  go(0, [])
  return out
}
export type Deal = { how: 'all' | 'fixed' | 'cards'; cards: number; other: boolean; bad: number | null }
export function deal({ how, cards, other, bad }: Deal) {
  const all = pairsOf(8, cards),
    hands = Array.from({ length: 56 }, (_, i) =>
      how === 'all'
        ? [0, 1, 2, 3, 4, 5, 6, 7]
        : how === 'fixed'
          ? [2 * (i % 4), 2 * (i % 4) + 1]
          : // Spread over all hands, and not only the first ones
            all[(i * 11) % all.length],
    ),
    broken = bad === null ? [] : hands[bad],
    state = hands.map((h, i) => {
      const hit = h.filter((c) => broken.includes(c)).length
      return i === bad ? 'bad' : hit === h.length ? 'dead' : hit ? (other ? 'fine' : 'half') : 'fine'
    })
  return {
    hands,
    broken,
    state,
    dead: state.filter((s) => s === 'dead').length,
    half: state.filter((s) => s === 'half').length,
    kinds: how === 'all' ? 1 : how === 'fixed' ? 4 : all.length,
  }
}

// ——— The night before Valentine’s Day. Four copies, one of them is just coming back, and a burst.
export type Night = { room: number; first: boolean; gentle: boolean; more: boolean }
export function night({ room, first, gentle, more }: Night) {
  // Ten minutes in steps of 15 seconds. The burst lasts three minutes. A third of all requests are orders.
  let line = 0,
    lost = 0,
    away = 0,
    up = 4,
    falls = 0
  const lines: number[] = [],
    powers: number[] = []
  for (let i = 0; i < 40; i++) {
    const come = i >= 6 && i < 18 ? 520 : 250,
      since = i - up
    // The fourth copy is back at minute 1, with an empty memory. If it gets everything at once
    // while there’s a line, it falls over again and needs another minute.
    let back = since < 0 ? 0 : gentle ? Math.min(100, 15 * (since + 1)) : 100
    if (!gentle && since >= 0 && since < 6 && line > 100) {
      back = 0
      up = i + 4
      falls++
    }
    const power = 300 + back + (more && i >= 12 ? 150 : 0),
      over = Math.max(0, line + (come - power) * 15 - room),
      soft = (come * 15 * 2) / 3
    // Who has to go: the unimportant ones, or simply whoever comes last?
    const spared = first ? Math.min(over, soft) : (over * 2) / 3
    away += spared
    lost += over - spared
    line = Math.max(0, Math.min(room, line + (come - power) * 15))
    lines.push(line)
    powers.push(power)
  }
  return {
    lines,
    powers,
    falls,
    wait: Math.max(...lines.map((l, i) => l / powers[i])),
    lost: Math.round(lost),
    away: Math.round(away),
    end: Math.round(lines.at(-1)!),
  }
}
