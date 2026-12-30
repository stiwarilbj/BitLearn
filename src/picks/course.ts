import type { Lesson } from '../course.ts'
import outline from './outline.json' with { type: 'json' }
export const picksUnits = outline.map((u) => u.title)
export const picksLinks = [[1, 2, 6], [3, 4], [3], [4], [5, 6], [6], [7], []]
export type PicksLesson = Lesson & { picks: true; step: number; last: boolean }
let nextId = 2464
export const picksLessons: PicksLesson[] = outline.flatMap(({ lessons }, unit) =>
  lessons.map(({ title, prompt }, step) => ({
    id: nextId++,
    unit,
    step,
    last: step === lessons.length - 1,
    picks: true as const,
    title,
    prompt,
    why: prompt,
    display: '',
    minutes: step === lessons.length - 1 ? 9 : 6,
    task: undefined,
  })),
)
