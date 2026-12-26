// The calculations behind the second unit of Web Applications: the page listens

// ——— One thing at a time
export const kinds = [
  ['now', 'right away'],
  ['promise', 'as a promise'],
  ['soon', 'timer, 0 ms'],
  ['later', 'timer, 100 ms'],
] as const
export type Kind = (typeof kinds)[number][0]
export type Moment = {
  say: string
  out: string
  promises: string
  timers: string
  line: number
  who: 'program' | 'promises' | 'picture' | 'timers' | 'done'
}
const letters = 'ABCDEF'
export function unfold(program: readonly Kind[]): Moment[] {
  let out = '',
    promises = '',
    timers: { at: number; letter: string }[] = []
  const list: Moment[] = [],
    note = (who: Moment['who'], say: string, line = -1) =>
      list.push({ who, say, line, out, promises, timers: timers.map((t) => t.letter).join('') })
  note('program', 'The program is about to start.')
  program.forEach((kind, i) => {
    const x = letters[i]
    if (kind === 'now') out += x
    if (kind === 'promise') promises += x
    if (kind === 'soon' || kind === 'later') {
      timers.push({ at: kind === 'soon' ? 0 : 100, letter: x })
      timers.sort((a, b) => a.at - b.at)
    }
    note(
      'program',
      kind === 'now'
        ? `Line ${i + 1} says ${x} on the spot.`
        : `Line ${i + 1} only leaves a note: ${x}, ${kind === 'promise' ? 'right after this program' : 'when the timer is up'}.`,
      i,
    )
  })
  while (promises) {
    out += promises[0]
    promises = promises.slice(1)
    note('promises', `The program is over, so the promises come first: ${out.at(-1)}.`)
  }
  note('picture', 'Nothing urgent is left. Now there’s time to draw a picture.')
  while (timers.length) {
    out += timers[0].letter
    timers = timers.slice(1)
    note('timers', `A timer is up: ${out.at(-1)}.`)
  }
  note('done', `That’s all: ${[...out].join(' ')}.`)
  return list
}

// ——— A click travels
export const nestBoxes = [
  { key: 'page', name: 'Page' },
  { key: 'list', name: 'List' },
  { key: 'card', name: 'Dish' },
  { key: 'trash', name: 'Trash' },
] as const
export type Spot = (typeof nestBoxes)[number]['key']
export function travel(o: { target: Spot; stop: boolean; look: boolean }) {
  const last = nestBoxes.findIndex((b) => b.key === o.target),
    path = nestBoxes.slice(0, last + 1).map((b) => b.name),
    log: { at: string; say: string; hue: 'good' | 'bad' | 'dim' | 'warm' }[] = []
  let deleted = false,
    opened = false,
    closed = false,
    heard = last
  for (let i = last; i >= 0; i--) {
    const box = nestBoxes[i].key
    heard = i
    if (box === 'trash') {
      deleted = true
      log.push({ at: 'Trash', say: 'throws the dish away', hue: 'good' })
      if (o.stop) {
        log.push({ at: 'Trash', say: 'says “stop here”, and the click ends', hue: 'warm' })
        break
      }
    } else if (box === 'card') {
      if (o.look && o.target === 'trash')
        log.push({ at: 'Dish', say: 'sees that a button was hit, and stays out of it', hue: 'good' })
      else {
        opened = true
        log.push({
          at: 'Dish',
          say: 'opens the recipe',
          hue: o.target === 'trash' ? 'bad' : 'good',
        })
      }
    } else if (box === 'page') {
      closed = true
      log.push({ at: 'Page', say: 'closes the open menu', hue: 'good' })
    } else log.push({ at: 'List', say: 'isn’t listening', hue: 'dim' })
  }
  return { path, log, deleted, opened, closed, heard }
}

// ——— The frozen page
export const portions = [600, 300, 200, 100, 50, 25, 10, 5, 2]
const pause = 2
export function pieces(o: { size: number; click: number; helper: boolean }) {
  const count = Math.ceil(600 / o.size),
    spans = Array.from({ length: count }, (_, i) => ({
      from: i * (o.size + pause),
      to: i * (o.size + pause) + o.size,
    })),
    done = o.helper ? 640 : count * (o.size + pause) - pause,
    at = spans.find((s) => o.click >= s.from && o.click < s.to),
    served = o.helper || !at ? o.click : at.to
  return {
    count,
    spans: o.helper ? [] : spans,
    done,
    served,
    wait: served - o.click,
    worst: o.helper ? 0 : o.size,
  }
}

