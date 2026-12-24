import { execute } from './python.ts'

// Models of single agents: a robot with rules, a loop over messages, a search through ideas, a
// coding agent and an agent that uses a web page. Nothing in here draws anything.

// ---- A robot that follows a list of rules ----
export type Rule = 'charge' | 'deliver' | 'fetch'
export const ruleNames: Record<Rule, [when: string, then: string]> = {
  charge: ['The battery is low', 'go and charge'],
  deliver: ['I’m carrying a parcel', 'take it to the door'],
  fetch: ['There’s a parcel somewhere', 'go and get it'],
}
export const floor = { wide: 8, high: 6, full: 17 }
const map = '##......' + '....#DP.' + '.#.#..P#' + '#...P...' + '....#..P' + '##.C....'
const spots = (mark: string) => [...map].flatMap((c, i) => (c === mark ? [i] : []))
export const base = spots('C')[0],
  door = spots('D')[0]
export type Robot = {
  at: number
  battery: number
  carry: boolean
  parcels: number[]
  walls: number[]
  delivered: number
  steps: number
  bumps: number
  fired?: Rule
  route?: number[]
  ended?: 'done' | 'stranded' | 'stuck' | 'idle' | 'circles'
}
export const robot = (): Robot => ({
  at: base,
  battery: floor.full,
  carry: false,
  parcels: spots('P'),
  walls: spots('#'),
  delivered: 0,
  steps: 0,
  bumps: 0,
})
// The shortest way around the walls, without the square it starts from
export function way(walls: number[], from: number, to: number[]): number[] | undefined {
  const { wide, high } = floor,
    back = new Map([[from, -1]]),
    line = [from]
  for (const at of line) {
    if (to.includes(at)) {
      const path = []
      for (let i = at; i !== from; i = back.get(i)!) path.unshift(i)
      return path
    }
    const x = at % wide
    for (const next of [x < wide - 1 ? at + 1 : -1, at + wide, x ? at - 1 : -1, at - wide])
      if (next >= 0 && next < wide * high && !back.has(next) && !walls.includes(next)) {
        back.set(next, at)
        line.push(next)
      }
  }
}
const goals = (r: Robot): Record<Rule, number[]> => ({
  charge: [base],
  deliver: [door],
  fetch: r.parcels,
})
export function choose(r: Robot, rules: Rule[], low: number): Rule | undefined {
  const holds: Record<Rule, boolean> = {
    charge: r.battery <= low || (r.at === base && r.battery < floor.full),
    deliver: r.carry,
    fetch: !r.carry && r.parcels.length > 0,
  }
  return rules.find((k) => holds[k])
}
function arrive(r: Robot): Robot {
  if (r.at === base) return { ...r, battery: floor.full }
  if (r.carry && r.at === door) return { ...r, carry: false, delivered: r.delivered + 1 }
  if (!r.carry && r.parcels.includes(r.at))
    return { ...r, carry: true, parcels: r.parcels.filter((p) => p !== r.at) }
  return r
}
// One turn: look, pick the first rule that applies, and take one step.
export function act(r: Robot, rules: Rule[], low: number): Robot {
  if (r.ended) return r
  if (r.steps >= 120) return { ...r, ended: 'circles' }
  if (!r.carry && !r.parcels.length) return { ...r, ended: 'done', fired: undefined }
  const fired = r.route ? undefined : choose(r, rules, low)
  if (!r.route && !fired) return { ...r, ended: 'idle', fired }
  const next = r.route ? r.route[0] : way(r.walls, r.at, goals(r)[fired!])?.[0]
  if (r.route && next === undefined) return { ...r, ended: 'stuck' }
  // Standing on the charger counts as a turn as well.
  if (next === undefined) {
    if (fired === 'charge' && r.at === base)
      return { ...r, battery: floor.full, steps: r.steps + 1, fired }
    return { ...r, ended: 'stuck', fired }
  }
  // A fixed route doesn't look. It keeps running into whatever is in the way.
  if (r.walls.includes(next)) {
    const bumps = r.bumps + 1
    return { ...r, bumps, steps: r.steps + 1, ended: bumps >= 3 ? 'stuck' : undefined }
  }
  const moved = arrive({
    ...r,
    at: next,
    battery: r.battery - 1,
    steps: r.steps + 1,
    fired,
    route: r.route?.slice(1),
  })
  if (!moved.carry && !moved.parcels.length) return { ...moved, ended: 'done' }
  return moved.battery <= 0 ? { ...moved, ended: 'stranded' } : moved
}
// The route a careful planner would write down before the robot starts
export function script(): number[] {
  let r = robot()
  const route = []
  for (let i = 0; i < 300 && !r.ended; i++) {
    const before = r.at
    r = act(r, ['charge', 'deliver', 'fetch'], 7)
    if (r.at !== before) route.push(r.at)
  }
  return route
}

