import { bench, dice, plural, range, type Cell, type Tone } from '../kit.ts'

// An evening in room 7, heard through the wall. Sizes in kilobytes.
type Evening = { https: boolean; name: boolean; pad: boolean }
type Visit = { at: string; site: string; words: string; kb: number; guess: string }
const evening: Visit[] = [
  { at: '20:55', site: 'lake-weather.example', words: 'Rain on Sunday', kb: 48, guess: 'the weather' },
  {
    at: '21:03',
    site: 'dr-moor.example',
    words: 'Your test is positive',
    kb: 312,
    guess: 'a result at Dr. Moor’s',
  },
  { at: '21:09', site: 'jobs.example', words: 'Apply by Friday', kb: 127, guess: 'a job offer' },
  {
    at: '21:20',
    site: 'films.example',
    words: 'The Silent Bay',
    kb: 1840000,
    guess: 'a film of 92 minutes',
  },
  { at: '23:12', site: 'letters.example', words: 'I miss you', kb: 2, guess: 'a short note' },
]
const box = 1000
const padded = (kb: number, pad: boolean) => (pad ? Math.ceil(kb / box) * box : kb)
// What the listener knows about a visit: 3 the words, 2 the address, 1 a good guess, 0 nothing
export const heard = (s: Evening, v: Visit) =>
  !s.https ? 3 : !s.name ? 2 : padded(v.kb, s.pad) === box ? 0 : 1
const sizeText = (kb: number) =>
  kb >= 1e6 ? (kb / 1e6).toFixed(1) + ' GB' : kb >= 1000 ? Math.round(kb / 100) / 10 + ' MB' : kb + ' KB'
export const cyRadio = bench<Evening>({
  start: () => ({ https: false, name: false, pad: false }),
  above: (s) => [
    { turn: 'https', name: 'Encrypt what’s on the pages', on: s.https },
    { turn: 'name', name: 'Hide the names of the websites, too', on: s.name },
    { turn: 'pad', name: 'Fill everything up to full megabytes', on: s.pad },
  ],
  act: (s, what, value) => ({ ...s, [what]: !!value }),
  scene: (s) => ({
    parts: [
      {
        kind: 'lines',
        name: 'What room 12 writes down',
        lines: evening.flatMap((v) => {
          const k = heard(s, v)
          return [
            [
              { text: v.at + '  ' },
              {
                text: k >= 2 ? v.site : '··················',
                tone: (k >= 2 ? 'bad' : undefined) as Tone | undefined,
              },
              { text: '  ' + sizeText(padded(v.kb, s.pad)) },
            ],
            [
              { text: '       ' },
              k === 3
                ? { text: `“${v.words}”`, tone: 'bad' as Tone }
                : k === 2
                  ? { text: 'words: scrambled', tone: 'good' as Tone }
                  : k === 1
                    ? { text: `the size fits: ${v.guess}`, tone: 'hot' as Tone }
                    : { text: 'something, somewhere', tone: 'good' as Tone },
            ],
          ]
        }),
      },
    ],
  }),
  facts: (s) => [
    ['Visits that are known or guessed', `${evening.filter((v) => heard(s, v)).length} of 5`],
    [
      'Sent for nothing',
      s.pad ? sizeText(evening.reduce((a, v) => a + padded(v.kb, true) - v.kb, 0)) : '0 KB',
    ],
  ],
  say: (s) => {
    const left = evening.filter((v) => heard(s, v)).length
    if (!s.https)
      return s.name || s.pad
        ? 'That doesn’t help as long as the pages themselves are open. Everybody can simply read along.'
        : 'Room 12 reads the whole evening like a postcard, with the result from the doctor in the middle.'
    if (!s.name)
      return 'The words are gone. But “dr-moor.example” at 21:03 says quite enough, doesn’t it?'
    if (left > 1)
      return 'No words, no names. But each page has its own size. Room 12 has looked at all of them before, and compares.'
    return 'Now all small pages look the same. The film still gives itself away: nothing else sends 1.8 gigabytes for 92 minutes. And room 12 knows *when* you were awake.'.replace(
      '*when*',
      'when',
    )
  },
  now: (s) => ({ known: evening.filter((v) => heard(s, v)).length, https: s.https ? 1 : 0 }),
})

