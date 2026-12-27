// Minnow is a small language with a real compiler, made for the course on compiler design.
// This file cuts a program into words.
export type Kind = 'name' | 'word' | 'number' | 'text' | 'sign' | 'end'
export const kinds: Record<Kind, string> = {
  name: 'name',
  word: 'keyword',
  number: 'number',
  text: 'text',
  sign: 'sign',
  end: 'end',
}
export type Token = { kind: Kind; text: string; at: number; line: number; col: number; fresh: boolean }
// A problem, with the place where it is and what might help
export type Trouble = {
  say: string
  at: number
  till: number
  line: number
  hint?: string
  mild?: boolean
}
export const reserved = 'let fn return if else while repeat true false'.split(' ')
const signs = ['->', '==', '!=', '<=', '>=', '&&', '||', ...'+-*/%<>=!(){}[],:;']
const letter = /[A-Za-z_]/,
  digit = /[0-9]/

export function lex(code: string): { tokens: Token[]; troubles: Trouble[] } {
  const tokens: Token[] = [],
    troubles: Trouble[] = []
  let at = 0,
    line = 1,
    start = 0,
    fresh = true
  const add = (kind: Kind, till: number) => {
    tokens.push({ kind, text: code.slice(at, till), at, line, col: at - start + 1, fresh })
    at = till
    fresh = false
  }
  const wrong = (say: string, till: number, hint?: string) =>
    troubles.push({ say, at, till, line, hint })
  while (at < code.length) {
    const c = code[at]
    if (c === '\n') {
      at++
      line++
      start = at
      fresh = true
    } else if (/\s/.test(c)) at++
    else if (code.startsWith('//', at)) {
      while (at < code.length && code[at] !== '\n') at++
    } else if (letter.test(c)) {
      let end = at
      while (end < code.length && (letter.test(code[end]) || digit.test(code[end]))) end++
      add(reserved.includes(code.slice(at, end)) ? 'word' : 'name', end)
    } else if (digit.test(c)) {
      let end = at
      while (end < code.length && digit.test(code[end])) end++
      if (end < code.length && letter.test(code[end])) {
        let far = end
        while (far < code.length && (letter.test(code[far]) || digit.test(code[far]))) far++
        wrong(`A name can’t start with a digit: ${code.slice(at, far)}`, far)
        end = far
      }
      add('number', end)
    } else if (c === '"') {
      let end = at + 1
      while (end < code.length && code[end] !== '"' && code[end] !== '\n') end++
      if (code[end] === '"') end++
      else wrong('This text never ends', end, 'Put a " behind its last letter.')
      add('text', end)
    } else {
      const s = signs.find((s) => code.startsWith(s, at))
      if (s) add('sign', at + s.length)
      else {
        wrong(`Minnow doesn’t know the sign ${c}`, at + 1)
        at++
      }
    }
  }
  tokens.push({ kind: 'end', text: '', at: code.length, line, col: at - start + 1, fresh: true })
  return { tokens, troubles }
}
