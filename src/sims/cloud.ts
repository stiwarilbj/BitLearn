import { dice } from './goal.ts'

// The calculations behind the eighth unit of Networking: data centers, tunnels, clouds and rules.

// ——— Many small switches
export type Shape = 'tree' | 'fabric'
export const perLeaf = 24 // servers with 25 Gbit/s each
const demand = perLeaf * 25
// Each leaf has one 100 Gbit/s cable to every spine. In the tree, two giants with 400 Gbit/s per
// cable stand at the top, and only one of them works at a time.
export function fabric(shape: Shape, leaves: number, spines: number, broken: number) {
  const tops = shape === 'tree' ? 2 : spines,
    alive = Math.max(0, tops - broken),
    up = shape === 'tree' ? (alive ? 400 : 0) : alive * 100
  return {
    servers: leaves * perLeaf,
    tops,
    alive,
    up,
    // How many bits want to go up for each one that fits
    ratio: up ? Math.max(1, demand / up) : Infinity,
    each: Math.min(25, up / perLeaf),
    cost: leaves * 9 + (shape === 'tree' ? 2 * 120 : spines * 16),
    cables: leaves * tops,
  }
}

// ——— A network on top of a network
export type Guest = { name: string; tenant: 0 | 1; ip: string; host: number }
export const tenants = ['Bakery', 'Garage'] as const
export const vni = [7001, 7002] as const
export const hosts = ['172.16.0.1', '172.16.0.2', '172.16.0.3'] as const
export const start: Guest[] = [
  { name: 'Shop', tenant: 0, ip: '10.0.0.1', host: 0 },
  { name: 'Orders', tenant: 0, ip: '10.0.0.2', host: 1 },
  { name: 'Shop', tenant: 1, ip: '10.0.0.1', host: 0 },
  { name: 'Orders', tenant: 1, ip: '10.0.0.2', host: 2 },
]
// `table` holds the host where each guest was last known to live.
export function deliver(guests: Guest[], table: number[], from: number, wrap: boolean) {
  const me = guests[from],
    to = guests.findIndex((g, i) => i !== from && g.tenant === me.tenant)
  if (!wrap) return { to, host: me.host, ok: guests[to].host === me.host, why: 'lost' as const }
  const host = table[to]
  return {
    to,
    host,
    ok: guests[to].host === host,
    why: guests[to].host === host ? ('' as const) : ('moved' as const),
  }
}

// ——— A private line through public land
export const ranges = ['10.20.0.0/16', '10.30.0.0/16', '192.168.1.0/24', '0.0.0.0/0'] as const
export const targets = [
  { name: 'Office server', ip: '10.20.0.5', want: 'tunnel', fits: [0, 3] },
  { name: 'Warehouse camera', ip: '10.30.4.8', want: 'tunnel', fits: [1, 3] },
  { name: 'Printer at home', ip: '192.168.1.17', want: 'direct', fits: [2] },
  { name: 'Video call', ip: '198.51.100.7', want: 'direct', fits: [3] },
] as const
// The route to everything catches the tunnel's own packets, unless the door gets a line of its own.
export function tunnel(list: boolean[], door: boolean) {
  const swallowed = list[3] && !door
  const ways = targets.map((t) => {
    const inside = t.fits.some((f) => list[f])
    // The printer has a more precise route at home, and it only disappears if you list it.
    if (!inside) return t.want === 'tunnel' ? 'nowhere' : 'direct'
    if (swallowed) return 'loop'
    return t.name === 'Printer at home' ? 'nowhere' : 'tunnel'
  })
  return {
    ways,
    swallowed,
    offices: ways.slice(0, 2).filter((w) => w === 'tunnel').length,
    printer: ways[2] === 'direct',
    video: ways[3] === 'direct',
    // The video goes to the office first and back out again.
    delay: ways[3] === 'tunnel' ? 95 : ways[3] === 'direct' ? 25 : Infinity,
  }
}

// ——— Your own corner of the cloud
export type Way = 'none' | 'nat' | 'internet'
export const tiers = ['Web', 'App', 'Database'] as const
export function corner(ways: Way[], front: Way) {
  // The NAT gateway stands in a subnet of its own. It only works if that one leads outside.
  const nat = front === 'internet',
    out = ways.map((w) => w === 'internet' || (w === 'nat' && nat)),
    open = ways.map((w) => w === 'internet')
  return {
    out,
    open,
    nat,
    visitors: open[0],
    updates: out[1] && !open[1],
    hidden: !open[1] && !open[2],
    quiet: !out[2],
  }
}

