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
  challenge: string,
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
export function python(m: Model) {
  const [rule, , base, step, control, measure] = m
  const name = control.toLowerCase().replaceAll(' ', '_')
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
      'Round up so a partial group still counts.',
      `total = ${base}`,
      `(total + ${name} - 1) // ${name}`,
    ],
    power: ['Each step multiplies the previous value.', `factor = ${base}`, `factor ** ${name}`],
    plus: [
      'Each extra step adds to the initial amount.',
      `initial = ${base}\nper_step = ${step}`,
      `initial + per_step * ${name}`,
    ],
  }[rule]
  return `${name} = ${rule === 'miss' ? 20 : 2}\n${lines[1]}\n\n# ${lines[0]}\nresult = ${lines[2]}\nprint(result, "${measure}")`
}
export const fmt = (n: number) => n.toLocaleString('en-US')
export const setting = (m: Model, x: number) => (m[0] === 'miss' ? x * 10 + '%' : String(x))
export const increasing = (m: Model) => compute(m, 1) < compute(m, 10)
export function boundary(m: Model) {
  const more = m[5] === 'possible codes'
  const target = compute(m, m[1])
  return { more, target, lowest: more || !increasing(m) }
}
export function meter(m: Model, x: number, graded: boolean) {
  const { more, target } = boundary(m)
  const value = compute(m, x)
  const ok = more ? value >= target : value <= target
  return {
    kind: 'meter' as const,
    m,
    x,
    value,
    graded,
    target,
    ok,
    note: graded
      ? value === target
        ? 'Right at the limit. Does the adjacent setting still work?'
        : `${fmt(Math.abs(value - target))} ${m[5]} ${value > target ? 'above the limit' : 'below the limit'}. ${ok ? 'Check the neighboring setting too.' : 'Outside the requested range.'}`
      : `${m[4]} at ${setting(m, x)} gives ${fmt(value)} ${m[5]}.`,
  }
}
export type Meter = ReturnType<typeof meter>
