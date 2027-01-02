import { bench, dice, plural, range, type Tone } from '../kit.ts'

// What belongs in the night book?
type Book = {
  time: boolean
  who: boolean
  what: boolean
  result: boolean
  code: boolean
  steps: boolean
}
const nights = [
  { t: '01:58', who: 'Paloma', what: 'laundry', ok: true, code: '4410' },
  { t: '02:14', who: 'Ana’s key', what: 'wine cellar', ok: false, code: '7733' },
  { t: '02:15', who: 'Ana’s key', what: 'safe', ok: false, code: '7734' },
  { t: '02:17', who: 'Ana’s key', what: 'safe', ok: true, code: '7743' },
]
export const answers = (s: Book): [question: string, fine: boolean, why: string][] => [
  ['When was it?', s.time && s.what, 'time and door'],
  ['Whose key was it?', s.who, 'whose key'],
  ['Was it the first try?', s.result && s.what, 'yes or no'],
  ['Harmless if stolen?', !s.code, 'no codes in it'],
  ['Read before breakfast?', !s.steps, 'fewer lines'],
]
export const cyBook = bench<Book>({
  start: () => ({ time: false, who: false, what: true, result: false, code: true, steps: true }),
  above: (s) => [
    { turn: 'time', name: 'The time', on: s.time },
    { turn: 'who', name: 'Whose key it was', on: s.who },
    { turn: 'what', name: 'Which door', on: s.what },
    { turn: 'result', name: 'If it opened or not', on: s.result },
    { turn: 'code', name: 'The code that was typed', on: s.code },
    { turn: 'steps', name: 'Each step in each hallway', on: s.steps },
  ],
  act: (s, what, value) => ({ ...s, [what]: !!value }),
  scene: (s) => ({
    parts: [
      {
        kind: 'lines',
        name: `The night book, ${s.steps ? '4,213 lines' : '4 lines'}`,
        lines: [
          ...nights.map((n) => [
            { text: s.time ? n.t + '  ' : '' },
            { text: s.who ? n.who + '  ' : '' },
            { text: s.what ? n.what + '  ' : '' },
            ...(s.result
              ? [{ text: n.ok ? 'opened' : 'NO', tone: (n.ok ? undefined : 'hot') as Tone | undefined }]
              : []),
            ...(s.code ? [{ text: '  ' }, { text: 'code ' + n.code, tone: 'bad' as Tone }] : []),
            { text: ' ' },
          ]),
          ...(s.steps ? [[{ text: 'step, step, step, step …' }], [{ text: '… and 4,208 more' }]] : []),
        ],
      },
      {
        kind: 'slots',
        wide: true,
        name: 'What the director asks in the morning',
        slots: answers(s).map(([q, ok, why]) => ({
          name: q,
          cells: [
            { text: ok ? 'yes, we can tell' : 'missing: ' + why, tone: (ok ? 'good' : 'bad') as Tone },
          ],
        })),
      },
    ],
  }),
  say: (s) => {
    const open = answers(s).filter((a) => !a[1]).length
    if (!open)
      return 'At 2:14, somebody with Ana’s key tried a door, then the safe, and at 2:17, it opened. That’s the whole story, in four lines and without a single secret.'
    if (s.code)
      return 'The codes are in the book. Whoever takes a picture of this page can open everything. Write down that somebody typed a code, and never which one.'
    if (s.steps)
      return 'Everything’s in there. But nobody will find four important lines among four thousand others before the thief has left the country.'
    return `${plural(open, 'question')} can’t be answered. Think of the morning after, and not of tonight.`
  },
  now: (s) => ({ good: answers(s).filter((a) => a[1]).length }),
})

