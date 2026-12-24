import type { Lesson } from '../course.ts'

export type Board = {
  kind: 'row' | 'bars' | 'tree' | 'links' | 'grid' | 'graph' | 'intervals' | 'cards'
  cells: string[]
  caption: string
  columns?: number
  edges?: string[]
  directed?: boolean
}
// A value to adjust until it fits
type Action = {
  board: Board
  goal: string
  answer: string
  reason: string
  preview: (n: number) => string
  max: number
}
export type Interview = Lesson & {
  board: Board
  action?: Action
  cost: string
  code: string
  examples: { args: string; expected: string }[]
}
export const row = (s: string, caption = ''): Board => ({ kind: 'row', cells: s.split(' '), caption })
export const cards = (s: string, caption = ''): Board => ({
  kind: 'cards',
  cells: s.split('|'),
  caption,
})
export const bars = (s: string, caption = ''): Board => ({ ...row(s, caption), kind: 'bars' })
export const tree = (s: string, caption = ''): Board => ({ ...row(s, caption), kind: 'tree' })
export const links = (s: string, caption = ''): Board => ({ ...row(s, caption), kind: 'links' })
export const grid = (s: string, columns: number, caption = ''): Board => ({
  ...row(s, caption),
  kind: 'grid',
  columns,
})
export const graph = (s: string, edges: string, caption = '', directed = true): Board => ({
  ...row(s, caption),
  kind: 'graph',
  directed,
  edges: edges.split(' '),
})
export const intervals = (s: string, caption = ''): Board => ({ ...row(s, caption), kind: 'intervals' })
export function dial(
  goal: string,
  board: Board,
  max: number,
  answer: number,
  preview: (n: number) => string,
  reason: string,
): Action {
  return { board, goal, max, answer: String(answer), preview, reason }
}
export function problem(
  title: string,
  board: Board,
  prompt: string,
  why: string,
  cost: string,
  source: string,
  cases: string,
  action?: Action,
) {
  const [parameters, ...lines] = source.trimEnd().split('\n')
  const code = 'def solve(' + parameters + '):\n' + lines.map((s) => '    ' + s).join('\n')
  const examples = cases.split(';').map((entry) => {
    const [args, expected] = entry.trim().split(' => ')
    return { args, expected }
  })
  return {
    title,
    board,
    prompt,
    display: board.cells.join(' '),
    why,
    action,
    cost,
    code,
    examples,
  }
}
