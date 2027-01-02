import {
  aes,
  alphabet,
  bitsApart,
  bookMode,
  counted,
  counterMode,
  hex,
  moved,
  stirs,
  usual,
} from '../crypt.ts'
import { bench, film, plural, range, sheet, type Ink, type Tone } from '../kit.ts'
import { birdKey, sign, stork } from '../pictures.ts'

// Every letter moves by the same number. The mountains of the letter counts only move along.
const letters = [
  ['the minister eats alone in room seven. leave the tea tray near the green door at ten', 11],
  ['henrike never tells secrets, but the keys are kept behind the old mirror in the kitchen', 4],
  ['someone opened the letter before breakfast. the seal is broken and the tea is cold', 19],
] as const
type Turn = { letter: number; by: number }
// How far the counts are from ordinary English. The smallest number wins.
export const off = (text: string) => {
  const c = counted(text),
    n = c.reduce((a, b) => a + b, 0) || 1
  return [...alphabet].reduce((sum, l, i) => {
    const want = (usual[l] * n) / 100
    return sum + (c[i] - want) ** 2 / want
  }, 0)
}
const secretOf = (s: Turn) => moved(letters[s.letter][0], letters[s.letter][1])
export const cyShift = bench<Turn>({
  start: () => ({ letter: 0, by: 0 }),
  above: (s) => [
    {
      slide: 'by',
      name: 'Turn every letter back by',
      value: s.by,
      min: 0,
      max: 25,
      show: plural(s.by, 'place'),
    },
  ],
  below: () => [{ do: 'next', name: 'Another letter', main: true }],
  act: (s, what, value) =>
    what === 'next' ? { letter: (s.letter + 1) % letters.length, by: 0 } : { ...s, by: Number(value) },
  scene: (s) => {
    const text = moved(secretOf(s), -s.by),
      c = counted(text),
      top = Math.max(...c),
      right = s.by === letters[s.letter][1]
    return {
      parts: [
        sheet([[{ text, tone: right ? 'good' : undefined }]]),
        {
          kind: 'bars',
          name: 'How often each letter turns up',
          bars: [...alphabet].map((l, i) => ({
            name: l,
            value: c[i],
            tone: 'etaoin'.includes(l) ? 'hot' : undefined,
            say: c[i] === top ? String(top) : undefined,
          })),
        },
      ],
      note: 'Yellow: the six letters that are the most common in English',
    }
  },
  facts: (s) => [['Distance from ordinary English', Math.round(off(moved(secretOf(s), -s.by)))]],
  say: (s) =>
    s.by === letters[s.letter][1]
      ? 'You can read it. The tall bars stand on the yellow letters now. They were there the whole time, only a few places further on.'
      : 'Look at the mountains, not at the text. The tallest bar is probably an “e.” Turn until the tall ones are yellow.',
  now: (s) => ({ right: s.by === letters[s.letter][1] ? 1 : 0, letter: s.letter }),
})

// A one-time pad can turn into any text. So a guess proves nothing.
export const truth = 'room seven'
const places = [7, 22, 3, 14, 9, 0, 18, 11, 25, 6]
const shift = (c: string, by: number) => (c === ' ' ? ' ' : moved(c, by))
export const hidden = [...truth].map((c, i) => shift(c, places[i])).join('')
// The key that would turn the secret into this text
export const keyFor = (guess: string) =>
  [...hidden].map((c, i) =>
    c === ' ' ? 0 : (alphabet.indexOf(c) - alphabet.indexOf(guess[i]) + 26) % 26,
  )
const fits = (guess: string) =>
  guess.length === hidden.length &&
  [...guess].every((c, i) => (hidden[i] === ' ' ? c === ' ' : /[a-z]/.test(c)))
