import { dice } from './goal.ts'

// The calculations behind the second unit of Networking: what happens inside one local network.

// ——— Everybody on one cable
export type Manners = 'talk' | 'listen' | 'stop'
export type Turn = { who: number; at: number; long: number; ok: boolean }
export const long = 12
// `load` is how much everybody together would like to send, in percent of what fits on the cable.
export function ether(people: number, load: number, manners: Manners, seed = 1, ticks = 6000) {
  const roll = dice(seed),
    chance = load / 100 / long / people
  const all = Array.from({ length: people }, () => ({ due: 0, wants: false, tries: 0 }))
  const turns: Turn[] = []
  let live: Turn[] = [],
    good = 0,
    crashes = 0,
    was = false
  for (let t = 0; t < ticks; t++) {
    live = live.filter((x) => x.at + x.long > t)
    const busy = live.length > 0
    if (!busy && was) for (const s of all) if (s.due <= t) s.due = t + Math.floor(roll() * people * 0.8)
    was = busy
    all.forEach((s, who) => {
      if (live.some((x) => x.who === who)) return
      if (!s.wants && roll() < chance) {
        s.wants = true
        s.tries = 0
        s.due = Math.max(s.due, t)
      }
      if (!s.wants || s.due > t) return
      if (manners !== 'talk' && busy) return
      const turn = { who, at: t, long, ok: true }
      turns.push(turn)
      live.push(turn)
      s.wants = false
    })
    if (live.length > 1) {
      const fresh = live.some((x) => x.ok)
      if (fresh) crashes++
      for (const x of live) {
        x.ok = false
        if (manners === 'stop') x.long = t - x.at + 1
        const s = all[x.who]
        if (!s.wants) {
          s.wants = true
          s.tries = Math.min(6, s.tries + 1)
          s.due = x.at + x.long + Math.floor(roll() * people * (manners === 'talk' ? long : 1) * s.tries)
        }
      }
    }
  }
  for (const x of turns) if (x.ok) good += x.long
  return { turns, crashes, useful: Math.min(100, (100 * good) / ticks) }
}

// ——— What’s in a frame?
export const cards = {
  ana: '3c 22 fb 10 4e 05',
  ben: '8c 85 90 7b 21 c4',
  all: 'ff ff ff ff ff ff',
} as const
export type Kind = 'ip' | 'six' | 'arp'
export const kinds = { ip: '08 00', six: '86 dd', arp: '08 06' }
export type Field = { key: string; name: string; bytes: string[]; more?: number; about: string }
export function dissect(to: keyof typeof cards, kind: Kind, size: number, tag: boolean) {
  const starts = {
      ip: '45 00 00 54 1c 46 40 00 40 06',
      six: '60 00 00 00 00 40 06 40 20 01',
      arp: '00 01 08 00 06 04 00 01 3c 22',
    },
    pad = Math.max(0, 46 - size),
    held = size + pad
  const fields: Field[] = [
    {
      key: 'to',
      name: 'To',
      bytes: cards[to].split(' '),
      about:
        to === 'all'
          ? 'All ones. Every card on the network picks this frame up.'
          : 'The card this frame is for. It stands first, so a switch can decide before the rest has arrived.',
    },
    {
      key: 'from',
      name: 'From',
      bytes: 'a4 83 e7 2f 90 1b'.split(' '),
      about: 'The card that sent it. Switches learn from this field who is where.',
    },
    ...(tag
      ? [
          {
            key: 'tag',
            name: 'Network',
            bytes: '81 00 00 14'.split(' '),
            about: 'A tag that says: this belongs to network 20. It only appears between switches.',
          },
        ]
      : []),
    {
      key: 'type',
      name: 'Type',
      bytes: kinds[kind].split(' '),
      about: {
        ip: '08 00 means: an IPv4 packet is inside.',
        six: '86 dd means: an IPv6 packet is inside.',
        arp: '08 06 means: a question about an address is inside.',
      }[kind],
    },
    {
      key: 'data',
      name: 'Contents',
      bytes: starts[kind].split(' ').slice(0, Math.max(1, Math.min(10, size))),
      more: Math.max(0, size - 10),
      about: 'Whatever the layer above wants to send. The card doesn’t look inside.',
    },
    ...(pad
      ? [
          {
            key: 'pad',
            name: 'Filling',
            bytes: Array(Math.min(4, pad)).fill('00') as string[],
            more: Math.max(0, pad - 4),
            about: 'Zeros. A frame has to hold at least 46 bytes, so short messages are filled up.',
          },
        ]
      : []),
    {
      key: 'crc',
      name: 'Checksum',
      bytes: '9e 4c b1 27'.split(' '),
      about: 'If it doesn’t fit the rest, the card throws the frame away.',
    },
  ]
  const frame = 14 + (tag ? 4 : 0) + held + 4,
    wire = frame + 8 + 12
  return { fields, frame, wire, extra: (100 * (wire - size)) / wire }
}

