import type { Lesson } from '../course.ts'
import outline from './outline.json' with { type: 'json' }
export const vectorsUnits = outline.map((u) => u.title)
export const vectorsLinks = [[1, 3], [2, 3], [3, 4], [4], []]
export type VectorsLesson = Lesson & { vectors: true; step: number; last: boolean }
let nextId = 2519
export const vectorsLessons: VectorsLesson[] = outline.flatMap(({ lessons }, unit) =>
  lessons.map(({ title, prompt }, step) => ({
    id: nextId++,
    unit,
    step,
    last: step === lessons.length - 1,
    vectors: true as const,
    title,
    prompt,
    why: prompt,
    display: '',
    minutes: step === lessons.length - 1 ? 9 : 6,
    task: undefined,
  })),
)