// 10,000 logins a day, and very few of them are thieves
type Rate = { thieves: number; strict: number; second: boolean }
const thievesAt = [1, 10, 100, 1000]
const levels: [hit: number, wrong: number][] = [
  [0.999, 0.05],
  [0.99, 0.01],
  [0.9, 0.002],
  [0.7, 0.0005],
  [0.4, 0.0001],
]
export const alarms = (s: Rate) => {
  const [hit, wrong] = levels[s.strict]
  const t = thievesAt[s.thieves],
    h = hit * (s.second ? 0.95 : 1),
    w = wrong * (s.second ? 0.05 : 1)
  const real = t * h,
    empty = (10000 - t) * w
  return { real, empty, caught: h * 100, right: (real / (real + empty)) * 100, hit: h, wrong: w }
}
const few = (n: number) => (n >= 9.95 ? Math.round(n).toLocaleString('en-US') : n.toFixed(1))
export const cyRate = bench<Rate>({
  start: () => ({ thieves: 1, strict: 1, second: false }),
  above: (s) => [
    {
      slide: 'thieves',
      name: 'Thieves among 10,000 logins',
      value: s.thieves,
      min: 0,
      max: 3,
      show: thievesAt[s.thieves].toLocaleString('en-US'),
    },
    {
      slide: 'strict',
      name: 'How sure the alarm has to be',
      value: s.strict,
      min: 0,
      max: 4,
      show: ['hardly', 'a bit', 'fairly', 'very', 'extremely'][s.strict],
    },
    { turn: 'second', name: 'Only ring if a second sign fits, too', on: s.second },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'second' ? !!value : Number(value) }),
  scene: (s) => {
    const a = alarms(s),
      all = a.real + a.empty,
      dots = Math.min(150, Math.max(1, Math.round(all))),
      red = Math.round((a.real / all) * dots)
    return {
      parts: [
        {
          kind: 'plane',
          name: 'Each dot is an alarm',
          size: 10,
          wide: 16,
          high: 190,
          dots: range(dots).map((i) => ({
            id: 'a' + i,
            x: 1 + Math.floor(i / 10),
            y: 9.5 - (i % 10),
            tone: (i < red ? 'bad' : 'soft') as Tone,
          })),
        },
        {
          kind: 'bars',
          name: 'Alarms per day',
          bars: [
            { name: 'real thieves', value: a.real, say: few(a.real), tone: 'bad' },
            { name: 'for nothing', value: a.empty, say: few(a.empty), tone: 'soft' },
          ],
        },
      ],
      note:
        all > 150
          ? `Red: a thief. Only 150 of ${few(all)} alarms are drawn`
          : 'Red: a thief. All others are for nothing',
    }
  },
  facts: (s) => {
    const a = alarms(s)
    return [
      ['Thieves that are noticed', a.caught.toFixed(0) + '%'],
      ['Alarms that are real', a.right.toFixed(0) + '%'],
      ['Right about honest people', ((1 - a.wrong) * 100).toFixed(a.wrong < 0.001 ? 3 : 1) + '%'],
    ]
  },
  say: (s) => {
    const a = alarms(s)
    if (a.right >= 50 && a.caught >= 85)
      return s.thieves > 1
        ? 'With so many thieves, even a simple alarm is mostly right. Unfortunately, or luckily, there are far fewer of them.'
        : `Now an alarm means something: ${a.right.toFixed(0)}% of them are real. Two signs that are seldom wrong at the same time do what one sign can’t.`
    if (a.right >= 50)
      return `When it rings, it’s mostly true. But ${(100 - a.caught).toFixed(0)}% of the thieves walk past it quietly.`
    return `The alarm is right ${((1 - a.wrong) * 100).toFixed(1)}% of the time about honest people. But there are so many of them that the small rest makes ${few(a.empty)} false alarms a day. Only ${a.right.toFixed(0)}% are real.`
  },
  now: (s) => ({
    right: +alarms(s).right.toFixed(1),
    caught: +alarms(s).caught.toFixed(1),
    thieves: thievesAt[s.thieves],
  }),
})

// How much three people take out of the files each night, in megabytes. In the twelfth night, it isn't Paloma.
const habits: Record<string, number[]> = {
  Hedda: [610, 580, 640, 600, 590, 30, 20, 620, 570, 630, 610, 600, 590, 980],
  Paloma: [42, 38, 45, 40, 36, 44, 41, 39, 43, 40, 37, 310, 42, 40],
  Kaspar: [6, 5, 7, 4, 8, 6, 5, 7, 6, 4, 5, 6, 9, 7],
}
const thiefNight = 11
type Normal = { own: boolean; mb: number; times: number }
const median = (a: number[]) => {
  const b = [...a].sort((x, y) => x - y)
  return (b[(b.length - 1) >> 1] + b[b.length >> 1]) / 2
}
export const flagged = (s: Normal) =>
  Object.entries(habits).flatMap(([name, list]) => {
    const edge = s.own ? median(list) * (s.times / 2) : s.mb
    return list.flatMap((mb, night) => (mb > edge ? [{ name, night, mb }] : []))
  })
