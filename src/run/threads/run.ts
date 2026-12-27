import type { Event, Lanes, Orders as Shown } from '../model.ts'
import { Wrong } from './read.ts'
import { build, type Program } from './steps.ts'
import {
  advance,
  boot,
  called,
  describe,
  over,
  ready,
  step,
  stuck,
  type Clash,
  type Said,
  type Wish,
  type World,
} from './machine.ts'
import { ending, replay, search, waiting, type Orders } from './orders.ts'

// Runs a Python program with threads in the code editor. The hidden lines in front can ask for more:
//   @orders                 try every order in which the threads can take their steps
//   @good Sold: 2           a result that’s right, so that all others turn red. There can be several,
//                           \n stands for a new line, and /…/ is a pattern
//   @switches 1             only orders with this many interruptions
//   @runs 1000              run it again and again, and count the results
//   @switch 0.01            how likely it is that another thread cuts in after a step
//   @seed 7                 the same order every time
//   @lanes                  show who did what
//   @races                  report two uses of one thing that nothing puts in order
//   @whole Atomic           the functions of this class happen in one move
//   @jumpy                  a waiting thread may wake up for no reason
//   @pads [loose]           writes go through a notepad (a store buffer) and reach the others later
//   @quiet                  don’t show what one single run prints
// All other hidden lines are Python code that runs first.
export type Asked = {
  front: string
  say: (key: string) => string | undefined
  right: (text: string) => boolean
}
export function asked(before: string): Asked {
  const lines = before
    .split('\n')
    .filter((l) => l[0] === '@' && /^@[a-z]+( |$)/.test(l) && !/^@(dataclass)/.test(l))
  const good = lines
    .filter((l) => l.startsWith('@good '))
    .map((l) => l.slice(6).trim())
    .map((g) => (/^\/.+\/$/.test(g) ? new RegExp(g.slice(1, -1)) : g.replaceAll('\\n', '\n')))
  return {
    front: before
      .split('\n')
      .filter((l) => !lines.includes(l))
      .join('\n')
      .trimEnd(),
    say: (key) =>
      lines
        .find((l) => l === '@' + key || l.startsWith('@' + key + ' '))
        ?.slice(key.length + 1)
        .trim(),
    right: (text) =>
      !good.length || good.some((g) => (typeof g === 'string' ? text.includes(g) : g.test(text))),
  }
}
const mulberry = (seed: number) => () => {
  let t = (seed = (seed + 0x6d2b79f5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const mostSteps = 60000
// One run with dice: after every step, somebody else may cut in.
export function once(
  program: Program,
  wish: Wish & { seed: number; cut?: number },
): { w: World; steps: number; long: boolean } {
  const w = boot(program, wish),
    dice = mulberry(wish.seed)
  let last = 0,
    steps = 0
  while (!over(w)) {
    if (++steps > mostSteps) return { w, steps, long: true }
    const can = w.threads.filter((t) => ready(w, t))
    if (!can.length) {
      if (advance(w)) continue
      break
    }
    const on = can.find((t) => t.id === last),
      others = can.filter((t) => t !== on)
    const t =
      on && (!others.length || dice() >= (wish.cut ?? 0.4))
        ? on
        : others[Math.floor(dice() * others.length)]
    last = t.id
    step(w, t)
  }
  return { w, steps, long: false }
}
const nameOf = (w: World, id: number) => called(w.threads[id])
export function lanes(w: World, said: Said[], most = 60): Lanes {
  const list = said.filter((s) => s.kind !== 'end').slice(0, most),
    who = w.threads.map((t) => t.id).filter((id) => list.some((s) => s.who === id))
  return {
    names: who.map((id) => nameOf(w, id)),
    steps: list.map((s) => ({
      who: who.indexOf(s.who),
      say: s.text,
      line: s.line > 0 ? s.line : undefined,
      kind: s.kind,
    })),
    more: Math.max(0, said.length - most) || undefined,
  }
}
const flat = (s: string) => s.replaceAll('\n', ' · ')
export const told = (o: Orders, right: (text: string) => boolean): Shown => ({
  total: o.total === null ? undefined : o.total.toLocaleString('en-US'),
  states: o.states,
  endless: o.endless || undefined,
  cut: o.cut || undefined,
  rows: o.outcomes.slice(0, 12).map((x) => ({
    say: flat(x.text),
    count: x.count === null ? undefined : x.count.toLocaleString('en-US'),
    share: x.count === null || !o.total ? undefined : Number((x.count * 100000n) / o.total) / 1000,
    bad: x.kind !== 'end' || !right(x.text) || undefined,
  })),
  more: Math.max(0, o.outcomes.length - 12) || undefined,
})
const race = (w: World, c: Clash): string => {
  const [a, b] = [c.one, c.two]
  return `Data race on ${c.name}: ${nameOf(w, a[0])} in line ${a[1]} and ${nameOf(w, b[0])} in line ${b[1]}${c.write ? ' both write' : ''}, and nothing says who goes first.`
}
export async function threads(
  code: string,
  before = '',
  tell: (e: Event) => void,
  stopped: () => boolean = () => false,
) {
  const { front, say, right } = asked(before),
    fail = (e: unknown) => {
      if (e instanceof Wrong) tell({ error: { text: e.message, line: e.line > 0 ? e.line : undefined } })
      else if (e instanceof RangeError || (e as Error).message === 'too much text')
        tell({ error: { text: 'This program prints too much or goes too deep. It was stopped.' } })
      else throw e
    }
  const wish: Wish = {
    whole: say('whole')?.split(' ') ?? [],
    jumpy: say('jumpy') !== undefined,
    pads: say('pads') === undefined ? undefined : say('pads') === 'loose' ? 'loose' : 'line',
  }
  const pause = () => new Promise<void>((done) => setTimeout(done))
  try {
    const program = build(code, front),
      seed = say('seed') !== undefined ? +say('seed')! : Math.floor(Math.random() * 2 ** 31),
      cut = say('switch') === undefined ? undefined : +say('switch')!
    if (say('quiet') === undefined) {
      const { w, long } = once(program, { ...wish, seed, cut, watch: say('races') !== undefined })
      if (w.text)
        w.text
          .replace(/\n$/, '')
          .split('\n')
          .forEach((out) => tell({ out }))
      const bad = w.threads.filter((t) => t.error && !t.heard && !t.loop)
      for (const t of bad) {
        const line = t.error!.parts.get('__line') as number
        if (t.id)
          tell({
            out: `${nameOf(w, t.id)} stops with ${describe(t.error!)}${line > 0 ? `, line ${line}` : ''}`,
            tone: 'bad',
          })
      }
      const left = stuck(w)
      if (bad.some((t) => !t.id)) {
        const e = w.threads[0].error!,
          line = e.parts.get('__line') as number
        tell({ error: { text: describe(e), line: line > 0 ? line : undefined } })
      } else if (long)
        tell({ error: { text: 'This program went on and on. It was stopped after 60,000 steps.' } })
      else if (left.length)
        tell({ error: { text: `Nobody can go on. ${left.map((t) => waiting(w, t)).join('. ')}.` } })
      if (say('lanes') !== undefined) tell({ lanes: lanes(w, w._said ?? []) })
      if (say('races') !== undefined) {
        const all = w._watch!.clashes
        all.slice(0, 4).forEach((c) => tell({ out: race(w, c), tone: 'bad' }))
        if (!all.length) tell({ out: 'No data race in this run.' })
      }
    }
    const runs = +(say('runs') ?? 0)
    if (runs) {
      const seen = new Map<string, { n: number; bad: boolean }>()
      let from = performance.now()
      for (let i = 0; i < runs; i++) {
        const { w, long } = once(program, { ...wish, seed: seed + i * 7919, cut })
        const end = long ? { text: 'goes on and on', kind: 'stuck' } : ending(w)
        const was = seen.get(end.text) ?? {
          n: 0,
          bad: end.kind !== 'end' || !right(end.text),
        }
        was.n++
        seen.set(end.text, was)
        if (performance.now() - from > 40) {
          await pause()
          if (stopped()) return
          from = performance.now()
        }
      }
      const rows = [...seen].sort((a, b) => b[1].n - a[1].n)
      tell({
        orders: {
          runs: runs.toLocaleString('en-US'),
          rows: rows.slice(0, 12).map(([s, { n, bad }]) => ({
            say: flat(s),
            count: n.toLocaleString('en-US'),
            share: (n / runs) * 100,
            bad: bad || undefined,
          })),
          more: Math.max(0, rows.length - 12) || undefined,
        },
      })
    }
    if (say('orders') !== undefined) {
      const it = search(program, wish, {
        most: +(say('orders') || 15000),
        switches: say('switches') === undefined ? undefined : +say('switches')!,
      })
      for (let from = performance.now(); ;) {
        const { done, value } = it.next()
        if (done) {
          tell({ orders: told(value, right) })
          const worst = value.outcomes.find((o) => o.kind !== 'end' || !right(o.text))
          if (worst && say('lanes') !== undefined) {
            const { w, said } = replay(program, worst.way, wish)
            tell({ lanes: { ...lanes(w, said), title: 'One order that goes wrong' } })
          }
          break
        }
        if (performance.now() - from > 40) {
          await pause()
          if (stopped()) return
          from = performance.now()
        }
      }
    }
  } catch (e) {
    fail(e)
  }
}