// ——— Wait for the pause
export type Key = { at: number; text: string }
const typed = 'tomato soup'
export const recorded: Key[] = [0, 150, 270, 430, 560, 720, 1330, 1480, 1610, 1790, 1930].map(
  (at, i) => ({
    at,
    text: typed.slice(0, i + 1),
  }),
)
export type Mode = 'each' | 'pause' | 'pace'
export function searches(keys: Key[], mode: Mode, wait: number) {
  if (mode === 'each') return keys.map((k) => ({ ...k, from: k.at }))
  const sent: (Key & { from: number })[] = []
  if (mode === 'pause')
    keys.forEach((k, i) => {
      const next = keys[i + 1]
      if (!next || next.at - k.at >= wait) sent.push({ at: k.at + wait, text: k.text, from: k.at })
    })
  else
    // At most one search in each stretch, and the last text always gets its turn.
    for (let i = 0, open = -Infinity; i < keys.length; i++) {
      const next = keys[i + 1],
        due = Math.max(keys[i].at, open)
      if (next && next.at <= due) continue
      sent.push({ at: due, text: keys[i].text, from: keys[i].at })
      open = due + wait
    }
  return sent
}

// ——— What you get for free
export const powers = [
  { key: 'tab', name: 'tabindex="0"', lines: 1 },
  { key: 'role', name: 'role="button"', lines: 1 },
  { key: 'enter', name: 'React to Enter', lines: 3 },
  { key: 'space', name: 'React to the space bar, but only when it’s let go', lines: 5 },
  { key: 'ring', name: 'Draw a ring when it’s chosen', lines: 3 },
  { key: 'off', name: 'Switch it off while sending', lines: 4 },
] as const
export type Power = (typeof powers)[number]['key']
export const visitors: { name: string; way: string; needs: Power[]; fails: string }[] = [
  { name: 'Noor', way: 'clicks with a mouse', needs: [], fails: '' },
  {
    name: 'Ben',
    way: 'has a broken trackpad and uses Tab and Enter',
    needs: ['tab', 'enter'],
    fails: 'can’t get there, or nothing happens',
  },
  {
    name: 'Mina',
    way: 'presses the space bar, as on every button',
    needs: ['tab', 'space'],
    fails: 'the page scrolls down instead',
  },
  {
    name: 'Theo',
    way: 'needs to see which field is active',
    needs: ['tab', 'ring'],
    fails: 'gets lost between the fields',
  },
  {
    name: 'Ada',
    way: 'listens to a screen reader',
    needs: ['tab', 'role', 'enter'],
    fails: 'hears “Count me in”, but not that it can be pressed',
  },
  { name: 'Kim', way: 'taps twice, out of habit', needs: ['off'], fails: 'is on the list twice' },
]
export function through(made: 'div' | 'button', on: readonly Power[]) {
  // A real button brings everything along except for the last one, which it does with a single word.
  const have: readonly Power[] =
    made === 'button' ? [...new Set<Power>(['tab', 'role', 'enter', 'space', 'ring', ...on])] : on
  const list = visitors.map((v) => ({ ...v, ok: v.needs.every((n) => have.includes(n)) }))
  const lines =
    1 +
    (made === 'button'
      ? +on.includes('off')
      : powers.reduce((n, p) => n + (on.includes(p.key) ? p.lines : 0), 0))
  return { list, able: list.filter((v) => v.ok).length, lines }
}

// ——— Two people check the ticket
export const rules = ['Email has an @', '1 to 8 seats', 'A seat is still free'] as const
export const callers = [
  { name: 'Mina forgets the @', rule: 0, honest: true, browser: true },
  { name: 'Theo types 80 and means 8', rule: 1, honest: true, browser: true },
  { name: 'An old phone: the check never loaded', rule: 0, honest: true, browser: false },
  { name: 'A script sends 300 seats, without any page', rule: 1, honest: false, browser: false },
  { name: 'Somebody edits the page and orders −5', rule: 1, honest: false, browser: false },
  { name: 'Two people take the last seat', rule: 2, honest: true, browser: false },
] as const
export function doors(browser: readonly number[], server: readonly number[]) {
  const list = callers.map((c) => {
    const early = c.browser && browser.includes(c.rule),
      late = server.includes(c.rule)
    return { ...c, how: early ? ('early' as const) : late ? ('late' as const) : ('in' as const) }
  })
  return {
    list,
    bad: list.filter((c) => c.how === 'in').length,
    // Honest people who could have been told at once
    slow: list.filter((c) => c.how === 'late' && c.browser).length,
  }
}

