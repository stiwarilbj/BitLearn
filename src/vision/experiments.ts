import { investigations } from './investigations.ts'
import data from './examples.json' with { type: 'json' }
import { sim, type Art } from '../read/model.ts'

export const examples = data
export type Example = (typeof data)[number]
export const name = (s: string) => s.replaceAll('_', ' ')
export function plot(e: Example, row: number, at: number, reference?: number): Art {
  return {
    art: 'nnPlot',
    values: e.grid[row],
    xs: e.xs,
    label: name(e.x),
    metric: e.metric,
    at,
    ...(reference === undefined
      ? {}
      : { overlay: e.grid[reference], baseline: name(e.y) + ' ' + e.ys[reference] }),
  }
}
export function target(index: number) {
  const { xs, ys } = examples[index]
  const { x, y } = investigations[index]
  return { column: xs.indexOf(x), row: ys.indexOf(y) }
}
export function experiment(index: number) {
  const { column, row } = target(index)
  const e = examples[index]
  const { x, y, prompt } = investigations[index]
  return sim(
    'cvStudio',
    { index },
    'Pin ' + name(e.x) + ' at ' + x + ' and ' + name(e.y) + ' at ' + y + '. ' + prompt,
    'column=' + column + ' row=' + row,
  )
}

export function frame(index: number, row: number, col: number) {
  const e = examples[index]
  return {
    art: 'cvFrame' as const,
    index,
    a: e.xs[col],
    b: e.ys[row],
    result: e.grid[row][col],
    metric: e.metric,
    x: name(e.x),
    y: name(e.y),
  }
}
