import { improve, passes, usual, type Note, type PassName } from '../run/minnow/better.ts'
import { play, print, say, type Did, type Draft, type Ins } from '../run/minnow/draft.ts'
import { ssa } from '../run/minnow/flow.ts'
import { build, compile } from '../run/minnow/index.ts'
import { listing, runCode } from '../run/minnow/machine.ts'
import { whole } from '../run/minnow/tree.ts'
import { runWasm, wasm, type Wasm } from '../run/minnow/wasm.ts'
import { stroll } from '../run/minnow/stack.ts'
import { dice } from './goal.ts'

export const heard = (did: Did[]) =>
  did
    .map((d) => ('show' in d ? d.show : 'error' in d ? 'stops' : String(Object.values(d)[0])))
    .join(', ') || 'nothing'

// ——— Three improvements that look right, and aren’t
export const slips = ['half', 'twin', 'less'] as const
export type Slip = (typeof slips)[number]
const slip: Record<Slip, (d: Draft) => { draft: Draft; notes: Note[] }> = {
  // A shift rounds down, and a division rounds toward zero.
  half: (d) =>
    each(d, (x) => {
      if (x.op !== 'pair' || x.sign !== '/' || typeof x.b !== 'number' || typeof x.a !== 'string') return
      const bits = Math.log2(x.b)
      return bits >= 1 && Number.isInteger(bits) ? [{ ...x, sign: '>>', b: bits }] : undefined
    }),
  // Takes a − b for the same thing as b − a
  twin: (d) => {
    const seen = new Map<string, string>()
    let at = ''
    return each(d, (x, block) => {
      if (at !== block) {
        at = block
        seen.clear()
      }
      if (x.op !== 'pair' || x.sign !== '-') return
      const k = [String(x.a), String(x.b)].sort().join('|'),
        old = seen.get(k)
      if (old) return [{ op: 'copy', to: x.to, a: old, line: x.line }]
      seen.set(k, x.to)
    })
  },
  // a < b is turned into a − b < 0, and that sum can overflow.
  less: (d) => {
    let n = 0
    return each(d, (x) => {
      if (x.op !== 'pair' || !/^(<|>|<=|>=)$/.test(x.sign) || x.b === 0) return
      const to = 'gap' + ++n
      return [
        { op: 'pair', to, sign: '-', a: x.a, b: x.b, line: x.line },
        { ...x, a: to, b: 0 },
      ]
    })
  },
}
function each(d: Draft, f: (x: Ins, block: string) => Ins[] | undefined | void) {
  const notes: Note[] = []
  return {
    draft: d.map((g) => ({
      ...g,
      blocks: g.blocks.map((b) => ({
        ...b,
        ins: b.ins.flatMap((x) => {
          const y = f(x, g.name + b.name)
          if (!y) return [x]
          notes.push({ line: x.line, was: say(x), now: y.map(say).join('; ') })
          return y
        }),
      })),
    })),
    notes,
  }
}
export type Part = Slip | 'fold' | 'cheaper' | 'hoist' | 'drop'
export const parts: Part[] = ['fold', 'cheaper', 'half', 'twin', 'less', 'hoist', 'drop']
// Improves a program with the given slips in it, and says how often each part had something to do
export function sloppy(d: Draft, bad: readonly Slip[]) {
  const used: Partial<Record<Part, number>> = {}
  let now = d.map((f) => ssa(f))
  for (const s of slips) {
    const r = slip[s](now)
    used[s] = r.notes.length
    if (bad.includes(s)) now = r.draft
  }
  for (const p of ['cheaper', 'fold', 'hoist', 'drop'] as const)
    now = now.map((f) => {
      const r = passes[p](f, now)
      used[p] = (used[p] ?? 0) + r.notes.length
      return r.fn
    })
  return { draft: now, used }
}

