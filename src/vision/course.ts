import type { Lesson } from '../course.ts'
import outline from './outline.json' with { type: 'json' }
export const visionUnits = outline.map((u) => u.title)
export const visionLinks = [[1, 3], [2, 4, 7], [4, 8], [4, 5], [5, 6], [6], [8, 9], [8], [9], []]
export type VisionLesson = Lesson & { vision: true; step: number; last: boolean }
let nextId = 2387
export const visionLessons: VisionLesson[] = outline.flatMap(({ lessons }, unit) =>
  lessons.map(({ title, prompt }, step) => ({
    id: nextId++,
    unit,
    step,
    last: step === lessons.length - 1,
    vision: true as const,
    title,
    prompt,
    why: prompt,
    display: '',
    minutes: step === lessons.length - 1 ? 9 : 6,
    task: undefined,
  })),
)
