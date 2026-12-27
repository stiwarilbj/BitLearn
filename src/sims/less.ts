import type { Box } from '../read/plan'
import { build, compile } from '../run/minnow/index.ts'
import { improve, inline, type PassName } from '../run/minnow/better.ts'
import {
  count,
  isName,
  names,
  say,
  work,
  writes,
  type Did,
  type End,
  type Fn,
  type Ins,
  type Value,
} from '../run/minnow/draft.ts'
import { ssa } from '../run/minnow/flow.ts'
import { runCode } from '../run/minnow/machine.ts'
import { main } from './drafts.ts'

// Models for the unit about improving a program without changing what the lamp does.

// ——— Calculate it now
export const nightText = `let hours = 24
let minute = 60
let night = hours * minute / 2
let light = 1
if night > 600 {
  light = night / 90
}
flash(light)`
export type Card = {
  key: string
  x: Ins | End
  block: string
  say: string
  state: 'open' | 'ready' | 'done' | 'gone'
}
export function cards(code: string): { fn: Fn; did: Did[] } | string {
  const m = main(code)
  return typeof m === 'string' ? m : { fn: ssa(m.fn), did: m.did }
}
export function laid(f: Fn, taps: string[]) {
  const known = new Map<string, Value>(),
    way = new Map<string, string>(),
    did = new Set<string>()
  const get = (v: Value): Value => (isName(v) && known.has(v) ? get(known.get(v)!) : v)
  const alive = () => {
    const seen = new Set<string>(),
      go = (n: string) => {
        if (seen.has(n)) return
        seen.add(n)
        const e = f.blocks.find((b) => b.name === n)!.end
        if (e.op === 'go') go(e.go)
        if (e.op === 'if') (way.has(n) ? [way.get(n)!] : [e.yes, e.no]).forEach(go)
      }
    go(f.blocks[0].name)
    return seen
  }
  const leads = (p: string, to: string) => {
    const e = f.blocks.find((b) => b.name === p)!.end
    return e.op === 'go' ? e.go === to : e.op === 'if' && (way.has(p) ? way.get(p) === to : true)
  }
  // Plain numbers are known without any work, and so is a value that can only come from one road.
  const spread = () => {
    for (let again = true; again;) {
      again = false
      const live = alive()
      for (const b of f.blocks)
        for (const x of b.ins) {
          const to = writes(x)
          if (!to || known.has(to) || !live.has(b.name)) continue
          if (x.op === 'copy' && !isName(get(x.a))) known.set(to, get(x.a))
          if (x.op === 'phi') {
            const all = new Set(
              Object.entries(x.from)
                .filter(([p]) => live.has(p) && leads(p, b.name))
                .map(([, v]) => get(v)),
            )
            if (all.size === 1 && !isName([...all][0])) known.set(to, [...all][0])
          }
          again ||= known.has(to)
        }
    }
  }
  const trap = (x: Ins) => x.op === 'pair' && /[/%]/.test(x.sign) && get(x.b) === 0
  const ready = (x: Ins | End) =>
    (x.op === 'pair' && !trap(x) && !isName(get(x.a)) && !isName(get(x.b))) ||
    (x.op === 'if' && !isName(get(x.a)))
  spread()
  for (const key of taps) {
    const [n, i] = key.split(':'),
      b = f.blocks.find((q) => q.name === n)
    if (!b || !alive().has(n)) continue
    const x = +i < b.ins.length ? b.ins[+i] : b.end
    if (!ready(x)) continue
    did.add(key)
    if (x.op === 'pair') known.set(x.to, work(x.sign, get(x.a) as number, get(x.b) as number))
    if (x.op === 'if') way.set(n, get(x.a) ? x.yes : x.no)
    spread()
  }
  const live = alive(),
    list: Card[] = []
  for (const b of f.blocks)
    [...b.ins, b.end].forEach((x, i) => {
      if (x.op === 'phi' || x.op === 'go' || (x.op === 'back' && x.a === undefined)) return
      if (x.op === 'copy' && !isName(x.a)) return
      const key = `${b.name}:${i}`
      const y = x.op === 'if' || x.op === 'back' ? x : (swapped(x, get) as Ins)
      list.push({
        key,
        x,
        block: b.name,
        say:
          did.has(key) && x.op === 'pair'
            ? `${x.to} = ${known.get(x.to)}`
            : x.op === 'if'
              ? `if ${show(get(x.a))} …`
              : say(y),
        state: !live.has(b.name) ? 'gone' : did.has(key) ? 'done' : ready(x) ? 'ready' : 'open',
      })
    })
  const sums = list.filter((c) => c.x.op === 'pair' || c.x.op === 'if')
  return {
    list,
    all: sums.length,
    left: sums.filter((c) => c.state === 'ready' || c.state === 'open').length,
    ready: sums.filter((c) => c.state === 'ready').length,
    missing: (key: string) => {
      const c = list.find((l) => l.key === key)
      return c ? names(c.x).filter((v) => isName(get(v))) : []
    },
  }
}
const show = (v: Value) => (v === 1 ? 'true' : v === 0 ? 'false' : String(v))
const swapped = (x: Ins, get: (v: Value) => Value): Ins => {
  if (x.op === 'pair') return { ...x, a: get(x.a), b: get(x.b) }
  if (x.op === 'copy') return { ...x, a: get(x.a) }
  if (x.op === 'call') return { ...x, args: x.args.map(get) }
  return x
}

