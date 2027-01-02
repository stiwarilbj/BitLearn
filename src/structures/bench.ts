import type { Scene } from './scene.ts'

// A simulator of this course is a plain object: how it starts, what can be pressed, what a press does,
// and the picture that belongs to a state. Workbench.tsx shows any of them, and the tests play them in
// Node.
export type Control =
  | { do: string; name: string; main?: boolean; off?: boolean }
  | {
      slide: string
      name: string
      value: number
      min?: number
      max: number
      step?: number
      show?: string
      off?: boolean
    }
  | { pick: string; name: string; value: string; options: [value: string, name: string][] }
  | { turn: string; name: string; on: boolean }
  | { count: string; name: string; value: number; min?: number; max: number }
  | { type: string; name: string; value: string; button?: string }
export type Value = string | number | boolean
export type Bench<S = any> = {
  start: (set: Record<string, any>) => S
  // Above the picture: settings. Below it: buttons.
  above?: (s: S) => Control[]
  below?: (s: S) => Control[]
  act: (s: S, what: string, value?: Value, x?: number, y?: number) => S
  scene: (s: S) => Scene
  // What a tap on a box does, in words. Without an answer, the box can’t be tapped. A tap calls `act`
  // with "tap".
  tap?: (s: S, what: string, text: string) => string | undefined
  facts?: (s: S) => (readonly [name: string, value: string | number])[]
  say: (s: S) => string
  now: (s: S) => Record<string, number>
  // Simulators that run by themselves have steps. `act` gets "step" until there’s nothing left.
  more?: (s: S) => boolean
  pace?: number
}
export const bench = <S>(b: Bench<S>): Bench<S> => b
export const plural = (n: number, one: string, many = one + 's') =>
  n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many)
export const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i)
// Always the same dice, so that a page can talk about the result
export function dice(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function shuffled<T>(list: readonly T[], roll: () => number): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