// ——— Programs nobody wrote
export const spices = ['minus', 'negative', 'divide', 'huge', 'if', 'loop'] as const
export type Spice = (typeof spices)[number]
export function invent(seed: number, with_: readonly Spice[], size: number) {
  const roll = dice(seed * 7919 + 13),
    r = (n: number) => Math.floor(roll() * n),
    pick = <T>(l: readonly T[]) => l[r(l.length)],
    has = (s: Spice) => with_.includes(s),
    names: string[] = [],
    out: string[] = []
  const number = () => {
    const n =
      has('huge') && r(4) === 0
        ? pick([2147483647, 2000000000, 1500000000])
        : pick([1, 2, 3, 5, 7, 8, 12, 40])
    return has('negative') && r(3) === 0 ? `(0 - ${n})` : String(n)
  }
  const thing = () => (names.length && r(4) ? pick(names) : number())
  const sum = () => {
    const sign = pick([
      '+',
      '*',
      ...(has('minus') ? ['-', '-'] : []),
      ...(has('divide') ? ['/', '/'] : []),
    ])
    return sign === '/' ? `${pick(names)} / ${pick([2, 3, 4, 8])}` : `${thing()} ${sign} ${thing()}`
  }
  const letters = 'abcdefghijklmnop'
  for (let i = 0; i < 2; i++) {
    out.push(`let ${letters[i]} = ${number()}`)
    names.push(letters[i])
  }
  while (out.length < size) {
    const k = r(8)
    if (k === 0 && has('if')) out.push(`if ${pick(names)} < ${pick(names)} { show(${pick(names)}) }`)
    else if (k === 1 && has('loop')) out.push(`repeat ${1 + r(3)} { ${pick(names)} = ${sum()} }`)
    else if (k < 5 && names.length < 14) {
      const n = letters[names.length]
      out.push(`let ${n} = ${sum()}`)
      names.push(n)
    } else out.push(`show(${sum()})`)
  }
  out.push(`show(${names.at(-1)})`)
  return out.join('\n')
}
export function compare(text: string, bad: readonly Slip[]) {
  const m = compile(text)
  if (m.troubles.length) return undefined
  const { draft: d, used } = sloppy(m.draft!, bad),
    plain = play(m.draft!, 5000).did,
    better = play(d, 5000).did
  return { plain, better, used, same: JSON.stringify(plain) === JSON.stringify(better) }
}
export type Find = { text: string; plain: string; better: string; slip: Slip; nth: number }
export function hunt(
  from: number,
  count: number,
  with_: readonly Spice[],
  size: number,
  bad: readonly Slip[],
) {
  const used: Partial<Record<Part, number>> = {}
  let find: Find | undefined,
    done = 0
  while (done < count && !find) {
    const text = invent(from + ++done, with_, size),
      c = compare(text, bad)!
    for (const [k, n] of Object.entries(c.used)) used[k as Part] = (used[k as Part] ?? 0) + (n ?? 0)
    if (!c.same)
      find = {
        text,
        plain: heard(c.plain),
        better: heard(c.better),
        slip: bad.find((b) => !compare(text, [b])!.same) ?? bad[0],
        nth: from + done,
      }
  }
  return { done, used, find }
}

// ——— Make it smaller
export const longText = `let fog = 40
let ships = 3
let wind = 12
let steps = ships * 4 + 1
let tide = 0 - 7
let half = tide / 2
let bright = fog + wind
if bright > 50 { show(bright) }
let turns = steps - ships
show(turns)
let pause = half + ships
show(pause)`
export type Verdict = 'wrong' | 'right' | 'broken'
export const verdict = (lines: string[]): Verdict => {
  const c = compare(lines.join('\n'), ['half'])
  return !c ? 'broken' : c.same ? 'right' : 'wrong'
}
export type Attempt = { kept: number[]; verdict: Verdict }
const all = longText.split('\n')
export const attempt = (kept: number[]): Attempt => ({ kept, verdict: verdict(kept.map((i) => all[i])) })
// Delta debugging: first large pieces, then smaller and smaller ones
export function shrink(start: number[]) {
  const tries: Attempt[] = []
  let now = start,
    n = 2
  while (now.length > 1) {
    const size = Math.ceil(now.length / n)
    let hit = false
    for (let i = 0; i < now.length; i += size) {
      const a = attempt([...now.slice(0, i), ...now.slice(i + size)])
      tries.push(a)
      if (a.verdict === 'wrong') {
        now = a.kept
        n = Math.max(2, n - 1)
        hit = true
        break
      }
    }
    if (hit) continue
    if (size === 1) break
    n = Math.min(now.length, n * 2)
  }
  return tries
}

