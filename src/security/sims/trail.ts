import { bench, big, dice, plural, range, type Tone } from '../kit.ts'

// An ordinary day, and who writes it down
type Day = { phone: boolean; tram: boolean; map: boolean; card: boolean; points: boolean }
type Entry = { at: string; who: string; text: string }
const records: Record<keyof Day, Entry[]> = {
  phone: [
    { at: '07:12', who: 'phone company', text: 'near Lake Street' },
    { at: '14:20', who: 'phone company', text: 'near the market' },
    { at: '22:40', who: 'phone company', text: 'near Lake Street' },
  ],
  tram: [
    { at: '08:04', who: 'tram', text: 'Lake Street → harbor' },
    { at: '13:51', who: 'tram', text: 'harbor → market' },
  ],
  map: [{ at: '13:55', who: 'map app', text: 'route to Dr. Moor, 1st floor' }],
  card: [{ at: '15:10', who: 'bank', text: '€6.40, café by the market' }],
  points: [{ at: '17:45', who: 'supermarket', text: 'pickles, vitamins for two' }],
}
export const diary = (s: Day) =>
  (Object.keys(records) as (keyof Day)[])
    .flatMap((k) => (s[k] ? records[k] : []))
    .sort((a, b) => a.at.localeCompare(b.at))
