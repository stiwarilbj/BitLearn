import { tracks, ribbon, bars, swap, tune, nums } from '../llm/model.ts'
export {
  tracks,
  p,
  tune,
  swap,
  order,
  pick,
  ribbon,
  flow,
  bars,
  budget,
  nums,
  heat,
  curve,
  sum,
  fmt,
} from '../llm/model.ts'

export const line = (title: string, row: string, note: string, x = -1) => tracks(title, [row], note, x)
export const dispatch = (title: string, row: string, note: string) => tracks(title, [row], note, -1, true)
export const path = (label: string, states: string, notes: string, key: number, start = 0) => {
  const captions = notes.split('|')
  return tune(
    label,
    captions.length - 1,
    key,
    (x) => ribbon('Follow the transition', states, captions[x], [x], true),
    start,
  )
}
export const compare = (items: string, key: number, labels: string, values: number[][], note: string) =>
  swap(items, key, (x) => bars(labels, values[x], note.split('|')[x] ?? note))
export const gauges = (
  label: string,
  max: number,
  key: number,
  labels: string,
  measure: (x: number) => number[],
  note: string,
  start = 0,
) => {
  const peak = Math.max(1, ...nums(max + 1).flatMap(measure))
  return tune(label, max, key, (x) => bars(labels, measure(x), note, '', peak), start)
}