// ---- A loop that only knows what its messages say ----
export type Tool = 'find_order' | 'live_scan' | 'old_record' | 'ask_customer'
export const toolNames: Record<Tool, string> = {
  find_order: 'Finds orders by name',
  live_scan: 'Asks where the parcel is right now',
  old_record: 'Reads what was saved days ago',
  ask_customer: 'Asks the customer a question',
}
export type Note = {
  by: 'user' | 'call' | 'result' | 'model'
  tool?: Tool
  text: string
  order?: number
  hits?: number
  state?: string
  stale?: boolean
  failed?: boolean
  hidden?: boolean
}
export type World = { hits: 1 | 2; scan: 'delivered' | 'in a van' | 'error' }
export type Run = {
  notes: Note[]
  steps: number
  sent: number
  ended?: 'proof' | 'unsure' | 'limit' | 'person'
}
export const size = (n: Note) => 14 + Math.round(n.text.length / 4)
export const opening: Run = {
  notes: [{ by: 'user', text: 'Hi, this is Lind. Where is my parcel?' }],
  steps: 0,
  sent: 0,
}
// What the model would ask for next. It sees the visible messages and the tools, and nothing else.
export function decide(notes: Note[], tools: Tool[]): { tool: Tool; text: string } | Note {
  const seen = notes.filter((n) => !n.hidden),
    last = <K extends keyof Note>(key: K) => seen.findLast((n) => n[key] !== undefined)?.[key]
  const fresh = seen.findLast((n) => n.state && !n.stale)?.state,
    old = seen.findLast((n) => n.state && n.stale)?.state,
    order = last('order'),
    hits = last('hits')
  const say = (text: string): Note => ({ by: 'model', text })
  const broken = seen.filter((n) => n.failed).length
  if (fresh) return say(`Your parcel is ${fresh}. I checked it just now.`)
  if (order) {
    if (tools.includes('live_scan') && broken < 2)
      return { tool: 'live_scan', text: `live_scan({"order": ${order}})` }
    if (broken >= 2) return say('The scanner isn’t answering. I’m passing this on to a person.')
    if (old) return say(`Three days ago, it was ${old}. I can’t tell you where it is now.`)
    if (tools.includes('old_record'))
      return { tool: 'old_record', text: `old_record({"order": ${order}})` }
    return say('I found your order, but I have no way to look up where it is.')
  }
  if (hits === 2) {
    if (tools.includes('ask_customer'))
      return { tool: 'ask_customer', text: 'ask_customer("Is it order 42 or 57?")' }
    return say('I see two orders for Lind. I can’t tell which one is yours.')
  }
  if (tools.includes('find_order')) return { tool: 'find_order', text: 'find_order({"name": "Lind"})' }
  if (tools.includes('ask_customer'))
    return { tool: 'ask_customer', text: 'ask_customer("What’s your order number?")' }
  return say('I need your order number to look this up.')
}
const answer = (tool: Tool, w: World): Note => {
  const by = 'result' as const
  if (tool === 'find_order')
    return w.hits === 1
      ? { by, tool, text: '{"orders": [42]}', order: 42, hits: 1 }
      : { by, tool, text: '{"orders": [42, 57]}', hits: 2 }
  if (tool === 'ask_customer') return { by, tool, text: '“It’s number 42.”', order: 42 }
  if (tool === 'old_record')
    return {
      by,
      tool,
      text: '{"state": "in the warehouse", "age_days": 3}',
      state: 'in the warehouse',
      stale: true,
    }
  return w.scan === 'error'
    ? { by, tool, text: '{"error": "scanner did not answer"}', failed: true }
    : { by, tool, text: `{"state": "${w.scan}", "age_minutes": 1}`, state: w.scan }
}
export function turn(r: Run, tools: Tool[], limit: number, w: World): Run {
  if (r.ended) return r
  if (r.steps >= limit)
    return {
      ...r,
      ended: 'limit',
      notes: [...r.notes, { by: 'model', text: 'Stopped by the program: no steps left.' }],
    }
  // Every request carries the tool descriptions and all visible messages again.
  const visible = r.notes.filter((n) => !n.hidden)
  const sent = r.sent + 60 * tools.length + visible.reduce((s, n) => s + size(n), 0)
  const next = decide(r.notes, tools),
    steps = r.steps + 1
  if ('by' in next)
    return {
      notes: [...r.notes, next],
      steps,
      sent,
      ended: /just now/.test(next.text) ? 'proof' : /person/.test(next.text) ? 'person' : 'unsure',
    }
  const call: Note = { by: 'call', tool: next.tool, text: next.text }
  return { notes: [...r.notes, call, answer(next.tool, w)], steps, sent }
}
export const repeats = (r: Run) => {
  const calls = r.notes.filter((n) => n.by === 'call').map((n) => n.text)
  return calls.length - new Set(calls).size
}

