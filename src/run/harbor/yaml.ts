// A small YAML reader for manifests and compose files: maps, lists, text blocks, quotes and comments.
// Its messages are the ones that kubectl shows, which counts from 0 for some of them.
export type Yaml = string | number | boolean | null | Yaml[] | { [key: string]: Yaml }
export type Dict = { [key: string]: Yaml }
export class YamlError extends Error {
  line: number
  // kubectl names the line before the wrong one for some mistakes. This is the wrong one.
  real: number
  constructor(line: number, text: string, real = line) {
    super(`yaml: line ${line}: ${text}`)
    this.line = line
    this.real = real
  }
}
// Where the keys and values of a map or list stand, as line and column, for messages that point at them
export type Spot = [line: number, col: number]
export type Spots = Map<object, Map<string | number, { key: Spot; value: Spot }>>
type Line = { no: number; pad: number; text: string; raw: string }

export const scalar = (s: string): Yaml => {
  if (/^(~|null|Null|NULL|)$/.test(s)) return null
  if (/^(true|True|TRUE)$/.test(s)) return true
  if (/^(false|False|FALSE)$/.test(s)) return false
  if (/^[-+]?(0|[1-9]\d*)$/.test(s) || /^[-+]?\d*\.\d+(e[-+]?\d+)?$/i.test(s)) return Number(s)
  return s
}
// Cuts off a comment, but not a # inside quotes
const bare = (s: string) => {
  let quote = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (quote) {
      if (c === '\\' && quote === '"') i++
      else if (c === quote) quote = ''
    } else if ((c === '"' || c === "'") && (!i || /[\s:[{,-]/.test(s[i - 1]))) quote = c
    else if (c === '#' && (!i || /\s/.test(s[i - 1]))) return s.slice(0, i).trimEnd()
  }
  return s.trimEnd()
}
// Values in one line: ["a", "b"], { app: web } and quoted text
type Mark = (of: object, name: string | number, key: Spot, value: Spot) => void
function flow(s: string, no: number, col = 1, mark?: Mark): Yaml {
  let i = 0
  const space = () => {
    while (/\s/.test(s[i] ?? '')) i++
  }
  const value = (ends: string): Yaml => {
    space()
    const c = s[i]
    if (c === '[') {
      const list: Yaml[] = []
      for (i++, space(); s[i] !== ']'; space()) {
        if (i >= s.length) throw new YamlError(no, "did not find expected ',' or ']'")
        mark?.(list, list.length, [no, col + i], [no, col + i])
        list.push(value(',]'))
        space()
        if (s[i] === ',') i++
      }
      i++
      return list
    }
    if (c === '{') {
      const map: Dict = {}
      for (i++, space(); s[i] !== '}'; space()) {
        if (i >= s.length) throw new YamlError(no, "did not find expected ',' or '}'")
        const from: Spot = [no, col + i],
          key = String(value(':,}'))
        space()
        if (s[i] === ':') i++
        space()
        mark?.(map, key, from, [no, col + i])
        map[key] = value(',}')
        space()
        if (s[i] === ',') i++
      }
      i++
      return map
    }
    if (c === '"' || c === "'") {
      let text = ''
      for (i++; s[i] !== c || (c === "'" && s[i + 1] === "'"); i++) {
        if (i >= s.length) throw new YamlError(no, 'found unexpected end of stream')
        if (c === "'" && s[i] === "'") i++
        else if (c === '"' && s[i] === '\\') {
          i++
          text += { n: '\n', t: '\t' }[s[i]] ?? s[i]
          continue
        }
        text += s[i]
      }
      i++
      return text
    }
    const from = i
    while (i < s.length && !ends.includes(s[i])) i++
    return scalar(s.slice(from, i).trim())
  }
  const v = value('')
  space()
  if (i < s.length) throw new YamlError(no, 'did not find expected key')
  return v
}
// The colon that ends a key. Colons inside quotes and in addresses such as nginx:1 don't.
const colon = (s: string) => {
  const m = s.match(/^("(?:[^"\\]|\\.)*"|'[^']*'|[^\s"'[{&*!|>%@`#-][^#]*?|-[^\s#][^#]*?)\s*:(?=\s|$)/)
  return m ? { key: m[1].replace(/^(["'])(.*)\1$/, '$2'), rest: s.slice(m[0].length).trim() } : undefined
}

function one(all: Line[], spots?: Spots): Yaml {
  let at = 0
  const mark: Mark = (of, name, key, value) => {
    if (!spots) return
    if (!spots.has(of)) spots.set(of, new Map())
    spots.get(of)!.set(name, { key, value })
  }
  // Where the value of a key begins: behind it, or on the next line
  const start = (l: Line, rest: string): Spot =>
    rest || !lines[at]
      ? [l.no, l.raw.replace(/\s+$/, '').lastIndexOf(rest) + 1 || l.pad + 1]
      : [lines[at].no, lines[at].pad + 1]
  const lines = all.filter((l) => l.text)
  const block = (l: Line, style: string, pad: number) => {
    // A | keeps the lines, a > folds them into one.
    const from = all.indexOf(l) + 1,
      rows: string[] = []
    let inner = -1
    for (const x of all.slice(from)) {
      const depth = x.raw.search(/\S/)
      if (depth >= 0 && depth <= pad) break
      if (inner < 0 && depth >= 0) inner = depth
      rows.push(x.raw.slice(Math.max(0, inner)))
    }
    while (rows.length && !rows.at(-1)!.trim()) rows.pop()
    while (at < lines.length && lines[at].no <= l.no + rows.length) at++
    const text = style[0] === '>' ? rows.join(' ') : rows.join('\n')
    return text + (style.includes('-') || !text ? '' : '\n')
  }
  const after = (l: Line, rest: string, pad: number): Yaml => {
    if (/^[|>][-+]?$/.test(rest)) return block(l, rest, pad)
    if (rest) {
      if (/^[^"'[{].*:\s/.test(rest) || /^[^"'[{].*:$/.test(rest))
        throw new YamlError(l.no, 'mapping values are not allowed in this context')
      return flow(rest, l.no, start(l, rest)[1], mark)
    }
    const next = lines[at]
    // A list may start right below its key, without more spaces.
    if (next && (next.pad > pad || (next.pad === pad && /^-(\s|$)/.test(next.text))))
      return node(next.pad)
    return null
  }
  const node = (pad: number): Yaml => {
    const first = lines[at]
    if (/^-(\s|$)/.test(first.text)) {
      const list: Yaml[] = []
      while (at < lines.length && lines[at].pad === pad && /^-(\s|$)/.test(lines[at].text)) {
        const l = lines[at],
          rest = l.text.slice(1).trimStart(),
          col = pad + l.text.length - rest.length + 1
        mark(list, list.length, [l.no, col], [l.no, col])
        if (!rest) {
          at++
          const next = lines[at]
          list.push(next && next.pad > pad ? node(next.pad) : null)
        } else if (colon(rest) || /^-\s/.test(rest)) {
          // "- name: web" opens a map whose keys stand below "name".
          l.pad = pad + l.text.length - rest.length
          l.text = rest
          list.push(node(l.pad))
        } else {
          at++
          list.push(after(l, rest, pad))
        }
      }
      if (at < lines.length && lines[at].pad > pad)
        throw new YamlError(lines[at].no - 1, "did not find expected '-' indicator", lines[at].no)
      return list
    }
    if (!colon(first.text)) {
      at++
      return flow(first.text, first.no)
    }
    const map: Dict = {}
    while (at < lines.length && lines[at].pad === pad && !/^-(\s|$)/.test(lines[at].text)) {
      const l = lines[at],
        c = colon(l.text)
      if (!c) throw new YamlError(l.no, "could not find expected ':'")
      if (c.key in map) throw new YamlError(l.no, `key "${c.key}" already set in map`)
      at++
      mark(map, c.key, [l.no, pad + 1], start(l, c.rest))
      map[c.key] = after(l, c.rest, pad)
    }
    if (at < lines.length && lines[at].pad > pad)
      throw new YamlError(lines[at].no - 1, 'did not find expected key', lines[at].no)
    return map
  }
  if (!lines.length) return null
  const v = node(lines[0].pad)
  if (at < lines.length) throw new YamlError(lines[at].no - 1, 'did not find expected key', lines[at].no)
  return v
}
// One value for each document. They're separated by ---.
export function parseYaml(text: string, spots?: Spots): Yaml[] {
  const parts: Line[][] = [[]]
  text.split('\n').forEach((raw, i) => {
    if (/^---(\s|$)/.test(raw)) return void parts.push([])
    const tab = raw.match(/^ *\t/)
    if (tab && raw.trim()) throw new YamlError(i + 1, 'found a tab character that violates indentation')
    parts.at(-1)!.push({ no: i + 1, pad: Math.max(0, raw.search(/\S/)), text: bare(raw.trim()), raw })
  })
  return parts.map((p) => one(p, spots)).filter((v) => v !== null)
}

const plain = (v: Yaml) => {
  if (typeof v !== 'string') return String(v)
  if (v === '') return '""'
  return typeof scalar(v) !== 'string' || /^[\s"'[{&*!|>%@`#-]|: |:$| #|^\s|\s$/.test(v)
    ? JSON.stringify(v)
    : v
}
// Writes a value the way `kubectl get -o yaml` does, with sorted keys
export function toYaml(v: Yaml, pad = ''): string {
  if (Array.isArray(v))
    return v.length
      ? v
          .map((x) => {
            const inner = toYaml(x, pad + '  ')
            return typeof x === 'object' && x && Object.keys(x).length
              ? pad + '- ' + inner.trimStart()
              : pad + '- ' + plain(x as Yaml) + '\n'
          })
          .join('')
      : pad + '[]\n'
  if (v && typeof v === 'object')
    return Object.keys(v)
      .sort()
      .filter((k) => v[k] !== undefined)
      .map((k) => {
        const x = v[k]
        if (x && typeof x === 'object') {
          if (!Object.keys(x).length) return `${pad}${k}: ${Array.isArray(x) ? '[]' : '{}'}\n`
          return `${pad}${k}:\n` + toYaml(x, Array.isArray(x) ? pad : pad + '  ')
        }
        if (typeof x === 'string' && x.includes('\n'))
          return `${pad}${k}: |\n${x
            .trimEnd()
            .split('\n')
            .map((l) => pad + '  ' + l)
            .join('\n')}\n`
        return `${pad}${k}: ${plain(x)}\n`
      })
      .join('')
  return pad + plain(v) + '\n'
}
