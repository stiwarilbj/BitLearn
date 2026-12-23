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

// The pages of a lesson in order. The first hands-on page follows the introduction, and the
// second one comes before the closing pages.
export function pagesOf(t: Taught): Page[] {
  const [one, two] = t.tries!
  return [...t.before, one, ...t.between, two, ...t.after]
}
// Where a reader left off. Work from versions without a page number only knows the half of the lesson.
export function place(list: Page[], w: Attempt) {
  const second = list.findLastIndex((p) => p.hands)
  return w.page === undefined ? (w.step === 1 ? second : 0) : Math.min(w.page, list.length - 1)
}
// What to remember when the reader moves on from a page. A lesson counts as finished after its
// second hands-on page. It comes back for a refresher after a delay that grows each time.
export function leave(list: Page[], at: number, w: Attempt): Partial<Attempt> {
  const first = list.findIndex((p) => p.hands),
    second = list.findLastIndex((p) => p.hands)
  const last = at === list.length - 1
  const page = last ? undefined : at + 1
  // The next visit to a finished lesson starts at its first page.
  const clean = { answer: undefined, draft: undefined, help: false, page, step: last ? 0 : 1 }
  if (at === second)
    return {
      ...clean,
      passed: !last,
      finished: Date.now(),
      interval: Math.min(30, (w.interval ?? 1) * 3),
    }
  return last || (at >= first && at < second) ? { ...clean, passed: false } : { page }
}
