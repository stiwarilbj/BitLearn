import type { Ink, Part, Tone } from '../structures/scene.ts'

export { an, big, film, lasts, type Shot } from '../algorithms/kit.ts'
export { bench, dice, plural, range, shuffled } from '../structures/bench.ts'
export type { Cell, Ink, Part, Scene, Tone } from '../structures/scene.ts'

// One line of text that can be tapped as a whole
export const line = (text: string, tone?: Tone, id?: string): Ink[] => [{ text, tone, id }]
export const sheet = (lines: Ink[][], name?: string): Part => ({ kind: 'lines', lines, name })
// 0.034 is “3.4%”, and 0.0004 is “0.04%”
export const share = (p: number) =>
  (p >= 0.1 ? Math.round(p * 100) : +(p * 100).toPrecision(p < 0.01 ? 1 : 2)) + '%'
export const money = (n: number) =>
  (n < 0 ? '−' : '') + '€' + Math.abs(Math.round(n)).toLocaleString('en-US')
// Bars on top of each other, each with a name in front: how full, out of 1
export const gauges = (
  list: [name: string, value: number, tone?: Tone, say?: string][],
  to = 1,
): Part => ({
  kind: 'bars',
  top: to,
  bars: list.map(([name, value, tone, say]) => ({ name, value, tone, say })),
})