export const cyNormal = bench<Normal>({
  start: () => ({ own: false, mb: 200, times: 3 }),
  above: (s) => [
    { turn: 'own', name: 'Compare each person with their own past', on: s.own },
    s.own
      ? {
          slide: 'times',
          name: 'Ring above',
          value: s.times,
          min: 2,
          max: 20,
          show: s.times / 2 + ' × usual',
        }
      : {
          slide: 'mb',
          name: 'Ring above',
          value: s.mb,
          min: 100,
          max: 1000,
          step: 50,
          show: s.mb + ' MB',
        },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'own' ? !!value : Number(value) }),
  scene: (s) => {
    const list = flagged(s)
    return {
      parts: [
        {
          kind: 'curve',
          lines: Object.entries(habits).map(([name, l]) => ({
            name,
            points: l.map((mb, i) => [i + 1, mb] as [number, number]),
          })),
          x: 'nights',
          y: 'MB',
          top: 1000,
          dots: true,
          high: 170,
        },
        {
          kind: 'slots',
          wide: true,
          name: 'Alarms in two weeks',
          slots: Object.keys(habits).map((name) => {
            const mine = list.filter((f) => f.name === name)
            return {
              name,
              cells: mine.length
                ? mine.length > 2
                  ? [{ text: `${mine.length} nights`, tone: 'hot' as Tone }]
                  : mine.map((f) => ({
                      id: name + f.night,
                      text: `night ${f.night + 1}`,
                      tone: (f.name === 'Paloma' && f.night === thiefNight ? 'bad' : 'hot') as Tone,
                    }))
                : [{ text: 'quiet', tone: 'soft' as Tone }],
            }
          }),
        },
      ],
    }
  },
  facts: (s) => {
    const list = flagged(s),
      hit = list.some((f) => f.name === 'Paloma' && f.night === thiefNight)
    return [
      ['The thief', hit ? 'noticed' : 'not noticed'],
      ['False alarms', list.length - (hit ? 1 : 0)],
    ]
  },
  say: (s) => {
    const list = flagged(s),
      hit = list.some((f) => f.name === 'Paloma' && f.night === thiefNight),
      empty = list.length - (hit ? 1 : 0)
    if (hit && !empty)
      return 'Only one night stands out: the twelfth, at Paloma’s. 310 MB is nothing for Hedda, and nearly eight times as much as usual for Paloma. Somebody else was using that account.'
    if (!s.own && hit)
      return `The thief is in there, but so is Hedda, ${empty} times. Hedda does the accounts and always needs that much. One limit for everybody can’t be right.`
    if (!s.own)
      return 'Now it’s quiet, and the thief is hidden under Hedda’s usual line. Any limit that Hedda fits under is too high for Paloma.'
    if (hit)
      return `The thief is noticed. But ${plural(empty, 'other night', 'other nights')} ${empty === 1 ? 'rings' : 'ring'}, too. At the end of the month, Hedda needs more than usual, and Kaspar’s numbers are so small that they jump around.`
    return 'Too generous: even the thief looks normal now.'
  },
  now: (s) => {
    const list = flagged(s),
      hit = list.some((f) => f.name === 'Paloma' && f.night === thiefNight)
    return { caught: hit ? 1 : 0, false: list.length - (hit ? 1 : 0), own: s.own ? 1 : 0 }
  },
})

