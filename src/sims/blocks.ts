// The calculations behind the third unit of Networking: addresses, blocks and what fits into a packet.
export const num = (a: string) => a.split('.').reduce((n, x) => n * 256 + +x, 0)
export const dots = (n: number) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.')
export const room = (front: number) => 2 ** (32 - front)
export const base = (n: number, front: number) => Math.floor(n / room(front)) * room(front)
export const inside = (n: number, block: number, front: number) => base(n, front) === base(block, front)
export const maskOf = (front: number) => dots(2 ** 32 - room(front))

// ——— A stencil for addresses
export const homes = { ana: '10.1.66.5', ben: '10.1.95.7' }
export function stencil(address: string, front: number) {
  const first = base(num(address), front),
    size = room(front)
  return {
    first: dots(first),
    last: dots(first + size - 1),
    size,
    usable: Math.max(0, size - 2),
    bits: num(address).toString(2).padStart(32, '0'),
  }
}

// ——— Blocks of every size
export type Team = { name: string; people: number; front: number }
export const teams: Team[] = [
  { name: 'Kitchen', people: 25, front: 27 },
  { name: 'Guests', people: 100, front: 26 },
  { name: 'Tills', people: 10, front: 28 },
  { name: 'Office', people: 50, front: 26 },
]
// Lays the blocks out one after the other. A block may only start at a multiple of its own size.
export function layout(list: Team[]) {
  let at = 0
  const placed = list.map((t) => {
    const size = room(t.front),
      start = Math.ceil(at / size) * size,
      fits = start + size <= 256
    if (fits) at = start + size
    return { ...t, start, size, fits, roomy: size - 2 >= t.people }
  })
  return { placed, good: placed.filter((p) => p.fits && p.roomy).length, end: at }
}

// ——— Next door or out?
export const targets = {
  printer: { name: 'Printer', at: '10.0.0.7', kind: 'printer' },
  server: { name: 'Server', at: '10.0.1.20', kind: 'server' },
  world: { name: 'Website', at: '203.0.113.80', kind: 'cloud' },
} as const
export type Target = keyof typeof targets
export const doors = ['10.0.0.1', '10.0.1.1', 'none'] as const
export type Door = (typeof doors)[number]
export function route(front: number, door: Door, to: Target) {
  const me = num('10.0.0.5'),
    there = num(targets[to].at),
    near = inside(there, me, front),
    really = to === 'printer'
  if (near) return { near, ok: really, why: really ? 'near' : 'void' } as const
  if (door === 'none') return { near, ok: false, why: 'nowhere' } as const
  // The router has to be next door itself, on the cable where Ana really is
  if (door !== '10.0.0.1') return { near, ok: false, why: 'lost' } as const
  if (!inside(num(door), me, front)) return { near, ok: false, why: 'beyond' } as const
  return { near, ok: true, why: really ? 'detour' : 'router' } as const
}

// ——— One line for many networks
// Networks 10.4.0.0/24 to 10.4.15.0/24. The first eight belong to the north, but number 5 has moved.
export const moved = 5
export function cover(start: number, front: number, exception: boolean) {
  const many = 2 ** (24 - front),
    from = Math.floor(start / many) * many
  const nets = Array.from({ length: 16 }, (_, i) => {
    const caught = i >= from && i < from + many,
      ours = i < 8 && i !== moved,
      sent = caught && !(exception && i === moved)
    return { i, ours, sent, wrong: sent && !ours, missed: ours && !sent }
  })
  const missed = nets.filter((n) => n.missed).length
  return {
    from,
    nets,
    wrong: nets.filter((n) => n.wrong).length,
    missed,
    // Networks that the summary doesn't catch need a line of their own.
    lines: 1 + missed + +(exception && moved >= from && moved < from + many),
  }
}

// ——— Too big for the tunnel
export const hops = [
  { name: 'Home', limit: 1500 },
  { name: 'Router', limit: 1500 },
  { name: 'Tunnel', limit: 1420 },
  { name: 'Office', limit: 1500 },
]
export const load = 60_000
export function journey(size: number, mute: boolean) {
  const stuck = hops.findIndex((h) => size > h.limit),
    packets = Math.ceil(load / (size - 40))
  return {
    stuck,
    packets,
    done: stuck < 0,
    told: stuck >= 0 && !mute ? hops[stuck].limit : 0,
    extra: (100 * packets * 40) / (load + packets * 40),
  }
}

// ——— A message that dies on purpose
export type Hop = { name: string; ms: number; silent?: boolean; lazy?: number }
export const way: Hop[] = [
  { name: 'Your router', ms: 2 },
  { name: 'Provider', ms: 9 },
  { name: 'Exchange', ms: 11, lazy: 74 },
  { name: 'Hidden router', ms: 13, silent: true },
  { name: 'Undersea cable', ms: 88 },
  { name: 'Provider abroad', ms: 91 },
  { name: 'The server', ms: 93 },
]
export function probe(life: number) {
  const at = Math.min(life, way.length) - 1,
    hop = way[at]
  return { at, hop, ms: hop.ms + (hop.lazy ?? 0), end: at === way.length - 1, answer: !hop.silent }
}

// ——— More addresses than sand
export type Maker = 'card' | 'fixed' | 'daily'
export const places = {
  home: ['Home', '2001:db8:5:a'],
  cafe: ['Café', '2001:db8:77:1'],
  work: ['Office', '2001:db8:900:4'],
} as const
export type Place = keyof typeof places
const hex = (n: number) => n.toString(16)
const mix = (s: string) => {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  return h
}
// The second half of an address: from the card, made up once per place, or made up again each day
export function tail(maker: Maker, place: Place, day: number) {
  if (maker === 'card') return '3e22:fbff:fe10:4e05'
  const key = maker === 'fixed' ? place : place + day
  return [1, 2, 3, 4].map((i) => hex((mix(key + i) % 0xefff) + 0x1000)).join(':')
}

// ——— Two companies, one plan
export type Site = { name: string; cell: number }
export const north: Site[] = [
  { name: 'Oslo', cell: 0 },
  { name: 'Bergen', cell: 1 },
  { name: 'Malmö', cell: 2 },
  { name: 'Turku', cell: 5 },
]
export const south: Site[] = [
  { name: 'Rome', cell: 0 },
  { name: 'Lyon', cell: 1 },
  { name: 'Porto', cell: 2 },
  { name: 'Split', cell: 6 },
]
// The smallest number of blocks that covers exactly these cells
export function blocksFor(cells: number[]) {
  const left = new Set(cells),
    out: { from: number; many: number }[] = []
  for (let many = 16; many >= 1; many /= 2)
    for (let from = 0; from < 16; from += many) {
      const all = Array.from({ length: many }, (_, i) => from + i)
      if (all.every((c) => left.has(c))) {
        out.push({ from, many })
        all.forEach((c) => left.delete(c))
      }
    }
  return out.sort((a, b) => a.from - b.from)
}
export const cidr = (b: { from: number; many: number }) => `10.${b.from}.0.0/${16 - Math.log2(b.many)}`
export function plan(list: Site[]) {
  const taken = north.map((s) => s.cell),
    cells = list.map((s) => s.cell),
    clash = list.filter((s, i) => taken.includes(s.cell) || cells.indexOf(s.cell) !== i).length
  return {
    clash,
    lines: blocksFor([...new Set(cells)]),
    moved: list.filter((s, i) => s.cell !== south[i].cell).length,
  }
}
