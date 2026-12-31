import type { Lesson } from '../course.ts'
import outline from './outline.json' with { type: 'json' }
export const qaUnits = outline.map((u) => u.title)
export const qaLinks = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7], []]
export type QaLesson = Lesson & { qa: true; step: number; last: boolean }
let nextId = 2686
export const qaLessons: QaLesson[] = outline.flatMap(({ lessons }, unit) =>
  lessons.map(({ title, prompt }, step) => ({
    id: nextId++,
    unit,
    step,
    last: step === lessons.length - 1,
    qa: true as const,
    title,
    prompt,
    why: prompt,
    display: '',
    minutes: step === lessons.length - 1 ? 9 : 6,
    task: undefined,
  })),
)
