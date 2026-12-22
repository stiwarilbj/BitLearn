import type { Taught } from '../../read/model.ts'
import { prediction } from './prediction.ts'

const first = 273
const units: Taught[][] = [prediction]
export const taught: Record<number, Taught> = Object.fromEntries(
  units.flatMap((unit, u) => unit.map((t, i) => [first + u * 8 + i, t])),
)