// A question goes out. The first answer that fits is believed.
type Race = { bits: number; fakes: number; signed: boolean; asked: number; lied: number; round: number }
const bitsAt = [0, 16, 32]
const fakesAt = [1, 20, 200]
export const perQuestion = (s: Pick<Race, 'bits' | 'fakes' | 'signed'>) =>
  s.signed ? 0 : 1 - (1 - 1 / 2 ** bitsAt[s.bits]) ** fakesAt[s.fakes]
const ask = (s: Race, n: number): Race => {
  const roll = dice(s.round * 71 + s.asked + 3),
    p = perQuestion(s)
  let { asked, lied } = s
  for (let i = 0; i < n && !lied; i++) {
    asked++
    if (roll() < p) lied = asked
  }
  return { ...s, asked, lied }
}
export const cyRace = bench<Race>({
  start: () => ({ bits: 0, fakes: 0, signed: false, asked: 0, lied: 0, round: 1 }),
  above: (s) => [
    {
      slide: 'bits',
      name: 'Secret numbers in the question',
      value: s.bits,
      min: 0,
      max: 2,
      show: ['none', '1 of 65,536', '1 of 4 billion'][s.bits],
    },
    {
      slide: 'fakes',
      name: 'False answers per question',
      value: s.fakes,
      min: 0,
      max: 2,
      show: String(fakesAt[s.fakes]),
    },
    { turn: 'signed', name: 'The bank signs its address', on: s.signed },
  ],
  below: (s) => [
    { do: 'one', name: 'Ask once', main: true, off: !!s.lied || s.asked >= 2000 },
    { do: 'many', name: 'Ask 1,000 times', off: !!s.lied || s.asked >= 2000 },
  ],
  act: (s, what, value) =>
    what === 'one' || what === 'many'
      ? ask(s, what === 'one' ? 1 : 1000)
      : {
          ...s,
          [what]: what === 'signed' ? !!value : Number(value),
          asked: 0,
          lied: 0,
          round: s.round + 1,
        },
  scene: (s) => {
    const n = fakesAt[s.fakes]
    return {
      parts: [
        {
          kind: 'spans',
          to: 60,
          unit: 'thousandths of a second',
          ticks: [
            [0, '0'],
            [20, '20'],
            [40, '40'],
            [60, '60'],
          ],
          rows: [
            { name: 'you', bars: [{ id: 'q', from: 0, to: 5, text: '?', tone: 'hot' }] },
            {
              name: 'room 12',
              bars: [{ id: 'f', from: 6, to: 6 + 10 + n / 10, text: n + '×', tone: 'bad' }],
            },
            { name: 'real', bars: [{ id: 'r', from: 44, to: 52, text: 'ok', tone: 'good' }] },
          ],
        },
        {
          kind: 'slots',
          wide: true,
          name: 'What your computer believes',
          slots: [
            {
              name: 'bank.example is at',
              cells: [
                !s.asked
                  ? { text: '?', tone: 'soft' as Tone }
                  : s.lied
                    ? { text: 'room 12', tone: 'bad' as Tone }
                    : { text: 'the bank', tone: 'good' as Tone },
              ],
            },
          ],
        },
      ],
      note: 'The false answers are nearer, so they’re always quicker',
    }
  },
  facts: (s) => [
    ['Questions', s.asked.toLocaleString('en-US')],
    [
      'Chance per question',
      (perQuestion(s) * 100).toFixed(perQuestion(s) > 0.01 || !perQuestion(s) ? 0 : 5) + '%',
    ],
  ],
  say: (s) => {
    if (s.lied)
      return s.bits
        ? `It took ${plural(s.lied, 'question')}, and then one false answer had the right number. Room 12 can make you ask as often as needed: a page with a thousand pictures is enough.`
        : 'The first answer said “over here,” and your computer believed it. Nobody has asked who’s speaking.'
    if (!s.asked)
      return 'Your computer asks into the hallway: where’s the bank? Whoever answers first is right. Room 12 is closer than the real answer.'
    if (s.signed)
      return 'The false answers come first, but nobody can copy the signature. They’re thrown away, and your computer waits for the real one.'
    return s.asked >= 1000
      ? `${s.asked.toLocaleString('en-US')} questions, and every time, the real answer won. The number has to fit, and there are too many of them to guess.`
      : 'This time, the real one won. Try it more often, or with more false answers.'
  },
  now: (s) => ({
    asked: s.asked,
    lied: s.lied ? 1 : 0,
    fakes: fakesAt[s.fakes],
    signed: s.signed ? 1 : 0,
  }),
})