// ---- Search through ideas: make 24 out of four numbers ----
export type Idea = { left: { v: number; s: string }[]; from: number; said: string; score: number }
const near = [24, 12, 8, 6, 4, 3, 2, 1]
// A quick look, like a model judging its own draft: numbers that divide 24 look promising. It's often
// right, and sometimes it isn't.
export const promise = (left: { v: number }[]) =>
  left.length === 1
    ? Math.abs(left[0].v - 24)
    : left.reduce((s, x) => s + Math.min(...near.map((n) => Math.abs(x.v - n))), 0) / left.length +
      (left.some((x) => x.v % 1) ? 2 : 0) +
      (left.some((x) => x.v <= 0) ? 3 : 0)
const show = (n: number) => String(+n.toFixed(2))
export function expand(from: Idea[]): Idea[] {
  const seen = new Set<string>(),
    out: Idea[] = []
  from.forEach((idea, k) => {
    const { left } = idea
    for (let i = 0; i < left.length; i++)
      for (let j = 0; j < left.length; j++) {
        if (i === j) continue
        const a = left[i],
          b = left[j],
          rest = left.filter((_, n) => n !== i && n !== j)
        const made: [number, string][] = [[a.v - b.v, '−']]
        if (i < j) made.push([a.v + b.v, '+'], [a.v * b.v, '×'])
        if (b.v) made.push([a.v / b.v, '÷'])
        for (const [v, sign] of made) {
          const next = [...rest, { v, s: `(${a.s} ${sign} ${b.s})` }]
          const key = next
            .map((x) => show(x.v))
            .sort()
            .join(' ')
          if (seen.has(key)) continue
          seen.add(key)
          const said = `${show(a.v)} ${sign} ${show(b.v)} = ${show(v)}`
          out.push({ left: next, from: k, said, score: promise(next) })
        }
      }
  })
  return out.sort((a, b) => a.score - b.score)
}
export const begin = (numbers: number[]): Idea => ({
  left: numbers.map((v) => ({ v, s: String(v) })),
  from: -1,
  said: numbers.join('  '),
  score: 0,
})
export const isAnswer = (i: Idea) => i.left.length === 1 && Math.abs(i.left[0].v - 24) < 1e-6
export type Layer = { kept: Idea[]; seen: number }
export function think(numbers: number[], width: number, depth = 3): Layer[] {
  const layers: Layer[] = [{ kept: [begin(numbers)], seen: 1 }]
  for (let d = 0; d < depth; d++) {
    const all = expand(layers[d].kept)
    layers.push({ kept: all.slice(0, width), seen: all.length })
  }
  return layers
}
export const solves = (numbers: number[], width: number) =>
  think(numbers, width).at(-1)!.kept.find(isAnswer)