type Pad = { guess: string; tried: string[]; wrong: string }
export const cyPad = bench<Pad>({
  start: () => ({ guess: '', tried: [], wrong: '' }),
  above: (s) => [
    {
      type: 'guess',
      name: 'Four letters, a space, five letters',
      value: s.guess,
      button: 'Find the key for this',
    },
  ],
  act: (s, _, value) => {
    const guess = String(value).toLowerCase().trim()
    return fits(guess)
      ? { guess, wrong: '', tried: s.tried.includes(guess) ? s.tried : [...s.tried, guess] }
      : { ...s, guess, wrong: guess || 'nothing' }
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'row',
        name: 'What was sent',
        from: false,
        cells: [...hidden].map((c, i) => ({
          id: 'c' + i,
          text: c === ' ' ? '' : c,
          tone: c === ' ' ? 'gone' : 'hot',
        })),
      },
      ...s.tried.slice(-3).map((t, k) => ({
        kind: 'grid' as const,
        sides: ['minus the key', 'is the text'],
        rows: [
          keyFor(t).map((n, i) => ({ text: t[i] === ' ' ? '' : String(n), tone: 'soft' as Tone })),
          [...t].map((c) => ({ text: c === ' ' ? '' : c, tone: 'good' as Tone })),
        ],
        name: k ? undefined : 'Keys that fit',
      })),
    ],
  }),
  facts: (s) => [
    ['Texts that fit', s.tried.length],
    ['All texts of this length', '5.4 trillion'],
  ],
  say: (s) =>
    s.wrong
      ? `“${s.wrong}” doesn’t have the right length. It takes four letters, a space and five letters, like “lake north.”`
      : s.tried.length > 2
        ? 'For every text, there’s exactly one key that leads to it, and all keys are equally likely. So the letters tell you nothing, except how long the text is.'
        : s.tried.length
          ? 'There’s a key that turns the secret into exactly this text. Is it the right one, then? Try something completely different.'
          : 'Somebody caught this. What could it say? Write down a guess, and we’ll look for a key that fits.',
  now: (s) => ({ fits: s.tried.length }),
})

// Two texts, one pad. Lay them on top of each other, and the pad is gone.
export const first = 'the meeting is in room twelve',
  second = 'bring the boat to the old oak'
const words = ['the ', 'meeting', 'the boat', 'twelve', 'minister', 'to the ']
type Twice = { word: string; at: number; known: number[] }
// What the other text would be at this place if the word is right
const other = (s: Twice) =>
  [...s.word].map((c, i) =>
    String.fromCharCode(c.charCodeAt(0) ^ first.charCodeAt(s.at + i) ^ second.charCodeAt(s.at + i)),
  )
const clean = (c: string) => /[a-z ]/.test(c)
const hit = (s: Twice) => first.startsWith(s.word, s.at) || second.startsWith(s.word, s.at)
export const cyTwice = bench<Twice>({
  start: () => ({ word: 'the ', at: 9, known: [] }),
  above: (s) => [
    {
      pick: 'word',
      name: 'A word that could be in one of them',
      value: s.word,
      options: words.map((w) => [w, w.trim() === 'to the' ? 'to the' : w.trim()]),
    },
    {
      slide: 'at',
      name: 'Push it along',
      value: s.at,
      min: 0,
      max: first.length - s.word.length,
      show: 'place ' + (s.at + 1),
    },
  ],
  below: (s) => [
    { do: 'keep', name: 'This looks like language. Keep it', main: true, off: !other(s).every(clean) },
  ],
  act: (s, what, value) =>
    what === 'keep'
      ? {
          ...s,
          known: hit(s)
            ? [...new Set([...s.known, ...range(s.word.length).map((i) => s.at + i)])]
            : s.known,
        }
      : what === 'word'
        ? { ...s, word: String(value), at: Math.min(s.at, first.length - String(value).length) }
        : { ...s, at: Number(value) },
  scene: (s) => {
    const o = other(s),
      dot = (i: number, text: string): Ink => ({
        text: s.known.includes(i) ? text[i] : '·',
        tone: s.known.includes(i) ? 'good' : 'soft',
      })
    return {
      parts: [
        {
          ...sheet([
            [{ text: 'your word    ' }, { text: ' '.repeat(s.at) }, { text: s.word, tone: 'hot' }],
            [
              { text: 'the other    ' },
              { text: ' '.repeat(s.at) },
              ...o.map((c): Ink => ({ text: clean(c) ? c : '▒', tone: clean(c) ? 'good' : 'bad' })),
            ],
          ]),
          name: 'If your word is in one text, this is in the other one',
        },
        {
          ...sheet([
            [{ text: 'first text   ' }, ...range(first.length).map((i) => dot(i, first))],
            [{ text: 'second text  ' }, ...range(first.length).map((i) => dot(i, second))],
          ]),
          name: 'What you know for sure',
        },
      ],
      note: '▒ is something that nobody would write in a letter',
    }
  },
  facts: (s) => [['Letters you can read', `${s.known.length * 2} of ${first.length * 2}`]],
  say: (s) => {
    const o = other(s)
    if (s.known.length >= 14)
      return 'Half of both letters, and you’ve never seen the key. Each word you find gives you another piece of the other text, and that helps you guess the next one.'
    if (hit(s) && o.every(clean))
      return `If “${s.word.trim()}” is here, the other letter says “${o.join('')}” in the same place. That’s language! Keep it.`
    if (o.every(clean))
      return `“${o.join('')}” only has ordinary letters, but it doesn’t sound like anything. Probably luck.`
    return 'What comes out looks like garbage. So the word isn’t at this place. Push it along.'
  },
  now: (s) => ({ known: s.known.length * 2 }),
})