export const cyTrail = bench<Day>({
  start: () => ({ phone: true, tram: true, map: true, card: true, points: true }),
  above: (s) => [
    { turn: 'phone', name: 'Phone switched on', on: s.phone },
    { turn: 'tram', name: 'Tram card instead of a paper ticket', on: s.tram },
    { turn: 'map', name: 'Map app on the way', on: s.map },
    { turn: 'card', name: 'Pay by card', on: s.card },
    { turn: 'points', name: 'Collect points at the supermarket', on: s.points },
  ],
  act: (s, what, value) => ({ ...s, [what]: !!value }),
  scene: (s) => {
    const list = diary(s),
      telling = s.map || s.points
    return {
      parts: [
        {
          kind: 'lines',
          name: 'Your day, as others wrote it down',
          lines: list.length
            ? list.map((e) => [
                { text: e.at + '  ' },
                { text: e.who, tone: 'hot' as Tone },
                { text: '  ' + e.text },
              ])
            : [[{ text: 'nothing at all' }]],
        },
        {
          kind: 'slots',
          wide: true,
          name: 'What somebody could tell from it',
          slots: [
            ['Where you live', s.phone || s.tram],
            ['Where you work', s.tram],
            ['That you were at a doctor’s', s.map],
            ['That you’re having a baby', telling],
          ].map(([name, yes]) => ({
            name: String(name),
            cells: [{ text: yes ? 'yes' : 'no', tone: (yes ? 'bad' : 'good') as Tone }],
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Lines', diary(s).length],
    ['Companies', new Set(diary(s).map((e) => e.who)).size],
  ],
  say: (s) => {
    const n = diary(s).length
    if (n === 8)
      return 'You haven’t told anybody about today. Five companies wrote down eight lines, and together, they’re a diary.'
    if (s.map || s.points)
      return s.map
        ? 'The address says a lot: on the first floor, there’s only Dr. Moor, who looks after pregnant people.'
        : 'Nobody was told. But vitamins for two and pickles, on the same receipt, were enough for a computer to guess it.'
    if (!n)
      return 'Not a single line. But nobody can reach you, either, and you’ve paid for everything in coins. Few people want to live that way each day.'
    return 'Your secret is yours again. What’s left is where you were, roughly. It was enough to leave out two things, and not everything.'
  },
  now: (s) => ({ secret: s.map || s.points ? 1 : 0, phone: s.phone ? 1 : 0, lines: diary(s).length }),
})

// Who writes to whom, without a word of what they write
const people: [name: string, x: number, y: number][] = [
  ['Hedda', 0, 0],
  ['Ben', 0, 2.2],
  ['Ana', 0.75, 1.1],
  ['Kaspar', 1.7, 1.1],
  ['Edda', 2.5, 1.1],
  ['Yara', 3.1, 0],
  ['Romy', 4, 0.7],
  ['Lorenz', 3.1, 2.2],
  ['Jasper', 4, 1.8],
]
const letters: [string, string, number][] = [
  ['Ana', 'Ben', 31],
  ['Ana', 'Hedda', 58],
  ['Ana', 'Kaspar', 22],
  ['Ben', 'Hedda', 47],
  ['Ben', 'Kaspar', 19],
  ['Hedda', 'Kaspar', 64],
  ['Kaspar', 'Edda', 3],
  ['Edda', 'Yara', 2],
  ['Edda', 'Lorenz', 4],
  ['Yara', 'Romy', 40],
  ['Lorenz', 'Jasper', 36],
]
export const clusters = (gone: string[]) => {
  const seen = new Set(gone),
    out: string[][] = []
  for (const [name] of people) {
    if (seen.has(name)) continue
    const list = [name]
    seen.add(name)
    for (const at of list)
      for (const [a, b] of letters)
        for (const [x, y] of [
          [a, b],
          [b, a],
        ])
          if (x === at && !seen.has(y)) {
            seen.add(y)
            list.push(y)
          }
    out.push(list)
  }
  return out
}
const sent = (name: string) => letters.filter((l) => l.includes(name)).reduce((a, l) => a + l[2], 0)
export const cyEnvelope = bench<{ gone: string[] }>({
  start: () => ({ gone: [] }),
  tap: (s, what) =>
    people.some((p) => p[0] === what)
      ? `${s.gone.includes(what) ? 'Bring back' : 'Take away'} ${what}`
      : undefined,
  act: (s, _, value) => ({
    gone: s.gone.includes(String(value))
      ? s.gone.filter((g) => g !== value)
      : [...s.gone, String(value)],
  }),
  scene: (s) => {
    const groups = clusters(s.gone),
      tones: Tone[] = ['hot', 'good', 'new', 'bad']
    return {
      parts: [
        {
          kind: 'web',
          name: 'Tap on somebody to take them away',
          high: 190,
          nodes: people.map(([id, x, y]) => ({
            id,
            text: id,
            x,
            y,
            tone: s.gone.includes(id)
              ? 'gone'
              : groups.length > 1
                ? tones[groups.findIndex((g) => g.includes(id)) % 4]
                : undefined,
          })),
          ways: letters
            .filter(([a, b]) => !s.gone.includes(a) && !s.gone.includes(b))
            .map(([from, to, n]) => ({ from, to, text: String(n) })),
        },
        {
          kind: 'bars',
          name: 'Letters in a month',
          bars: people.map(([name]) => ({
            name,
            value: sent(name),
            say: String(sent(name)),
            tone: s.gone.includes(name) ? 'gone' : undefined,
          })),
        },
      ],
      note: 'The numbers say how many letters. Nobody has opened any of them',
    }
  },
  facts: (s) => [
    ['Groups', clusters(s.gone).length],
    ['Taken away', s.gone.length],
  ],
  say: (s) => {
    const n = clusters(s.gone).length
    if (!s.gone.length)
      return 'Nine people. Hedda writes the most by far. Is Hedda also the one who holds it all together?'
    if (s.gone.length === 1 && n >= 3)
      return 'Edda writes nine letters a month, fewer than anybody else. But without Edda, there are three groups that no longer know of each other. Somebody who wants to break this circle now knows whose door to knock on.'
    if (s.gone.length === 1)
      return n > 1
        ? `Without ${s.gone[0]}, there are ${n} groups. Is there somebody who matters even more?`
        : `Without ${s.gone[0]}, everybody is still connected. The others simply write around the gap.`
    return `${plural(s.gone.length, 'person is', 'people are')} gone, and there are ${plural(n, 'group')} left. Can you do that by taking away just one?`
  },
  now: (s) => ({ groups: clusters(s.gone).length, gone: s.gone.length }),
})

// The same invisible guest on four websites
type Shops = { jar: 'one' | 'own' | 'none'; login: boolean; seen: string[]; fresh: number }
const shops: [id: string, name: string, what: string][] = [
  ['news', 'The news', 'politics, left column'],
  ['shoes', 'Shoe shop', 'hiking boots, size 39'],
  ['clinic', 'Dr. Moor', 'trouble sleeping'],
  ['bank', 'Loans', '5,000 euros, urgent'],
]
const codeFor = (n: number) => 'u-' + (1000 + Math.floor(dice(n * 37 + 9)() * 9000))
export const notes = (s: Shops) =>
  s.seen.map((id, i) => {
    const at = shops.findIndex((x) => x[0] === id)
    const label = s.login
      ? 'ana@mail'
      : s.jar === 'one'
        ? codeFor(1)
        : s.jar === 'own'
          ? codeFor(10 + at)
          : codeFor(100 + i)
    return { label, shop: shops[at] }
  })
// How many different websites are behind the label that knows the most?
export const most = (s: Shops) => {
  const by = new Map<string, Set<string>>()
  for (const n of notes(s)) by.set(n.label, (by.get(n.label) ?? new Set()).add(n.shop[0]))
  return Math.max(0, ...[...by.values()].map((v) => v.size))
}
export const cyShops = bench<Shops>({
  start: () => ({ jar: 'one', login: false, seen: [], fresh: 0 }),
  above: (s) => [
    {
      pick: 'jar',
      name: 'The cookies of strangers',
      value: s.jar,
      options: [
        ['one', 'One jar for all'],
        ['own', 'A jar for each website'],
        ['none', 'No jar at all'],
      ],
    },
    { turn: 'login', name: 'Log in with the same email everywhere', on: s.login },
  ],
  below: (s) => shops.map(([id, name]) => ({ do: id, name, off: s.seen.length >= 8 })),
  act: (s, what, value) =>
    what === 'jar'
      ? { ...s, jar: value as Shops['jar'] }
      : what === 'login'
        ? { ...s, login: !!value }
        : { ...s, seen: [...s.seen, what] },
  scene: (s) => {
    const list = notes(s)
    return {
      parts: [
        {
          kind: 'web',
          high: 130,
          nodes: [
            ...shops.map(([id, name], i) => ({
              id,
              text: name,
              x: i,
              y: 0,
              tone: (s.seen.includes(id) ? 'hot' : undefined) as Tone | undefined,
            })),
            { id: 'ad', text: 'ad company', x: 1.5, y: 1.4, tone: 'bad' as Tone },
          ],
          ways: shops
            .filter((x) => s.seen.includes(x[0]))
            .map(([id]) => ({ from: id, to: 'ad', one: true })),
        },
        {
          kind: 'lines',
          name: 'The notebook of the ad company',
          lines: list.length
            ? list.map((n) => [
                {
                  text: n.label,
                  tone: (list.filter((x) => x.label === n.label && x.shop[0] !== n.shop[0]).length
                    ? 'bad'
                    : 'good') as Tone,
                },
                { text: '  ' + n.shop[2] },
              ])
            : [[{ text: 'still empty' }]],
        },
      ],
      note: 'Each of the four pages shows a tiny picture from the same ad company',
    }
  },
  facts: (s) => [
    ['Pages visited', s.seen.length],
    ['Websites behind one label', most(s)],
  ],
  say: (s) => {
    const n = most(s)
    if (!s.seen.length)
      return 'Visit a few pages. None of them belongs to the ad company, and you’ve never been on its website.'
    if (s.login)
      return 'The jars don’t matter now. All four shops know your email, and they compare. That’s why it’s good to have more than one address.'
    if (n > 1)
      return `All of these lines have the same label. No name, but ${plural(n, 'website')}, and the ad company knows: it’s the same person each time.`
    if (new Set(s.seen).size < 2) return 'One line. Go on to the next page.'
    return s.jar === 'own'
      ? 'The same company is on every page, but in each one, it meets a different label. So it can count visitors, and it can’t follow anybody.'
      : 'Without a cookie, each visit is a new person. Some pages will complain about that.'
  },
  now: (s) => ({
    most: most(s),
    sites: new Set(s.seen).size,
    visits: s.seen.length,
    jar: s.jar === 'one' ? 0 : 1,
  }),
})

// What a browser tells about itself. Each bit halves the number of people who look the same.
const traits: [name: string, own: string, bits: number, usual: string][] = [
  ['time zone', 'Lisbon', 3, 'London'],
  ['language', 'Portuguese, then Danish', 6, 'English'],
  ['screen', '1733 × 975', 5, '1920 × 1080'],
  ['version', '141.0.7390', 5, '141'],
  ['letter shapes', '214 fonts', 9, 'only the basic ones'],
  ['graphics', 'how a circle looks', 8, 'always white'],
]
const city = 8e6
type Face = { calm: number[] }
export const bitsOf = (s: Face) => traits.reduce((a, t, i) => a + (s.calm.includes(i) ? 0.5 : t[2]), 0)
export const alike = (s: Face) => Math.max(1, Math.round(city / 2 ** bitsOf(s)))
export const cyFace = bench<Face>({
  start: () => ({ calm: [] }),
  above: (s) =>
    traits.map((t, i) => ({
      turn: String(i),
      name: `${t[0]}: ${s.calm.includes(i) ? t[3] : t[1]}`,
      on: s.calm.includes(i),
    })),
  act: (s, what, value) => ({ calm: value ? [...s.calm, +what] : s.calm.filter((c) => c !== +what) }),
  scene: (s) => {
    let left = city
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          name: 'People in a large city who look the same',
          slots: [
            { name: 'everybody', cells: [{ text: big(city), tone: 'soft' as Tone }] },
            ...traits.map((t, i) => {
              left /= 2 ** (s.calm.includes(i) ? 0.5 : t[2])
              const n = Math.max(1, Math.round(left))
              return {
                name: 'with your ' + t[0],
                cells: [
                  {
                    text: n <= 1 ? 'only you' : n.toLocaleString('en-US'),
                    tone: (n <= 1 ? 'bad' : n < 1000 ? 'hot' : 'good') as Tone,
                  },
                ],
              }
            }),
          ],
        },
      ],
      note: 'The bits are typical values. A switch makes your browser answer like everybody else’s',
    }
  },
  facts: (s) => [
    ['Bits in total', bitsOf(s)],
    ['People like you', alike(s).toLocaleString('en-US')],
  ],
  say: (s) => {
    const n = alike(s)
    if (n <= 1)
      return `${bitsOf(s)} bits would be enough to tell ${big(2 ** Math.round(bitsOf(s)))} people apart, and the city only has 8 million. You don’t need a name tag. You are one.`
    if (n < 1000)
      return `About ${n.toLocaleString('en-US')} people look like you. Better, but together with the address of your street, it’s just you again.`
    return `Now you’re one of ${n.toLocaleString('en-US')}. You didn’t hide. You only stopped telling the things that hardly anybody else has.`
  },
  now: (s) => ({ alike: alike(s), calm: s.calm.length }),
})

// Twelve patients. The names are gone.
const patients: [age: number, code: string, pet: string, ill: string][] = [
  [24, '20144', 'cat', 'allergy'],
  [27, '20149', 'dog', 'broken arm'],
  [29, '20357', 'none', 'insomnia'],
  [33, '20144', 'dog', 'migraine'],
  [36, '20148', 'cat', 'allergy'],
  [38, '20351', 'parrot', 'insomnia'],
  [41, '20355', 'none', 'allergy'],
  [45, '20351', 'cat', 'broken arm'],
  [47, '20149', 'none', 'migraine'],
  [52, '20358', 'dog', 'heart'],
  [55, '20144', 'none', 'heart'],
  [58, '20357', 'cat', 'heart'],
]
type Names = { age: number; code: number; pet: boolean }
const steps = [1, 10, 20]
export const blurred = (s: Names) =>
  patients.map(([age, code, pet]) => {
    const w = steps[s.age],
      from = w === 1 ? age : 20 + Math.floor((age - 20) / w) * w
    return [
      w === 1 ? String(age) : `${from}–${from + w - 1}`,
      code.slice(0, [5, 3, 2][s.code]) + '•'.repeat([0, 2, 3][s.code]),
      s.pet ? pet : '–',
    ]
  })
export const groupSizes = (s: Names) => {
  const keys = blurred(s).map((r) => r.join('|'))
  return keys.map((k) => keys.filter((x) => x === k).length)
}
// Groups of at least two people who all have the same illness
export const sameIllness = (s: Names) => {
  const keys = blurred(s).map((r) => r.join('|'))
  return [...new Set(keys)].filter((k) => {
    const ill = patients.filter((_, i) => keys[i] === k).map((p) => p[3])
    return ill.length > 1 && new Set(ill).size === 1
  }).length
}
export const cyNames = bench<Names>({
  start: () => ({ age: 0, code: 0, pet: true }),
  above: (s) => [
    {
      slide: 'age',
      name: 'The age',
      value: s.age,
      min: 0,
      max: 2,
      show: ['exact', 'ten years', 'twenty years'][s.age],
    },
    {
      slide: 'code',
      name: 'The postal code',
      value: s.code,
      min: 0,
      max: 2,
      show: ['complete', '3 digits', '2 digits'][s.code],
    },
    { turn: 'pet', name: 'Show the pet', on: s.pet },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'pet' ? !!value : Number(value) }),
  scene: (s) => {
    const rows = blurred(s),
      n = groupSizes(s)
    return {
      parts: [
        {
          kind: 'grid',
          heads: ['age', 'code', 'pet', 'illness'],
          rows: rows.map((r, i) =>
            [...r, patients[i][3]].map((text, k) => ({
              text,
              tone: (k === 3 ? 'soft' : n[i] === 1 ? 'bad' : n[i] < 3 ? 'hot' : 'good') as Tone,
            })),
          ),
        },
      ],
      note: 'Red: nobody else has the same three values. Green: at least three people do',
    }
  },
  facts: (s) => [
    ['Alone in the list', groupSizes(s).filter((n) => n === 1).length + ' of 12'],
    ['Smallest group', Math.min(...groupSizes(s))],
  ],
  say: (s) => {
    const n = groupSizes(s),
      alone = n.filter((x) => x === 1).length
    if (Math.min(...n) >= 3) {
      return sameIllness(s)
        ? 'Nobody’s alone anymore. But look at one of the groups: all of them have the same illness. So if you know that somebody’s in it, you know everything.'
        : 'Each person looks like at least two others. And doctors can still count which illnesses come with which age.'
    }
    if (alone)
      return `${plural(alone, 'person is', 'people are')} the only one with these three values. Whoever knows the neighbor with the parrot knows about the insomnia, too.`.replace(
        'people are the only one',
        'people are the only ones',
      )
    return 'Nobody’s alone, but there are still pairs. If one of the two talks, the other one is known.'
  },
  now: (s) => ({
    small: Math.min(...groupSizes(s)),
    alone: groupSizes(s).filter((n) => n === 1).length,
    same: sameIllness(s),
  }),
})

// Only averages, and only for five people or more. Two such answers are enough.
const staff: [name: string, wage: number][] = [
  ['Ana', 2810],
  ['Ben', 2640],
  ['Edda', 3120],
  ['Hedda', 3890],
  ['Jasper', 2450],
  ['Kaspar', 3475],
  ['Romy', 2590],
  ['Samir', 3660],
]
type Ask = { on: string[]; blur: boolean; asked: { on: string[]; sum: number }[]; refused: boolean }
const least = 5
const euros = (n: number) =>
  '€' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const sumOf = (on: string[]) => staff.filter((p) => on.includes(p[0])).reduce((a, p) => a + p[1], 0)
// Two questions that differ by one person give that person away.
export const revealed = (asked: Ask['asked']) => {
  for (const a of asked)
    for (const b of asked) {
      const more = a.on.filter((n) => !b.on.includes(n))
      if (more.length === 1 && b.on.every((n) => a.on.includes(n)) && a.on.length === b.on.length + 1)
        return { name: more[0], wage: a.sum - b.sum }
    }
  return undefined
}
export const cyAsk = bench<Ask>({
  start: () => ({ on: staff.map((p) => p[0]), blur: false, asked: [], refused: false }),
  above: (s) => [{ turn: 'blur', name: 'Change each answer by a small random amount', on: s.blur }],
  below: (s) => [{ do: 'ask', name: 'Ask for the average', main: true, off: s.asked.length >= 6 }],
  tap: (s, what) => {
    const name = staff[+what]?.[0]
    return name && `${s.on.includes(name) ? 'Leave out' : 'Count'} ${name}`
  },
  act: (s, what, value) => {
    if (what === 'blur') return { ...s, blur: !!value, asked: [], refused: false }
    if (what !== 'ask') {
      const name = staff[+value!][0]
      return {
        ...s,
        refused: false,
        on: s.on.includes(name)
          ? s.on.filter((n) => n !== name)
          : staff.map((p) => p[0]).filter((n) => n === name || s.on.includes(n)),
      }
    }
    if (s.on.length < least) return { ...s, refused: true }
    const roll = dice(s.asked.length * 53 + s.on.length * 7 + 2)
    const off = s.blur ? Math.round((roll() - 0.5) * 2400) : 0
    return { ...s, refused: false, asked: [...s.asked, { on: s.on, sum: sumOf(s.on) + off }] }
  },
  scene: (s) => {
    const r = revealed(s.asked)
    return {
      parts: [
        {
          kind: 'row',
          name: 'Who’s counted? Tap to change it',
          from: false,
          cells: staff.map(([name]) => ({
            text: name,
            tone: (s.on.includes(name) ? 'hot' : 'gone') as Tone,
          })),
        },
        {
          kind: 'lines',
          name: 'Answers so far',
          lines: s.asked.length
            ? s.asked.map((a) => {
                const out = staff.filter((p) => !a.on.includes(p[0])).map((p) => p[0])
                return [
                  { text: `${a.on.length} people${out.length ? ', without ' + out.join(', ') : ''}: ` },
                  { text: euros(a.sum / a.on.length), tone: 'hot' as Tone },
                ]
              })
            : [[{ text: 'none yet' }]],
        },
        ...(r
          ? [
              {
                kind: 'lines' as const,
                name: 'And a little arithmetic',
                lines: [
                  [
                    { text: `${r.name} earns ` },
                    {
                      text: '€' + r.wage.toLocaleString('en-US'),
                      tone: (s.blur ? 'good' : 'bad') as Tone,
                    },
                    { text: s.blur ? '. Or not.' : '' },
                  ],
                ],
              },
            ]
          : []),
      ],
      note: `The program only answers for ${least} people or more`,
    }
  },
  facts: (s) => [
    ['Questions', s.asked.length],
    ['Wages known', revealed(s.asked) && !s.blur ? 1 : 0],
  ],
  say: (s) => {
    const r = revealed(s.asked)
    if (s.refused)
      return `Only ${s.on.length} people? No answer. The program protects small groups. But does it remember what you’ve asked before?`
    if (r && s.blur) {
      const real = staff.find((p) => p[0] === r.name)![1]
      return `The same trick gives €${r.wage.toLocaleString('en-US')} now, and the truth is €${real.toLocaleString('en-US')}. The averages are only slightly off, but the difference between two of them is worthless.`
    }
    if (r)
      return `Two harmless averages, multiplied and subtracted. Now you know what ${r.name} earns, to the euro, and the program never broke its own rule.`
    return s.asked.length
      ? 'That’s only an average, and nobody can be found in it. Now leave out one person, and ask again.'
      : 'You may only ask for averages, and only for five people or more. Is that safe?'
  },
  now: (s) => ({ known: revealed(s.asked) && !s.blur ? 1 : 0, asked: s.asked.length }),
})

// A week of one phone on a map of ten by ten kilometers, one dot every two hours
type Dots = { when: 'all' | 'night' | 'work'; blur: number }
const home = [2.34, 7.12],
  work = [6.83, 3.21],
  clinic = [4.41, 5.28]
const sizesKm = [0, 0.1, 0.5, 2]
export const week = range(84).map((i) => {
  const day = Math.floor(i / 12),
    at = (i % 12) * 2,
    roll = dice(i * 29 + 7)
  const free = day >= 5
  const [x, y] =
    at < 7 || at >= 22
      ? home
      : day === 2 && at === 14
        ? clinic
        : !free && at >= 8 && at < 18
          ? work
          : [1 + roll() * 8, 1 + roll() * 8]
  return { day, at, x: x + (roll() - 0.5) * 0.06, y: y + (roll() - 0.5) * 0.06 }
})
const snap = (v: number, size: number) => (size ? (Math.floor(v / size) + 0.5) * size : v)
// 2,000 households on each square kilometer
export const homes = (blur: number) => (sizesKm[blur] ? Math.round(2000 * sizesKm[blur] ** 2) : 1)
export const cyDots = bench<Dots>({
  start: () => ({ when: 'all', blur: 0 }),
  above: (s) => [
    {
      pick: 'when',
      name: 'Show the dots from',
      value: s.when,
      options: [
        ['all', 'the whole week'],
        ['night', 'midnight to 6'],
        ['work', 'weekdays, 9 to 5'],
      ],
    },
    {
      slide: 'blur',
      name: 'Round each place to',
      value: s.blur,
      min: 0,
      max: 3,
      show: ['a few meters', '100 m', '500 m', '2 km'][s.blur],
    },
  ],
  act: (s, what, value) =>
    what === 'when' ? { ...s, when: value as Dots['when'] } : { ...s, blur: Number(value) },
  scene: (s) => {
    const size = sizesKm[s.blur]
    const shown = week.filter(
      (w) => s.when === 'all' || (s.when === 'night' ? w.at < 6 : w.day < 5 && w.at >= 10 && w.at < 17),
    )
    const at = s.when === 'night' ? home : s.when === 'work' ? work : undefined
    return {
      parts: [
        {
          kind: 'plane',
          size: 10,
          high: 230,
          areas: [
            { id: 'lake', x: 7.2, y: 6.4, w: 2.4, h: 3, tone: 'new' as Tone, text: 'lake' },
            ...(at && size
              ? [
                  {
                    id: 'cell',
                    x: snap(at[0], size) - size / 2,
                    y: snap(at[1], size) - size / 2,
                    w: size,
                    h: size,
                    tone: 'hot' as Tone,
                  },
                ]
              : []),
          ],
          dots: shown.map((w, i) => ({
            id: 'w' + i,
            x: snap(w.x, size),
            y: snap(w.y, size),
            tone: (s.when === 'night' ? 'bad' : s.when === 'work' ? 'hot' : 'black') as Tone,
          })),
        },
      ],
      note: '10 by 10 kilometers, seven days, no name',
    }
  },
  facts: (s) => [
    [
      'Dots',
      week.filter(
        (w) =>
          s.when === 'all' || (s.when === 'night' ? w.at < 6 : w.day < 5 && w.at >= 10 && w.at < 17),
      ).length,
    ],
    ['Homes at the place where it sleeps', homes(s.blur).toLocaleString('en-US')],
  ],
  say: (s) => {
    if (s.when === 'all') return 'A cloud of dots, and no name anywhere. Where does this phone sleep?'
    if (s.when === 'work')
      return s.blur
        ? 'Roughly where this person works. And on Wednesday at two, for once, there’s a dot somewhere else.'
        : 'From ten to five, always the same building. But on Wednesday at two, there’s one dot somewhere else. Look on a map: it’s a clinic.'
    if (!s.blur)
      return 'All dots of the night lie on a single house. There’s one doorbell, with a name on it. Now all the other dots have a name, too.'
    return s.blur === 1
      ? 'A hundred meters, and there are only twenty homes. One of them belongs to somebody who works down by the harbor. That’s quickly found.'
      : s.blur === 2
        ? 'Five hundred homes. The night doesn’t give anybody away now, and the city can still see which quarters need more trams.'
        : 'Eight thousand homes. Very private, and nearly useless: half the city has become a single dot.'
  },
  now: (s) => ({ homes: homes(s.blur), night: s.when === 'night' ? 1 : 0, blur: s.blur }),
})
