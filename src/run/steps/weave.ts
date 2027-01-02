// Puts small calls between the lines of a Python program, so that it writes down its own steps: which
// line is next, and what the names stand for. The reader never sees them. `lines` says for each line of
// the new program which line of the old one it came from, which error messages need.
// The functions behind the calls are in steps.py.
//
//   def find(low, high):        def find(low, high):
//       while low <= high:          _me_ = _in_("find", "low", low, "high", high)
//           middle = low + 1        while _at_(2, _me_) or (low <= high):
//       return low                      _at_(3, _me_)
//                                       middle = low + 1
//                                       _see_(_me_, "middle", middle)
//                                   _at_(4, _me_)
//                                   return _out_(_me_, low)
//
// Nothing is wrapped around a function, so recursion can go as deep as without all this.
type Piece = { at: number; pad: string; text: string }
type Scope = { pad: number; kind: 'def' | 'class'; frame: boolean; outside: Set<string> }

// Walks through Python code and skips strings, comments and everything in brackets. `see` gets each
// character that stands on its own, and ends the walk with `true`.
function scan(text: string, see: (c: string, i: number) => boolean | void): number {
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '#') {
      while (i < text.length && text[i] !== '\n') i++
      i--
      continue
    }
    if (c === '"' || c === "'") {
      const long = text.startsWith(c.repeat(3), i) ? c.repeat(3) : c
      let j = i + long.length
      while (j < text.length && !text.startsWith(long, j)) j += text[j] === '\\' ? 2 : 1
      if (j >= text.length) throw Error('A text doesn’t end')
      i = j + long.length - 1
      continue
    }
    if ('([{'.includes(c)) depth++
    else if (')]}'.includes(c)) depth--
    else if (!depth && see(c, i)) return i
    if (depth < 0) throw Error('One bracket too many')
  }
  if (depth) throw Error('A bracket is missing')
  return -1
}
// Lines that belong together, because a bracket or a long text is still open
function pieces(code: string): Piece[] {
  const out: Piece[] = [],
    rows = code.split('\n')
  for (let i = 0; i < rows.length; i++) {
    const at = i + 1
    let text = rows[i]
    for (;;) {
      let whole = !/\\$/.test(text)
      if (whole)
        try {
          scan(text, () => {})
        } catch (e) {
          if (i + 1 >= rows.length) throw e
          whole = false
        }
      if (whole) break
      if (++i >= rows.length) throw Error('The program ends in the middle of a line')
      text += '\n' + rows[i]
    }
    const pad = text.match(/^[ \t]*/)![0]
    out.push({ at, pad, text: text.slice(pad.length) })
  }
  return out
}
const name = /^[A-Za-z_]\w*$/
const split = (text: string, by: string) => {
  const cuts: number[] = []
  scan(text, (c, i) => {
    if (c === by) cuts.push(i)
  })
  return [...cuts, text.length].map((to, k) => text.slice(k ? cuts[k - 1] + 1 : 0, to).trim())
}
// "a, (b, *c)" are the names a, b and c. Something like "cards[0]" isn’t a name.
const targets = (text: string): string[] =>
  split(text, ',').flatMap((t) => {
    const bare = t.replace(/^\*/, '').trim()
    if (/^[([].*[)\]]$/s.test(bare)) return targets(bare.slice(1, -1))
    return name.test(bare) ? [bare] : []
  })
// Which names get a new value here
function given(text: string): string[] {
  const cuts: number[] = []
  let plus = -1
  scan(text, (c, i) => {
    if (c !== '=') return
    const before = text[i - 1],
      after = text[i + 1]
    if (after === '=' || '=!<>:'.includes(before)) {
      // “<<=” and “>>=” change a name, and “<=” compares.
      if (after !== '=' && '<>'.includes(before) && text[i - 2] === before) plus = i - 2
      return
    }
    if ('+-*/%&|^@'.includes(before)) plus = text[i - 2] === before ? i - 2 : i - 1
    else cuts.push(i)
  })
  if (plus >= 0) return targets(text.slice(0, plus))
  // “n: int = 3” has a type behind its name. The colon in “cards[1:3] = …” is something else.
  return cuts.flatMap((to, k) => targets(split(text.slice(k ? cuts[k - 1] + 1 : 0, to), ':')[0]))
}
const pairs = (names: string[]) => names.map((n) => `"${n}", ${n}`).join(', ')
// “return a, b” gives back both, and would be two values for a function.
// A comment at the end would swallow the bracket.
const whole = (text: string) => `(${text.trim()}${text.includes('#') ? '\n' : ''})`
const params = (text: string) =>
  split(text, ',')
    .map((p) => p.replace(/^\*+/, '').split(/[:=]/)[0].trim())
    .filter((p) => name.test(p) && p !== 'self')

