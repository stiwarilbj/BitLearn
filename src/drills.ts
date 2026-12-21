// Input models are separate from the player so the same rules run in the labs and in tests.
export type Snapshot = {
  floor: number
  versions: number[]
  delays: number[] // Zero means the replica cannot be reached.
}
export function fastest({ floor, versions, delays }: Snapshot) {
  return versions.reduce(
    (best, v, i) => (v >= floor && delays[i] > 0 && (best === 3 || delays[i] < delays[best]) ? i : best),
    3,
  )
}
export const destinations = ['A', 'B', 'C', 'Wait']
export const snapshot = (
  floor: number,
  a: number,
  b: number,
  c: number,
  x = 80,
  y = 12,
  z = 25,
): Snapshot => ({ floor, versions: [a, b, c], delays: [x, y, z] })

type Base = { goal: string; answer: string; why: string; hint: string }
type Cards = { type: 'order' | 'pick'; items: string[] }
type Dial = { type: 'dial'; label: string; min: number; max: number; preview: (value: number) => string }
type Routes = { type: 'route'; runs: Snapshot[] }
type Cluster = { type: 'cluster'; nodes: string[]; tags: string[] }
export type Drill = Base & (Cards | Dial | Routes | Cluster)
export function order(goal: string, sequence: string, why: string): Drill {
  const correct = sequence.split('|')
  const pattern = correct.length === 3 ? [1, 2, 0] : [2, 0, 3, 1]
  // Vary tile positions deterministically so an unfinished solution survives a reload.
  const shift = goal.length % pattern.length
  const items = pattern.map((i) => correct[(i + shift) % pattern.length])
  if (items[0] === correct[0]) items.reverse()
  return {
    type: 'order',
    goal,
    items,
    answer: correct.map((s) => items.indexOf(s)).join(''),
    why,
    hint: 'Find the first event that has no unmet dependency. Each later step must have everything it needs.',
  }
}
export function pick(goal: string, labels: string, answer: string, why: string): Drill {
  return {
    type: 'pick',
    goal,
    items: labels.split('|'),
    answer,
    why,
    hint:
      'Exactly ' + answer.length + ' choices fit. Check each one against the guarantee in the question.',
  }
}
export function dial(
  goal: string,
  label: string,
  max: number,
  answer: number,
  preview: Dial['preview'],
  why: string,
  min = 0,
): Drill {
  return {
    type: 'dial',
    goal,
    label,
    min,
    max,
    answer: String(answer),
    preview,
    why,
    hint: 'Move the slider one step at a time. Compare the result with the target, including any boundary case.',
  }
}
export function route(goal: string, runs: Snapshot[], why: string): Drill {
  return {
    type: 'route',
    goal,
    runs,
    answer: runs.map(fastest).join(''),
    why,
    hint: 'Cross out offline replicas and versions below the floor. Compare delays among the survivors. Wait if none qualify.',
  }
}
export function cluster(goal: string, labels: string, answer: string, why: string): Drill {
  const tags = labels.split('|')
  return {
    type: 'cluster',
    goal,
    nodes: tags.map((_, i) => 'ABCDE'[i]),
    tags,
    answer,
    why,
    hint:
      'Select exactly ' +
      answer.length +
      ' machines. Check the state shown under each one before counting it.',
  }
}
export function describe(d: Drill) {
  if (d.type === 'dial') return d.label + ' = ' + d.answer
  const items = d.type === 'route' ? destinations : d.type === 'cluster' ? d.nodes : d.items
  return [...d.answer]
    .map((n) => items[+n])
    .join(d.type === 'pick' || d.type === 'cluster' ? ' • ' : ' → ')
}
export function coach(d: Drill, value: string) {
  if (!value) return d.hint
  if (d.type === 'order' || d.type === 'route') {
    let prefix = 0
    while (prefix < value.length && d.answer[prefix] === value[prefix]) prefix++
    return (
      (prefix === value.length
        ? 'Keep going. '
        : 'Revisit ' + (d.type === 'route' ? 'read ' : 'step ') + (prefix + 1) + '. ') + d.hint
    )
  }
  if (d.type === 'dial')
    return d.preview(+value) + '. Try a ' + (+value > +d.answer ? 'smaller' : 'larger') + ' value.'
  return [...value].some((i) => !d.answer.includes(i))
    ? 'One selection breaks the rule. ' + d.hint
    : 'Your selections fit. ' + d.hint
}