// Doors that nobody needs to open. The thief opens one after the other and prefers those that sound good.
type Bait = {
  baits: number
  kind: number
  thieves: number
  met: number
  last: number[]
  end: 'bait' | 'safe' | ''
}
const kinds: [name: string, pull: number][] = [
  ['“old printer”', 0.3],
  ['“files”', 1],
  ['“passwords”', 3],
]
const signs = [
  ['old printer', 'old scanner', 'old phone', 'old fax', 'old clock', 'old lamp'],
  ['files', 'scans', 'letters', 'photos', 'lists', 'archive'],
  ['passwords', 'wages', 'keys', 'contracts', 'private', 'board'],
]
const safePull = 3
export const metFirst = (s: Pick<Bait, 'baits' | 'kind'>) => {
  const w = s.baits * kinds[s.kind][1]
  return w / (w + safePull)
}
const house = ['laundry', 'kitchen', 'bar', 'printer', 'office', 'heating', 'lamps', 'music']
const doorsOf = (s: Pick<Bait, 'baits' | 'kind'>) => [
  ...house.map((name) => ({ name, pull: 1, what: 'room' })),
  ...range(s.baits).map((i) => ({
    name: `“${signs[s.kind][i]}”`,
    pull: kinds[s.kind][1],
    what: 'bait',
  })),
  { name: 'guest list', pull: safePull, what: 'safe' },
]
const stroll = (s: Bait, n: number): Bait => {
  const doors = doorsOf(s)
  let { thieves, met, last, end } = s
  for (let k = 0; k < n; k++) {
    const roll = dice(thieves * 613 + s.baits * 17 + s.kind * 5 + 1),
      left = doors.map((_, i) => i)
    last = []
    end = ''
    while (!end) {
      let r = roll() * left.reduce((a, i) => a + doors[i].pull, 0),
        at = 0
      while (at < left.length - 1 && (r -= doors[left[at]].pull) > 0) at++
      const door = left.splice(at, 1)[0]
      last.push(door)
      if (doors[door].what !== 'room') end = doors[door].what as 'bait' | 'safe'
    }
    thieves++
    if (end === 'bait') met++
  }
  return { ...s, thieves, met, last, end }
}
export const cyBait = bench<Bait>({
  start: () => ({ baits: 0, kind: 0, thieves: 0, met: 0, last: [], end: '' }),
  above: (s) => [
    { slide: 'baits', name: 'Doors with nothing behind them', value: s.baits, min: 0, max: 6 },
    {
      slide: 'kind',
      name: 'What’s written on them',
      value: s.kind,
      min: 0,
      max: 2,
      show: kinds[s.kind][0],
    },
  ],
  below: () => [
    { do: 'one', name: 'Let a thief in', main: true },
    { do: 'many', name: '100 thieves' },
  ],
  act: (s, what, value) =>
    what === 'one' || what === 'many'
      ? stroll(s, what === 'one' ? 1 : 100)
      : { ...s, [what]: Number(value), thieves: 0, met: 0, last: [], end: '' },
  scene: (s) => {
    const doors = doorsOf(s),
      // The order on the wall has nothing to do with what’s behind a door.
      shown = doors.map((d, i) => ({ ...d, i })).sort((a, b) => ((a.i * 7) % 11) - ((b.i * 7) % 11))
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          name: 'The doors, and the order in which they were opened',
          slots: shown.map((d) => {
            const at = s.last.indexOf(d.i)
            return {
              name: d.name,
              cells: [
                at < 0
                  ? { text: '', tone: 'empty' as Tone }
                  : {
                      text:
                        d.what === 'bait'
                          ? `${at + 1}: alarm!`
                          : d.what === 'safe'
                            ? `${at + 1}: has the list`
                            : String(at + 1),
                      tone: (d.what === 'bait' ? 'good' : d.what === 'safe' ? 'bad' : 'hot') as Tone,
                    },
              ],
            }
          }),
        },
      ],
    }
  },
  facts: (s) => [
    ['Noticed in time', s.thieves ? `${s.met} of ${s.thieves}` : '–'],
    ['To be expected', Math.round(metFirst(s) * 100) + '%'],
  ],
  say: (s) => {
    if (!s.thieves)
      return s.baits
        ? 'Nobody in the house has any reason to open these doors. Let a thief in.'
        : 'A thief opens one door after the other, looking for the guest list. Nobody would notice. Add a few doors that lead nowhere.'
    if (s.end === 'bait')
      return `Door number ${s.last.length}, and there’s nothing behind it, except a bell at Samir’s. Nobody from the staff ever goes in there, so this alarm is never a mistake.`
    return s.baits
      ? 'This one found the guest list first. Traps are a matter of chance: more of them help, and better names help more.'
      : 'The thief has the list, and nobody has heard a thing. All of the doors that were opened are doors that people open every day.'
  },
  now: (s) => ({ caught: Math.round(metFirst(s) * 100), baits: s.baits, thieves: s.thieves }),
})

