import type { Interview } from './model.ts'
import { reading, arrays } from './foundations.ts'
import { windows, search } from './patterns.ts'
import { linear, trees } from './structures.ts'
import { greedy, graphs } from './networks.ts'
import { backtracking, dynamic } from './choices.ts'
import { rounds } from './rounds.ts'

export const interviewUnits = [
  'Reading the Question',
  'Arrays, Strings and Maps',
  'Pointers and Windows',
  'Binary Search and Boundaries',
  'Stacks, Queues and Linked Structures',
  'Trees and Recursion',
  'Heaps, Intervals and Greedy Choices',
  'Graphs and Grids',
  'Backtracking',
  'Dynamic Programming',
  'Mixed Interview Rounds',
]
export const interviews: Interview[] = [
  reading,
  arrays,
  windows,
  search,
  linear,
  trees,
  greedy,
  graphs,
  backtracking,
  dynamic,
  rounds,
]
  .flat()
  .map((l, i) => ({
    ...l,
    id: 185 + i,
    unit: Math.floor(i / 8),
    minutes: i >= 80 ? 11 : [6, 7, 7, 7, 8, 8, 9, 11][i % 8],
    task: l.action && [l.action.goal, 'interview', l.action.answer, l.action.reason],
  }))