// Dice that start from the clock. Whoever knows roughly when can try every second.
export const code = (seed: number, n: number) => {
  let x = seed + 1
  for (let i = 0; i <= n; i++) x = (x * 48271) % 2147483647
  return String(x % 10000).padStart(4, '0')
}
const started = 51234
const real = ['7306', '0192', '5518', '8841', '2067', '9930']
type Roll = { dice: 'clock' | 'real'; seen: number }
const shown = (s: Roll, n: number) => (s.dice === 'clock' ? code(started, n) : real[n])
const memo = new Map<string, number[]>()
export const possible = (s: Roll) => {
  const key = s.dice + s.seen
  if (!memo.has(key)) {
    const before: number[] = s.seen ? possible({ ...s, seen: s.seen - 1 }) : range(86400)
    memo.set(key, s.seen ? before.filter((x) => code(x, s.seen - 1) === shown(s, s.seen - 1)) : before)
  }
  return memo.get(key)!
}
export const cyDice = bench<Roll>({
  start: () => ({ dice: 'clock', seen: 0 }),
  above: (s) => [
    {
      pick: 'dice',
      name: 'Where the door codes come from',
      value: s.dice,
      options: [
        ['clock', 'A formula that starts with the time'],
        ['real', 'Noise from the hardware'],
      ],
    },
  ],
  below: (s) => [{ do: 'look', name: 'Check in, and get a code', main: true, off: s.seen >= 4 }],
  act: (s, what, value) =>
    what === 'look' ? { ...s, seen: s.seen + 1 } : { dice: value as Roll['dice'], seen: 0 },
  scene: (s) => {
    const left = possible(s)
    const guess = left.length === 1 ? code(left[0], s.seen) : left.length ? '?' : '?'
    return {
      parts: [
        {
          kind: 'row',
          name: 'Door codes, one guest after the other',
          from: 1,
          cells: range(6).map((n) => ({
            id: 'n' + n,
            text: n < s.seen ? shown(s, n) : '····',
            tone: n < s.seen ? 'hot' : 'soft',
            sub: n < s.seen ? 'yours' : '',
          })),
        },
        {
          kind: 'slots',
          wide: true,
          name: 'Room 12 does the math',
          slots: [
            {
              name: 'Starting points left',
              cells: [
                {
                  text: left.length.toLocaleString('en-US'),
                  tone: left.length === 1 ? 'bad' : undefined,
                },
              ],
            },
            {
              name: 'So the next code is',
              cells: [{ text: guess, tone: guess === '?' ? undefined : 'bad' }],
            },
          ],
        },
      ],
    }
  },
  say: (s) => {
    const n = possible(s).length
    return n === 0
      ? 'None of the 86,400 seconds of a day gives these codes. There’s no formula behind them, so there’s nothing to work out.'
      : n === 1
        ? `Only one second of the day is left: that’s when the program was started. From here on, room 12 knows every code before the guest does. The next one is ${code(possible(s)[0], s.seen)}.`
        : s.seen
          ? `A code has 10,000 possibilities, but only ${plural(n, 'second')} of the day would’ve led to this one. One more code, and it’s over.`
          : 'The codes look random. Get yourself one or two of them, and watch how many starting points are left.'
  },
  now: (s) => ({ sure: possible(s).length === 1 ? 1 : 0, none: possible(s).length ? 0 : 1 }),
})

// AES with two texts that differ in a single bit
const key = [43, 126, 21, 22, 40, 174, 210, 166, 171, 247, 21, 136, 9, 207, 79, 60]
const one = [...'room 12 has tea.'].map((c) => c.charCodeAt(0)),
  two = one.map((b, i) => (i === 5 ? b ^ 1 : b))
