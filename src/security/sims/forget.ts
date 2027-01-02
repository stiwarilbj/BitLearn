import { bench, big, dice, plural, range, type Tone } from '../kit.ts'

// The form at the front desk. Each field is there for something, or for nothing.
type Field = { id: string; name: string; for: string; hurts: number }
const fields: Field[] = [
  { id: 'name', name: 'Name', for: 'the law', hurts: 1 },
  { id: 'mail', name: 'Email', for: 'the confirmation', hurts: 1 },
  { id: 'nuts', name: 'Allergies', for: 'breakfast', hurts: 2 },
  { id: 'pass', name: 'Photo of the passport', for: '', hurts: 8 },
  { id: 'birth', name: 'Date of birth', for: '', hurts: 3 },
  { id: 'home', name: 'Home address', for: '', hurts: 3 },
  { id: 'why', name: 'Reason for the trip', for: '', hurts: 2 },
]
const kept: [days: number, name: string][] = [
  [1, 'until checkout'],
  [30, '30 days'],
  [365, 'a year'],
  [3650, 'ten years'],
]
type Form = { on: string[]; keep: number }
export const lost = (s: Form) => {
  // About 20 guests arrive each day. A stay is short, so at least three days are always in there.
  const guests = 20 * Math.max(3, kept[s.keep][0])
  const each = fields.filter((f) => s.on.includes(f.id)).reduce((a, f) => a + f.hurts, 0)
  return { guests, each, total: guests * each }
}
export const working = (s: Form) => fields.filter((f) => f.for && s.on.includes(f.id)).length
export const cyLess = bench<Form>({
  start: () => ({ on: fields.map((f) => f.id), keep: 3 }),
  above: (s) => [
    ...fields.map((f) => ({ turn: f.id, name: f.name, on: s.on.includes(f.id) })),
    { slide: 'keep', name: 'Keep it', value: s.keep, min: 0, max: 3, show: kept[s.keep][1] },
  ],
  act: (s, what, value) =>
    what === 'keep'
      ? { ...s, keep: Number(value) }
      : { ...s, on: value ? [...s.on, what] : s.on.filter((f) => f !== what) },
  scene: (s) => {
    const now = lost(s),
      all = lost({ on: fields.map((f) => f.id), keep: 3 }).total
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          name: 'What it’s for',
          slots: fields.map((f) => ({
            name: f.name,
            cells: [
              s.on.includes(f.id)
                ? { text: f.for || 'nobody knows', tone: (f.for ? 'good' : 'bad') as Tone }
                : {
                    text: f.for ? f.for + ' fails' : 'not asked',
                    tone: (f.for ? 'bad' : 'gone') as Tone,
                  },
            ],
          })),
        },
        {
          kind: 'bars',
          name: 'If somebody steals everything tonight',
          top: 1,
          bars: [
            { name: 'as it was', value: 1, say: big(all), tone: 'soft' },
            {
              name: 'now',
              value: now.total / all,
              say: big(now.total),
              tone: now.total / all > 0.01 ? 'bad' : 'good',
            },
          ],
        },
      ],
      note: 'Damage in points: a name counts 1, a photo of a passport counts 8',
    }
  },
  facts: (s) => [
    ['Guests in the file', big(lost(s).guests)],
    ['Still works', working(s) + ' of 3'],
  ],
  say: (s) => {
    const now = lost(s)
    if (working(s) < 3)
      return 'That was one field too many. Something in the house doesn’t work without it. Saving data doesn’t mean having none.'
    if (s.on.length === 3 && s.keep <= 1)
      return s.keep
        ? 'Three fields, thirty days. Everything in the house still works, and a thief finds about 600 times less than before.'
        : 'Nothing’s left after checkout. Just don’t forget that the law in some places wants the name for longer.'
    if (s.on.length === 3)
      return 'Only three fields are left, and each one has a reason. But why are guests from years ago still in there?'
    if (s.keep === 3 && s.on.length === fields.length)
      return `${big(now.guests)} guests, seven fields each. Four of them are there because somebody once thought they might be useful.`
    return `${big(now.guests)} guests, and ${plural(s.on.length, 'field')} for each. Which of them does nobody ever look at?`
  },
  now: (s) => ({ works: working(s), fields: s.on.length, loot: lost(s).total }),
})