// ——— Only what has changed
export const jobs = [
  { name: 'sizes', time: 3, needs: [] },
  { name: 'clock', time: 5, needs: [] },
  { name: 'lamp', time: 8, needs: ['sizes'] },
  { name: 'fog', time: 6, needs: ['sizes'] },
  { name: 'plan', time: 7, needs: ['lamp', 'clock'] },
  { name: 'radio', time: 9, needs: ['fog'] },
  { name: 'main', time: 4, needs: ['plan', 'radio'] },
  { name: 'link', time: 3, needs: ['sizes', 'clock', 'lamp', 'fog', 'plan', 'radio', 'main'] },
  { name: 'tests', time: 10, needs: ['link'] },
] as { name: string; time: number; needs: string[] }[]
export type Change = 'comment' | 'inside' | 'outside' | 'new'
export type Rule = 'all' | 'date' | 'content' | 'seen'
export function rebuild(file: string, change: Change, rule: Rule, hands: number) {
  // What comes out of a step can be the same as before, differ only inside, or look different to others.
  const out = new Map<string, 'same' | 'inside' | 'outside'>(),
    run: string[] = []
  for (const j of jobs) {
    const own = change === 'new' || j.name === file,
      from = j.needs.map((n) => out.get(n)!)
    const link = j.name === 'link' || j.name === 'tests'
    const must =
      rule === 'all' ||
      own ||
      (rule === 'date'
        ? j.needs.some((n) => run.includes(n))
        : rule === 'content' || link
          ? from.some((f) => f !== 'same')
          : from.includes('outside'))
    if (must) run.push(j.name)
    out.set(
      j.name,
      change === 'new'
        ? 'outside'
        : own
          ? change === 'comment'
            ? 'same'
            : change
          : link && from.some((f) => f !== 'same')
            ? 'inside'
            : // Whoever uses something that looks different now is translated into something different, too.
              from.includes('outside')
              ? 'inside'
              : 'same',
    )
  }
  // Give the steps to the helpers: always the one with the longest way still ahead
  const left = (n: string): number => {
    const j = jobs.find((x) => x.name === n)!,
      next = jobs.filter((x) => x.needs.includes(n) && run.includes(x.name))
    return j.time + Math.max(0, ...next.map((x) => left(x.name)))
  }
  const lanes = Array<number>(hands).fill(0),
    ends = new Map<string, number>(),
    plan: { name: string; lane: number; from: number; to: number }[] = [],
    todo = [...run]
  while (todo.length) {
    const ready = todo
        .filter((n) =>
          jobs.find((j) => j.name === n)!.needs.every((d) => !run.includes(d) || ends.has(d)),
        )
        .map((n) => ({
          n,
          at: Math.max(0, ...jobs.find((j) => j.name === n)!.needs.map((d) => ends.get(d) ?? 0)),
        })),
      lane = lanes.indexOf(Math.min(...lanes)),
      free = lanes[lane],
      start = Math.min(...ready.map((r) => Math.max(r.at, free))),
      { n } = ready
        .filter((r) => Math.max(r.at, free) === start)
        .sort((a, b) => left(b.n) - left(a.n))[0],
      to = start + jobs.find((j) => j.name === n)!.time
    plan.push({ name: n, lane, from: start, to })
    lanes[lane] = to
    ends.set(n, to)
    todo.splice(todo.indexOf(n), 1)
  }
  return {
    run,
    plan,
    time: Math.max(0, ...plan.map((p) => p.to)),
    work: plan.reduce((n, p) => n + p.to - p.from, 0),
  }
}

// ——— The giants next door: Minnow in the browser
export const bornText = `fn light(fog) -> int {
  let beats = fog * 2
  if beats > 9 {
    beats = 9
  }
  return beats
}
flash(light(3))
show(light(7))`
export function born(text: string):
  | { wrong: string; line: number }
  | {
      w: Extract<Wasm, { bytes: number[] }>
      did: Did[]
      twin: Did[]
      fns: Record<string, (...n: number[]) => number | undefined>
      takes: Record<string, number>
    } {
  const m = compile(text)
  if (m.troubles.length) return { wrong: m.troubles[0].say + '.', line: m.troubles[0].line }
  const w = wasm(m.tree, m.info!)
  if ('wrong' in w) return w
  const { did, fns } = runWasm(w.bytes, 50_000)
  return {
    w,
    did,
    fns,
    twin: stroll(m.tree, m.info!).did,
    takes: Object.fromEntries([...m.info!.fns].map(([n, f]) => [n, f.params.length])),
  }
}

