import type { Lesson } from '../course.ts'
import outline from './outline.json' with { type: 'json' }
export const neuralUnits = outline.map((u) => u.title)
export const neuralLinks = [
  [1, 2, 3],
  [2, 6],
  [4, 8, 11],
  [4, 7, 13],
  [5, 6, 10],
  [6, 7, 14],
  [8, 10, 11],
  [9, 13],
  [9],
  [11, 12],
  [11],
  [12, 14],
  [13],
  [14],
  [],
]
export type NeuralLesson = Lesson & { neural: true; step: number; last: boolean }
let nextId = 2265
export const neuralLessons: NeuralLesson[] = outline.flatMap(({ lessons }, unit) =>
  lessons.map(({ title, prompt }, step) => ({
    id: nextId++,
    unit,
    step,
    last: step === lessons.length - 1,
    neural: true as const,
    title,
    prompt,
    why: prompt,
    display: '',
    minutes: step === lessons.length - 1 ? 9 : 6,
    task: undefined,
  })),
)
