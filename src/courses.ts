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
export const courses = [machine, systems]
export type Course = (typeof courses)[number]
export const allLessons = [...lessons, ...systemsLessons]
export function isSystem(l: Lesson): l is SystemsLesson {
  return 'drill' in l
}
export function courseOf(id?: number) {
  return id && allLessons[id - 1] && isSystem(allLessons[id - 1]) ? systems : machine
}
export function isLast(id: number) {
  return courseOf(id).lessons.at(-1)?.id === id
}
