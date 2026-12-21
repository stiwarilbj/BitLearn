import type { Lesson } from '../course.ts'

export type Board = {
  kind: 'row' | 'bars' | 'tree' | 'links' | 'grid' | 'graph' | 'intervals' | 'cards'
  cells: string[]
  caption: string
  columns?: number
  edges?: string[]
  directed?: boolean
}
export type Observe = (indices: number[], values: number[]) => string
type Action = {
  observe?: Observe
  mode: 'select' | 'path' | 'span' | 'dial'
  board: Board
  goal: string
  answer: string
  reason: string
  preview?: (n: number) => string
  max?: number
}
export type Interview = Lesson & {
  board: Board
  action: Action
  cost: string
  code: string
  examples: { args: string; expected: string }[]
}
export const row = (s: string, caption = ''): Board => ({ kind: 'row', cells: s.split(' '), caption })
export const cards = (s: string, caption = ''): Board => ({ kind: 'cards', cells: s.split('|'), caption })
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
type Make = (goal: string, board: Board, answer: string, reason: string, observe?: Observe) => Action
export const select: Make = (goal, board, answer, reason, observe) => ({
  mode: 'select',
  board,
  goal,
  answer,
  reason,
  observe,
})
export const path: Make = (goal, board, answer, reason, observe) => ({
  mode: 'path',
  board,
  goal,
  answer,
  reason,
  observe,
})
export const span: Make = (goal, board, answer, reason, observe) => ({
  mode: 'span',
  board,
  goal,
  answer,
  reason,
  observe,
})
export function dial(
  goal: string,
  board: Board,
  max: number,
  answer: number,
  preview: (n: number) => string,
  reason: string,
): Action {
  return { mode: 'dial', board, goal, max, answer: String(answer), preview, reason }
}
export function problem(
  title: string,
  board: Board,
  prompt: string,
  answers: string,
  hint: string,
  why: string,
  action: Action,
  cost: string,
  source: string,
  cases: string,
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
    choices: answers.split('|'),
    display: board.cells.join(' '),
    hint,
    why,
    action,
    cost,
    code,
    examples,
  }
}
export function solutionText(a: Action) {
  if (a.mode === 'dial') return a.answer
  return [...a.answer]
    .map((i) => a.board.cells[+i] + ' [' + i + ']')
    .join(a.mode === 'select' ? ' · ' : a.mode === 'span' ? ' through ' : ' → ')
}
export function guide(a: Action, answer: string) {
  if (a.mode === 'dial')
    return answer
      ? 'Try a ' +
          (+answer > +a.answer ? 'smaller' : 'larger') +
          ' setting. Compare the result with the limit.'
      : 'Move the slider to compare possible answers.'
  if (a.mode === 'span')
    return (
      'Choose the first and last cells, including both ends. ' +
      (answer[0] === a.answer[0]
        ? 'Your start is right. Check the other end.'
        : 'Check where the window starts.')
    )
  if (a.mode === 'path') {
    let i = 0
    while (i < answer.length && answer[i] === a.answer[i]) i++
    return (
      (i < answer.length ? 'Revisit step ' + (i + 1) + '. ' : '') +
      'Build the sequence one selection at a time. You need ' +
      a.answer.length +
      ' steps.'
    )
  }
  return (
    (answer && [...answer].some((n) => !a.answer.includes(n))
      ? 'At least one selected item breaks the rule. '
      : '') +
    'Look for ' +
    a.answer.length +
    (a.answer.length === 1 ? ' qualifying item.' : ' qualifying items.')
  )
}

export const total: Observe = (_, values) => 'Sum ' + values.reduce((s, x) => s + x, 0)
export const length: Observe = (idx) => 'Length ' + idx.length
export function routeCost(weights: Record<string, number>): Observe {
  return (indices) => {
    let cost = 0
    for (let i = 1; i < indices.length; i++) {
      const edge = weights[String(indices[i - 1]) + indices[i]]
      if (edge === undefined) return 'Missing edge at step ' + (i + 1)
      cost += edge
    }
    return 'Cost ' + cost
  }
}
