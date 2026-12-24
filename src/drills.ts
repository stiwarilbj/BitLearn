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

type Base = { goal: string; answer: string; why: string }
type Dial = { type: 'dial'; label: string; min: number; max: number; preview: (value: number) => string }
type Routes = { type: 'route'; runs: Snapshot[] }
export type Drill = Base & (Dial | Routes)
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
  }
}
export function route(goal: string, runs: Snapshot[], why: string): Drill {
  return {
    type: 'route',
    goal,
    runs,
    answer: runs.map(fastest).join(''),
    why,
  }
}
