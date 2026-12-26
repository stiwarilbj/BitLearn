// The calculations behind the fourth unit of Web Applications: talking to the server

// ——— Old apps never die
export const firstAnswer = '{\n  "title": "Dinner on Saturday",\n  "guests": 3\n}'
export const three = ['Noor', 'Ben', 'Mina']
type Loose = Record<string, unknown>
// One field on each line, and short lists on a single one
export const pretty = (d: Loose) =>
  '{\n' +
  Object.entries(d)
    .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v).replaceAll('","', '", "')}`)
    .join(',\n') +
  '\n}'
// These lines are really carried out, with whatever stands in the answer.
export const apps = [
  {
    name: 'Last year’s app',
    share: 0.08,
    reads: 'title, guests',
    lines: (d: Loose) => [String(d.title), d.guests + ' guests'],
    fine: (d: Loose) => /Saturday/.test(String(d.title)) && d.guests === 3,
  },
  {
    name: 'The spring app',
    share: 0.21,
    reads: 'title, guests',
    lines: (d: Loose) => [String(d.title), 8 - (d.guests as number) + ' seats free'],
    fine: (d: Loose) => /Saturday/.test(String(d.title)) && 8 - (d.guests as number) === 5,
  },
  {
    name: 'Today’s app',
    share: 0.71,
    reads: 'day, names',
    lines: (d: Loose) => [
      String(d.day),
      Array.isArray(d.names) ? d.names.join(' · ') : 'names is ' + typeof d.names,
    ],
    fine: (d: Loose) =>
      d.day === 'Saturday' && Array.isArray(d.names) && d.names.join() === three.join(),
  },
] as const
export function everyone(text: string, months: number) {
  let data: Loose | undefined
  try {
    const d: unknown = JSON.parse(text)
    if (d && typeof d === 'object' && !Array.isArray(d)) data = d as Loose
  } catch {
    // The text isn't finished yet.
  }
  const fade = Math.exp(-months / 6),
    old = apps[0].share + apps[1].share
  const list = apps.map((a, i) => ({
    name: a.name,
    reads: a.reads,
    // Old apps fade away, and never quite disappear.
    people: Math.round(10000 * (i < 2 ? a.share * fade : 1 - old * fade)),
    lines: data ? a.lines(data) : ['An error', 'The answer can’t be read'],
    ok: !!data && a.fine(data),
  }))
  return { data, list, broken: list.reduce((n, a) => n + (a.ok ? 0 : a.people), 0) }
}

// ——— One tray, not ten trips
export const fields = [
  { key: 'dish', name: 'Name of the dish', kb: 0.03, need: true },
  { key: 'photo', name: 'Address of a small photo', kb: 0.1, need: true },
  { key: 'cook', name: 'Name of the cook', kb: 0.03, need: true },
  { key: 'home', name: 'Home address and phone of the cook', kb: 0.2, need: false },
  { key: 'recipe', name: 'The whole recipe', kb: 6, need: false },
  { key: 'talk', name: 'All comments', kb: 9, need: false },
] as const
export type FieldKey = (typeof fields)[number]['key']
export type Errand = 'each' | 'together' | 'once'
export function tray(on: readonly FieldKey[], how: Errand, rtt: number) {
  const kb = 0.3 + 10 * fields.reduce((n, f) => n + (on.includes(f.key) ? f.kb : 0), 0),
    // About 200 kB arrive in a second.
    load = kb * 5,
    spans =
      how === 'once'
        ? [{ from: 0, to: rtt + load, say: 'everything' }]
        : Array.from({ length: 11 }, (_, i) => {
            const part = load / 11
            if (!i) return { from: 0, to: rtt + part, say: 'list' }
            const from = how === 'each' ? i * (rtt + part) : rtt + part
            return { from, to: from + rtt + (how === 'each' ? part : part * 10), say: 'dish ' + i }
          })
  return {
    kb,
    spans,
    trips: spans.length,
    rounds: how === 'each' ? 11 : how === 'together' ? 2 : 1,
    time: Math.max(...spans.map((s) => s.to)),
    missing: fields.filter((f) => f.need && !on.includes(f.key)).length,
    extra: fields.filter((f) => !f.need && on.includes(f.key)).length,
  }
}

// ——— Page by page
export type Paging = 'number' | 'after'
export type Feed = { all: number[]; pages: number[][]; written: number }
export const feed = (): Feed => ({
  all: Array.from({ length: 14 }, (_, i) => 14 - i),
  pages: [],
  written: 0,
})
const per = 4
export function turn(f: Feed, how: Paging): Feed {
  const last = f.pages.at(-1)?.at(-1),
    page =
      how === 'number' || last === undefined
        ? f.all.slice(f.pages.length * per, (f.pages.length + 1) * per)
        : f.all.filter((id) => id < last).slice(0, per)
  return page.length ? { ...f, pages: [...f.pages, page] } : f
}
export const writes = (f: Feed): Feed => ({
  ...f,
  all: [Math.max(...f.all) + 1, ...f.all],
  written: f.written + +!!f.pages.length,
})
export const removes = (f: Feed): Feed => ({ ...f, all: f.all.slice(1) })
export function readSoFar(f: Feed) {
  const read = f.pages.flat(),
    seen = new Set<number>()
  let repeated = 0
  for (const id of read) {
    if (seen.has(id)) repeated++
    seen.add(id)
  }
  const top = read[0] ?? 0,
    low = Math.min(...read, 99),
    skipped = f.all.filter((id) => id < top && id > low && !seen.has(id))
  return { repeated, skipped }
}

// ——— The slow answer comes last
export const questions = [
  { text: 'so', at: 0 },
  { text: 'sou', at: 250 },
  { text: 'soup', at: 500 },
] as const
export type Listening = 'any' | 'current' | 'cancel'
export function answers(takes: readonly number[], how: Listening) {
  const list = questions.map((q, i) => {
      const due = q.at + takes[i],
        next = questions[i + 1]?.at ?? Infinity,
        cut = how === 'cancel' && next < due
      return { ...q, due: cut ? next : due, cut }
    }),
    come = list.filter((a) => !a.cut).sort((a, b) => a.due - b.due),
    asked = (t: number) => questions.filter((q) => q.at <= t).at(-1)!.text,
    shown: { from: number; text: string }[] = []
  for (const a of come)
    if (how === 'any' || a.text === asked(a.due)) shown.push({ from: a.due, text: a.text })
  const byDue = questions.map((q, i) => q.at + takes[i])
  return {
    list,
    shown,
    end: Math.max(...byDue) + 200,
    final: shown.at(-1)?.text ?? '',
    // The answer to an older question arrives after a newer one.
    scrambled: byDue[0] > byDue[2] || byDue[1] > byDue[2],
    // Answers that come in when somebody has long been asking for something else
    vain: list.filter((a, i) => !a.cut && a.due > (questions[i + 1]?.at ?? Infinity)).length,
  }
}

// ——— Yesterday's milk
const hour = (h: number, m = 0) => h + m / 60 - 8
export const opens = [
  '8:00',
  '8:02',
  '8:30',
  '9:15',
  '12:00',
  '12:01',
  '12:40',
  '15:00',
  '18:00',
  '18:05',
  '19:30',
].map((t) => hour(+t.split(':')[0], +t.split(':')[1]))
export const news = [
  { at: hour(8, 20), say: 'Theo joins' },
  { at: hour(11, 50), say: 'Ada joins' },
  { at: hour(15, 30), say: 'Ben cancels' },
  { at: hour(18, 1), say: 'You add a pie', own: true },
  { at: hour(19), say: 'It starts at nine' },
]
export const freshness = [0, 1, 5, 30, 120, 600]
export type After = 'wait' | 'show'
export function day(fresh: number, after: After, own: boolean) {
  const truth = (t: number) => news.filter((n) => n.at <= t).length
  let note: { at: number; is: number } | undefined,
    asked = 0
  const views = opens.map((t) => {
    // The own change is known at once, if the page asks again after it.
    const mine = news.find((n) => n.own)!
    if (own && note && note.at < mine.at && t >= mine.at) {
      note = { at: mine.at, is: truth(mine.at) }
      asked++
    }
    const real = truth(t),
      age = note ? (t - note.at) * 60 : Infinity
    if (note && age <= fresh + 1e-6)
      return { t, how: note.is === real ? ('good' as const) : ('old' as const) }
    asked++
    const was = note
    note = { at: t, is: real }
    if (!was || after === 'wait') return { t, how: 'wait' as const }
    const lost = t > mine.at && was.at < mine.at
    return { t, how: was.is === real ? ('good' as const) : lost ? ('old' as const) : ('brief' as const) }
  })
  const count = (how: string) => views.filter((v) => v.how === how).length
  return { views, asked, waits: count('wait'), stale: count('old'), brief: count('brief') }
}

// ——— Two people, one dish
export type Saving = 'last' | 'check' | 'merge'
export const recipe = ['1 pumpkin', '2 onions', '1 liter of water', 'salt']
export type Copy = { text: string; base: string; version: number; refused?: boolean }
export type Kitchen = { text: string; version: number; noor: Copy; ben: Copy; saves: number }
export const kitchen = (): Kitchen => {
  const text = recipe.join('\n'),
    copy = { text, base: text, version: 3 }
  return { text, version: 3, noor: copy, ben: copy, saves: 0 }
}
const linesOf = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
// Three texts: the one both started from, mine and theirs. A line that only one has changed is easy.
export function blend(base: string, mine: string, theirs: string) {
  const [b, m, t] = [base, mine, theirs].map(linesOf),
    out: string[] = []
  let clash = 0
  for (let i = 0; i < b.length; i++) {
    if (m[i] === t[i] || t[i] === b[i]) out.push(m[i])
    else if (m[i] === b[i]) out.push(t[i])
    else {
      clash++
      out.push(`${m[i]} or ${t[i]}?`)
    }
  }
  const more = [...t.slice(b.length), ...m.slice(b.length)]
  return { text: [...out.filter(Boolean), ...new Set(more)].join('\n'), clash }
}
export function save(k: Kitchen, who: 'noor' | 'ben', how: Saving): Kitchen {
  const copy = k[who]
  if (how === 'check' && copy.version !== k.version) return { ...k, [who]: { ...copy, refused: true } }
  const text =
      how === 'merge' && copy.version !== k.version
        ? blend(copy.base, copy.text, k.text).text
        : copy.text,
    version = k.version + 1
  return { ...k, text, version, saves: k.saves + 1, [who]: { text, base: text, version } }
}
export const reconcile = (k: Kitchen, who: 'noor' | 'ben'): Kitchen => ({
  ...k,
  [who]: { text: blend(k[who].base, k[who].text, k.text).text, base: k.text, version: k.version },
})
// Which lines did somebody write that weren't in the recipe at first?
export const wrote = (text: string) => linesOf(text).filter((l) => !recipe.includes(l))

// ——— The potluck goes live
export const crew = ['Noor', 'Ben', 'Mina', 'Theo', 'Ada'] as const
export const tools = [
  { key: 'queue', name: 'Without a signal, keep the action on the phone and send it later' },
  { key: 'number', name: 'Give each action a number, and the server counts it only once' },
  { key: 'live', name: 'The server tells all open phones about every change' },
  { key: 'catchup', name: 'After a gap, a phone asks for the whole list once' },
  { key: 'poll', name: 'Every phone asks once a second' },
  { key: 'lock', name: 'Only one person at a time may open the list' },
] as const
export type Tool = (typeof tools)[number]['key']
export type Scene = { say: string; server: string[]; phones: string[][]; off: boolean[]; asked: number }
export function goLive(on: readonly Tool[]): Scene[] {
  const has = (t: Tool) => on.includes(t)
  let server = ['soup']
  const phones = crew.map(() => ['soup']),
    off = crew.map(() => false),
    waiting: string[] = [],
    list: Scene[] = []
  let asked = 5
  const note = (say: string) =>
    list.push({ say, server: [...server], phones: phones.map((p) => [...p]), off: [...off], asked })
  const spread = () => {
    if (has('live') || has('poll')) crew.forEach((_, i) => !off[i] && (phones[i] = [...server]))
    if (has('live')) asked += off.filter((x) => !x).length
    if (has('poll')) asked += 5 * 600
  }
  const add = (who: number, dish: string) => {
    server = [...server, dish]
    asked++
    if (!phones[who].includes(dish)) phones[who] = [...phones[who], dish]
    spread()
  }
  const back = (who: number) => {
    off[who] = false
    if (has('catchup') || has('poll')) {
      phones[who] = [...server]
      asked++
    }
  }
  note('Seven o’clock. Five phones are open, and all of them show the soup.')
  if (has('lock')) {
    note(
      'Noor has opened the list first. The other four read: “Please wait.” Noor goes to take a shower.',
    )
    note('It’s eight o’clock. The list says: soup.')
    return list
  }
  off[1] = true
  note('Ben’s train drives into a tunnel.')
  phones[1] = [...phones[1], 'bread']
  if (has('queue')) waiting.push('bread')
  note(
    has('queue')
      ? 'Ben adds bread. The phone keeps it for later.'
      : 'Ben adds bread. The message goes nowhere, and nobody says so.',
  )
  add(2, 'pie')
  note('Mina adds a pie. It arrives, but the answer gets lost.')
  if (!has('number')) {
    server = [...server, 'pie']
    spread()
  }
  asked++
  note(
    has('number')
      ? 'Mina’s phone tries again. The server knows this number and just says yes.'
      : 'Mina’s phone tries again, and the server adds a second pie.',
  )
  off[4] = true
  note('Ada puts the phone away. Its screen goes dark.')
  add(3, 'salad')
  note('Theo adds a salad.')
  back(1)
  for (const dish of waiting) add(1, dish)
  if (has('catchup')) phones[1] = [...server]
  note(
    has('queue') ? 'Ben is out of the tunnel. The phone sends the bread.' : 'Ben is out of the tunnel.',
  )
  back(4)
  note('Eight o’clock. Ada looks at the phone.')
  return list
}
export const wanted = ['bread', 'pie', 'salad', 'soup']
export const agrees = (dishes: readonly string[]) => [...dishes].sort().join() === wanted.join()