// Rules from the top, and the first one that fits decides
type Rule = { id: string; text: string; who: string; to: string; ok: boolean }
const rules: Rule[] = [
  { id: 'web', text: 'everybody → internet: yes', who: '*', to: 'web', ok: true },
  { id: 'guest', text: 'guest Wi-Fi → inside: no', who: 'guest', to: 'in', ok: false },
  { id: 'samir', text: 'Samir → inside: yes', who: 'samir', to: 'in', ok: true },
  { id: 'reader', text: 'card reader → anywhere: no', who: 'reader', to: '*', ok: false },
  { id: 'bank', text: 'card reader → bank: yes', who: 'reader', to: 'bank', ok: true },
]
type Walk = { text: string; who: string[]; to: string[]; should: boolean }
export const walks: Walk[] = [
  { text: 'guest → news', who: ['guest'], to: ['web'], should: true },
  { text: 'guest → locks', who: ['guest'], to: ['in'], should: false },
  { text: 'Samir as a guest → locks', who: ['guest', 'samir'], to: ['in'], should: true },
  { text: 'card reader → bank', who: ['reader'], to: ['web', 'bank'], should: true },
  { text: 'card reader → a shop', who: ['reader'], to: ['web'], should: false },
  { text: 'stranger → locks', who: ['stranger'], to: ['in'], should: false },
]
export const decides = (order: number[], w: Walk) =>
  order.find((i) => {
    const r = rules[i]
    return (r.who === '*' || w.who.includes(r.who)) && (r.to === '*' || w.to.includes(r.to))
  })
const allowed = (order: number[], w: Walk) => {
  const i = decides(order, w)
  return i === undefined ? false : rules[i].ok
}
export const wrongOnes = (order: number[]) => walks.filter((w) => allowed(order, w) !== w.should).length
export const cyDoorman = bench<{ order: number[]; moves: number }>({
  start: () => ({ order: [0, 1, 2, 3, 4], moves: 0 }),
  tap: (s, what) => {
    const at = s.order.findIndex((i) => rules[i].id === what)
    return at > 0 ? `Move rule ${at + 1} up` : undefined
  },
  act: (s, _, value) => {
    const at = s.order.findIndex((i) => rules[i].id === value)
    if (at < 1) return s
    const order = [...s.order]
    ;[order[at - 1], order[at]] = [order[at], order[at - 1]]
    return { order, moves: s.moves + 1 }
  },
  scene: (s) => {
    const used = new Set(walks.map((w) => decides(s.order, w)))
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          name: 'The list. Tap a rule to move it up',
          slots: [
            ...s.order.map((i, at) => ({
              name: `${at + 1}`,
              cells: [
                {
                  id: rules[i].id,
                  text: rules[i].text,
                  tone: (used.has(i) ? (rules[i].ok ? 'good' : 'hot') : 'gone') as Tone,
                },
              ],
            })),
            { name: 'else', cells: [{ text: 'no', tone: 'soft' as Tone }] },
          ],
        },
        {
          kind: 'slots',
          wide: true,
          name: 'Six visitors, and which rule decided',
          slots: walks.map((w) => {
            const ok = allowed(s.order, w),
              at = s.order.indexOf(decides(s.order, w) ?? -1)
            return {
              name: w.text,
              cells: [
                {
                  text: `${ok ? 'gets in' : 'stays out'}${at < 0 ? '' : `, by ${at + 1}`}`,
                  tone: (ok === w.should ? 'good' : 'bad') as Tone,
                },
              ],
            }
          }),
        },
      ],
      note: 'Crossed out: this rule never gets a say',
    }
  },
  facts: (s) => [
    ['Wrong', `${wrongOnes(s.order)} of 6`],
    ['Moves', s.moves],
  ],
  say: (s) => {
    const n = wrongOnes(s.order)
    if (!n)
      return 'The same five rules, and now all six visitors are treated right. The narrow rules are on top, and the wide ones are below.'
    const idle = s.order.find((i) => !walks.some((w) => decides(s.order, w) === i))
    if (idle !== undefined && s.moves)
      return `“${rules[idle].text}” never gets a say, because a rule above it has already decided.`
    return `${plural(n, 'visitor')} ${n === 1 ? 'is' : 'are'} treated wrong. The doorman reads from the top and stops at the first rule that fits.`
  },
  now: (s) => ({ wrong: wrongOnes(s.order), moves: s.moves }),
})

