import type { cheat, Show, Touch, wire } from '../read/model.ts'
import { curly } from '../read/quotes.ts'

// An interview of 45 minutes: ask, calculate, draw, deal with trouble, answer the last questions.
// Nothing in here is marked.
export type Dial = { name: string; min: number; max: number; step: number; start: number; unit?: string }
export type Case = {
  title: string
  // What the interviewer says, and what they want to find out with it
  brief: string
  aim: string
  asks: [question: string, reply: string, effect: string][]
  dials: Dial[]
  math: (v: number[]) => [name: string, value: string][]
  say: (v: number[]) => string
  // The finished design. Each step shows a few more of its parts and arrows.
  plan: ReturnType<typeof wire>
  steps: [name: string, text: string, parts: number, arrows: number][]
  // A sketch of a screen for each step, if there's something to see
  looks?: Show[]
  // Something changes halfway through. `at` are the parts of the design that it hits.
  twists: { name: string; ask: string; weak: string; strong: string; at: number[]; look?: Show }[]
  more: [question: string, reply: string][]
  sheet: ReturnType<typeof cheat>
  model: Touch
}
export const phases = [
  ['Ask', 0, 5],
  ['Calculate', 5, 10],
  ['Draw', 10, 25],
  ['Trouble', 25, 35],
  ['Last questions', 35, 45],
] as const

// Numbers as people say them
export const n0 = (n: number) => Math.round(n).toLocaleString('en-US')
export const money = (n: number) => '$' + (n < 10 ? n.toFixed(2) : n0(n))
export const per = (n: number) =>
  (n > 0 && n < 1 ? n.toFixed(1) : n > 99 && n < 100 ? n.toFixed(1) : n0(n)) + '%'
// Straight quotes become curly ones, as on the pages of the lessons. Commands stay as they are.
export const nice = <T>(x: T): T =>
  (typeof x === 'string'
    ? curly(x)
    : Array.isArray(x)
      ? x.map(nice)
      : x && typeof x === 'object'
        ? 'art' in x && ['term', 'code', 'belt', 'folders', 'letter'].includes(x.art as string)
          ? x
          : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'set' ? v : nice(v)]))
        : x) as T
