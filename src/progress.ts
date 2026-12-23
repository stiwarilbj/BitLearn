import { valid } from './agents/missions.ts'
import { valid as validDb } from './db/missions.ts'
import { isDatabase, isAgent, allLessons as lessons, isInterview, isVisual } from './courses.ts'
export type Attempt = {
  at: number
  step: number
  answer?: string
  help?: boolean
  passed?: boolean
  finished?: number
  interval?: number
  // The open screen in a lesson with explanation pages, and an unfinished answer to a
  // question format from src/play. Older versions of the app ignore both.
  page?: number
  draft?: string
}
export type Progress = {
  v: 1
  work: Record<number, Attempt>
  stars: Record<number, number>
  last?: { id: number; at: number }
}
export const empty = (): Progress => ({ v: 1, work: {}, stars: {} })
export function validate(data: unknown): Progress {
  const invalid = () => {
    throw Error('This is not a BitLearn progress file.')
  }
  const record = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v)
  const validId = (n: number) => Number.isInteger(n) && n > 0 && n <= lessons.length
  const timestamp = (n: number) => Number.isSafeInteger(n) && n >= 0
  const v = data as Progress
  if (!record(v) || v.v !== 1 || !record(v.work) || !record(v.stars)) invalid()
  const clean = empty()
  for (const [key, w] of Object.entries(v.work)) {
    const id = Number(key)
    if (!validId(id) || key !== String(id) || !record(w) || ![0, 1].includes(w.step) || !timestamp(w.at))
      invalid()
    const { at, step, answer, help, passed, finished, interval, page, draft } = w
    const lesson = lessons[id - 1]
    if (
      answer !== undefined &&
      (typeof answer !== 'string' ||
        (isDatabase(lesson) || isAgent(lesson) || isInterview(lesson) || isVisual(lesson)
          ? !/^\d{0,10}$/.test(answer)
          : !/^\d{0,5}$/.test(answer) || Number(answer) > 9999))
    )
      invalid()
    if (isDatabase(lesson) && step === 1 && answer && !validDb(id - 945, answer)) invalid()
    if (isAgent(lesson) && step === 1 && answer && !valid(id - 881, answer)) invalid()
    if (isVisual(lesson) && answer) {
      const { max, items } = lesson.demo
      if (step === 0 || max > 0) {
        const last = step === 0 ? lesson.choices.length - 1 : max
        if (
          (step === 1 && +answer < (lesson.demo.min ?? 0)) ||
          +answer > last ||
          String(+answer) !== answer
        )
          invalid()
      } else if (
        new Set(answer).size !== answer.length ||
        Array.from(answer, Number).some((i) => i >= items.length)
      )
        invalid()
    }
    if (finished !== undefined && !timestamp(finished)) invalid()
    if (interval !== undefined && (!Number.isInteger(interval) || interval < 1 || interval > 30))
      invalid()
    if ([passed, help].some((x) => x !== undefined && typeof x !== 'boolean')) invalid()
    clean.work[id] = { step, at, answer, help, passed, finished, interval }
    // These only restore a place in a lesson, so a bad value is dropped, not fatal.
    if (Number.isInteger(page) && page! >= 0 && page! < 30) clean.work[id].page = page
    if (typeof draft === 'string' && /^[\d_.-]{1,40}$/.test(draft)) clean.work[id].draft = draft
  }
  for (const [key, t] of Object.entries(v.stars)) {
    if (!validId(+key) || key !== String(+key) || !Number.isSafeInteger(t)) invalid()
    clean.stars[+key] = t
  }
  if (v.last !== undefined) {
    if (!record(v.last) || !validId(v.last.id) || !timestamp(v.last.at)) invalid()
    clean.last = { id: v.last.id, at: v.last.at }
  }
  return clean
}
export function merge(a: Progress, b: Progress): Progress {
  const work = { ...a.work },
    stars = { ...a.stars }
  for (const [key, next] of Object.entries(b.work)) {
    const old = work[+key]
    const current = !old || next.at > old.at ? next : old
    const completion = (old?.finished ?? 0) > (next.finished ?? 0) ? old : next
    work[+key] = { ...current, finished: completion.finished, interval: completion.interval }
  }
  for (const [key, t] of Object.entries(b.stars))
    if (Math.abs(t) > Math.abs(stars[+key] || 0)) stars[+key] = t
  return { v: 1, work, stars, last: (b.last?.at ?? 0) > (a.last?.at ?? 0) ? b.last : a.last }
}
export const reviewAfter = (w: Attempt) => (w.finished || 0) + (w.interval || 1) * 86400000
export const storageKey = 'bitlearn.ml.1'
export function read() {
  try {
    return validate(JSON.parse(localStorage.getItem(storageKey) || 'null'))
  } catch {
    return empty()
  }
}