// Who knows who you are, and who knows where you go?
type Tunnel = { way: 'none' | 'vpn' | 'three'; login: boolean }
const stops: Record<Tunnel['way'], string[]> = {
  none: [],
  vpn: ['tunnel company'],
  three: ['helper 1', 'helper 2', 'helper 3'],
}
export const knows = (s: Tunnel) => {
  const mid = stops[s.way]
  return [
    { name: 'room 12', who: true, where: !mid.length },
    { name: 'provider', who: true, where: !mid.length },
    ...mid.map((name, i) => ({ name, who: i === 0, where: i === mid.length - 1 })),
    { name: 'clinic', who: s.login, where: true },
  ]
}
export const cyTunnel = bench<Tunnel>({
  start: () => ({ way: 'none', login: true }),
  above: (s) => [
    {
      pick: 'way',
      name: 'How you get there',
      value: s.way,
      options: [
        ['none', 'Straight'],
        ['vpn', 'One tunnel'],
        ['three', 'Three helpers'],
      ],
    },
    { turn: 'login', name: 'I log in with my name at the clinic', on: s.login },
  ],
  act: (s, what, value) =>
    what === 'way' ? { ...s, way: value as Tunnel['way'] } : { ...s, login: !!value },
  scene: (s) => {
    const list = knows(s)
    return {
      parts: [
        {
          kind: 'row',
          name: 'The way',
          from: false,
          cells: ['you', ...list.map((k) => k.name)].map((text, i) => ({
            id: 'w' + i,
            text: text.replace('tunnel company', 'tunnel'),
            tone: (i === 0 ? 'hot' : stops[s.way].includes(text) ? 'new' : undefined) as
              Tone | undefined,
          })),
        },
        {
          kind: 'grid',
          name: 'Who knows what?',
          heads: ['who you are', 'where you go'],
          sides: list.map((k) => k.name),
          rows: list.map((k) => {
            const both = k.who && k.where
            return [k.who, k.where].map((yes): Cell => ({
              text: yes ? 'knows' : '–',
              tone: yes ? (both ? 'bad' : 'hot') : 'good',
            }))
          }),
        },
      ],
      note: 'The pages themselves are encrypted in all cases. Red: knows both',
    }
  },
  facts: (s) => [
    ['Know both', knows(s).filter((k) => k.who && k.where).length],
    ['A click takes about', { none: '0.1 s', vpn: '0.2 s', three: '1.2 s' }[s.way]],
  ],
  say: (s) => {
    const both = knows(s)
      .filter((k) => k.who && k.where)
      .map((k) => k.name)
    if (!both.length)
      return 'Each of them knows one half. The first helper sees you, the last one sees the clinic, and the one in the middle sees only the other two. They would have to work together.'
    if (s.way === 'vpn')
      return `Room 12 and your provider only see a tunnel now. But its owner sees what they saw before. You haven’t gotten rid of the listener. You’ve picked a new one.`
    if (s.way === 'three')
      return 'All the way, nobody knew who you were. Then you wrote your name into the form.'
    return 'Three of them know who you are *and* where you go. None of them has read a single word.'.replace(
      '*and*',
      'and',
    )
  },
  now: (s) => ({ both: knows(s).filter((k) => k.who && k.where).length }),
})