// ——— The draft that survived
export type Place = 'tab' | 'device' | 'server'
export const rhythms = [
  ['leave', 'when leaving', 0],
  ['minutes', 'every 5 minutes', 5],
  ['pause', 'after each pause', 0.1],
] as const
export type Rhythm = (typeof rhythms)[number][0]
export const mishaps = [
  { key: 'reload', name: 'Reloads by accident', safe: ['tab', 'device', 'server'], leaves: true },
  { key: 'close', name: 'Closes the tab', safe: ['device', 'server'], leaves: true },
  { key: 'battery', name: 'The battery dies', safe: ['device', 'server'], leaves: false },
  { key: 'phone', name: 'Goes on writing on the phone', safe: ['server'], leaves: true },
  { key: 'signal', name: 'No signal, then the tab crashes', safe: ['device'], leaves: false },
] as const
// Twenty minutes of writing, at 30 words a minute
export function drafts(places: readonly Place[], rhythm: Rhythm, tidy: boolean) {
  const words = 600
  const list = mishaps.map((m) => {
    const kept = m.safe.some((p) => places.includes(p)),
      gap =
        rhythm === 'leave' ? (m.leaves ? 0 : words) : Math.round(30 * (rhythm === 'minutes' ? 4 : 0.1))
    return { ...m, lost: kept ? gap : words }
  })
  // The next person at the library computer opens the same page.
  const leak = !tidy && places.includes('device')
  return { list, lost: list.reduce((n, m) => n + m.lost, 0), leak }
}

// ——— Sign up for Saturday
export const switches = [
  { key: 'once', name: 'After the first press, the button rests until the answer is here' },
  { key: 'kinds', name: 'Each field says what it is: type="email", autocomplete="name"' },
  { key: 'labels', name: 'Real labels and a real button' },
  { key: 'jump', name: 'After a mistake, jump to it and keep everything else' },
  { key: 'draft', name: 'Keep a draft on the device' },
  { key: 'wipe', name: 'Empty the form after a mistake, to be on the safe side' },
  { key: 'nopaste', name: 'No pasting into the email field, so that people type carefully' },
] as const
export type Switch = (typeof switches)[number]['key']
export const guests = ['Noor', 'Ben', 'Mina', 'Theo', 'Ada', 'Kim'] as const
export function signup(on: readonly Switch[]) {
  const has = (k: Switch) => on.includes(k)
  const list: { name: string; story: string; ok: boolean; say: string }[] = [
    {
      name: 'Noor',
      story: 'presses twice, because the train is in a tunnel',
      ok: has('once'),
      say: has('once') ? 'is on the list, once' : 'is on the list twice, with four seats',
    },
    {
      name: 'Ben',
      story: 'lets the phone fill in everything',
      ok: has('kinds') && !has('nopaste'),
      say: has('nopaste')
        ? 'can’t paste the long address, and gives up'
        : has('kinds')
          ? 'is done in four seconds'
          : 'gets the street in the email field',
    },
    {
      name: 'Mina',
      story: 'types with one thumb on a bus',
      ok: has('kinds'),
      say: has('kinds')
        ? 'gets a keyboard with an @ on it'
        : 'hunts for the @, and ends up with “mina.example”',
    },
    {
      name: 'Theo',
      story: 'uses only the keyboard',
      ok: has('labels'),
      say: has('labels') ? 'goes through with Tab and Enter' : 'never reaches the button',
    },
    {
      name: 'Ada',
      story: 'overlooks the number of seats',
      ok: has('jump') && !has('wipe'),
      say: has('wipe')
        ? 'finds an empty form and closes it'
        : has('jump')
          ? 'lands on the right field, fixes it and sends'
          : 'sees “Something is wrong” and searches in vain',
    },
    {
      name: 'Kim',
      story: 'writes a long note about allergies, and the battery dies',
      ok: has('draft'),
      say: has('draft') ? 'finds the note again and sends it' : 'starts over, with half of the note',
    },
  ]
  return { list, made: list.filter((g) => g.ok).length }
}
