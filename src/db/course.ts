import type { Lesson } from '../course.ts'
import { cards } from './cards.ts'
import { presets } from './presets.ts'
export const databaseUnits = [
  'Relational Design and Keys',
  'Filtering and Ordering',
  'Joins and Subqueries',
  'Aggregation and Windows',
  'Storage and Buffer Pools',
  'Indexes and B+ Trees',
  'Query Planning and Costs',
  'Transactions and Concurrency',
  'Logs, Backups and Recovery',
  'Replication and Operations',
]
export const databaseLinks = [[1, 2, 4], [2, 3], [3, 6], [6], [5, 8], [6], [7, 9], [8, 9], [9], []]
export type DatabaseLesson = Lesson & { database: true }
export const databaseLessons: DatabaseLesson[] = cards.map(
  ([title, prompt, why, display, , comparison, , , , goal], i) => ({
    id: 945 + i,
    unit: Math.floor(i / 8),
    database: true,
    title,
    prompt,
    why,
    display,
    choices: comparison.split('|'),
    hint: display.split('|')[0].replace('=', ' → '),
    minutes: i % 8 === 7 ? 10 : 7,
    task: [goal, 'database', presets[i][1], why],
  }),
)
