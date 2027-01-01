import { nice, type Case } from '../interview/model.ts'
import { wire, cheat, code } from '../read/model.ts'
import type { Lesson } from '../course.ts'
import { sim, type Art } from '../read/model.ts'

type Example = {
  x: string
  y: string
  i: number
  j: number
  k: number
  xs: number[]
  ys: number[]
  grid: number[][]
  column: number
  row: number
  metric: string
  challenge: string
  why: string
  risk: string
  source: string
  fix: string
  probe: string
  worked: string
  expression: string
  comparison: { column: number; row: number; heading: string; note: string }[]
}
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
export function samples<T extends Example, A extends 'pickFrame' | 'vectorFrame' | 'retrievalFrame' | 'nlpFrame' | 'rlFrame' | 'qaFrame' | 'unixFrame' | 'robotFrame'>(
  examples: T[],
  studio: 'recStudio' | 'vecStudio' | 'irStudio' | 'nlpStudio' | 'rlStudio' | 'qaStudio' | 'unixStudio' | 'robotStudio',
  art: A,
) {
  function target(index: number) {
    const { column, row } = examples[index]
    return { column, row }
  }
  function experiment(index: number) {
    const { column, row } = target(index)
    const e = examples[index]
    const x = e.xs[column],
      y = e.ys[row],
      prompt = e.challenge
    return sim(
      studio,
      { index },
      'Pin ' + name(e.x) + ' at ' + x + ' and ' + name(e.y) + ' at ' + y + '. ' + prompt,
      'column=' + column + ' row=' + row,
    )
  }

  function frame(index: number, row: number, col: number) {
    const e = examples[index]
    return {
      art,
      index,
      a: e.xs[col],
      b: e.ys[row],
      result: e.grid[row][col],
      metric: e.metric,
      x: name(e.x),
      y: name(e.y),
    }
  }

  return { experiment, target, frame, examples }
}

export function sampleCases<L extends Lesson & { step: number }>(
  units: string[],
  lessons: L[],
  briefs: string[],
  { frame, experiment, examples }: ReturnType<typeof samples>,
) {
  const homes = units.map((_, u) =>
    lessons.find((l) => l.unit === u && l.step === Number(briefs[6 * u].split('|')[0]))!,
  )
  const cases: Case[] = nice(
    homes.map((l, u): Case => {
      const [[, title, brief, aim], ...lines] = briefs.slice(u * 6, u * 6 + 6).map((s) => s.split('|'))
      const prompts = lines.slice(0, 3),
        issues = lines.slice(3)
      const index = lessons.indexOf(l),
        e = examples[index]
      const { x, y, xs, ys, i, j, grid, metric } = e
      const axis = (label: string, domain: number[], start: number) => ({
        name: name(label),
        min: domain[0],
        max: domain[8],
        step: +(domain[1] - domain[0]).toFixed(5),
        start: domain[start],
      })
      const value = ([a, b]: number[]) =>
        grid[ys.findIndex((n) => Math.abs(n - b) < 1e-6)][xs.findIndex((n) => Math.abs(n - a) < 1e-6)]
      const baseline = grid[j][i]
      return {
        title,
        brief,
        aim,
        asks: prompts.map(([ask, reply, , effect]) => [ask, reply, effect]),
        dials: [axis(x, xs, i), axis(y, ys, j)],
        math: (v) => [
          [metric, String(value(v))],
          ['Starting value', String(baseline)],
          ['Difference', String(+(value(v) - baseline).toFixed(5))],
        ],
        say: (v) =>
          'For ' +
          name(x) +
          ' ' +
          v[0] +
          ' and ' +
          name(y) +
          ' ' +
          v[1] +
          ', I get ' +
          value(v) +
          ' for ' +
          metric +
          '. ' +
          e.why,
        plan: wire(
          'Request:0:0|' +
            prompts.map(([, , n], i) => n + ':' + [1, 1, 0][i] + ':' + Number(i > 0)).join('|'),
          '0>1 Inspect|1>2 Model|2>3 Check',
        ),
        steps: prompts.map(([, , node, action], n) => [node, action, n + 2, n + 1]),
        looks: [frame(index, j, i), code(e.source), plot(e, j, e.k, j === 8 ? 0 : 8)],
        twists: issues.map(([label, ask, weak, strong], n) => ({
          name: label,
          ask,
          weak,
          strong,
          at: [n + 1, n + 2],
          look: plot(e, n ? 8 : 0, e.k, j),
        })),
        more: [
          ['How would you explain the calculation?', e.why],
          ['Which assumption needs a check?', e.risk],
          ['What should the release review include?', prompts[2][3]],
        ],
        sheet: cheat(
          'Decision notes',
          prompts.map(([, , label, action]) => label + ': ' + action).join('|'),
        ),
        model: experiment(index),
      }
    }),
  )

  return { homes, cases }
}
