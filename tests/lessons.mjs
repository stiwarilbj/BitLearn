export { allLessons, courses, language } from '../src/courses.ts'
export { languageLessons } from '../src/llm/course.ts'
import { courses } from '../src/courses.ts'
import { shelf } from '../src/read/library.ts'

// Explanation pages of every course that has them, and the definitions each course uses.
export const shelves = await Promise.all(
  courses.map(async (course) => ({ course, ...(await shelf(course.path)) })),
)
export const taught = Object.assign({}, ...shelves.map((s) => s.taught))