// Everybody tosses a coin: tell the truth, or let a second coin answer
const truth = 0.3
type Coin = { honest: number; size: number; roll: number }
const crowds = [10, 100, 1000, 10000, 100000]
export const answers = (s: Coin) => {
  const roll = dice(s.roll * 977 + 41),
    n = crowds[s.size],
    p = s.honest / 100
  let yes = 0
  const some: string[] = []
  for (let i = 0; i < n; i++) {
    const did = roll() < truth,
      real = roll() < p,
      said = real ? did : roll() < 0.5
    if (said) yes++
    if (i < 100) some.push(said ? 'd' : (i + Math.floor(i / 20)) % 2 ? '1' : '2')
  }
  const guess = p ? Math.min(1, Math.max(0, (yes / n - (1 - p) / 2) / p)) : 0.5
  return { n, yes, some, guess }
}
// Somebody says yes. How likely is it that it’s true?
export const sure = (p: number) => {
  const yes = p + (1 - p) / 2
  return (truth * yes) / (truth * yes + (1 - truth) * ((1 - p) / 2))
}
export const cyCoin = bench<Coin>({
  start: () => ({ honest: 100, size: 1, roll: 1 }),
  above: (s) => [
    {
      slide: 'honest',
      name: 'How often the coin says “tell the truth”',
      value: s.honest,
      min: 0,
      max: 100,
      step: 10,
      show: s.honest + '%',
    },
    {
      slide: 'size',
      name: 'Guests who are asked',
      value: s.size,
      min: 0,
      max: crowds.length - 1,
      show: crowds[s.size].toLocaleString('en-US'),
    },
  ],
  below: () => [{ do: 'again', name: 'Ask other guests', main: true }],
  act: (s, what, value) =>
    what === 'again' ? { ...s, roll: s.roll + 1 } : { ...s, [what]: Number(value) },
  scene: (s) => {
    const a = answers(s)
    return {
      parts: [
        {
          kind: 'pixels',
          name: '“Have you ever taken a towel?”',
          high: 120,
          pics: [
            {
              rows: range(a.n < 100 ? 1 : 5).map((r) =>
                a.some.slice(r * 20, r * 20 + (a.n < 100 ? 10 : 20)).join(''),
              ),
            },
          ],
        },
        {
          kind: 'bars',
          name: 'How many have really taken one?',
          top: 0.6,
          bars: [
            { name: 'the truth', value: truth, say: '30%', tone: 'soft' },
            { name: 'said yes', value: a.yes / a.n, say: ((100 * a.yes) / a.n).toFixed(1) + '%' },
            {
              name: 'worked out',
              value: a.guess,
              say: (100 * a.guess).toFixed(1) + '%',
              tone: Math.abs(a.guess - truth) < 0.03 ? 'good' : 'bad',
            },
          ],
        },
      ],
      note: a.n > 100 ? 'Red said yes. You only see the first 100' : 'Red said yes',
    }
  },
  facts: (s) => [
    ['Off by', (100 * Math.abs(answers(s).guess - truth)).toFixed(1) + ' points'],
    ['If Ben says yes, it’s true with', Math.round(100 * sure(s.honest / 100)) + '%'],
  ],
  say: (s) => {
    const off = Math.abs(answers(s).guess - truth),
      p = s.honest / 100
    if (p === 1)
      return 'Everybody tells the truth, and each “yes” is a confession. Would you answer honestly?'
    if (!p)
      return 'Now only the coins are talking. Nobody gives anything away, and you learn nothing at all.'
    if (off > 0.03)
      return `With ${crowds[s.size].toLocaleString('en-US')} guests, chance still plays a large role. The more people you ask, the more the coins cancel out.`
    return sure(p) > 0.6
      ? 'The sum is right. But a “yes” from Ben still says quite a lot about Ben.'
      : 'The sum is right, and nobody had to confess. Ben can always say: “That was the coin.”'
  },
  now: (s) => ({
    off: +(100 * Math.abs(answers(s).guess - truth)).toFixed(2),
    sure: Math.round(100 * sure(s.honest / 100)),
    asked: crowds[s.size],
  }),
})

