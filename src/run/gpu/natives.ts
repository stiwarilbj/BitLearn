import { none, num, ptr, spell, Wrong, type Ex, type Num, type Type } from './read.ts'
import { casts, fetch, GB4, put, type Room } from './memory.ts'
import { code, wider, type Maker, type Mask, type Val, type Warp } from './machine.ts'

// The functions that come with the language: math, atomics, talk inside a warp, and printing.
export type Native = {
  only?: 'cpu' | 'gpu'
  make: (k: Maker, args: Ex[], line: number) => Val
}
const isNum = (t: Type): t is { k: 'num'; name: Num; size: number } => t.k === 'num'
const real = (t: Type) => isNum(t) && (t.name === 'float' || t.name === 'double')
const count = (k: Maker, name: string, args: Ex[], n: number, line: number) => {
  if (args.length !== n)
    k.fail(`${name} takes ${n} value${n === 1 ? '' : 's'}, not ${args.length}`, line)
}
// Works on every lane for itself. `cost` is higher for the few special units.
function each(
  k: Maker,
  t: Type,
  args: Val[],
  line: number,
  cost: number,
  f: (...v: number[]) => number,
): Val {
  const out = k.row(),
    give = isNum(t) && t.name === 'float' ? (v: number) => Math.fround(v) : (v: number) => v
  if (args.every((a) => a.k !== undefined)) return k.constant(give(f(...args.map((a) => a.k!))), t)
  return {
    t,
    run: (w, m) => {
      const rows = args.map((a) => a.run(w, m))
      for (let i = 0; i < out.length; i++) if (m.on[i]) out[i] = give(f(...rows.map((r) => r[i])))
      w.tick(m, line, cost)
      return out
    },
  }
}
// sqrtf(x) works with floats. sqrt(x) keeps the type it gets.
const smooth = (
  name: string,
  n: number,
  cost: number,
  f: (...v: number[]) => number,
): [string, Native][] =>
  [name, name + 'f'].map((full, single) => [
    full,
    {
      make: (k, args, line) => {
        count(k, full, args, n, line)
        const raw = args.map((a) => k.number(a)),
          t = num(single || raw.every((a) => isNum(a.t) && a.t.name === 'float') ? 'float' : 'double')
        return each(
          k,
          t,
          raw.map((a) => k.turn(a, t, line)),
          line,
          cost,
          f,
        )
      },
    },
  ])
const whole = (name: string, f: (v: number) => number): [string, Native] => [
  name,
  {
    make: (k, args, line) => {
      count(k, name, args, 1, line)
      return each(k, num('int'), [k.turn(k.number(args[0]), num('uint'), line)], line, 1, f)
    },
  },
]
const bits = (v: number) => {
  let n = 0
  for (let x = v >>> 0; x; x &= x - 1) n++
  return n
}
const best = (name: string, f: (a: number, b: number) => number): [string, Native] => [
  name,
  {
    make: (k, args, line) => {
      count(k, name, args, 2, line)
      const [a, b] = args.map((x) => k.number(x)),
        t = wider(a.t, b.t)
      return each(k, t, [k.turn(a, t, line), k.turn(b, t, line)], line, 1, f)
    },
  },
]