// Six letters in Kaspar’s mailbox. Which of them are real?
type Post = { servers: boolean; news: boolean; seal: boolean; strict: boolean; mark: boolean }
type Mail = {
  from: string
  note: string
  real: boolean
  domain: 'own' | 'other'
  server: 'own' | 'news' | 'list' | 'strange'
}
export const mails: Mail[] = [
  { from: 'director@marabou', note: 'Lunch at one?', real: true, domain: 'own', server: 'own' },
  { from: 'news@marabou', note: 'sent by a mail company', real: true, domain: 'own', server: 'news' },
  {
    from: 'paloma@marabou',
    note: 'passed on by the club’s list',
    real: true,
    domain: 'own',
    server: 'list',
  },
  {
    from: 'director@marabou',
    note: 'from a server in a cellar',
    real: false,
    domain: 'own',
    server: 'strange',
  },
  {
    from: 'director@rnarabou',
    note: 'r and n look like an m',
    real: false,
    domain: 'other',
    server: 'strange',
  },
  {
    from: '“Director” <x91@mail>',
    note: 'only the name fits',
    real: false,
    domain: 'other',
    server: 'strange',
  },
]
export const fate = (s: Post, m: Mail): 'arrives' | 'marked' | 'rejected' => {
  if (m.domain === 'other') return s.mark ? 'marked' : 'arrives'
  // The server is on the list, or the seal of the hotel is on the letter and has survived the trip.
  const listed = s.servers && (m.server === 'own' || (m.server === 'news' && s.news))
  const sealed = s.seal && (m.server === 'own' || m.server === 'list')
  return s.strict && !listed && !sealed ? 'rejected' : 'arrives'
}
export const cyMail = bench<Post>({
  start: () => ({ servers: false, news: false, seal: false, strict: false, mark: false }),
  above: (s) => [
    { turn: 'servers', name: 'Publish a list of our mail servers', on: s.servers },
    { turn: 'news', name: 'Put the newsletter company on it', on: s.news },
    { turn: 'seal', name: 'Put our seal on each letter', on: s.seal },
    { turn: 'strict', name: 'Ask others to reject what has neither', on: s.strict },
    { turn: 'mark', name: 'Mark letters from other domains', on: s.mark },
  ],
  act: (s, what, value) => ({ ...s, [what]: !!value }),
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        wide: true,
        name: 'Six letters to Kaspar. Three are real',
        slots: mails.map((m, i) => {
          const f = fate(s, m)
          return {
            name: `${i + 1}  ${m.from}`,
            cells: [
              { text: m.real ? 'real' : 'false', tone: (m.real ? 'soft' : 'hot') as Tone },
              {
                text: f === 'marked' ? '“from outside”' : f,
                tone: ((f === 'arrives') === m.real ? 'good' : f === 'marked' ? 'good' : 'bad') as Tone,
              },
            ],
          }
        }),
      },
      { kind: 'lines', lines: mails.map((m, i) => [{ text: `${i + 1}  ${m.note}` }]) },
    ],
  }),
  facts: (s) => [
    ['Real ones that arrive', `${mails.filter((m) => m.real && fate(s, m) === 'arrives').length} of 3`],
    ['False ones that look real', mails.filter((m) => !m.real && fate(s, m) === 'arrives').length],
  ],
  say: (s) => {
    const lost = mails.filter((m) => m.real && fate(s, m) !== 'arrives'),
      fooled = mails.filter((m) => !m.real && fate(s, m) === 'arrives').length
    if (lost.length > 1)
      return `${lost.length} real letters are gone! Nobody can tell them from false ones, because you never said how to recognize yours.`
    if (lost.length)
      return lost[0].server === 'news'
        ? 'The newsletter is gone. The mail company writes in your name, but it’s not on your list. Somebody in marketing will call soon.'
        : 'Paloma’s letter is gone. The club passed it on from its own server, and that isn’t on your list. A seal on the letter itself would survive the detour.'
    if (!fooled)
      return 'All three real ones arrive. The fourth is rejected, and the last two carry a label. They were never in your name at all, so your list couldn’t stop them. People still have to look.'
    if (s.strict)
      return 'Nobody can write in your exact name anymore. So they take a name that only looks like it. That’s allowed, because it belongs to them.'
    return 'Anybody can write any sender on a letter, just as on an envelope. Right now, nobody checks.'
  },
  now: (s) => ({
    real: mails.filter((m) => m.real && fate(s, m) === 'arrives').length,
    fooled: mails.filter((m) => !m.real && fate(s, m) === 'arrives').length,
  }),
})