// How many guests are ill? With Ben it’s 12, and without Ben it’s 11. Noise makes the two look alike.
type Noise = { strength: number; times: number; same: boolean }
const strengths = [0, 0.5, 1, 2, 3, 5, 8]
const reps = [1, 2, 5, 10, 20, 50]
const laplace = (roll: () => number, scale: number) => {
  const u = roll() - 0.5
  return -scale * Math.sign(u) * Math.log(1 - 2 * Math.abs(u))
}
// A spy asks `times` times and bets on with or without Ben. How often is the spy right?
export const spy = (s: Noise) => {
  const scale = strengths[s.strength],
    k = s.same ? 1 : reps[s.times]
  if (!scale) return 1
  if (k === 1) return 1 - Math.exp(-0.5 / scale) / 2
  const roll = dice(k * 131 + s.strength)
  let right = 0
  for (let i = 0; i < 4000; i++) {
    let hint = 0
    for (let j = 0; j < k; j++) {
      const a = 12 + laplace(roll, scale)
      hint += Math.abs(a - 11) - Math.abs(a - 12)
    }
    // If the hints cancel out, the spy has to toss a coin.
    right += Math.abs(hint) < 1e-9 ? 0.5 : hint > 0 ? 1 : 0
  }
  return right / 4000
}
export const cyNoise = bench<Noise>({
  start: () => ({ strength: 0, times: 3, same: false }),
  above: (s) => [
    {
      slide: 'strength',
      name: 'Noise',
      value: s.strength,
      min: 0,
      max: strengths.length - 1,
      show: s.strength ? '± ' + strengths[s.strength] : 'none',
    },
    {
      slide: 'times',
      name: 'The spy asks',
      value: s.times,
      min: 0,
      max: reps.length - 1,
      show: plural(reps[s.times], 'time'),
    },
    { turn: 'same', name: 'The same question always gets the same answer', on: s.same },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'same' ? !!value : Number(value) }),
  scene: (s) => {
    const scale = strengths[s.strength],
      at = (mid: number): [number, number][] =>
        range(97).map((i) => {
          const x = i / 4
          return [
            x,
            scale ? Math.exp(-Math.abs(x - mid) / scale) / (2 * scale) : Math.abs(x - mid) < 0.2 ? 1 : 0,
          ]
        })
    const roll = dice(s.strength * 7 + 3),
      first = Math.round(12 + laplace(roll, scale || 0.001)),
      told = range(Math.min(10, reps[s.times])).map(() =>
        s.same ? first : Math.round(12 + laplace(roll, scale || 0.001)),
      )
    return {
      parts: [
        {
          kind: 'curve',
          name: 'How likely is each answer?',
          lines: [
            { name: 'with Ben', points: at(12) },
            { name: 'without Ben', points: at(11) },
          ],
          x: 'guests who are ill',
          y: '',
          top: scale ? Math.min(1, 0.6 / scale) : 1,
        },
        {
          kind: 'row',
          name: 'What the spy hears',
          from: false,
          cells: told.map((n) => ({ text: String(n) })),
        },
        {
          kind: 'bars',
          name: 'Is Ben ill? How often the spy’s right',
          top: 1,
          line: 0.5,
          bars: [
            { name: 'tossing a coin', value: 0.5, say: '50%', tone: 'soft' },
            {
              name: 'after asking',
              value: spy(s),
              say: Math.round(100 * spy(s)) + '%',
              tone: spy(s) > 0.65 ? 'bad' : 'good',
            },
          ],
        },
      ],
    }
  },
  facts: (s) => [
    ['The doctor’s number is off by', strengths[s.strength] ? 'about ' + strengths[s.strength] : '0'],
    ['The spy’s right', Math.round(100 * spy(s)) + '%'],
  ],
  say: (s) => {
    const p = spy(s)
    if (!s.strength)
      return 'Eleven others are ill, and the spy knows that. If the answer’s 12, then it’s Ben. It takes one question.'
    if (p > 0.65 && !s.same && reps[s.times] > 1)
      return 'One answer says little. But the spy asks again and again and takes the average, and the noise melts away.'
    if (p > 0.65)
      return 'The two hills hardly overlap. An answer on the left means “without Ben.” Blur it a little more.'
    if (strengths[s.strength] >= 5)
      return 'Ben’s safe. But if a doctor wants to know whether there are 5 or 20 ill people in the house, this is getting difficult.'
    return 'With Ben or without Ben, the answer looks nearly the same. So the spy learns almost nothing, and the doctor still knows that it’s about a dozen.'
  },
  now: (s) => ({ guess: Math.round(100 * spy(s)), off: strengths[s.strength], asked: reps[s.times] }),
})

