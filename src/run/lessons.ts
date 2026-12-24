import { page, type Page, type Told } from '../read/model.ts'
import type { Run } from './model.ts'

// Code examples live in one file per course and join the pages of their lessons here.
type Spot = 'before' | 'between' | 'after'
type Extra = { at: Spot; page: Page }
export type Examples = Record<number, Extra[]>
const put =
  (at: Spot) =>
  (title: string, text: string, run: Run): Extra => ({ at, page: page(title, text, run) })
// A page at the end of the part before the first hands-on page, between the two, or after the second
export const before = put('before')
export const between = put('between')
export const after = put('after')
export function withExamples(told: Record<number, Told>, examples: Examples) {
  const out = { ...told }
  for (const [id, list] of Object.entries(examples))
    for (const { at, page } of list) out[+id] = { ...out[+id], [at]: [...out[+id][at], page] }
  return out
}
