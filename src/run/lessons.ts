import { curly, page, type Page, type Taught } from '../read/model.ts'
import { program, type Program } from '../play/model.ts'
import type { Run } from './model.ts'

// Code examples live in one file per course and join the pages of their lessons here.
type Spot = 'before' | 'between' | 'after'
type Extra = { at: Spot; page: Page } | { first: Program; note: string; claim: string }
export type Examples = Record<number, Extra[]>
const put =
  (at: Spot) =>
  (title: string, text: string, run: Run): Extra => ({ at, page: page(title, text, run) })
// A page at the end of the part before the first question, between the two, or after the second.
export const before = put('before')
export const between = put('between')
export const after = put('after')
// A program in place of the first question, with the text above it and what it shows.
export const first = (ask: string, note: string, run: Run, why: string, claim: string): Extra => ({
  first: program(curly(ask), run, run.task, curly(why)),
  note: curly(note),
  claim: curly(claim),
})

export function withExamples(taught: Record<number, Taught>, examples: Examples) {
  const out = { ...taught }
  for (const [id, list] of Object.entries(examples))
    for (const x of list) {
      const l = out[+id]
      out[+id] =
        'page' in x
          ? { ...l, [x.at]: [...l[x.at], x.page] }
          : {
              ...l,
              one: x.first,
              notes: [x.note, l.notes?.[1] ?? ''],
              claims: [x.claim, l.claims[1]],
              reasons: undefined,
            }
    }
  return out
}
