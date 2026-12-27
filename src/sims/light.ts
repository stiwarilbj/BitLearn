import { compile } from '../run/minnow/index.ts'
import { runCode } from '../run/minnow/machine.ts'
import { stroll } from '../run/minnow/stack.ts'
import type { Did } from '../run/minnow/draft.ts'

// Models for “From Text to Light”

// ——— A small machine whose program is put together from cards
export type Card =
  { op: 'flash' | 'dark' | 'count'; n: number } | { op: 'less' } | { op: 'again'; n: number }
export const face = (c: Card) =>
  c.op === 'count'
    ? `count = ${c.n}`
    : c.op === 'less'
      ? 'count = count − 1'
      : c.op === 'again'
        ? `if count > 0, go to line ${c.n}`
        : `${c.op} ${c.n}`
export const cards: { name: string; make: () => Card }[] = [
  { name: 'flash', make: () => ({ op: 'flash', n: 1 }) },
  { name: 'dark', make: () => ({ op: 'dark', n: 1 }) },
  { name: 'set count', make: () => ({ op: 'count', n: 2 }) },
  { name: 'count − 1', make: () => ({ op: 'less' }) },
  { name: 'go back if …', make: () => ({ op: 'again', n: 1 }) },
]
export type Beat = [on: boolean, n: number]
export function lantern(list: Card[], most = 200) {
  const film: Beat[] = [],
    path: number[] = []
  let at = 0,
    count = 0
  while (at < list.length && path.length < most) {
    const c = list[at]
    path.push(at)
    at++
    if (c.op === 'flash' || c.op === 'dark') film.push([c.op === 'flash', c.n])
    else if (c.op === 'count') count = c.n
    else if (c.op === 'less') count--
    else if (count > 0) at = Math.max(0, Math.min(list.length, c.n - 1))
  }
  return { film, path, over: at >= list.length }
}
// Two lights in a row look like one long one.
export const smooth = (film: Beat[]) =>
  film.reduce<Beat[]>((l, [on, n]) => {
    if (l.at(-1)?.[0] === on) l[l.length - 1] = [on, l.at(-1)![1] + n]
    else l.push([on, n])
    return l
  }, [])
export const wished: Beat[] = Array.from({ length: 6 }, () => [
  [true, 2],
  [false, 1],
]).flat() as Beat[]
export const sameFilm = (a: Beat[], b: Beat[]) => JSON.stringify(smooth(a)) === JSON.stringify(smooth(b))

// ——— Reading out or writing down
export const jobs = {
  blink: {
    name: 'Blink for the ferry',
    code: 'repeat 5 {\n  flash(3)\n  dark(1)\n}',
  },
  fog: {
    name: 'Fog signal, all night',
    code: 'let round = 0\nwhile round < 60 {\n  if round % 5 == 0 { flash(4) } else { flash(1) }\n  dark(2)\n  round = round + 1\n}',
  },
  date: {
    name: 'One long light',
    code: 'flash(9)',
  },
}
export type Job = keyof typeof jobs
// Reading one leaf or branch of the tree takes nine beats of the machine. Translating takes forty for every
// word of the program.
export const [perKnot, perWord] = [9, 40]
export function twoWays(job: Job, runs: number, every: number) {
  const m = compile(jobs[job].code),
    aloud = stroll(m.tree, m.info!).steps * perKnot,
    quick = runCode(m.code!).cycles,
    once = (m.tree.tokens.length - 1) * perWord
  return { aloud, quick, once, read: aloud * runs, write: quick * runs + once / every }
}

// ——— The same light in other words
export const first = `let total = 0
while turns > 0 {
  total = total + 2
  turns = turns - 1
}
show(total)`
export const tried = [-3, -1, 0, 1, 2, 3, 5, 8, 20]
export type Tried = { turns: number; want: Did[]; got: Did[]; same: boolean; steps: number }
export function sameLight(code: string): { rows: Tried[]; error?: { say: string; line: number } } {
  const one = (text: string, turns: number) => compile(`let turns = ${turns}\n${text}`)
  const bad = one(code, 1).troubles[0]
  if (bad)
    return { rows: [], error: { say: `${bad.say}. ${bad.hint ?? ''}`.trim(), line: bad.line - 1 } }
  return {
    rows: tried.map((turns) => {
      const a = runCode(one(first, turns).code!, 50_000),
        b = runCode(one(code, turns).code!, 50_000)
      return {
        turns,
        want: a.did,
        got: b.did,
        same: JSON.stringify(a.did) === JSON.stringify(b.did),
        steps: b.steps,
      }
    }),
  }
}