// ——— Nobody asked for that
export const dominoText = `let fog = 3
let gap = 2
let far = fog * 8
let near = gap + 1
let deep = far + near
flash(deep)
dark(near)
show(gap)`
export type Domino = { name: string; say: string; reads: string[]; lamp: boolean }
export function dominoes(code: string): Domino[] | string {
  const m = main(code)
  if (typeof m === 'string') return m
  if (m.fn.blocks.length > 1) return 'One straight piece, please, without if and without loops.'
  const last = new Map<string, string>()
  return m.fn.blocks[0].ins.map((x, i) => {
    const from = [...new Set(names(x).flatMap((v) => (last.has(v) ? [last.get(v)!] : [])))],
      name = 'n' + (i + 1),
      to = writes(x)
    if (to) last.set(to, name)
    return { name, say: say(x), reads: from, lamp: x.op === 'call' }
  })
}
export function standing(list: Domino[], off: string[]) {
  const seen = new Set<string>(),
    go = (n: string) => {
      if (seen.has(n)) return
      seen.add(n)
      list.find((d) => d.name === n)!.reads.forEach(go)
    }
  list.filter((d) => d.lamp && !off.includes(d.name)).forEach((d) => go(d.name))
  return seen
}
export const dominoMap = (list: Domino[]): Box[] =>
  list.map((d) => ({
    name: d.name,
    lines: [d.say],
    to: list.filter((e) => e.reads.includes(d.name)).map((e) => ({ to: e.name })),
  }))

// ——— You’ve done that already
export const twiceText = `let fog = 3
let gap = 2
let far = fog + gap
let near = gap + fog
let wide = far * near
let deep = near * far
fog = 5
let next = fog + gap
flash(wide - deep + next)`
export type Row = { say: string; key: string; no: number; old: boolean; fake: boolean }
export function numbered(
  code: string,
  swap: boolean,
): { rows: Row[]; table: [string, number][] } | string {
  const m = main(code)
  if (typeof m === 'string') return m
  if (m.fn.blocks.length > 1) return 'One straight piece, please, without if and without loops.'
  const table = new Map<string, number>(),
    who = new Map<string, number>(),
    texts = new Set<string>()
  let last = 0
  const of = (v: Value) => {
    if (isName(v)) return who.get(v) ?? 0
    const k = String(v)
    if (!table.has(k)) table.set(k, ++last)
    return table.get(k)!
  }
  const rows = m.fn.blocks[0].ins.flatMap((x): Row[] => {
    if (x.op === 'copy') {
      const no = of(x.a)
      who.set(x.to, no)
      return [{ say: say(x), key: isName(x.a) ? '#' + no : String(x.a), no, old: false, fake: false }]
    }
    if (x.op !== 'pair') return [{ say: say(x), key: '', no: 0, old: false, fake: false }]
    let a = of(x.a),
      b = of(x.b)
    if (swap && /^([+*]|==|!=)$/.test(x.sign) && a > b) [a, b] = [b, a]
    const key = `#${a} ${x.sign} #${b}`,
      text = `${x.a} ${x.sign} ${x.b}`,
      old = table.has(key)
    if (!old) table.set(key, ++last)
    who.set(x.to, table.get(key)!)
    const fake = !old && texts.has(text)
    texts.add(text)
    return [{ say: say(x), key, no: table.get(key)!, old, fake }]
  })
  return { rows, table: [...table] }
}

