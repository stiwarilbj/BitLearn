import { python as program } from '../run/model.ts'

export type Rule = 'times' | 'miss' | 'queue' | 'per' | 'power' | 'plus'
export type Model = [
  rule: Rule,
  boundary: number,
  base: number,
  step: number,
  control: string,
  measure: string,
]
export type Card = [
  title: string,
  prompt: string,
  mechanism: string,
  evidence: string,
  // 'r' if the points happen one after the other
  order: string,
  model: Model,
  assumptions: string,
  tradeoff: string,
  defense: string,
]

export function compute([rule, , base, step]: Model, x: number) {
  switch (rule) {
    case 'times':
      return base * x
    case 'miss':
      return (base * (10 - x)) / 10
    case 'queue':
      return Math.max(0, base - step * x)
    case 'per':
      return Math.ceil(base / x)
    case 'power':
      return base ** x
    case 'plus':
      return base + step * x
  }
}
// A setting that gives a different estimate than the one in the program
export const other = (m: Model) => [4, 5, 3, 1].find((x) => compute(m, x) !== compute(m, 2)) ?? 4
const variable = (m: Model) => m[4].toLowerCase().replaceAll(' ', '_')
const scale = (m: Model, x: number) => (m[0] === 'miss' ? x * 10 : x)
export function python(m: Model) {
  const [rule, , base, step, , measure] = m
  const name = variable(m)
  const lines = {
    times: ['Scale one unit to the full workload.', `per_unit = ${base}`, `per_unit * ${name}`],
    miss: [
      'Only the remaining share reaches this stage.',
      `total = ${base}`,
      `total * (100 - ${name}) // 100`,
    ],
    queue: [
      'Stop at zero when all work is done.',
      `waiting = ${base}\nper_worker = ${step}`,
      `max(0, waiting - per_worker * ${name})`,
    ],
    per: [
      'Round up, because the last group may be smaller.',
      `total = ${base}`,
      `total // ${name}\nif total % ${name}:\n    result += 1`,
    ],
    power: ['Each step multiplies the previous value.', `factor = ${base}`, `factor ** ${name}`],
    plus: [
      'Each extra step adds to the initial amount.',
      `initial = ${base}\nper_step = ${step}`,
      `initial + per_step * ${name}`,
    ],
  }[rule]
  return `${name} = ${scale(m, 2)}  # try ${scale(m, other(m))}\n${lines[1]}\n\n# ${lines[0]}\nresult = ${lines[2]}\nprint(result, "${measure}")`
}
// The same program with a small task: change the first line and read the new estimate.
export const experiment = (m: Model, product: string) => {
  const [name, from, to] = [variable(m), scale(m, 2), scale(m, other(m))]
  return program(
    python(m),
    `Set \`${name}\` to \`${to}\`. How does the estimate for ${product} change?`,
    `${name} = ${from} ~> ${name} = ${to}`,
    `/^${compute(m, other(m))} /`,
  )
}
export const fmt = (n: number) => n.toLocaleString('en-US')
export const setting = (m: Model, x: number) => (m[0] === 'miss' ? x * 10 + '%' : String(x))
export const increasing = (m: Model) => compute(m, 1) < compute(m, 10)
export function boundary(m: Model) {
  const more = m[5] === 'possible codes'
  const target = compute(m, m[1])
  return { more, target, lowest: more || !increasing(m) }
}
export function meter(m: Model, x: number, limited: boolean) {
  const { more, target } = boundary(m)
  const value = compute(m, x)
  const ok = more ? value >= target : value <= target
  return {
    kind: 'meter' as const,
    m,
    x,
    value,
    limited,
    target,
    ok,
    note: limited
      ? value === target
        ? 'Right at the limit. Does the adjacent setting still work?'
        : `${fmt(Math.abs(value - target))} ${m[5]} ${value > target ? 'above the limit' : 'below the limit'}. ${ok ? 'Check the neighboring setting too.' : 'Outside the requested range.'}`
      : `${m[4]} at ${setting(m, x)} gives ${fmt(value)} ${m[5]}.`,
  }
}
export type Meter = ReturnType<typeof meter>