// ——— A box that learns
export type Bridge = { at: Record<string, number>; table: Record<string, number> }
export function pass(b: Bridge, from: string, to: string, ports: number) {
  const table = { ...b.table, [from]: b.at[from] },
    known = table[to],
    out = known
      ? known === b.at[from]
        ? []
        : [known]
      : Array.from({ length: ports }, (_, i) => i + 1).filter((p) => p !== b.at[from])
  return { table, out, fresh: b.table[from] !== b.at[from], known: !!known, got: out.includes(b.at[to]) }
}

// ——— A circle is a trap
export type Link = readonly [number, number]
export const ring: Link[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 0],
  [1, 4],
]
// Which links stay open: from the root outward, each switch keeps its shortest way.
export function tree(links: Link[], root: number, count = 5) {
  const far = Array(count).fill(Infinity) as number[],
    via = Array(count).fill(-1) as number[]
  far[root] = 0
  const line = [root]
  for (let at; (at = line.shift()) !== undefined;)
    links
      .map((l, i) => [l, i] as const)
      .filter(([l]) => l.includes(at!))
      .sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1])
      .forEach(([l, i]) => {
        const next = l[0] === at ? l[1] : l[0]
        if (far[next] === Infinity) {
          far[next] = far[at!] + 1
          via[next] = i
          line.push(next)
        }
      })
  return {
    open: links.filter((_, i) => via.includes(i)),
    reached: far.filter((f) => f < Infinity).length,
  }
}
// One shout, step by step. A copy is on its way over a link in one direction.
export type Copy = { from: number; to: number; n: number }
export const shout = (links: Link[], start: number): Copy[] =>
  onward(links, [{ from: -1, to: start, n: 1 }])
export function onward(links: Link[], copies: Copy[]) {
  const next = new Map<string, Copy>()
  for (const c of copies)
    for (const [a, b] of links) {
      if (a !== c.to && b !== c.to) continue
      const to = a === c.to ? b : a
      if (to === c.from) continue
      const key = c.to + '>' + to
      next.set(key, { from: c.to, to, n: (next.get(key)?.n ?? 0) + c.n })
    }
  return [...next.values()]
}

// ——— One switch, three networks
export type Port = { name: string; kind: string; floor: number; job: number; net: number }
export const jobs = ['Office', 'Guests', 'Tills'] as const
export const plugs: Port[] = [
  { name: 'Ana', kind: 'laptop', floor: 0, job: 0, net: 0 },
  { name: 'Guest', kind: 'phone', floor: 0, job: 1, net: 0 },
  { name: 'Till 1', kind: 'shop', floor: 0, job: 2, net: 0 },
  { name: 'Ben', kind: 'laptop', floor: 1, job: 0, net: 0 },
  { name: 'Visitor', kind: 'phone', floor: 1, job: 1, net: 0 },
  { name: 'Till 2', kind: 'shop', floor: 1, job: 2, net: 0 },
]
export const hears = (ports: Port[], trunk: boolean[], from: number, to: number) =>
  from !== to &&
  ports[from].net === ports[to].net &&
  (ports[from].floor === ports[to].floor || trunk[ports[from].net])
export function rated(ports: Port[], trunk: boolean[]) {
  let mixed = 0,
    apart = 0
  ports.forEach((p, i) =>
    ports.forEach((q, k) => {
      if (k <= i) return
      const h = hears(ports, trunk, i, k)
      if (p.job === q.job) apart += +!h
      else mixed += +h
    }),
  )
  return { mixed, apart }
}