export const firstSteps = runCode(compile('let turns = 20\n' + first).code!).steps

// ——— Languages, machines, and a draft in the middle
export const weeks = { direct: 6, front: 3, back: 4, draft: 2, wish: 2 }
export function middle(languages: number, machines: number, wishes: number) {
  const pairs = languages * machines,
    direct = pairs * (weeks.direct + wishes * weeks.wish),
    shared = weeks.draft + languages * weeks.front + machines * weeks.back + wishes * weeks.wish
  return { pairs, parts: languages + machines + 1, direct, shared }
}

// ——— A ladder of compilers
export type Tool = { name: string; from: string; knows: boolean; quick: boolean; makesQuick: boolean }
export type Text = 'plain' | 'fancy'
export const texts: Record<Text, { name: string; say: string }> = {
  plain: { name: 'The big compiler', say: 'written in simple Minnow' },
  fancy: { name: 'The big compiler, version 2', say: 'uses repeat in its own code' },
}
export const byHand: Tool = {
  name: 'C0',
  from: 'by hand',
  knows: false,
  quick: false,
  makesQuick: false,
}
export function build(text: Text, w: Tool, n: number): Tool | string {
  if (text === 'fancy' && !w.knows)
    return `${w.name} stops at the word repeat. It has never heard of it.`
  return {
    name: 'C' + n,
    from: `${text === 'plain' ? 'version 1' : 'version 2'}, made by ${w.name}`,
    knows: true,
    // How quick a program runs depends on who translated it. What it can do depends on its text.
    quick: w.makesQuick,
    makesQuick: true,
  }
}
export const alike = (a: Tool, b: Tool) =>
  a.quick === b.quick && a.makesQuick === b.makesQuick && a.from.split(',')[0] === b.from.split(',')[0]

// ——— A compiler for sums, with wheels that can be taken out
export type Wheel = 'strength' | 'brackets' | 'order'
export type Knob = { name: string; kids: Knob[]; kind: string }
export function pocket(text: string, out: Wheel[]) {
  const words = text.match(/\d+|[-+*/()]/g) ?? []
  let i = 0,
    wrong = /[^\d\s\-+*/()]/.test(text) ? 'It only knows numbers, + - * / and brackets.' : ''
  const pull = (s: string) =>
    out.includes('strength') ? 1 : s === '+' || s === '-' ? 1 : s === '*' || s === '/' ? 2 : 0
  const list = out.includes('brackets') ? words.filter((w) => w !== '(' && w !== ')') : words
  const atom = (): Knob => {
    const w = list[i++]
    if (w === '(') {
      const k = sum(0)
      if (list[i++] !== ')') wrong ||= 'A bracket is still open.'
      return k
    }
    if (w === undefined || !/\d/.test(w)) {
      wrong ||= w === undefined ? 'The sum stops too early.' : `A number should be here, not ${w}.`
      return { name: '0', kids: [], kind: 'leaf' }
    }
    return { name: String(+w), kids: [], kind: 'leaf' }
  }
  const sum = (least: number): Knob => {
    let left = atom()
    while (i < list.length && /[-+*/]/.test(list[i]) && pull(list[i]) > least) {
      const s = list[i++]
      left = { name: s, kids: [left, sum(pull(s))], kind: 'op' }
    }
    return left
  }
  const tree = sum(0)
  if (i < list.length) wrong ||= `Nobody expected ${list[i]} here.`
  const code: string[] = []
  const emit = (k: Knob) => {
    if (!k.kids.length) return void code.push('push ' + k.name)
    const [a, b] = out.includes('order') ? [k.kids[1], k.kids[0]] : k.kids
    emit(a)
    emit(b)
    code.push({ '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[k.name]!)
  }
  emit(tree)
  // Every step with the pile after it
  const piles: number[][] = []
  let pile: number[] = []
  for (const c of code) {
    pile = [...pile]
    if (c.startsWith('push')) pile.push(+c.slice(5))
    else {
      const b = pile.pop()!,
        a = pile.pop()!
      if (c === 'div' && !b) wrong ||= 'Nobody can divide by zero.'
      pile.push(
        c === 'add' ? a + b : c === 'sub' ? a - b : c === 'mul' ? a * b : b ? Math.trunc(a / b) : 0,
      )
    }
    piles.push(pile)
  }
  return { words: list, tree, code, piles, result: pile[0] ?? 0, wrong }
}