// An atomic can't be interrupted. Lanes that want the same place take turns.
const atomic = (
  name: string,
  n: number,
  f: (old: number, a: number, b: number) => number,
): [string, Native] => [
  name,
  {
    only: 'gpu',
    make: (k, args, line) => {
      count(k, name, args, n + 1, line)
      const p = k.decay(k.ex(args[0]))
      if (p.t.k !== 'ptr' || !isNum(p.t.to) || !/^(int|uint|long|float|double)$/.test(p.t.to.name))
        return k.fail(`${name} needs the address of a number first, such as &total`, line)
      const { to } = p.t as { to: { k: 'num'; name: Num; size: number } },
        rest = args.slice(1).map((a) => k.turn(k.number(a), to, line)),
        out = k.row(),
        { memory } = k.world
      return {
        t: to,
        run: (w, m) => {
          const at = p.run(w, m),
            a = rest[0]?.run(w, m),
            b = rest[1]?.run(w, m),
            hits = new Map<number, number>()
          let r: Room | undefined
          for (let i = 0; i < out.length; i++) {
            if (!m.on[i]) continue
            r = memory.find(at[i], to.size, false, line, true)
            const off = at[i] - r.id * GB4,
              old = fetch(r, off, to.name)
            put(r, off, to.name, casts[to.name](f(old, a?.[i] ?? 0, b?.[i] ?? 0)))
            out[i] = old
            hits.set(at[i], (hits.get(at[i]) ?? 0) + 1)
            if (w.world.watch) w.world.saw(r, off, w.first + i, w.block, w.epoch, line, true, true)
          }
          if (r) {
            // One round for every lane that wants the same place
            const rounds = Math.max(...hits.values())
            w.touch(at, m, to.size, line, r, true)
            if (rounds > 1) {
              if (r.where === 'gpu') {
                w.lines += rounds - 1
                w.log('far', rounds - 1)
              } else w.tick(m, line, rounds - 1)
            }
          }
          return out
        },
      }
    },
  },
]
const shuffle = (
  name: string,
  from: (lane: number, by: number, wide: number) => number,
): [string, Native] => [
  name,
  {
    only: 'gpu',
    make: (k, args, line) => {
      count(k, name, args, 3, line)
      const v = k.number(args[1]),
        by = k.turn(k.number(args[2]), num('int'), line),
        out = k.row()
      return {
        t: v.t,
        run: (w, m) => {
          const a = v.run(w, m),
            b = by.run(w, m)
          for (let i = 0; i < out.length; i++) {
            if (!m.on[i]) continue
            const s = from(i, b[i], out.length)
            // Beyond the end of the warp, a lane keeps its own value.
            out[i] = s >= 0 && s < out.length && m.on[s] ? a[s] : a[i]
          }
          w.tick(m, line)
          return out
        },
      }
    },
  },
]
const vote = (name: string, t: Num, f: (on: boolean[]) => number): [string, Native] => [
  name,
  {
    only: 'gpu',
    make: (k, args, line) => {
      count(k, name, args, 2, line)
      const v = k.truth(args[1]),
        out = k.row()
      return {
        t: num(t),
        run: (w, m) => {
          const a = v.run(w, m),
            n = f(
              Array.from(m.on, (on, i) => !!on && !!a[i]).filter(
                (_, i) => name === '__ballot_sync' || m.on[i],
              ),
            )
          w.tick(m, line)
          return out.fill(n)
        },
      }
    },
  },
]
const quiet = (name: string): [string, Native] => [
  name,
  {
    only: 'gpu',
    make: (k, _, line) => ({ t: none, run: (w: Warp, m: Mask) => (w.tick(m, line), k.row()) }),
  },
]

// C rounds a number that’s exactly in the middle to the even digit. JavaScript rounds it up.
const fixed = (v: number, n: number) => {
  const s = v.toFixed(n)
  if (!/^50*$/.test(v.toFixed(Math.min(100, n + 40)).slice(s.length + (n ? 0 : 1)))) return s
  return /[13579]$/.test(s) ? (v - Math.sign(v) * 0.5 * 10 ** -n).toFixed(n) : s
}
// %d, %5.2f, %s and so on
export function format(s: string, values: (number | string)[], line = 0): string {
  let i = 0
  return s.replace(/%(-?0?)(\d*)(?:\.(\d+))?(?:ll|l|z)?([a-zA-Z%])/g, (all, flag, wide, dots, kind) => {
    if (kind === '%') return '%'
    if (i >= values.length) throw new Wrong(`printf needs a value for ${all}`, line)
    const v = values[i++]
    let out: string
    if (typeof v === 'string') out = v
    else if (kind === 'c') out = String.fromCharCode(v)
    else if (/[di]/.test(kind)) out = String(Math.trunc(v))
    else if (kind === 'u') out = String(v < 0 ? v >>> 0 : Math.trunc(v))
    else if (/[xX]/.test(kind)) out = (v < 0 ? v >>> 0 : Math.trunc(v)).toString(16)
    else if (kind === 'p') out = '0x' + v.toString(16)
    else if (kind === 'g') out = String(+v.toPrecision(dots === undefined ? 6 : +dots || 1))
    else if (kind === 'e')
      out = v.toExponential(dots === undefined ? 6 : +dots).replace(/e([-+])(\d)$/, 'e$10$2')
    else if (kind === 'f') {
      out = Number.isFinite(v)
        ? fixed(v, dots === undefined ? 6 : +dots)
        : Number.isNaN(v)
          ? 'nan'
          : v > 0
            ? 'inf'
            : '-inf'
    } else throw new Wrong(`printf doesn’t know ${all} here`, line)
    if (kind === 'X') out = out.toUpperCase()
    const n = +wide
    if (out.length < n)
      out =
        flag === '-'
          ? out.padEnd(n)
          : flag === '0'
            ? (v as number) < 0
              ? '-' + out.slice(1).padStart(n - 1, '0')
              : out.padStart(n, '0')
            : out.padStart(n)
    return out
  })
}