// ——— Carry it out of the loop
export const bodyLines = [
  'let far = fog * 8',
  'let part = 60 / gap',
  'let light = far + left',
  'flash(light)',
  'dark(part)',
]
export function carried(out: number[], rounds: number, gap: number) {
  const text = (moved: number[]) =>
    [
      'let fog = 2',
      `let gap = ${gap}`,
      `let left = ${rounds}`,
      ...bodyLines.filter((_, i) => moved.includes(i)),
      'while left > 0 {',
      ...bodyLines.filter((_, i) => !moved.includes(i)).map((l) => '  ' + l),
      '  left = left - 1',
      '}',
    ].join('\n')
  const go = (moved: number[]) => {
    const m = compile(text(moved), { passes: [] })
    if (m.troubles.length)
      return {
        code: text(moved),
        wrong: m.troubles[0].say,
        line: m.troubles[0].line,
        did: [],
        cycles: 0,
      }
    const s = runCode(m.code!)
    return { code: text(moved), wrong: '', line: 0, did: s.did, cycles: s.cycles }
  }
  const was = go([]),
    now = go(out)
  return { was, now, same: !now.wrong && JSON.stringify(was.did) === JSON.stringify(now.did) }
}

// ——— Cheaper neighbors
export const tricks = {
  double: { say: 'shift by 1 (× 2)', short: 'now << 1', go: (v: number) => v << 1 },
  four: { say: 'shift by 2 (× 4)', short: 'now << 2', go: (v: number) => v << 2 },
  eight: { say: 'shift by 3 (× 8)', short: 'now << 3', go: (v: number) => v << 3 },
  plus: { say: 'add x', short: 'now + x', go: (v: number, x: number) => v + x },
  minus: { say: 'take x away', short: 'now - x', go: (v: number, x: number) => v - x },
} as const
export type Trick = keyof typeof tricks
export const wanted = [3, 5, 7, 10, 24, 60] as const
export const worth = (list: Trick[], x: number) =>
  list.reduce<number[]>((all, t) => [...all, tricks[t].go(all.at(-1)!, x)], [x])

// ——— Move in with the caller
export const callText = `fn beam(fog) {
  if fog > 5 {
    return 9
  }
  return fog * 2 + 1
}
let left = 20
while left > 0 {
  flash(beam(left))
  left = left - 1
}
dark(beam(3))
dark(beam(8))
flash(beam(left + 4))
show("good night")`
export const callLines = [9, 12, 13, 14]
export function housed(lines: number[]) {
  const m = compile(callText),
    moved = inline(m.draft!, 99, (l) => lines.includes(l)).draft,
    // Somebody else uses beam, too, so it has to stay even if nobody here calls it.
    d = moved.length > 1 ? moved : [m.draft!.find((f) => f.name === 'beam')!, ...moved],
    b = improve(d, ['none', 'fold', 'share', 'hoist', 'cheaper', 'fold', 'drop']).draft,
    made = build(b),
    s = runCode(made.code)
  return {
    cycles: s.cycles,
    words: made.code.filter((c) => c.w !== 'at').length,
    did: s.did,
  }
}

