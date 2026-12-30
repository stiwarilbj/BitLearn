import type { Lesson } from '../course.ts'
import outline from './outline.json' with { type: 'json' }
export const retrievalUnits = outline.map((u) => u.title)
export const retrievalLinks = [[1, 3], [2, 3], [3, 4], [4], []]
export type RetrievalLesson = Lesson & { retrieval: true; step: number; last: boolean }
let nextId = 2544
export const retrievalLessons: RetrievalLesson[] = outline.flatMap(({ lessons }, unit) =>
  lessons.map(({ title, prompt }, step) => ({
    id: nextId++,
    unit,
    step,
    last: step === lessons.length - 1,
    retrieval: true as const,
    title,
    prompt,
    why: prompt,
    display: '',
    minutes: step === lessons.length - 1 ? 9 : 6,
    task: undefined,
  })),
)