export function weave(code: string): { code: string; lines: number[] } {
  const all = pieces(code)
  const out: string[] = [],
    lines: number[] = []
  const put = (text: string, at: number, still = false) =>
    text.split('\n').forEach((row, k) => {
      out.push(row)
      lines.push(still ? at : at + k)
    })
  const scopes: Scope[] = []
  // What to write down as soon as the next block begins
  let fresh: string[] = [],
    enter: { name: string; from: number } | undefined
  const see = (names: string[], pad: string, at: number) => {
    const here = scopes.at(-1)
    if (here && !here.frame) return
    for (const [who, list] of [
      ['_me_', names.filter((n) => !here?.outside.has(n))],
      ['_all_', names.filter((n) => here?.outside.has(n))],
    ] as const)
      if (list.length) put(`${pad}_see_(${who}, ${pairs(list)})`, at, true)
  }
  const one = ({ at, pad, text }: Piece, index: number, same = false) => {
    if (!text || text[0] === '#') return put(pad + text, at)
    while (scopes.length && pad.length <= scopes.at(-1)!.pad) scopes.pop()
    const word = text.match(/^\w+/)?.[0] ?? ''
    const clause = /^(elif|else|except|finally)$/.test(word)
    const quote = /^[rbf]?["']/.test(text) && !/^[^\n]*\)\s*$/.test(text)
    if (enter && !quote) {
      const { name, from } = enter
      // The line of the function itself, and not the one after it
      put(
        `${pad}_me_ = _in_(${[`"${name}"`, ...(fresh.length ? [pairs(fresh)] : [])].join(', ')})`,
        from,
        true,
      )
      enter = undefined
      fresh = []
    } else if (fresh.length && !clause && !quote) {
      see(fresh, pad, at)
      fresh = []
    }
    // A generator stops and goes on in the middle of other things. It has no place in the pile of calls.
    const me = !scopes.length || scopes.at(-1)!.frame ? '_me_' : '0'
    const inClass = scopes.at(-1)?.kind === 'class'
    if (/^(def|class|for|while|if|elif|else|try|except|finally|with)$/.test(word)) {
      const colon = scan(text, (c, i) => c === ':' && text[i + 1] !== '=')
      if (colon < 0) throw Error('A colon is missing')
      const head = text.slice(0, colon),
        rest = text.slice(colon + 1).trim()
      const say = (s: string) => put(pad + s + ':', at)
      if (word === 'def') {
        const open = head.indexOf('('),
          own = head.slice(4, open).trim(),
          args = head.slice(open + 1, head.lastIndexOf(')'))
        // Everything that belongs to it
        let end = index + 1
        while (end < all.length && (!all[end].text || all[end].pad.length > pad.length)) end++
        const body = rest + all.slice(index + 1, end).map((p) => '\n' + p.text)
        const frame = !/\byield\b/.test(body) && !/^__/.test(own)
        const outside = new Set(
          [...body.matchAll(/^\s*global (.+)$/gm)].flatMap((m) => split(m[1], ',')),
        )
        say(head)
        scopes.push({ pad: pad.length, kind: 'def', frame, outside })
        fresh = frame ? params(args) : []
        enter = frame ? { name: own, from: at } : undefined
      } else if (word === 'class') {
        say(head)
        scopes.push({ pad: pad.length, kind: 'class', frame: false, outside: new Set() })
      } else if (word === 'for') {
        const cut = scan(head, (_, i) => /^\sin\s/.test(head.slice(i)))
        if (cut < 0) throw Error('“in” is missing')
        say(`${head.slice(0, cut)} in _for_(${at}, ${me}, ${head.slice(cut + 4)})`)
        fresh = targets(head.slice(4, cut))
      } else if (/^(while|if|elif)$/.test(word))
        say(`${word} _at_(${at}, ${me}) or (${head.slice(word.length)})`)
      else {
        if (word === 'with') put(`${pad}_at_(${at}, ${me})`, at, true)
        say(head)
      }
      // “if x: return” becomes two lines, and counts as one.
      if (rest && rest[0] !== '#') one({ at, pad: pad + '    ', text: rest }, index, true)
      return
    }
    const quiet = inClass || quote || text[0] === '@' || /^(import|from|global|nonlocal)$/.test(word)
    if (!quiet && !same) put(`${pad}_at_(${at}, ${me})`, at, true)
    const back = word === 'return' && me === '_me_' && /^return\b\s*[^\s#]/.test(text)
    put(pad + (back ? `return _out_(_me_, ${whole(text.slice(6))})` : text), at)
    if (!quiet && !/^(return|raise|break|continue|pass|assert|del|print)$/.test(word))
      see([...new Set(given(text))], pad, at + text.split('\n').length - 1)
  }
  all.forEach((p, i) => one(p, i))
  return { code: out.join('\n'), lines }
}
