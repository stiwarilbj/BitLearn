import type { Lesson } from '../course.ts'
import outline from './outline.json' with { type: 'json' }
export const nlpUnits = outline.map((u) => u.title)
export const nlpLinks = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9], []]
export type NlpLesson = Lesson & { nlp: true; step: number; last: boolean }
let nextId = 2566
export const nlpLessons: NlpLesson[] = outline.flatMap(({ lessons }, unit) =>
  lessons.map(({ title, prompt }, step) => ({
    id: nextId++,
    unit,
    step,
    last: step === lessons.length - 1,
    nlp: true as const,
    title,
    prompt,
    why: prompt,
    display: '',
    minutes: step === lessons.length - 1 ? 9 : 6,
    task: undefined,
  })),
)
