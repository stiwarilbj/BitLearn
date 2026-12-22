import type { Attempt } from '../progress.ts'
import type { Page, Taught } from './model.ts'

export type Screen = { page: Page } | { ask: 0 | 1 }
export function screens(t: Taught | undefined, practice = false): Screen[] {
  if (!t || practice) return [{ ask: 0 }, { ask: 1 }]
  const read = (pages: Page[]) => pages.map((page) => ({ page }))
  return [...read(t.before), { ask: 0 }, ...read(t.between), { ask: 1 }, ...read(t.after)]
}
// Saved work can come from an older version or another device, so never point past
// a question that has not been solved.
export function position(list: Screen[], w: Attempt) {
  const find = (n: number) => list.findIndex((s) => 'ask' in s && s.ask === n)
  const first = find(0),
    second = find(1)
  if (w.page === undefined) return w.step === 1 ? second : w.answer || w.draft || w.passed ? first : 0
  const limit = w.step === 1 ? (w.passed ? list.length - 1 : second) : first
  return Math.min(w.page, limit)
}