type Stirring = { rows: boolean; columns: boolean }
const steps: Record<string, string> = {
  start: 'The two texts differ in a single bit: “room 12” and “room 02.”',
  key: 'The key is added. Differences stay where they are, and only somebody with the key can undo this step.',
  swap: 'Each byte is swapped for another one from a fixed table. A small difference becomes a large one, but it stays in its byte.',
  shift: 'The rows move sideways by 0, 1, 2 and 3 places. So the difference gets into other columns.',
  mix: 'Each column is mixed. One different byte makes all four of them different.',
}
export const cyStir = film<Stirring>({
  start: () => ({ rows: false, columns: false }),
  above: (s) => [
    { turn: 'rows', name: 'Shift the rows', on: s.rows },
    { turn: 'columns', name: 'Mix the columns', on: s.columns },
  ],
  pace: 380,
  shots: (s) => {
    const skip = { shift: !s.rows, mix: !s.columns },
      a = stirs(one, key, skip),
      b = stirs(two, key, skip)
    return a.map((x, i) => {
      const y = b[i],
        bits = bitsApart(x.state, y.state),
        last = i === a.length - 1
      const cells = (me: number[], it: number[]) =>
        range(4).map((r) =>
          range(4).map((c) => {
            const at = r + 4 * c
            return {
              text: hex([me[at]]),
              tone: (me[at] !== it[at] ? 'bad' : undefined) as Tone | undefined,
            }
          }),
        )
      const both = cells(x.state, y.state).map((r, k) => [
        ...r,
        { text: '', tone: 'empty' as Tone },
        ...cells(y.state, x.state)[k],
      ])
      return {
        parts: [
          { kind: 'grid', rows: both },
          {
            kind: 'bars',
            top: 80,
            line: 64,
            bars: a
              .slice(0, i + 1)
              .filter((_, k) => a[k].step === 'key' || k === i)
              .map((q) => {
                const n = bitsApart(q.state, b[a.indexOf(q)].state)
                return {
                  name: String(q.round),
                  value: n,
                  tone: (q === x ? 'hot' : undefined) as Tone | undefined,
                }
              }),
          },
        ],
        note: 'Red bytes are different. Below: different bits after each round, and the line is half of them',
        say: last
          ? bits >= 50
            ? `After ten rounds, ${bits} of 128 bits are different. That’s about half, as if somebody had tossed a coin for each. Nothing tells you anymore that the texts were nearly the same.`
            : `After ten rounds, only ${bits} of 128 bits are different. The change never got out of its ${s.columns ? 'column' : 'byte'}. Somebody could work on each ${s.columns ? 'column' : 'byte'} on its own.`
          : steps[x.step],
        facts: [
          ['Round', x.round],
          ['Different bits', `${bits} of 128`],
        ],
        now: { bits: last ? bits : 0 },
      }
    })
  },
})

// A picture, 16 pixels at a time
type Bird = { picture: 'stork' | 'sign'; mode: 'plain' | 'book' | 'counter' }
const pictures = { stork, sign }
// Blocks of 4 × 4 pixels, one after the other
const blocks = (rows: string[]) =>
  range(12).flatMap((by) =>
    range(16).map((bx) =>
      range(16).map((k) => (rows[by * 4 + (k >> 2)][bx * 4 + (k % 4)] === '#' ? 1 : 0)),
    ),
  )
const start = [7, 1, 9, 4, 2, 8, 3, 3, 5, 0, 6, 1]
export const scrambled = (s: Bird) => {
  const data = blocks(pictures[s.picture]).flat()
  return s.mode === 'plain'
    ? data
    : s.mode === 'book'
      ? bookMode(data, birdKey)
      : counterMode(data, birdKey, start)
}
export const repeats = (data: number[]) => {
  const seen = new Map<string, number>()
  for (let i = 0; i < data.length; i += 16) {
    const k = data.slice(i, i + 16).join()
    seen.set(k, (seen.get(k) ?? 0) + 1)
  }
  return [...seen.values()].filter((n) => n > 1).reduce((a, b) => a + b, 0)
}
export const cyBird = bench<Bird>({
  start: () => ({ picture: 'stork', mode: 'plain' }),
  above: (s) => [
    {
      pick: 'picture',
      name: 'The picture',
      value: s.picture,
      options: [
        ['stork', 'A stork'],
        ['sign', 'A door sign'],
      ],
    },
    {
      pick: 'mode',
      name: 'Encrypt it',
      value: s.mode,
      options: [
        ['plain', 'Not at all'],
        ['book', 'Block by block'],
        ['counter', 'With a counter'],
      ],
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: value }),
  scene: (s) => {
    const data = scrambled(s)
    const rows = range(48).map((y) =>
      range(64)
        .map((x) => {
          const b = data[((y >> 2) * 16 + (x >> 2)) * 16 + (y % 4) * 4 + (x % 4)]
          return s.mode === 'plain' ? (b ? '#' : '.') : String.fromCharCode(80 - (b >> 4))
        })
        .join(''),
    )
    return {
      parts: [{ kind: 'pixels', high: 250, pics: [{ rows }] }],
      note:
        s.mode === 'plain'
          ? 'Each small square of 4 × 4 pixels is one block'
          : 'Every dot is one encrypted byte',
    }
  },
  facts: (s) => [['Blocks that look like another one', `${repeats(scrambled(s))} of 192`]],
  say: (s) =>
    s.mode === 'plain'
      ? 'There are 192 blocks, and many of them are completely white. Keep that in mind, and encrypt it.'
      : s.mode === 'book'
        ? 'This is real AES, and nobody can undo a single block. But the same block always gives the same result. So the white parts all look alike, and you see what’s in the middle.'
        : 'The same cipher and the same key. But each block is mixed with a number that never comes twice. Now it looks like the noise on an old television, everywhere.',
  now: (s) => ({
    repeats: repeats(scrambled(s)),
    encrypted: s.mode === 'plain' ? 0 : 1,
    counter: s.mode === 'counter' ? 1 : 0,
  }),
})

