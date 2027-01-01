import type { Lesson } from '../course.ts'
import outline from './outline.json' with { type: 'json' }
export const unixUnits = outline.map((u) => u.title)
export const unixLinks = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9], []]
export type UnixLesson = Lesson & { unix: true; step: number; last: boolean }
let nextId = 2723
export const unixLessons: UnixLesson[] = outline.flatMap(({ lessons }, unit) =>
  lessons.map(({ title, prompt }, step) => ({
    id: nextId++,
    unit,
    step,
    last: step === lessons.length - 1,
    unix: true as const,
    title,
    prompt,
    why: prompt,
    display: '',
    minutes: step === lessons.length - 1 ? 9 : 6,
    task: undefined,
  })),
)