// ——— Rules are read from the top
export const rules = [
  {
    id: 'web',
    act: true,
    text: 'anyone → web, 443',
    fits: (p: Probe) => p.to === 'web' && p.port === 443,
  },
  {
    id: 'bad',
    act: false,
    text: '198.51.100.0/24 → anywhere',
    fits: (p: Probe) => p.from === '198.51.100.9',
  },
  { id: 'rest', act: false, text: 'anyone → anywhere', fits: () => true },
  {
    id: 'app',
    act: true,
    text: 'web → database, 5432',
    fits: (p: Probe) => p.from === 'web' && p.to === 'database' && p.port === 5432,
  },
  {
    id: 'admin',
    act: true,
    text: 'office → anywhere, 22',
    fits: (p: Probe) => p.from === 'office' && p.port === 22,
  },
] as const
export type Probe = {
  name: string
  from: string
  to: string
  port: number
  want: boolean
  reply?: boolean
}
export const probes: Probe[] = [
  { name: 'A customer opens the shop', from: '203.0.113.5', to: 'web', port: 443, want: true },
  { name: 'The shop answers', from: 'web', to: '203.0.113.5', port: 51000, want: true, reply: true },
  { name: 'A known troublemaker', from: '198.51.100.9', to: 'web', port: 443, want: false },
  { name: 'The shop asks for prices', from: 'web', to: 'database', port: 5432, want: true },
  {
    name: 'A stranger tries the database',
    from: '203.0.113.5',
    to: 'database',
    port: 5432,
    want: false,
  },
  { name: 'The office repairs a server', from: 'office', to: 'web', port: 22, want: true },
]
export function judge(order: number[], memory: boolean) {
  const results = probes.map((p) => {
    if (p.reply && memory) return { by: -1, pass: true }
    const by = order.findIndex((r) => rules[r].fits(p))
    return { by, pass: rules[order[by]].act }
  })
  const used = order.map((_, i) => results.filter((r) => r.by === i).length)
  return { results, used, right: results.filter((r, i) => r.pass === probes[i].want).length }
}

// ——— Match, then act
export type Detail = 'talk' | 'place' | 'kind'
export const room = 24 // lines in the switch's fast memory
export function table(detail: Detail, talks: number, block: boolean, seed: number, count = 3000) {
  const roll = dice(seed)
  // Four places, three kinds of traffic, and many conversations. A few of them talk much more.
  const all = Array.from({ length: talks }, (_, i) => ({
    place: i % 4,
    kind: ['video', 'backup', 'web'][Math.floor(roll() * 3)],
    loud: i === 1,
  }))
  const lines: string[] = detail === 'kind' ? ['video', 'backup', 'web'] : []
  if (block) lines.push('loud')
  let asked = 0,
    out = 0,
    late = 0
  for (let k = 0; k < count; k++) {
    const t = Math.floor(roll() ** 1.6 * talks),
      me = all[t]
    if (block && me.loud) continue
    if (detail === 'kind') continue
    const key = detail === 'talk' ? 't' + t : 'p' + me.place,
      at = lines.indexOf(key)
    if (at >= 0) lines.push(...lines.splice(at, 1))
    else {
      asked++
      late++
      lines.push(key)
      if (lines.length > room) {
        // The line that nobody has used for the longest time has to go.
        lines.splice(block ? lines.findIndex((l) => l !== 'loud') : 0, 1)
        out++
      }
    }
  }
  return {
    asked: (100 * asked) / count,
    lines: lines.length,
    out,
    video: detail !== 'place',
    delay: 0.01 + (asked / count) * 8,
    blocked: block,
  }
}

// ——— Everybody answers at once
export type Order = 'all' | 'groups' | 'spread'
export const reply = 32 // KB for each answer
export function incast(order: Order, servers: number, buffer: number, quick: boolean, seed = 1) {
  const roll = dice(seed),
    step = 0.02, // ms
    drain = 25, // KB per step at 10 Gbit/s
    path: number[] = []
  const size = 8,
    arrive = Array.from({ length: servers }, (_, i) =>
      order === 'all'
        ? roll() * 0.05
        : order === 'groups'
          ? Math.floor(i / size) * 0.32 + roll() * 0.05
          : roll() * servers * 0.045,
    )
  let level = 0,
    lost = 0,
    end = 0
  const late = Array(servers).fill(false) as boolean[]
  for (let s = 0; s < 400; s++) {
    const now = s * step
    arrive.forEach((a, i) => {
      if (a >= now && a < now + step)
        for (let p = 0; p < 4; p++) {
          if (level + reply / 4 <= buffer) level += reply / 4
          else {
            lost++
            late[i] = true
          }
        }
    })
    path.push(level)
    if (level > 0) end = now + step
    level = Math.max(0, level - drain)
  }
  const wait = quick ? 5 : 200
  return { path: path.slice(0, 200), lost, late, time: lost ? end + wait : end }
}

// ——— The shop moves to the cloud
export type Move = { web: number; two: boolean; twin: boolean; front: boolean; ssh: boolean }
export function lift(m: Move) {
  const here = m.two ? [Math.ceil(m.web / 2), Math.floor(m.web / 2)] : [m.web, 0]
  const need = 3
  const tests = {
    evening: m.web >= need,
    fire: here[1] >= need && m.twin,
    scan: m.front,
    office: !m.ssh,
  }
  const cost =
    m.web * 70 +
    (m.twin ? 380 : 190) +
    (m.front ? 25 : 0) +
    35 * (m.two ? 2 : 1) +
    (m.ssh ? 0 : 40) +
    (m.two ? 20 : 0)
  return { here, tests, cost, passed: Object.values(tests).filter(Boolean).length }
}