// The code of the safe, cut into pieces. A curve through the pieces crosses zero at the code.
const prime = 101
const code = 63
const holders = ['Ana', 'Ben', 'Hedda', 'Kaspar', 'Samir', 'Yara']
type Pieces = { all: number; need: number; stolen: number; ill: number }
const mod = (n: number) => ((n % prime) + prime) % prime
const bends = [code, 27, 84, 39, 71, 16]
export const piece = (x: number, need: number) =>
  range(need).reduce((a, k) => mod(a + bends[k] * x ** k), 0)
const inverse = (n: number) => {
  let out = 1
  for (let i = 0; i < prime - 2; i++) out = mod(out * n)
  return out
}
// The value at zero of the curve through these points
export const atZero = (points: [x: number, y: number][]) =>
  points.reduce(
    (sum, [x, y], i) =>
      mod(
        sum +
          y *
            points.reduce(
              (a, [other], j) => (i === j ? a : mod(a * mod(-other) * inverse(mod(x - other)))),
              1,
            ),
      ),
    0,
  )
// Which codes from 0 to 99 would fit what the thieves have?
export const fitting = (s: Pieces) => {
  const have = range(s.stolen).map((i): [number, number] => [i + 1, piece(i + 1, s.need)])
  if (have.length >= s.need) return [atZero(have.slice(0, s.need))]
  return range(100)
}
export const cyPieces = bench<Pieces>({
  start: () => ({ all: 3, need: 3, stolen: 2, ill: 2 }),
  above: (s) => [
    { slide: 'all', name: 'Pieces that are handed out', value: s.all, min: 2, max: 6 },
    { slide: 'need', name: 'Pieces that are needed', value: s.need, min: 2, max: s.all },
    { slide: 'stolen', name: 'Pieces that were stolen', value: s.stolen, min: 0, max: s.all },
    { slide: 'ill', name: 'People who can’t come', value: s.ill, min: 0, max: s.all },
  ],
  act: (s, what, value) => {
    const next = { ...s, [what]: Number(value) }
    return {
      ...next,
      need: Math.min(next.need, next.all),
      stolen: Math.min(next.stolen, next.all),
      ill: Math.min(next.ill, next.all),
    }
  },
  scene: (s) => {
    const fit = new Set(fitting(s)),
      here = s.all - s.ill
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          name: 'Who has which piece?',
          slots: range(s.all).map((i) => ({
            name: holders[i],
            cells: [
              {
                text: String(piece(i + 1, s.need)),
                tone: (i < s.stolen ? 'bad' : undefined) as Tone | undefined,
              },
              {
                text: i < s.stolen ? 'stolen' : i >= here ? 'ill' : 'here',
                tone: (i < s.stolen ? 'bad' : i >= here ? 'gone' : 'good') as Tone,
              },
            ],
          })),
        },
        {
          kind: 'pixels',
          name: 'Codes that are still possible for the thieves',
          high: 120,
          pics: [
            {
              rows: range(5).map((r) =>
                range(20)
                  .map((c) =>
                    fit.has(r * 20 + c) ? (fit.size === 1 ? 'd' : (r + c) % 2 ? '3' : '4') : '.',
                  )
                  .join(''),
              ),
            },
          ],
        },
      ],
      note: 'Each square is a code from 0 to 99. The pieces are numbers on a curve, calculated with a clock of 101',
    }
  },
  facts: (s) => [
    ['Codes that the thieves have to try', fitting(s).length],
    ['Can the safe be opened?', s.all - s.ill >= s.need ? 'yes' : 'no'],
  ],
  say: (s) => {
    const open = s.all - s.ill >= s.need,
      safe = s.stolen < s.need
    if (!safe)
      return `The thieves have ${plural(s.stolen, 'piece')}, and ${s.need} are enough. They put a curve through them and read the code: ${atZero(range(s.need).map((i): [number, number] => [i + 1, piece(i + 1, s.need)]))}.`
    if (!open)
      return `The thieves know nothing, but you can’t open the safe, either. ${s.need} pieces are needed, and only ${s.all - s.ill} ${s.all - s.ill === 1 ? 'is' : 'are'} here.`
    if (!s.stolen)
      return 'The safe opens. Now suppose that somebody steals a few pieces. How many can you afford to lose?'
    return `With ${plural(s.stolen, 'stolen piece')}, all 100 codes are still possible. They don’t have half of the secret. They have nothing. And the safe still opens.`
  },
  now: (s) => ({
    codes: fitting(s).length,
    opens: s.all - s.ill >= s.need ? 1 : 0,
    stolen: s.stolen,
    ill: s.ill,
  }),
})