// Which machine can reach which? Some of these ways are needed every day, and some were simply never closed.
type Way = { id: string; from: string; to: string; need?: string }
export const ways: Way[] = [
  { id: 'w0', from: 'reader', to: 'office' },
  { id: 'w1', from: 'reader', to: 'TV' },
  { id: 'w2', from: 'TV', to: 'office' },
  { id: 'w3', from: 'office', to: 'printer', need: 'Nobody can print anymore.' },
  { id: 'w4', from: 'office', to: 'files', need: 'Hedda can’t open the bills.' },
  { id: 'w5', from: 'office', to: 'copies' },
  { id: 'w6', from: 'office', to: 'admin' },
  { id: 'w7', from: 'admin', to: 'guests', need: 'Samir can’t repair the guest list.' },
  { id: 'w8', from: 'files', to: 'guests' },
  { id: 'w9', from: 'copies', to: 'files', need: 'There are no new copies.' },
]
type Walls = { cut: string[]; start: 'reader' | 'office' }
export const reach = (cut: string[], start: string) => {
  const seen = [start]
  for (const at of seen)
    for (const w of ways)
      if (w.from === at && !cut.includes(w.id) && !seen.includes(w.to)) seen.push(w.to)
  return seen
}
const treasures = ['guests', 'copies']
export const openWays = (cut: string[]) =>
  (['reader', 'office'] as const).flatMap((s) => treasures.filter((t) => reach(cut, s).includes(t)))
    .length
const placeOf: Record<string, [number, number]> = {
  reader: [0, 0.6],
  TV: [0, 2],
  office: [1, 1],
  printer: [1, 2.6],
  files: [2, 1.9],
  copies: [3, 2.6],
  admin: [2, 0],
  guests: [3, 1],
}
export const cyWalls = bench<Walls>({
  start: () => ({ cut: [], start: 'reader' }),
  above: (s) => [
    {
      pick: 'start',
      name: 'The thief comes in through',
      value: s.start,
      options: [
        ['reader', 'the card reader'],
        ['office', 'a mail to Hedda'],
      ],
    },
  ],
  tap: (s, what) => {
    const w = ways.find((x) => x.id === what)
    return w && `${s.cut.includes(w.id) ? 'Open' : 'Close'} ${w.from} → ${w.to}`
  },
  act: (s, what, value) =>
    what === 'start'
      ? { ...s, start: value as Walls['start'] }
      : {
          ...s,
          cut: s.cut.includes(String(value))
            ? s.cut.filter((c) => c !== value)
            : [...s.cut, String(value)],
        },
  scene: (s) => {
    const seen = reach(s.cut, s.start)
    return {
      parts: [
        {
          kind: 'web',
          high: 190,
          nodes: Object.entries(placeOf).map(([id, [x, y]]) => ({
            id,
            text: id,
            x,
            y,
            tone: (seen.includes(id) ? 'bad' : treasures.includes(id) ? 'good' : undefined) as
              Tone | undefined,
          })),
          ways: ways
            .filter((w) => !s.cut.includes(w.id))
            .map((w) => ({
              from: w.from,
              to: w.to,
              one: true,
              tone: (seen.includes(w.from) ? 'bad' : undefined) as Tone | undefined,
            })),
        },
        {
          kind: 'slots',
          wide: true,
          name: 'Tap a way to close it',
          slots: ways.map((w) => ({
            name: `${w.from} → ${w.to}`,
            cells: [
              {
                id: w.id,
                text: !s.cut.includes(w.id) ? 'open' : w.need ? 'closed, but needed!' : 'closed',
                tone: (!s.cut.includes(w.id) ? 'soft' : w.need ? 'bad' : 'good') as Tone,
              },
            ],
          })),
        },
      ],
      note: 'Red: the thief gets there. Treasures: the guest list and the copies',
    }
  },
  facts: (s) => [
    ['The thief reaches', `${reach(s.cut, s.start).length} of 8`],
    ['Ways closed', s.cut.length],
  ],
  say: (s) => {
    const broken = ways.find((w) => w.need && s.cut.includes(w.id))
    if (broken) return broken.need + ' Somebody needs this way each day.'
    const open = openWays(s.cut)
    if (!open)
      return 'From both doors, the thief gets to neither treasure. Everything that people need still works. None of these ways was ever missed by anybody.'
    const seen = reach(s.cut, s.start).filter((n) => treasures.includes(n))
    if (!seen.length) return 'From here, the treasures are safe. Now look at the other door.'
    return `From ${s.start === 'reader' ? 'the card reader in the kitchen' : 'Hedda’s computer'}, it’s only a few steps to ${seen.map((n) => (n === 'guests' ? 'the guest list' : 'the copies')).join(' and ')}. Who needs all of these ways?`
  },
  now: (s) => ({
    open: openWays(s.cut),
    broken: ways.filter((w) => w.need && s.cut.includes(w.id)).length,
    cuts: s.cut.length,
  }),
})

