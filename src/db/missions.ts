import { goals, unitOf } from './cards.ts'
import { presets } from './presets.ts'
import { engines } from './engines.ts'
import { meets } from '../sims/goal.ts'
export function valid(i: number, s: string) {
  const controls = engines[unitOf(i)].controls
  return (
    s.length === controls.length &&
    controls.every(([, options], j) => /^\d$/.test(s[j]) && +s[j] < options.length)
  )
}
export function run(i: number, s: string) {
  return engines[unitOf(i)].run(Array.from(valid(i, s) ? s : presets[i][0], Number))
}
export const passes = (i: number, s: string) => valid(i, s) && meets(goals[i][1], run(i, s).values)
export function recipe(i: number, s = presets[i][1]) {
  return engines[unitOf(i)].controls.map(([label, opts], j) => label + ' · ' + opts[+s[j]]).join(' / ')
}