// ——— The whole way, one last time
export const lastText = (far: number | string) => `fn light(far) -> int {
  let half = far / 2
  let wide = far * 8
  let back = wide / 8
  let calm = far - far
  return half + back + calm
}
show(light(${far}))`
export const ideas = [
  {
    id: 'half',
    name: 'Halve with a shift',
    was: 'far / 2',
    now: 'far >> 1',
    why: 'Shifting is much cheaper than dividing.',
  },
  {
    id: 'wide',
    name: 'Times 8 with a shift',
    was: 'far * 8',
    now: 'far << 3',
    why: 'Shifting is cheaper than multiplying.',
  },
  {
    id: 'back',
    name: 'Times 8 and back again',
    was: 'wide / 8',
    now: 'far',
    why: 'First times 8, then divided by 8. That cancels out.',
  },
  {
    id: 'calm',
    name: 'Something minus itself',
    was: 'far - far',
    now: '0',
    why: 'Whatever it is, minus itself it’s nothing.',
  },
  { id: 'none', name: 'Plus nothing', was: '… + 0', now: '…', why: 'Adding nothing changes nothing.' },
] as const
export type Idea = (typeof ideas)[number]['id']
const last = compile(lastText(1), { passes: ['none' as PassName] })
export function reworked(on: readonly Idea[]) {
  const d = each(last.better!, (x) => {
    if (x.op !== 'pair') return
    const two = x.b === 2 && x.sign === '/',
      base = x.op === 'pair' ? x : x
    if (two && on.includes('half')) return [{ ...base, sign: '>>', b: 1 }]
    if (x.sign === '*' && x.b === 8 && on.includes('wide')) return [{ ...base, sign: '<<', b: 3 }]
    if (x.sign === '/' && x.b === 8 && on.includes('back'))
      return [
        {
          op: 'copy',
          to: x.to,
          a: last.better!.find((f) => f.name === 'light')!.params[0],
          line: x.line,
        },
      ]
    if (x.sign === '-' && x.a === x.b && on.includes('calm'))
      return [{ op: 'copy', to: x.to, a: 0, line: x.line }]
  }).draft
  const zero = on.includes('calm') && on.includes('none')
  // Copies and useless values disappear either way. A sum with 0 only goes if that’s allowed.
  const clean = d.map((f) => {
    let g = f
    const to = new Map<string, string | number>()
    for (const b of g.blocks) for (const x of b.ins) if (x.op === 'copy') to.set(x.to, x.a)
    const see = (v: string | number): string | number =>
      typeof v === 'string' && to.has(v) ? see(to.get(v)!) : v
    if (f.name === 'light') {
      g = {
        ...g,
        blocks: g.blocks.map((b) => {
          const ins = b.ins.flatMap((x): Ins[] => {
            if (x.op === 'copy') return []
            if (x.op !== 'pair') return [x]
            const y = { ...x, a: see(x.a), b: see(x.b) }
            if (zero && y.sign === '+' && y.b === 0) {
              to.set(x.to, y.a)
              return []
            }
            return [y]
          })
          return {
            ...b,
            ins,
            end: b.end.op === 'back' && b.end.a !== undefined ? { ...b.end, a: see(b.end.a) } : b.end,
          }
        }),
      }
      g = passes.drop(g).fn
    }
    return g
  })
  return clean
}
export function lastRun(d: Draft, far: number) {
  const real = d.map((f) =>
    f.name === 'main'
      ? {
          ...f,
          blocks: f.blocks.map((b) => ({
            ...b,
            ins: b.ins.map((x) => (x.op === 'call' && x.name === 'light' ? { ...x, args: [far] } : x)),
          })),
        }
      : f,
  )
  const { code } = build(real),
    s = runCode(code)
  return { said: heard(s.did), did: s.did, cycles: s.cycles, code, draft: real }
}
export const oneWrong = (id: Idea, far: number) =>
  lastRun(reworked([id]), far).said !== lastRun(reworked([]), far).said
export const probe = (id: Idea, list: number[]) => list.find((n) => oneWrong(id, n))
export const smallOnes = Array.from({ length: 21 }, (_, i) => (i % 2 ? (i + 1) / 2 : -i / 2)).map(
  (n) => n || 0,
)
export const worstOnes = [2147483647, -2147483648, 300000000, -1]
export function desks(on: readonly Idea[], far: number) {
  const r = lastRun(reworked(on), far),
    m = compile(lastText(far < 0 ? `0 - ${-far}` : far))
  return {
    ...r,
    text: lastText(far),
    words: m.tree.tokens
      .filter((t) => t.kind !== 'end' && t.line >= 2 && t.line <= 6)
      .map((t) => t.text),
    tree: whole(m.tree),
    lines: print(
      r.draft.filter((f) => f.name === 'light'),
      false,
    ).split('\n'),
    machine: listing(r.code).split('\n'),
  }
}
export { improve, usual }
