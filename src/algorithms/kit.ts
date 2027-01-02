import { bench, type Bench, type Control, type Value } from '../structures/bench.ts'
import type { Cell, Part, Tone } from '../structures/scene.ts'

export { bench, dice, plural, range, shuffled } from '../structures/bench.ts'
export type { Cell, Part, Scene, Tone } from '../structures/scene.ts'

// Cards on the table. `look` gives a color to some of them, and a card with an `id` slides when it moves.
export const deal = (
  values: (number | string | null)[],
  look: (i: number, v: number | string | null) => Tone | undefined = () => undefined,
  marks: [number, string][] = [],
  more: {
    name?: string
    from?: number | false
    tap?: string
    wide?: number
    ids?: (string | number)[]
  } = {},
): Part => {
  const { ids, ...rest } = more
  return {
    kind: 'row',
    cards: true,
    from: false,
    ...rest,
    cells: values.map((v, i): Cell => ({
      text: v === null ? '' : String(v),
      tone: v === null ? 'empty' : look(i, v),
      ...(ids && v !== null && { id: 'c' + ids[i] }),
    })),
    marks,
  }
}

// “a 7” and “an 8”
export const an = (n: number | string) => (/^(8|11|18)(?!\d)/.test(String(n)) ? 'an ' : 'a ') + n

// An algorithm as a film. `shots` plays it from beginning to end and takes a picture after each step, and
// the workbench shows one picture after the other.
export type Shot = {
  parts: Part[]
  note?: string
  say: string
  facts?: [name: string, value: string | number][]
  now?: Record<string, number>
}
export function film<S extends object>(o: {
  start: (set: Record<string, any>) => S
  above?: (s: S) => Control[]
  below?: (s: S) => Control[]
  // Without this, a control changes the setting with its name.
  act?: (s: S, what: string, value?: Value) => S
  tap?: (s: S, what: string, text: string) => string | undefined
  shots: (s: S) => Shot[]
  // Shows the end first
  end?: boolean
  pace?: number
}): Bench<S & { at: number }> {
  type T = S & { at: number }
  let key = '',
    made: Shot[] = []
  const all = (s: T) => {
    const k = JSON.stringify({ ...s, at: 0 })
    if (k !== key) made = o.shots(s)
    key = k
    return made
  }
  const shot = (s: T) => all(s)[Math.min(s.at, all(s).length - 1)]
  const begin = (s: S): T => {
    const t = { ...s, at: 0 }
    return o.end ? { ...t, at: all(t).length - 1 } : t
  }
  return bench<T>({
    start: (set) => begin(o.start(set)),
    above: o.above,
    below: (s) => [
      ...(o.below?.(s) ?? []),
      { do: 'back', name: 'Back', off: s.at === 0 },
      { do: 'begin', name: 'To the start', off: s.at === 0 },
    ],
    act: (s, what, value) => {
      if (what === 'step') return { ...s, at: Math.min(s.at + 1, all(s).length - 1) }
      if (what === 'back') return { ...s, at: Math.max(0, s.at - 1) }
      if (what === 'begin') return { ...s, at: 0 }
      const { at, ...rest } = s
      const next = o.act ? o.act(rest as unknown as S, what, value) : { ...rest, [what]: value }
      return begin(next as S)
    },
    tap: o.tap,
    scene: (s) => ({ parts: shot(s).parts, note: shot(s).note }),
    facts: (s) => shot(s).facts ?? [],
    say: (s) => shot(s).say,
    now: (s) => ({
      step: s.at,
      over: s.at === all(s).length - 1 ? 1 : 0,
      ...shot(s).now,
    }),
    more: (s) => s.at < all(s).length - 1,
    pace: o.pace,
  })
}
