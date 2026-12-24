import type { Attempt } from '../progress.ts'
import type { Page, Taught } from './model.ts'

// The pages of a lesson in order. The first hands-on page follows the introduction, and the
// second one comes before the closing pages.
export function pagesOf(t: Taught): Page[] {
  const [one, two] = t.tries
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