// ---- A coding agent and its tests ----
export type Project = {
  file: string
  wish: string
  broken: string
  tests: [call: string, want: string][]
  hidden: [call: string, want: string][]
  tries: [name: string, code: string][]
}
export const projects: Record<'discount' | 'initials', Project> = {
  discount: {
    file: 'price.py',
    wish: 'A mug costs 10. From 5 mugs on, everything is 20% off.',
    broken: 'def price(mugs):\n    return mugs * 10',
    tests: [
      ['price(1)', '10'],
      ['price(5)', '40'],
      ['price(10)', '80'],
    ],
    hidden: [
      ['price(2)', '20'],
      ['price(5)', '40'],
      ['price(6)', '48'],
      ['price(20)', '160'],
    ],
    tries: [
      [
        'Cover the one case',
        'def price(mugs):\n    if mugs == 5:\n        return 40\n    return mugs * 10',
      ],
      [
        'More than 5',
        'def price(mugs):\n    if mugs > 5:\n        return mugs * 8\n    return mugs * 10',
      ],
      [
        '5 or more',
        'def price(mugs):\n    if mugs >= 5:\n        return mugs * 8\n    return mugs * 10',
      ],
    ],
  },
  initials: {
    file: 'names.py',
    wish: 'Turn a name into its initials. “ada lovelace” becomes “AL”.',
    broken: 'def initials(name):\n    return name[0]',
    tests: [
      ['initials("Ada Lovelace")', 'AL'],
      ['initials("Plato")', 'P'],
      ['initials("grace hopper")', 'GH'],
    ],
    hidden: [
      ['initials("Alan Turing")', 'AT'],
      ['initials("Plato")', 'P'],
      ['initials("edsger w dijkstra")', 'EWD'],
      ['initials("Barbara  Liskov")', 'BL'],
    ],
    tries: [
      [
        'Always two letters',
        'def initials(name):\n    parts = name.split(" ")\n    return parts[0][0] + parts[1][0]',
      ],
      [
        'One letter per word',
        'def initials(name):\n    made = ""\n    for part in name.split():\n        made += part[0]\n    return made',
      ],
      [
        'In capitals',
        'def initials(name):\n    made = ""\n    for part in name.split():\n        made += part[0].upper()\n    return made',
      ],
    ],
  },
}
export type Check = { call: string; want: string; got: string; ok: boolean }
// Every test really runs, in the small Python interpreter of the code simulator.
export const check = (code: string, tests: [string, string][]): Check[] =>
  tests.map(([call, want]) => {
    const r = execute(`${code}\nprint(${call})`)
    const got = r.error?.text ?? r.out.join(' ').trim()
    return { call, want, got: got || 'nothing', ok: !r.error && got === want }
  })

// ---- An agent that uses a web page ----
export type Way = 'spots' | 'names'
export type Site = { banner: boolean; renamed: boolean }
export type Item = {
  id: string
  name: string
  kind: 'field' | 'button' | 'text'
  y: number
  x: number
  w: number
}
export const jobs = [
  { id: 'name', does: 'Type “Lind”', name: 'Your name' },
  { id: 'day', does: 'Choose Friday', name: 'Day' },
  { id: 'book', does: 'Press the booking button', name: 'Book' },
] as const
// The page as it is laid out right now. A banner pushes everything down by one row.
export function layout(site: Site): Item[] {
  const down = site.banner ? 44 : 0
  return [
    ...(site.banner
      ? [{ id: 'banner', name: 'We use cookies', kind: 'text' as const, x: 20, y: 44, w: 260 }]
      : []),
    { id: 'name', name: 'Your name', kind: 'field', x: 20, y: 44 + down, w: 260 },
    { id: 'day', name: 'Day', kind: 'field', x: 20, y: 88 + down, w: 260 },
    {
      id: 'book',
      name: site.renamed ? 'Reserve now' : 'Book',
      kind: 'button',
      x: 20,
      y: 132 + down,
      w: 260,
    },
    { id: 'cancel', name: 'Delete my booking', kind: 'button', x: 20, y: 176 + down, w: 260 },
  ]
}
export type Visit = {
  step: number
  site: Site
  seen: Item[]
  done: string[]
  wrong: string[]
  looks: number
  seconds: number
  hit?: string
  tap?: { x: number; y: number }
  lost?: boolean
}
export const arriveAt = (site: Site): Visit => ({
  step: 0,
  site,
  seen: layout(site),
  done: [],
  wrong: [],
  looks: 1,
  seconds: 2,
})
export function use(v: Visit, how: Way, look: boolean): Visit {
  const job = jobs[v.step]
  if (!job || v.lost) return v
  const seen = look && v.step ? layout(v.site) : v.seen
  const cost = look && v.step ? 1 : 0
  const now = layout(v.site)
  // By name, the page is asked for the element. By spot, whatever is there now gets the click.
  // Somebody who looks again also notices a new label.
  const target =
    how === 'names'
      ? now.find((i) => i.name === (look ? seen.find((s) => s.id === job.id)!.name : job.name))
      : seen.find((i) => i.id === job.id)
  const base = { ...v, seen, looks: v.looks + cost, seconds: v.seconds + 2 * cost + 1, step: v.step + 1 }
  if (!target) return { ...base, lost: true, hit: undefined, tap: undefined }
  const tap = { x: target.x + target.w / 2, y: target.y + 16 }
  const hit = now.find((i) => Math.abs(i.y + 16 - tap.y) < 18)?.id
  return hit === job.id
    ? { ...base, tap, hit, done: [...v.done, job.id] }
    : { ...base, tap, hit, wrong: [...v.wrong, hit ?? 'nothing'] }
}