// Somebody has the password and keeps sending “Is that you?” to the phone.
type Push = { kind: 'yes' | 'number'; times: number; stop: boolean }
export const slip = (s: Push) => {
  const n = s.stop ? Math.min(3, s.times) : s.times
  let safe = 1
  const points: [number, number][] = [[0, 0]]
  for (let i = 1; i <= 60; i++) {
    // People get tired. The first question is easy, and the thirtieth at night isn't.
    const p = (s.kind === 'yes' ? 0.01 + 0.0012 * i : 0.0005) * (i <= n ? 1 : 0)
    safe *= 1 - p
    points.push([i, Math.round((1 - safe) * 1000) / 10])
  }
  return { chance: points[Math.min(60, s.times)][1], points, n }
}
export const cyPush = bench<Push>({
  start: () => ({ kind: 'yes', times: 5, stop: false }),
  above: (s) => [
    { slide: 'times', name: 'Questions at night', value: s.times, min: 5, max: 60, step: 5 },
    {
      pick: 'kind',
      name: 'What the phone asks',
      value: s.kind,
      options: [
        ['yes', 'Is that you? Yes or no'],
        ['number', 'Type the number on your screen'],
      ],
    },
    { turn: 'stop', name: 'Stop after three, and call the person', on: s.stop },
  ],
  act: (s, what, value) =>
    what === 'times'
      ? { ...s, times: Number(value) }
      : what === 'stop'
        ? { ...s, stop: !!value }
        : { ...s, kind: value as Push['kind'] },
  scene: (s) => {
    const r = slip(s)
    return {
      parts: [
        {
          kind: 'curve',
          lines: [{ name: 'chance that the thief gets in, in %', points: r.points }],
          x: 'questions',
          y: '',
          top: 100,
          at: s.times,
        },
        {
          kind: 'lines',
          name: 'Ottilie’s phone',
          lines: [
            [{ text: '02:11  Is that you?      ' }, { text: 'no', tone: 'good' }],
            [{ text: '02:12  Is that you?      ' }, { text: 'no', tone: 'good' }],
            [{ text: '02:12  Is that you?      ' }, { text: 'no', tone: 'good' }],
            s.stop && s.times > 3
              ? [
                  { text: '02:13  ' },
                  { text: 'Samir calls. “Somebody has your password.”', tone: 'good' },
                ]
              : s.kind === 'number'
                ? [{ text: '02:14  Which number?     ' }, { text: '“I don’t see one …”', tone: 'good' }]
                : [
                    { text: '02:14  Is that you?      ' },
                    {
                      text: s.times > 20 ? '“Just stop it!” yes' : 'no',
                      tone: s.times > 20 ? 'bad' : 'good',
                    },
                  ],
          ],
        },
      ],
    }
  },
  facts: (s) => [['The thief gets in', slip(s).chance.toFixed(1) + '%']],
  say: (s) => {
    const { chance } = slip(s)
    if (s.stop)
      return 'After the third “no,” it’s clear that somebody else has the password. The questions stop, and a person gets a call. The alarm was the questions themselves.'
    if (s.kind === 'number')
      return 'The number’s on the thief’s screen, not on Ottilie’s. So there’s nothing to type, even when you’re very tired. The thief would have to call and read it out.'
    return chance > 50
      ? `${s.times} questions, and the thief gets in more often than not. Ottilie isn’t stupid. Ottilie would like to sleep.`
      : 'Each single question is easy. Now send a lot of them, in the middle of the night.'
  },
  now: (s) => ({ chance: slip(s).chance, times: s.times }),
})

