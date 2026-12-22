import { p, type Demo } from '../llm/model.ts'
export * from '../os/tools.ts'
export { positive } from '../arch/tools.ts'
export function question(
  title: string,
  prompt: string,
  options: string,
  hint: string,
  why: string,
  demo: Demo,
  goal: string,
  reason: string,
  followup: string,
  sample: string,
) {
  return { ...p(title, prompt, options, hint, why, demo, goal, reason), followup, sample }
}
export const scene = (labels: string, states: string, note: string, focus = -1) => ({
  kind: 'scene' as const,
  labels: labels.split('|'),
  states: states.split('|'),
  note,
  focus,
})
export const grid = (heads: string, rows: string[], note: string, lit: number[] = []) => ({
  kind: 'grid' as const,
  heads: heads.split('|'),
  rows: rows.map((r) => r.split('|')),
  note,
  lit,
})
