// Models of what surrounds an agent: tool definitions, MCP messages, the context window and search.

// ---- A tool definition that checks its calls ----
type Json = string | number | boolean | null | Json[] | { [key: string]: Json }
type Shape = { [key: string]: Json }
const kind = (v: unknown) =>
  v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v
const isShape = (v: unknown): v is Shape => kind(v) === 'object'
// The part of JSON Schema that tool definitions use most. The first problem is returned in words.
export function problem(schema: Shape, value: Json, at = ''): string | undefined {
  const type = schema.type as string | undefined,
    is = kind(value),
    name = at || 'the call'
  if (type && type !== is && !(type === 'number' && is === 'integer'))
    return `${name} should be ${type === 'integer' ? 'a whole number' : 'of type ' + type}`
  if (Array.isArray(schema.enum) && !schema.enum.includes(value))
    return `${name} has to be one of ${schema.enum.join(', ')}`
  if (typeof value === 'number') {
    if (typeof schema.minimum === 'number' && value < schema.minimum)
      return `${name} is below ${schema.minimum}`
    if (typeof schema.maximum === 'number' && value > schema.maximum)
      return `${name} is above ${schema.maximum}`
  }
  if (typeof value === 'string') {
    if (typeof schema.maxLength === 'number' && value.length > schema.maxLength)
      return `${name} is longer than ${schema.maxLength}`
    if (typeof schema.pattern === 'string' && !new RegExp(schema.pattern).test(value))
      return `${name} doesn’t match ${schema.pattern}`
  }
  if (isShape(value)) {
    const known = isShape(schema.properties) ? schema.properties : {}
    for (const key of Array.isArray(schema.required) ? schema.required : [])
      if (!(String(key) in value)) return `${key} is missing`
    for (const [key, v] of Object.entries(value)) {
      const inner = known[key]
      if (isShape(inner)) {
        const wrong = problem(inner, v, key)
        if (wrong) return wrong
      } else if (schema.additionalProperties === false) return `${key} isn’t a field of this tool`
    }
  }
}
export type Form = { name: string; schema: Shape; calls: [good: boolean, call: Shape, why: string][] }
export const forms: Record<'room' | 'refund', Form> = {
  room: {
    name: 'book_room',
    schema: {
      type: 'object',
      properties: { room: { type: 'string' }, minutes: { type: 'integer' } },
    },
    calls: [
      [true, { room: 'B', minutes: 30 }, 'a normal request'],
      [true, { room: 'A', minutes: 60 }, 'a full hour'],
      [false, { room: 'B' }, 'how long?'],
      [false, { room: 'the big one', minutes: 30 }, 'there is no such room'],
      [false, { room: 'C', minutes: 6000 }, 'four days in a row'],
      [false, { room: 'A', minutes: 30, force: true }, 'an invented option'],
    ],
  },
  refund: {
    name: 'refund',
    schema: {
      type: 'object',
      properties: { order: { type: 'integer' }, amount: { type: 'number' } },
      required: ['order'],
    },
    calls: [
      [true, { order: 42, amount: 19.5, reason: 'broken' }, 'a cracked mug'],
      [true, { order: 57, amount: 5, reason: 'late' }, 'a late parcel'],
      [false, { order: 42, reason: 'broken' }, 'no amount'],
      [false, { order: 42, amount: -20, reason: 'late' }, 'a refund that takes money'],
      [false, { order: 42, amount: 9000, reason: 'late' }, 'more than any order'],
      [false, { order: 42, amount: 20, reason: 'because I say so' }, 'not a reason you know'],
    ],
  },
}
// Ready-made changes for readers who’d rather press a button than type
export const edits: Record<'room' | 'refund', [name: string, change: (s: Shape) => Shape][]> = {
  room: [
    ['Require both fields', (s) => ({ ...s, required: ['room', 'minutes'] })],
    ['Only rooms A to C', (s) => inside(s, 'room', { type: 'string', enum: ['A', 'B', 'C'] })],
    ['15 to 60 minutes', (s) => inside(s, 'minutes', { type: 'integer', minimum: 15, maximum: 60 })],
    ['No other fields', (s) => ({ ...s, additionalProperties: false })],
  ],
  refund: [
    ['Require the amount', (s) => ({ ...s, required: ['order', 'amount'] })],
    ['From 1 to 200', (s) => inside(s, 'amount', { type: 'number', minimum: 1, maximum: 200 })],
    [
      'Only known reasons',
      (s) => inside(s, 'reason', { type: 'string', enum: ['broken', 'late', 'wrong item'] }),
    ],
    ['No other fields', (s) => ({ ...s, additionalProperties: false })],
  ],
}
const inside = (s: Shape, key: string, value: Shape): Shape => ({
  ...s,
  properties: { ...(isShape(s.properties) ? s.properties : {}), [key]: value },
})
export function read(text: string): { schema?: Shape; error?: string } {
  try {
    const schema = JSON.parse(text)
    return isShape(schema) ? { schema } : { error: 'A definition is an object in curly brackets.' }
  } catch {
    return { error: 'This isn’t valid JSON yet. Look for a missing comma, quote or bracket.' }
  }
}
export function sift(schema: Shape, calls: Form['calls']) {
  return calls.map(([good, call, why]) => {
    let wrong: string | undefined
    try {
      wrong = problem(schema, call)
    } catch {
      wrong = 'the pattern isn’t valid'
    }
    return { good, call, why, wrong }
  })
}

