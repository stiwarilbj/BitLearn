import { boxes, code, knot, type Art } from '../read/model.ts'
import type { Knot } from '../read/plan.ts'
import { improve, type PassName } from '../run/minnow/better.ts'
import { print, say, type Draft } from '../run/minnow/draft.ts'
import { compile, type Wish } from '../run/minnow/index.ts'
import { listing } from '../run/minnow/machine.ts'
import { bytecode, spellCode } from '../run/minnow/stack.ts'
import { parse, twig, whole } from '../run/minnow/tree.ts'

// Pictures for the pages, made by the real compiler. If the compiler changes, so do they.
export const good = (text: string, wish?: Wish) => {
  const m = compile(text, wish)
  if (m.troubles.length) throw Error(m.troubles[0].say + ' in\n' + text)
  return m
}
const knotOf = (text: string): Knot => {
  const alone = !/[={]|^(flash|dark|show)\(/m.test(text.replace(/[=!<>]=/g, '')),
    t = parse(alone ? `show(${text})` : text)
  if (t.troubles.length) throw Error(t.troubles[0].say + ' in\n' + text)
  return alone
    ? twig((t.body[0] as { value: { args: Parameters<typeof twig>[0][] } }).value.args[0])
    : whole(t)
}
// tree('2 + 3 * 4', '*', 'what it says below')
export const tree = (text: string, hot = '', say = ''): Art => ({
  art: 'twig',
  trees: [{ knot: knotOf(text), hot: hot ? hot.split(' ') : [], say }],
})
export const trees = (...list: [text: string, say: string][]): Art => ({
  art: 'twig',
  trees: list.map(([text, say]) => ({
    knot: text[0] === '(' && /^\(\S+ \S/.test(text) && !text.includes(' + ') ? knot(text) : knotOf(text),
    hot: [],
    say,
  })),
})
const drafted = (text: string, how: '' | 'versions' | PassName[]): Draft => {
  const d = good(text).draft!
  return how === '' ? d : improve(d, how === 'versions' ? ['none'] : how).draft
}
export const draftOf = (
  text: string,
  how: '' | 'versions' | PassName[] = '',
  hot: number[] = [],
  caption = '',
  // Only one of the functions
  fn?: number,
): Art => {
  const d = drafted(text, how)
  return code(print(fn === undefined ? d : [d[fn]]), hot, caption)
}
export const flowOf = (
  text: string,
  how: '' | 'versions' | PassName[] = '',
  hot = '',
  caption = '',
  fn = 0,
): Art => {
  const f = drafted(text, how)[fn]
  return {
    ...(boxes('x:', '') as Extract<Art, { art: 'boxes' }>),
    boxes: f.blocks.map((b) => ({
      name: b.name,
      lines: [...b.ins, ...(b.end.op === 'go' ? [] : [b.end])].map((x) =>
        say(x).replace(/ go B\d+ else B\d+$/, '?'),
      ),
      to:
        b.end.op === 'go'
          ? [{ to: b.end.go }]
          : b.end.op === 'if'
            ? [
                { to: b.end.yes, say: 'yes' },
                { to: b.end.no, say: 'no' },
              ]
            : [],
    })),
    hot: hot ? hot.split(' ') : [],
    say: caption,
  }
}
export const wordsOf = (text: string, wish: Wish = {}, hot: number[] = [], caption = ''): Art =>
  code(listing(good(text, wish).code!), hot, caption)
export const pileOf = (text: string, hot: number[] = [], caption = ''): Art => {
  const m = good(text)
  return code(
    bytecode(m.tree, m.info!)
      .flatMap((b) => b.code.map(spellCode))
      .join('\n'),
    hot,
    caption,
  )
}