// A cave with two ways in and a locked door at the back
type Cave = {
  who: 'Ottilie' | 'Ruben'
  rounds: number
  passed: number
  caught: number
  roll: number
  last?: { went: 0 | 1; call: 0 | 1; ok: boolean }
}
const sides = ['left', 'right']
export const cyCave = bench<Cave>({
  start: () => ({ who: 'Ottilie', rounds: 0, passed: 0, caught: 0, roll: 0 }),
  above: (s) => [
    {
      pick: 'who',
      name: 'Who goes in?',
      value: s.who,
      options: [
        ['Ottilie', 'Ottilie says: “I know the code”'],
        ['Ruben', 'Ruben says: “I know the code”'],
      ],
    },
  ],
  below: (s) => [
    { do: 'one', name: 'One round', main: true, off: s.last?.ok === false },
    { do: 'five', name: 'Five rounds', off: s.last?.ok === false },
  ],
  act: (s, what, value) => {
    if (what === 'who') return { ...s, who: value as Cave['who'], rounds: 0, passed: 0, last: undefined }
    let next = s
    for (let i = 0; i < (what === 'five' ? 5 : 1) && next.last?.ok !== false; i++) {
      const roll = dice(next.roll * 61 + 17)
      const went = (roll() < 0.5 ? 0 : 1) as 0 | 1,
        call = (roll() < 0.5 ? 0 : 1) as 0 | 1,
        ok = next.who === 'Ottilie' || went === call
      next = {
        ...next,
        roll: next.roll + 1,
        rounds: next.rounds + 1,
        passed: next.passed + (ok ? 1 : 0),
        caught: next.caught || (ok ? 0 : 1),
        last: { went, call, ok },
      }
    }
    return next
  },
  scene: (s) => {
    const l = s.last,
      through = l && l.ok && l.went !== l.call
    return {
      parts: [
        {
          kind: 'web',
          name: 'The cave from above',
          high: 170,
          nodes: [
            { id: 'you', text: 'you wait here', x: 0, y: 1, tone: 'new' as Tone },
            {
              id: 'left',
              text: 'left',
              x: 1.2,
              y: 0,
              tone: (l ? (l.call === 0 ? (l.ok ? 'good' : 'bad') : undefined) : undefined) as
                Tone | undefined,
            },
            {
              id: 'right',
              text: 'right',
              x: 1.2,
              y: 2,
              tone: (l ? (l.call === 1 ? (l.ok ? 'good' : 'bad') : undefined) : undefined) as
                Tone | undefined,
            },
            { id: 'door', text: 'door with a code', x: 2.4, y: 1, tone: 'hot' as Tone },
          ],
          ways: [
            { from: 'you', to: 'left' },
            { from: 'you', to: 'right' },
            { from: 'left', to: 'door' },
            { from: 'right', to: 'door' },
          ],
        },
        {
          kind: 'lines',
          name: 'What you saw',
          lines: l
            ? [
                [{ text: `${s.who} went in. You didn’t see which way.` }],
                [
                  { text: 'You called: ' },
                  { text: `“Come out on the ${sides[l.call]}!”`, tone: 'hot' as Tone },
                ],
                [
                  {
                    text: l.ok
                      ? `${s.who} came out on the ${sides[l.call]}.`
                      : `${s.who} came out on the ${sides[l.went]}.`,
                    tone: (l.ok ? 'good' : 'bad') as Tone,
                  },
                ],
              ]
            : [[{ text: 'nothing yet' }]],
        },
      ],
      note: l
        ? through
          ? 'Hidden from you: it took a walk through the door'
          : l.ok
            ? 'Hidden from you: it was the same side anyway, without the door'
            : 'The door stayed shut'
        : 'Left and right only meet at the door',
    }
  },
  facts: (s) => [
    ['Rounds passed', s.passed],
    [
      'Luck alone would do that',
      s.last?.ok === false ? '–' : s.passed ? '1 in ' + (2 ** s.passed).toLocaleString('en-US') : '–',
    ],
  ],
  say: (s) => {
    if (!s.last)
      return 'You turn around, somebody goes in on the left or on the right, and then you call out a side. Who can always come out there?'
    if (!s.last.ok)
      return `After ${plural(s.rounds, 'round')}, it’s over. ${s.who} stood on the wrong side and couldn’t get through the door. Somebody who doesn’t know the code guesses right only half of the time.`
    if (s.passed >= 10)
      return `${s.passed} times in a row. Without the code, that would be 1 in ${(2 ** s.passed).toLocaleString('en-US')}. You’re convinced, and you still don’t know a single digit.`
    return s.passed < 3
      ? 'That could’ve been luck. Once more.'
      : 'It’s getting hard to believe in luck. Each further round cuts the doubt in half.'
  },
  now: (s) => ({
    sure: s.last?.ok === false || !s.passed ? 0 : +(100 * (1 - 0.5 ** s.passed)).toFixed(3),
    caught: s.caught,
    rounds: s.rounds,
  }),
})