// ——— Who cleans up first?
export const orderText = `fn glow(fog) {
  let one = fog * (4 + 4)
  let two = fog * 9 - fog
  let left = 5
  while left > 0 {
    let old = two + 1
    flash(one / (3 + 5) + two - one)
    left = left - 1
  }
}
glow(6)`
export const desks: Exclude<PassName, 'inline' | 'none'>[] = [
  'fold',
  'share',
  'drop',
  'hoist',
  'cheaper',
]
export const deskName = {
  fold: 'Calculate',
  share: 'Share',
  drop: 'Throw away',
  hoist: 'Carry out',
  cheaper: 'Cheaper',
} as const
export function lined(order: (typeof desks)[number][]) {
  const m = compile(orderText)
  const at = (list: PassName[]) => {
    const r = improve(m.draft!, ['none', ...list]).draft,
      s = runCode(build(r).code)
    return {
      fn: r.find((f) => f.name === 'glow')!,
      steps: r.reduce((n, f) => n + count(f), 0),
      cycles: s.cycles,
    }
  }
  return order.reduce((all, _, i) => [...all, at(order.slice(0, i + 1))], [at([])])
}

// ——— Are you allowed to?
export const top = 2147483647
const zero = 'stops: divided by 0'
const div = (a: number, b: number) => (b ? work('/', a, b) : zero)
export const ideas: {
  was: string
  now: string
  one: (f: number, g: number) => number | string
  two: (f: number, g: number) => number | string
  why: string
}[] = [
  {
    was: 'fog * 2',
    now: 'fog + fog',
    one: (f) => work('*', f, 2),
    two: (f) => work('+', f, f),
    why: 'Doubling is adding it once more. Even when the number gets too big, both go wrong in the same way.',
  },
  {
    was: 'fog / 2',
    now: 'fog >> 1',
    one: (f) => div(f, 2),
    two: (f) => work('>>', f, 1),
    why: 'A division rounds towards zero, and a shift always rounds down. Below zero, that’s not the same.',
  },
  {
    was: 'fog - fog',
    now: '0',
    one: (f) => work('-', f, f),
    two: () => 0,
    why: 'Whatever fog is, it’s the same on both sides.',
  },
  {
    was: 'fog / gap * gap',
    now: 'fog',
    one: (f, g) => (g ? work('*', work('/', f, g), g) : zero),
    two: (f) => f,
    why: 'The division throws the rest away, and the multiplication can’t bring it back.',
  },
  {
    was: 'fog + 1 > fog',
    now: 'true',
    one: (f) => (work('>', work('+', f, 1), f) ? 'true' : 'false'),
    two: () => 'true',
    why: 'The largest number has no next one. Adding 1 leads to the smallest.',
  },
  {
    was: 'if fog > gap: 9, else 1',
    now: 'if fog <= gap: 1, else 9',
    one: (f, g) => (f > g ? 9 : 1),
    two: (f, g) => (f <= g ? 1 : 9),
    why: 'Turn the question around and swap the answers. That’s always allowed for whole numbers.',
  },
  {
    was: 'if gap != 0: fog / gap, else 0',
    now: 'fog / gap first, then ask',
    one: (f, g) => (g ? div(f, g) : 0),
    two: (f, g) => div(f, g),
    why: 'The question was there to protect the division. If you do it earlier, nobody does.',
  },
]
// Tries small numbers, from the inside out, and leaves gap = 0 for the end.
export function searched(i: number): { tries: number; hit?: [number, number] } {
  let tries = 0
  for (const zero of [false, true])
    for (let d = 0; d <= 20; d++)
      for (let f = -d; f <= d; f++)
        for (let g = -d; g <= d; g++) {
          if (Math.max(Math.abs(f), Math.abs(g)) !== d || !g !== zero) continue
          tries++
          if (ideas[i].one(f, g) !== ideas[i].two(f, g)) return { tries, hit: [f, g] }
        }
  return { tries }
}
