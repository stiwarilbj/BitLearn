import { languageUnits, languageLessons } from './llm/course.ts'
import type { LanguageLesson } from './llm/model.ts'
import { interviews, interviewUnits } from './dsa/course.ts'
import type { Interview } from './dsa/model.ts'
import { lessons, units, type Lesson } from './course.ts'
import { systemsLessons, systemsUnits, type SystemsLesson } from './distributed.ts'
export const machine = {
  path: 'learn',
  title: 'Machine Learning',
  lessons,
  units,
  art: './machine.webp',
  alt: 'A machine sorting blue spheres, golden cubes and coral pyramids',
  intro: 'Learn how machines find patterns in data and make predictions.',
}
export const systems = {
  path: 'distributed-systems',
  title: 'Distributed Systems',
  lessons: systemsLessons,
  units: systemsUnits,
  art: './servers.webp',
  alt: 'Three colorful servers exchanging messages over a network',
  intro: 'Explore how computers work together when messages arrive late or go missing.',
}
export const dsa = {
  path: 'dsa-to-pass-interviews',
  title: 'DSA to Pass Interviews',
  lessons: interviews,
  units: interviewUnits,
  art: './interviews.webp',
  alt: 'A magnifying glass inspecting a colorful binary search tree',
  intro:
    'Solve interview problems visually, trace Python step by step and explain why your solution works.',
}
export const language = {
  path: 'large-language-models',
  title: 'Large Language Models',
  lessons: languageLessons,
  units: languageUnits,
  art: './language.webp',
  alt: 'A purple speech bubble with connected neural layers and colorful tokens',
  intro:
    'Follow a token through a transformer, train a tiny model and see how a prompt becomes an answer.',
}
export const courses = [machine, systems, dsa, language]
export type Course = (typeof courses)[number]
export const allLessons = [...lessons, ...systemsLessons, ...interviews, ...languageLessons]
export function isSystem(l: Lesson): l is SystemsLesson {
  return 'drill' in l
}
export function isInterview(l: Lesson): l is Interview {
  return 'action' in l
}
export function isLanguage(l: Lesson): l is LanguageLesson {
  return 'demo' in l
}
export function courseOf(id?: number) {
  const lesson = id ? allLessons[id - 1] : undefined
  if (!lesson) return machine
  return isLanguage(lesson) ? language : isInterview(lesson) ? dsa : isSystem(lesson) ? systems : machine
}
export function isLast(id: number) {
  return courseOf(id).lessons.at(-1)?.id === id
}