// Four ways to get 48,000 euros out of the office, and what would stop each of them
type Friday = { call: 'never' | 'new' | 'always'; two: 'never' | 'big' | 'always'; wait: boolean }
const week = { payments: 60, fresh: 5, big: 6 }
export const attacks = [
  'a false sender',
  'somebody in the mailbox',
  'the director’s voice, copied',
  'somebody in the office',
]
export const stoppedBy = (s: Friday, i: number): string | undefined => {
  // A call to the number from the old file reaches the real person. It doesn't help against a colleague.
  if (i < 3 && s.call !== 'never') return 'the call back'
  if (i === 3 && s.two !== 'never') return 'the second person'
  // On Monday, the real one comes back to their own mailbox and finds the letter.
  if (i === 1 && s.wait) return 'the weekend'
  return undefined
}
export const minutes = (s: Friday) =>
  4 * { never: 0, new: week.fresh, always: week.payments }[s.call] +
  2 * { never: 0, big: week.big, always: week.payments }[s.two] +
  (s.wait ? week.fresh : 0)
export const cyFriday = bench<Friday>({
  start: () => ({ call: 'never', two: 'never', wait: false }),
  above: (s) => [
    {
      pick: 'call',
      name: 'Call back, on the number from the old file',
      value: s.call,
      options: [
        ['never', 'Never'],
        ['new', 'For new accounts'],
        ['always', 'Every time'],
      ],
    },
    {
      pick: 'two',
      name: 'A second person has to agree',
      value: s.two,
      options: [
        ['never', 'Never'],
        ['big', 'Over €10,000'],
        ['always', 'Every time'],
      ],
    },
    { turn: 'wait', name: 'New accounts wait until the next working day', on: s.wait },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'wait' ? !!value : value }),
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        wide: true,
        name: 'Friday, 5:10 p.m.: “48,000 euros, new account, urgent!”',
        slots: attacks.map((name, i) => {
          const by = stoppedBy(s, i)
          return {
            name,
            cells: [
              { text: by ? 'stopped by ' + by : '€48,000 gone', tone: (by ? 'good' : 'bad') as Tone },
            ],
          }
        }),
      },
      {
        kind: 'bars',
        name: 'Minutes of work per week',
        top: 240,
        line: 40,
        bars: [
          {
            name: 'calls',
            value: minutes({ ...s, two: 'never', wait: false }),
            say: String(minutes({ ...s, two: 'never', wait: false })),
          },
          {
            name: 'second person',
            value: minutes({ ...s, call: 'never', wait: false }),
            say: String(minutes({ ...s, call: 'never', wait: false })),
          },
          { name: 'waiting', value: s.wait ? 5 : 0, say: s.wait ? '5' : '0' },
        ],
      },
    ],
    note: '60 payments a week. Five go to new accounts, and six are over €10,000',
  }),
  facts: (s) => [
    ['Attacks stopped', `${range(4).filter((i) => stoppedBy(s, i)).length} of 4`],
    ['Minutes per week', minutes(s)],
  ],
  say: (s) => {
    const n = range(4).filter((i) => stoppedBy(s, i)).length,
      m = minutes(s)
    if (n === 4 && m <= 40)
      return `All four are stopped, for ${m} minutes a week. You don’t check everything. You check the two things that all of these attacks need: a new account, or a lot of money.`
    if (n === 4)
      return `All four are stopped, but ${m} minutes a week is a lot. After a month, people will start to skip it. Where can you do less?`
    if (s.two !== 'never' && s.call === 'never')
      return 'The second person looks at the same false letter, and nods. Two people who believe the same thing aren’t a check.'
    if (s.call !== 'never')
      return 'The real director answers: “I never wrote that!” But if somebody in the office makes the payment, nobody gets called.'
    return 'The letter looks right, it’s urgent, and it’s a secret. What would have to happen before the money leaves?'
  },
  now: (s) => ({ stopped: range(4).filter((i) => stoppedBy(s, i)).length, minutes: minutes(s) }),
})
