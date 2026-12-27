import { improve, usual, type PassName } from './better.ts'
import { check, type Checked } from './check.ts'
import { draft, type Did, type Draft } from './draft.ts'
import { plain } from './flow.ts'
import { peep, place, select, type Mi, type Placed } from './machine.ts'
import { parse, type Tree } from './tree.ts'
import type { Trouble } from './words.ts'

// The whole way from text to machine words, with every stage kept to look at
export type Made = {
  tree: Tree
  info?: Checked
  troubles: Trouble[]
  draft?: Draft
  better?: Draft
  code?: Mi[]
  placed?: Placed[]
}
export type Wish = { passes?: PassName[]; registers?: number; how?: 'color' | 'scan'; peep?: boolean }
export function compile(text: string, wish: Wish = {}): Made {
  const tree = parse(text)
  if (tree.troubles.length) return { tree, troubles: tree.troubles }
  const info = check(tree)
  if (info.troubles.length) return { tree, info, troubles: info.troubles }
  const first = draft(tree, info),
    better = improve(first, wish.passes ?? usual).draft
  return { tree, info, troubles: [], draft: first, better, ...build(better, wish) }
}
export function build(d: Draft, wish: Wish = {}) {
  const placed = d.map((f) => place(select(plain(f), d), wish.registers ?? 4, wish.how)),
    all = placed.flatMap((p) => p.code)
  return { placed, code: wish.peep === false ? all : peep(all).code }
}
export { usual }
export type { Did }