// Something to print: a number, a text, or one of two texts
const spoken = (
  k: Maker,
  x: Ex,
): ((w: Warp, m: Mask) => ArrayLike<number | string> & Iterable<number | string>) => {
  const word = k.words(x)
  if (word !== undefined) return () => Array(k.wide).fill(word)
  if (x.e === 'if' && x.a.e === 'text' && x.b.e === 'text') {
    const c = k.truth(x.c),
      { v: yes } = x.a,
      { v: no } = x.b
    return (w, m) => Array.from(c.run(w, m), (n) => (n ? yes : no))
  }
  return k.number(x).run
}
export const functions: Record<string, Native> = Object.fromEntries<Native>([
  ...smooth('sqrt', 1, 4, Math.sqrt),
  ...smooth('sin', 1, 4, Math.sin),
  ...smooth('cos', 1, 4, Math.cos),
  ...smooth('tan', 1, 4, Math.tan),
  ...smooth('tanh', 1, 4, Math.tanh),
  ...smooth('exp', 1, 4, Math.exp),
  ...smooth('log', 1, 4, Math.log),
  ...smooth('log2', 1, 4, Math.log2),
  ...smooth('pow', 2, 8, Math.pow),
  ...smooth('atan2', 2, 8, Math.atan2),
  ...smooth('hypot', 2, 4, Math.hypot),
  ...smooth('fmod', 2, 4, (a, b) => a % b),
  ...smooth('fabs', 1, 1, Math.abs),
  ...smooth('floor', 1, 1, Math.floor),
  ...smooth('ceil', 1, 1, Math.ceil),
  ...smooth('round', 1, 1, (v) => Math.sign(v) * Math.round(Math.abs(v))),
  // Exactly in the middle, it goes to the even one.
  ...smooth('rint', 1, 1, (v) => {
    const r = Math.round(v)
    return r - v === 0.5 && r % 2 ? r - 1 : r
  }),
  ...smooth('fmin', 2, 1, Math.min),
  ...smooth('fmax', 2, 1, Math.max),
  // One instruction and one rounding: a × b + c
  ...smooth('fma', 3, 1, (a, b, c) => a * b + c),
  best('min', Math.min),
  best('max', Math.max),
  [
    'abs',
    {
      make: (k, args, line) => {
        count(k, 'abs', args, 1, line)
        const a = k.number(args[0]),
          t = real(a.t) ? a.t : num('int')
        return each(k, t, [k.turn(a, t, line)], line, 1, Math.abs)
      },
    },
  ],
  whole('__popc', bits),
  whole('__ffs', (v) => (v ? 32 - Math.clz32(v & -v) : 0)),
  whole('__clz', Math.clz32),
  atomic('atomicAdd', 1, (old, a) => old + a),
  atomic('atomicSub', 1, (old, a) => old - a),
  atomic('atomicExch', 1, (_, a) => a),
  atomic('atomicMin', 1, (old, a) => Math.min(old, a)),
  atomic('atomicMax', 1, (old, a) => Math.max(old, a)),
  atomic('atomicOr', 1, (old, a) => old | a),
  atomic('atomicAnd', 1, (old, a) => old & a),
  atomic('atomicCAS', 2, (old, want, next) => (old === want ? next : old)),
  shuffle('__shfl_sync', (_, by, wide) => by & (wide - 1)),
  shuffle('__shfl_up_sync', (i, by) => i - by),
  shuffle('__shfl_down_sync', (i, by) => i + by),
  shuffle('__shfl_xor_sync', (i, by) => i ^ by),
  vote('__any_sync', 'bool', (on) => +on.some(Boolean)),
  vote('__all_sync', 'bool', (on) => +on.every(Boolean)),
  vote('__ballot_sync', 'uint', (on) => on.reduce((n, x, i) => (x ? (n | (1 << i)) >>> 0 : n), 0)),
  [
    '__activemask',
    {
      only: 'gpu',
      make: (k, _, line) => ({
        t: num('uint'),
        run: (w, m) => {
          w.tick(m, line)
          return k.row().fill(m.on.reduce((n, x, i) => (x ? (n | (1 << i)) >>> 0 : n), 0))
        },
      }),
    },
  ],
  quiet('__syncwarp'),
  quiet('__threadfence'),
  quiet('__threadfence_block'),
  [
    '__syncthreads',
    { only: 'gpu', make: (k, _, line) => k.fail('__syncthreads(); has to be a line of its own', line) },
  ],
  [
    'printf',
    {
      make: (k, args, line) => {
        if (args[0]?.e !== 'text') return k.fail('printf starts with a text in quotes', line)
        const text = args[0].v,
          values = args.slice(1).map((a) => spoken(k, a)),
          out = k.row()
        return {
          t: num('int'),
          run: (w, m) => {
            const rows = values.map((v) => [...v(w, m)])
            for (let i = 0; i < out.length; i++)
              if (m.on[i])
                w.world.print(
                  format(
                    text,
                    rows.map((r) => r[i]),
                    line,
                  ),
                )
            w.tick(m, line)
            return out
          },
        }
      },
    },
  ],
])
export { ptr, spell, code }