// Four logs, two wrong clocks. The lights flickered once, and everybody noted it down.
type Clocks = { camera: number; radio: number }
const truth = { camera: 11, radio: 60 }
type Note = { at: number; text: string; tone?: Tone }
// Minutes after midnight, as each clock showed them
const diaries: { name: string; clock?: 'camera' | 'radio'; notes: Note[] }[] = [
  {
    name: 'doors',
    notes: [
      { at: 118, text: 'flicker', tone: 'new' },
      { at: 134, text: 'office opens', tone: 'hot' },
    ],
  },
  {
    name: 'safe',
    notes: [
      { at: 118, text: 'flicker', tone: 'new' },
      { at: 137, text: 'opens', tone: 'bad' },
    ],
  },
  {
    name: 'camera',
    clock: 'camera',
    notes: [
      { at: 118 - 11, text: 'flicker', tone: 'new' },
      { at: 139 - 11, text: 'red coat', tone: 'hot' },
    ],
  },
  {
    name: 'Wi-Fi',
    clock: 'radio',
    notes: [
      { at: 118 - 60, text: 'flicker', tone: 'new' },
      { at: 133 - 60, text: 'phone', tone: 'hot' },
    ],
  },
]
const clock = (m: number) => `${Math.floor(m / 60)}:${String(((m % 60) + 60) % 60).padStart(2, '0')}`
export const cyClocks = bench<Clocks>({
  start: () => ({ camera: 0, radio: 0 }),
  above: (s) => [
    {
      slide: 'camera',
      name: 'Move the camera’s clock',
      value: s.camera,
      min: -15,
      max: 15,
      show: `${s.camera > 0 ? '+' : ''}${s.camera} min`.replace('-', '−'),
    },
    {
      slide: 'radio',
      name: 'Move the clock of the Wi-Fi',
      value: s.radio,
      min: -60,
      max: 60,
      step: 30,
      show: `${s.radio > 0 ? '+' : ''}${s.radio} min`.replace('-', '−'),
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: Number(value) }),
  scene: (s) => {
    const rows = diaries.map((d) => ({
      ...d,
      notes: d.notes.map((n) => ({ ...n, at: n.at + (d.clock ? s[d.clock] : 0) })),
    }))
    const all = rows
      .flatMap((d) => d.notes.filter((n) => n.text !== 'flicker').map((n) => ({ ...n, who: d.name })))
      .sort((a, b) => a.at - b.at)
    return {
      parts: [
        {
          kind: 'spans',
          from: 45,
          to: 150,
          unit: '',
          line: 118,
          ticks: [60, 90, 120, 150].map((m) => [m, clock(m)] as [number, string]),
          rows: rows.map((d) => ({
            name: d.name,
            bars: d.notes.map((n, i) => ({
              id: d.name + i,
              from: n.at - 1.5,
              to: n.at + 1.5,
              text: '',
              tone: n.tone,
            })),
          })),
        },
        {
          kind: 'lines',
          name: 'The night, in this order',
          lines: all.map((n) => [
            { text: clock(n.at).padStart(5) + '  ' },
            { text: n.who + ': ' + n.text, tone: n.tone },
          ]),
        },
      ],
      note: 'Green: the lights flickered, at 1:58 according to the doors',
    }
  },
  say: (s) => {
    const cam = s.camera === truth.camera,
      wifi = s.radio === truth.radio
    if (cam && wifi)
      return 'Now it all fits. A phone arrives at 2:13, the office opens at 2:14, the safe at 2:17, and at 2:19, somebody in a red coat leaves past the camera.'
    if (!s.camera && !s.radio)
      return 'According to these clocks, the red coat left at 2:08, before the office was even opened. Somebody would be off the hook. But look at when the lights flickered.'
    if (cam)
      return 'The camera fits now: it was eleven minutes slow. The Wi-Fi is off by more than that. Many devices use the time in London.'
    if (wifi) return 'The Wi-Fi was off by exactly an hour, because of the time zone. Now the camera.'
    return 'The green marks have to lie on one line, since the lights only flickered once.'
  },
  now: (s) => ({ off: Math.abs(s.camera - truth.camera) + Math.abs(s.radio - truth.radio) }),
})