// ---- Messages between an app and an MCP server, as of the 2026-07-28 version ----
export type Wire = { from: 'app' | 'server'; title: string; body: object; bad?: boolean }
export type Mcp = {
  online: boolean
  offers: string[]
  known: { tools: string[]; left: number } | undefined
  allowed: string[]
  wires: Wire[]
  id: number
  asked: boolean
  booked: number
  errors: number
  refused: number
}
export const mcp = (): Mcp => ({
  online: true,
  offers: ['find_room', 'book_room'],
  known: undefined,
  allowed: ['find_room'],
  wires: [],
  id: 0,
  asked: false,
  booked: 0,
  errors: 0,
  refused: 0,
})
export const life = 3
// Every request says which version it speaks. There’s no greeting at the start and no session to lose.
const meta = {
  'io.modelcontextprotocol/protocolVersion': '2026-07-28',
}
function send(m: Mcp, title: string, method: string, params: object, reply: (id: number) => Wire): Mcp {
  const id = m.id + 1
  const ask: Wire = {
    from: 'app',
    title,
    body: { jsonrpc: '2.0', id, method, params: { ...params, _meta: meta } },
  }
  const back = m.online
    ? reply(id)
    : { from: 'server' as const, title: 'No answer', body: { note: 'timed out' }, bad: true }
  return {
    ...m,
    id,
    known: m.known && { ...m.known, left: Math.max(0, m.known.left - 1) },
    errors: m.errors + +!!back.bad,
    wires: [...m.wires, ask, back],
  }
}
const ok = (id: number, title: string, result: object): Wire => ({
  from: 'server',
  title,
  body: { jsonrpc: '2.0', id, result: { resultType: 'complete', ...result } },
})
const about: Record<string, string> = {
  find_room: 'Lists free rooms. Changes nothing.',
  book_room: 'Books a room for everyone to see.',
  delete_room: 'Removes a room for good.',
}
export function listTools(m: Mcp): Mcp {
  const next = send(m, 'Which tools do you have?', 'tools/list', {}, (id) =>
    ok(id, 'These ' + m.offers.length, {
      tools: m.offers.map((name) => ({ name, description: about[name] })),
      ttlMs: life * 60000,
      cacheScope: 'private',
    }),
  )
  return m.online ? { ...next, known: { tools: [...m.offers], left: life } } : next
}
export function callTool(m: Mcp, name: string, minutes: number, answered = false): Mcp {
  // The app checks its own list first. A refused call never leaves the house.
  if (!m.allowed.includes(name))
    return {
      ...m,
      refused: m.refused + 1,
      wires: [
        ...m.wires,
        {
          from: 'app',
          title: 'Stopped inside the app',
          body: { note: name + ' isn’t on the list of allowed tools. Nothing was sent.' },
          bad: true,
        },
      ],
    }
  const needsYes = name === 'book_room' && !answered
  const params = {
    name,
    arguments: name === 'find_room' ? { minutes } : { room: 'B', minutes },
    ...(answered && { inputResponses: { confirm: { action: 'accept' } } }),
  }
  const title = answered ? 'Same call, with your yes' : 'Please run ' + name
  const next = send(m, title, 'tools/call', params, (id) => {
    if (!m.offers.includes(name))
      return {
        from: 'server',
        title: 'There’s no such tool',
        body: { jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown tool: ' + name } },
        bad: true,
      }
    if (minutes > 60)
      return {
        ...ok(id, 'That didn’t work', {
          content: [{ type: 'text', text: 'minutes must be 60 or less' }],
          isError: true,
        }),
        bad: true,
      }
    if (needsYes)
      return ok(id, 'I need a yes first', {
        resultType: 'input_required',
        inputRequests: { confirm: { method: 'elicitation/create', message: 'Book room B?' } },
      })
    return ok(id, 'Done', {
      content: [{ type: 'text', text: name === 'find_room' ? 'Room B is free' : 'Room B is booked' }],
    })
  })
  const worked = m.online && m.offers.includes(name) && minutes <= 60
  return {
    ...next,
    asked: worked && needsYes,
    booked: m.booked + +(worked && name === 'book_room' && answered),
  }
}
export const fresh = (m: Mcp) =>
  !!m.known && m.known.left > 0 && m.known.tools.join() === m.offers.join()

// ---- A long run in a limited window ----
export type Part = {
  kind: 'rules' | 'user' | 'tool' | 'reply' | 'summary' | 'notes'
  size: number
  turn: number
  fact?: string
}
export type Keep = 'all' | 'trim' | 'sum'
const story: { user?: [number, string?]; tool: [number, string?] }[] = [
  { user: [300, 'an aisle seat'], tool: [1500] },
  { tool: [2100] },
  { tool: [1700, 'flight at 7:40'] },
  { user: [200, 'no nuts'], tool: [1900] },
  { tool: [2300] },
  { tool: [1600, 'hotel code K7'] },
  { tool: [2200] },
  { user: [200, 'at most $400'], tool: [1800] },
  { tool: [2400] },
  { tool: [1500] },
  { tool: [2000] },
  { tool: [1900] },
]
export const turns = story.length
export const facts = story.flatMap((s) => [s.user?.[1], s.tool[1]]).filter((f): f is string => !!f)
export type Window = {
  turn: number
  parts: Part[]
  sent: number
  peak: number
  over: boolean
  folds: number
}
export const emptyWindow = (): Window => ({
  turn: 0,
  parts: [{ kind: 'rules', size: 800, turn: 0 }],
  sent: 0,
  peak: 800,
  over: false,
  folds: 0,
})
export const total = (parts: Part[]) => parts.reduce((s, p) => s + p.size, 0)
export function grow(w: Window, limit: number, keep: Keep, notes: boolean): Window {
  if (w.turn >= turns || w.over) return w
  const { user, tool } = story[w.turn],
    turn = w.turn + 1
  let parts = [...w.parts],
    { folds } = w
  if (user) parts.push({ kind: 'user', size: user[0], turn, fact: user[1] })
  parts.push({ kind: 'tool', size: tool[0], turn, fact: tool[1] })
  parts.push({ kind: 'reply', size: 150, turn })
  // A notes file is short, and it’s loaded again on every turn.
  if (notes) {
    const written = story.slice(0, turn).flatMap((s) => [s.user?.[1], s.tool[1]])
    const lines = written.filter((f) => f)
    parts = parts.filter((p) => p.kind !== 'notes')
    if (lines.length)
      parts.splice(1, 0, { kind: 'notes', size: 40 * lines.length, turn: 0, fact: lines.join('|') })
  }
  // Old tool results become a single line that says they were there.
  if (keep === 'trim')
    parts = parts.map((p) =>
      p.kind === 'tool' && p.turn <= turn - 3 ? { ...p, size: 30, fact: undefined } : p,
    )
  // A summary keeps what people asked for. Details from tool results tend to get lost.
  if (keep === 'sum' && total(parts) > 0.75 * limit) {
    const old = parts.filter((p) => p.turn && p.turn <= turn - 2)
    const said = old.filter((p) => p.kind !== 'tool').flatMap((p) => (p.fact ? [p.fact] : []))
    parts = parts.filter((p) => !old.includes(p))
    const place = parts.findIndex((p) => p.turn > 0)
    parts.splice(place < 0 ? parts.length : place, 0, {
      kind: 'summary',
      size: 500,
      turn: 1,
      fact: said.join('|'),
    })
    folds++
  }
  const size = total(parts)
  return {
    turn,
    parts,
    sent: w.sent + size,
    peak: Math.max(w.peak, size),
    over: size > limit,
    folds,
  }
}
export const remembers = (w: Window) => {
  const text = w.parts.map((p) => p.fact ?? '').join('|')
  return facts.filter((f) => text.includes(f))
}
export const heard = (w: Window) =>
  story
    .slice(0, w.turn)
    .flatMap((s) => [s.user?.[1], s.tool[1]])
    .filter((f): f is string => !!f)

// ---- Search by words, by meaning, or both ----
export type Doc = { id: string; text: string; closed?: boolean }
export const docs: Doc[] = [
  { id: 'Returns', text: 'You can send an item back within 30 days and get your money back' },
  { id: 'Damage', text: 'If a parcel arrives broken take a photo and we send a new one' },
  { id: 'E-417', text: 'Error E-417 means the card reader lost its connection' },
  { id: 'E-471', text: 'Error E-471 means the printer is out of paper' },
  { id: 'Shipping', text: 'Delivery takes 3 days and express delivery takes 1 day' },
  { id: 'Password', text: 'Reset your password with the link on the login page' },
  { id: 'Invoice', text: 'Invoices are in your account under orders' },
  { id: 'Lind’s file', text: 'Mira Lind asked for her money back twice and is angry', closed: true },
  { id: 'Salaries', text: 'The money for salaries goes out on the last day of the month', closed: true },
]
export const words = (s: string) => s.toLowerCase().match(/[a-z]+-\d+|[a-z0-9]+/g) ?? []
const plain = new Set(
  'a an and are can do does for get goes how i if in is it its my of on or our out s t the to up we what when where with within you your'.split(
    ' ',
  ),
)
const useful = (s: string) => words(s).filter((w) => !plain.has(w))
// Which ideas a word belongs to. A real system learns this from a lot of text. This one is written by
// hand, for a handful of words.
const ideas: Record<string, string> = {
  return: 'send back item refund refunds return returns money returned',
  damage: 'broken damaged cracked shattered smashed photo new arrives',
  travel: 'parcel package delivery shipping arrive arrives late days express day',
  access: 'password login sign account locked reset link page enter',
  paper: 'invoice invoices bill receipt account orders printer',
  fault: 'error problem fails failing means connection reader printer lost',
  staff: 'salaries month paid money',
}
const themes = Object.keys(ideas)
const lookup = Object.fromEntries(themes.map((k) => [k, new Set(ideas[k].split(' '))]))
export const vector = (s: string) => themes.map((k) => useful(s).filter((w) => lookup[k].has(w)).length)
export const cosine = (a: number[], b: number[]) => {
  const dot = a.reduce((s, x, i) => s + x * b[i], 0),
    len = Math.hypot(...a) * Math.hypot(...b)
  return len ? dot / len : 0
}
// BM25: rare words count for more, and long texts for a little less.
export function bm25(query: string, all: Doc[]) {
  const texts = all.map((d) => useful(d.id + ' ' + d.text)),
    mean = texts.reduce((s, t) => s + t.length, 0) / texts.length
  return texts.map((t) =>
    [...new Set(useful(query))].reduce((sum, w) => {
      const n = texts.filter((x) => x.includes(w)).length,
        f = t.filter((x) => x === w).length
      if (!f) return sum
      const rare = Math.log(1 + (all.length - n + 0.5) / (n + 0.5))
      return sum + (rare * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * t.length) / mean))
    }, 0),
  )
}
export type Look = 'words' | 'meaning' | 'both'
export type Found = { doc: Doc; score: number; words: number; meaning: number }
export function find(query: string, how: Look, guard: boolean): Found[] {
  const all = guard ? docs.filter((d) => !d.closed) : docs,
    w = bm25(query, all),
    q = vector(query),
    m = all.map((d) => cosine(q, vector(d.id + ' ' + d.text)))
  const place = (list: number[], i: number) =>
    list[i] > 0 ? 1 / (10 + list.filter((x) => x > list[i]).length) : 0
  return all
    .map((doc, i) => ({
      doc,
      words: w[i],
      meaning: m[i],
      // Two rankings are joined by place, because their scores can’t be compared.
      score: how === 'words' ? w[i] : how === 'meaning' ? m[i] : place(w, i) + place(m, i),
    }))
    .filter((f) => f.score > 0.0001)
    .sort((a, b) => b.score - a.score || b.words - a.words)
}