// Flip single bits of a letter that nobody can read
const order = 'pay 100 euro to ana'
type Flip = { at: number; flips: number[]; sealed: boolean }
const pad = [...aes(start.concat([0, 0, 0, 1]), key), ...aes(start.concat([0, 0, 0, 2]), key)]
const sent = (s: Flip) => [...order].map((c, i) => c.charCodeAt(0) ^ pad[i] ^ s.flips[i])
const read = (s: Flip) => sent(s).map((b, i) => String.fromCharCode(b ^ pad[i]))
const touched = (s: Flip) => s.flips.some(Boolean)
export const amount = (s: Flip) => Number(read(s).slice(4, 7).join('').match(/^\d+$/)?.[0] ?? 0)
export const cyFlip = bench<Flip>({
  start: () => ({ at: 4, flips: Array(order.length).fill(0), sealed: false }),
  above: (s) => [{ turn: 'sealed', name: 'Add a seal to the letter', on: s.sealed }],
  tap: (s, what) =>
    what[0] === 'b'
      ? `Flip bit ${8 - Number(what.slice(1))}`
      : what[0] === 'c'
        ? `Take byte ${Number(what.slice(1)) + 1}`
        : undefined,
  act: (s, what, value) => {
    if (what === 'sealed') return { ...s, sealed: !!value }
    const v = String(value),
      n = Number(v.slice(1))
    if (v[0] === 'c') return { ...s, at: n }
    return { ...s, flips: s.flips.map((f, i) => (i === s.at ? f ^ (1 << (7 - n)) : f)) }
  },
  scene: (s) => {
    const now = sent(s),
      bad = s.sealed && touched(s)
    return {
      parts: [
        {
          kind: 'row',
          name: 'What’s in the hallway',
          tap: 'c',
          from: 1,
          wide: 10,
          cells: now.map((b, i) => ({
            id: 'byte' + i,
            text: hex([b]),
            tone: i === s.at ? 'hot' : s.flips[i] ? 'bad' : undefined,
          })),
        },
        {
          kind: 'bits',
          name: `The eight bits of byte ${s.at + 1}`,
          tap: 'b',
          from: false,
          bits: now[s.at].toString(2).padStart(8, '0'),
          hot: range(8).filter((i) => (s.flips[s.at] >> (7 - i)) & 1),
        },
        {
          ...sheet([
            bad
              ? [{ text: 'The seal is broken. Nobody reads any further.', tone: 'good' }]
              : read(s).map((c, i): Ink => ({
                  text: /[ -~]/.test(c) ? c : '▒',
                  tone: s.flips[i] ? 'bad' : undefined,
                })),
          ]),
          name: 'What the bank reads',
        },
      ],
      note: 'You don’t know the key. Tap a byte, and then flip its bits',
    }
  },
  say: (s) => {
    const n = amount(s)
    if (s.sealed && touched(s))
      return 'The seal was made from the whole letter and the key. One flipped bit, and it doesn’t fit anymore. The bank throws the letter away.'
    if (s.sealed) return 'The letter has a seal now. Flip any bit you like.'
    if (n >= 900)
      return `The bank pays ${n} euros. You never knew the key, and you’ve never read the letter. You only knew what’s usually at this place.`
    if (touched(s))
      return 'A flipped bit in the hallway is a flipped bit in the text, at the same place. Which bit turns a 1 into something larger?'
    return 'Nobody can read this. But what happens to the text if somebody changes it on the way?'
  },
  now: (s) => ({
    amount: s.sealed && touched(s) ? 0 : amount(s),
    stopped: s.sealed && touched(s) ? 1 : 0,
  }),
})