// ——— You can’t hear them
export type Say = { who: number; at: number; long: number; kind: 'data' | 'ask' | 'ok'; ok: boolean }
// Two laptops talk to one router. If they can’t hear each other, both believe that the air is free.
export function air(hidden: boolean, ask: boolean, seed = 3, ticks = 5000) {
  const roll = dice(seed),
    size = 18,
    says: Say[] = [],
    due = [0, 1].map(() => Math.floor(roll() * 8)),
    tries = [0, 0]
  let live: Say[] = [],
    quiet = 0,
    good = 0
  for (let t = 0; t < ticks; t++) {
    live = live.filter((s) => {
      if (s.at + s.long > t) return true
      if (s.kind === 'ask' && s.ok) {
        // The router answers, and both laptops hear that.
        says.push({ who: 2, at: t, long: 1, kind: 'ok', ok: true })
        const data: Say = { who: s.who, at: t + 1, long: size, kind: 'data', ok: true }
        says.push(data)
        live.push(data)
        quiet = t + 1 + size + 1
        good += size
      } else if (s.kind === 'data' && s.ok && !ask) good += size
      if (s.kind !== 'ok') {
        tries[s.who] = s.ok ? 0 : Math.min(3, tries[s.who] + 1)
        due[s.who] = Math.max(due[s.who], t + 2 + Math.floor(roll() * 8 * 2 ** tries[s.who]))
      }
      return false
    })
    live = says.filter((s) => s.at <= t && s.at + s.long > t && s.kind !== 'ok')
    if (t < quiet) continue
    for (const who of [0, 1]) {
      if (due[who] > t || live.some((s) => s.who === who)) continue
      if (!hidden && live.some((s) => s.at < t)) {
        due[who] = t + 1 + Math.floor(roll() * 6)
        continue
      }
      const s: Say = { who, at: t, long: ask ? 2 : size, kind: ask ? 'ask' : 'data', ok: true }
      says.push(s)
      live.push(s)
    }
    if (live.length > 1) for (const s of live) s.ok = false
  }
  return { says, useful: (100 * good) / ticks }
}

// ——— The office goes quiet
export type Trouble = 'loop' | 'cable' | 'room' | 'stranger'
export type Socket = {
  name: string
  kind: string
  net: 'Office' | 'Guests'
  up: boolean
  worn?: boolean
  same?: string
}
export const troubles: Trouble[] = ['cable', 'loop', 'room', 'stranger']
export function office(t: Trouble): Socket[] {
  const s = (name: string, kind: string, more?: Partial<Socket>): Socket => ({
    name,
    kind,
    net: 'Office',
    up: true,
    ...more,
  })
  return [
    s('Router', 'router'),
    s('Server', 'server'),
    s('Ana', 'laptop'),
    s('Ben', 'laptop', { worn: t === 'cable' }),
    s('Printer', 'printer', { net: t === 'room' ? 'Guests' : 'Office' }),
    s('Meeting room', 'net', { same: t === 'loop' ? 'a' : undefined, up: t === 'loop' }),
    s('Hallway', 'net', { same: t === 'loop' ? 'a' : undefined, up: t === 'loop' }),
    s(t === 'stranger' ? 'Unknown box' : 'Front desk', t === 'stranger' ? 'router' : 'screen'),
  ]
}
export function health(all: Socket[]) {
  const looped = all.filter((s) => s.up && s.same).length > 1,
    stranger = all.some((s) => s.up && s.name === 'Unknown box')
  return all.map((s, i) => {
    const used = s.up && !(s.same && !looped),
      busy = [820, 640, 210, 180, 12, 0, 0, 95][i]
    return {
      ...s,
      frames: !used ? 0 : looped ? 1_400_000 + i * 3100 : busy,
      shouts: !used ? 0 : looped ? 1_399_000 + i * 2900 : 6 + (i % 3),
      broken: used && s.worn ? 340 : 0,
      address: !used
        ? ''
        : s.kind === 'net'
          ? ''
          : stranger && ['Ana', 'Front desk'].includes(s.name)
            ? `192.168.1.${10 + i}`
            : s.name === 'Unknown box'
              ? '192.168.1.1'
              : `10.0.0.${s.name === 'Router' ? 1 : 10 + i}`,
      wrong: stranger && ['Ana'].includes(s.name),
    }
  })
}
export function calls(all: Socket[]) {
  const h = health(all),
    by = Object.fromEntries(h.map((s) => [s.name, s]))
  if (h.filter((s) => s.up && s.same).length > 1)
    return ['Everybody: “Nothing works. All the lights are flickering.”']
  const out: string[] = []
  for (const who of ['Ana', 'Ben', 'Front desk']) {
    const s = by[who]
    if (!s) continue
    if (!s.up) out.push(`${who}: “I’m completely offline.”`)
    else if (s.wrong) out.push(`${who}: “The cable is in, but I’ve had no Internet since this morning.”`)
    else if (s.broken) out.push(`${who}: “Everything takes forever. Everybody else is fine.”`)
    else if (s.net === 'Guests') out.push(`${who}: “I can’t reach the server.”`)
  }
  if (!by.Printer.up || by.Printer.net === 'Guests') out.push('Everybody: “The printer has vanished.”')
  if (!by.Server.up || by.Server.net === 'Guests') out.push('Everybody: “The shared folder is gone.”')
  if (!by.Router.up || by.Router.net === 'Guests') out.push('Everybody: “No Internet!”')
  return out
}