// Ten messages between Ana and Ben, and a thief who copies the key from the phone at one of them
type Ratchet = { way: 'one' | 'chain' | 'both'; at: number }
// Two messages from Ana, then two from Ben, and so on. The thief copies Ana’s phone. With the third way, the
// copy is worthless as soon as Ana sends something after a reply, because then there’s a fresh secret in it.
export const readable = (s: Ratchet) => {
  const turn = (m: number) => Math.floor((m - 1) / 2),
    until = turn(s.at) + (turn(s.at) % 2 ? 0 : 1)
  return range(10).filter((i) =>
    s.way === 'one' ? true : i + 1 >= s.at && (s.way === 'chain' || turn(i + 1) <= until),
  )
}
const talk = [
  'Are you up?',
  'I can’t sleep',
  'Now I am',
  'What is it?',
  'I’m going to quit',
  'Don’t tell anybody',
  'Promise',
  'Still have the code?',
  'It’s 7734',
  'Breakfast at 9?',
]
export const cyRatchet = bench<Ratchet>({
  start: () => ({ way: 'one', at: 5 }),
  above: (s) => [
    {
      pick: 'way',
      name: 'The key',
      value: s.way,
      options: [
        ['one', 'one for everything'],
        ['chain', 'a new one from the old one'],
        ['both', 'and something fresh with each reply'],
      ],
    },
    { slide: 'at', name: 'The thief copies Ana’s phone at message', value: s.at, min: 1, max: 10 },
  ],
  act: (s, what, value) =>
    what === 'way' ? { ...s, way: value as Ratchet['way'] } : { ...s, at: Number(value) },
  scene: (s) => {
    const open = new Set(readable(s))
    return {
      parts: [
        {
          kind: 'lines',
          name: 'What the thief can read',
          lines: talk.map((t, i) => [
            { text: String(i + 1).padStart(2) + (i % 4 < 2 ? '  Ana  ' : '  Ben  ') },
            {
              text: open.has(i) ? t : '▒'.repeat(Math.max(6, t.length)),
              tone: (open.has(i) ? 'bad' : 'good') as Tone,
            },
            { text: i + 1 === s.at ? '  ← copied here' : '' },
          ]),
        },
        {
          kind: 'row',
          name: 'The keys',
          from: false,
          cells: range(10).map((i) => ({
            text:
              s.way === 'one'
                ? 'K'
                : s.way === 'chain'
                  ? 'K' + (i + 1)
                  : 'ABCDE'[Math.floor(i / 2)] + ((i % 2) + 1),
            tone: (open.has(i) ? 'bad' : 'good') as Tone,
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Older messages lost', readable(s).filter((i) => i + 1 < s.at).length],
    ['Later messages lost', readable(s).filter((i) => i + 1 > s.at).length],
  ],
  say: (s) => {
    if (s.way === 'one')
      return 'One key for all ten. The thief only had the phone for a minute and can read everything: what was, and what’s still to come.'
    if (s.way === 'chain')
      return s.at === 1
        ? 'The chain only goes forward. But the thief was there at the beginning and simply walks along.'
        : 'Each key is the fingerprint of the one before it, and the old ones are thrown away. There’s no way back to them. But forward, the thief can do the same calculation as the phone.'
    return 'With each reply, the phones mix in a fresh secret that the thief never saw. After at most one round of question and answer, the copied key is worthless. The conversation has healed by itself.'
  },
  now: (s) => ({
    read: readable(s).length,
    way: s.way === 'one' ? 0 : s.way === 'chain' ? 1 : 2,
    at: s.at,
  }),
})

// The hotel that forgets: six wishes, and three ways to grant each of them
type Way = { name: string; works: boolean; loot: number; say: string }
const wishes: [id: string, ways: Way[]][] = [
  [
    'Open the room',
    [
      {
        name: 'full list',
        works: true,
        loot: 2,
        say: 'The server knows who’s in which room, and when each door was opened. So does everybody who breaks in.',
      },
      {
        name: 'signed key',
        works: true,
        loot: 0,
        say: 'The phone carries a signed ticket: room 7, until Sunday. The door checks the signature. It doesn’t need to know a name.',
      },
      { name: 'nothing', works: false, loot: 0, say: 'Now nobody gets into their room.' },
    ],
  ],
  [
    'Breakfast',
    [
      {
        name: 'file per guest',
        works: true,
        loot: 3,
        say: 'Who’s allergic to what, by name, for ten years. That’s health data.',
      },
      {
        name: 'room, 1 day',
        works: true,
        loot: 0,
        say: 'The kitchen gets a note: “room 7, no nuts.” In the evening, it’s thrown away.',
      },
      {
        name: 'nothing',
        works: false,
        loot: 0,
        say: 'The kitchen doesn’t know about the nuts. That can end badly.',
      },
    ],
  ],
  [
    'Over 18 at the bar',
    [
      {
        name: 'passport copy',
        works: true,
        loot: 3,
        say: 'Eight thousand passports, to answer one question with yes or no.',
      },
      {
        name: 'proof: “yes”',
        works: true,
        loot: 0,
        say: 'The phone proves one thing: over 18. No name, no birthday, and the bar can’t look up anything.',
      },
      { name: 'nothing', works: false, loot: 0, say: 'Without a check, the bar loses its license.' },
    ],
  ],
  [
    'How full are we?',
    [
      {
        name: 'all stays',
        works: true,
        loot: 2,
        say: 'Each stay by name, for a curve on a Monday morning.',
      },
      {
        name: 'noisy sums',
        works: true,
        loot: 0,
        say: 'For each day, only a number, and it’s off by one or two. For planning, that’s plenty.',
      },
      { name: 'nothing', works: false, loot: 0, say: 'The director’s planning blindly now.' },
    ],
  ],
  [
    'Write to the front desk',
    [
      {
        name: 'on the server',
        works: true,
        loot: 2,
        say: 'All conversations are on the server, in plain text. Some are about reasons for a trip.',
      },
      {
        name: 'end to end',
        works: true,
        loot: 0,
        say: 'The server only carries closed envelopes, and after checkout, the keys are deleted.',
      },
      {
        name: 'nothing',
        works: false,
        loot: 0,
        say: 'Guests have to come down in their bathrobe to ask for a pillow.',
      },
    ],
  ],
  [
    'The invoice',
    [
      {
        name: 'everything',
        works: true,
        loot: 2,
        say: 'With the minibar, the movies and the phone calls. For ten years.',
      },
      {
        name: 'what’s required',
        works: true,
        loot: 1,
        say: 'The law wants an invoice, with a name, for years. So it’s kept, in a locked archive, and without the movies.',
      },
      { name: 'nothing', works: false, loot: 0, say: 'The tax office would like to have a word.' },
    ],
  ],
]
type Hotel = { ways: number[]; last?: number }
export const cyForget = bench<Hotel>({
  start: () => ({ ways: wishes.map(() => 0) }),
  tap: (s, what) => {
    const at = wishes.findIndex((w) => w[0] === what)
    return at >= 0 ? `${what}: try “${wishes[at][1][(s.ways[at] + 1) % 3].name}”` : undefined
  },
  act: (s, _, value) => {
    const at = wishes.findIndex((w) => w[0] === value)
    return at < 0 ? s : { ways: s.ways.map((w, i) => (i === at ? (w + 1) % 3 : w)), last: at }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        wide: true,
        name: 'Tap on the right side to do it another way',
        slots: wishes.map(([name, ways], i) => {
          const w = ways[s.ways[i]]
          return {
            name,
            cells: [
              {
                id: name,
                text: w.name,
                tone: (!w.works ? 'gone' : w.loot > 1 ? 'bad' : w.loot ? 'hot' : 'good') as Tone,
              },
            ],
          }
        }),
      },
      {
        kind: 'bars',
        name: 'Tonight, somebody steals the whole server',
        top: 14,
        bars: wishes.map(([name, ways], i) => ({
          name: name.split(' ')[0] === 'How' ? 'full?' : name.split(' ').at(-1)!,
          value: ways[s.ways[i]].loot,
          say: String(ways[s.ways[i]].loot),
          tone: (ways[s.ways[i]].loot > 1 ? 'bad' : ways[s.ways[i]].loot ? 'hot' : 'good') as Tone,
        })),
      },
    ],
  }),
  facts: (s) => [
    ['Wishes granted', wishes.filter((w, i) => w[1][s.ways[i]].works).length + ' of 6'],
    ['What a thief finds', wishes.reduce((a, w, i) => a + w[1][s.ways[i]].loot, 0) + ' of 14'],
  ],
  say: (s) => {
    const loot = wishes.reduce((a, w, i) => a + w[1][s.ways[i]].loot, 0),
      works = wishes.every((w, i) => w[1][s.ways[i]].works)
    if (works && loot <= 1)
      return 'Everything works, and a thief finds a few invoices. The Marabou knows that you’re allowed in, that you’re old enough, and that you don’t eat nuts. It doesn’t know more, because it doesn’t need more.'
    if (s.last === undefined)
      return 'Six wishes, and for each of them, the hotel keeps a full list. It’s convenient, and it’s all there for the taking.'
    return wishes[s.last][1][s.ways[s.last]].say
  },
  now: (s) => ({
    works: wishes.filter((w, i) => w[1][s.ways[i]].works).length,
    loot: wishes.reduce((a, w, i) => a + w[1][s.ways[i]].loot, 0),
  }),
})