// The first hour. Every action takes minutes, and some of them make things worse.
type Hour = { done: string[] }
const jobs: Record<string, { name: string; min: number; say: string }> = {
  call: {
    name: 'Wake Hedda',
    min: 4,
    say: 'Now there are two of you: one acts, and the other one writes everything down and watches the clock.',
  },
  mail: {
    name: 'Mail to all staff',
    min: 3,
    say: 'The thief reads the hotel’s mail, too. A minute later, the logs are deleted.',
  },
  cut: {
    name: 'Pull the network cable',
    min: 2,
    say: 'Nothing goes out anymore, and nobody comes in. The computer keeps running, with everything in its memory.',
  },
  restart: {
    name: 'Restart the computer',
    min: 6,
    say: 'The thief’s program lived only in memory. Now it’s gone, and so is everything it could’ve told you. Its starter is still on the disk, though.',
  },
  copy: {
    name: 'Copy memory and disk',
    min: 12,
    say: 'Now there’s a picture of the moment. You’ll need it for the question of what was taken.',
  },
  keys: {
    name: 'Change the passwords',
    min: 10,
    say: 'You did it from your own, clean laptop. The stolen ones are worth nothing now.',
  },
}
export const hour = (done: string[]) => {
  let t = 0,
    gigabytes = 0,
    proof = 0,
    cut = false,
    spoiled = false
  for (const id of done) {
    const min = jobs[id].min
    // Two gigabytes go out every ten minutes, until somebody pulls the cable.
    if (!cut) gigabytes += min * 0.2
    t += min
    if (id === 'cut') cut = true
    if ((id === 'restart' || (id === 'mail' && !cut)) && !proof) spoiled = true
    if (id === 'copy' && !spoiled) proof = 1
  }
  return { t, gigabytes: +gigabytes.toFixed(1), proof, cut, spoiled, out: cut && done.includes('keys') }
}
export const cyHour = bench<Hour>({
  start: () => ({ done: [] }),
  below: (s) =>
    Object.entries(jobs).map(([id, j]) => ({
      do: id,
      name: `${j.name}, ${j.min} min`,
      off: s.done.includes(id),
    })),
  act: (s, what) => ({ done: [...s.done, what] }),
  scene: (s) => {
    const h = hour(s.done)
    let t = 0
    return {
      parts: [
        {
          kind: 'lines',
          name: 'Your diary',
          lines: [
            [{ text: '2:40  ' }, { text: 'Alarm: somebody’s in the booking computer', tone: 'bad' }],
            ...s.done.map((id) => {
              t += jobs[id].min
              return [{ text: clock(160 + t) + '  ' }, { text: jobs[id].name }]
            }),
          ],
        },
        {
          kind: 'slots',
          wide: true,
          slots: [
            {
              name: 'Data still going out?',
              cells: [{ text: h.cut ? 'no' : 'yes', tone: (h.cut ? 'good' : 'bad') as Tone }],
            },
            {
              name: 'Can they come back?',
              cells: [{ text: h.out ? 'no' : 'yes', tone: (h.out ? 'good' : 'bad') as Tone }],
            },
            {
              name: 'Traces saved?',
              cells: [
                {
                  text: h.proof ? 'yes' : h.spoiled ? 'hardly' : 'not yet',
                  tone: (h.proof ? 'good' : h.spoiled ? 'bad' : 'soft') as Tone,
                },
              ],
            },
          ],
        },
      ],
    }
  },
  facts: (s) => [
    ['Since the alarm', hour(s.done).t + ' min'],
    ['Data that went out', hour(s.done).gigabytes.toFixed(1) + ' GB'],
  ],
  say: (s) => {
    const h = hour(s.done),
      last = s.done.at(-1)
    if (h.out && h.proof)
      return `After ${h.t} minutes, the thief is out, and you can show what happened. ${h.gigabytes.toFixed(1)} GB are gone. ${h.gigabytes <= 1.5 ? 'It could’ve been the whole guest list.' : 'Pulling the cable earlier would’ve saved most of that.'}`
    return last
      ? jobs[last].say
      : 'It’s 2:40 at night, and the thief is copying the guest list right now. What do you do first?'
  },
  now: (s) => {
    const h = hour(s.done)
    return { out: h.out ? 1 : 0, proof: h.proof, lost: h.gigabytes, minutes: h.t }
  },
})
