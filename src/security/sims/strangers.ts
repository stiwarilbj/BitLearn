import { bitsApart, bytes, power, print, sha, undo } from '../crypt.ts'
import { bench, big, dice, plural, range, sheet, type Cell, type Ink, type Tone } from '../kit.ts'

// 256 bits as a small square. Two texts that differ in one letter give two completely different ones.
const letter = 'Dear Ottilie, room 12 is free.'
const square = (b: number[], other?: number[]) =>
  range(16).map((y) =>
    range(16)
      .map((x) => {
        const bit = (k: number[]) => (k[y * 2 + (x >> 3)] >> (7 - (x % 8))) & 1
        return other && bit(b) !== bit(other) ? 'a' : bit(b) ? '#' : '.'
      })
      .join(''),
  )
// How many letters are different. A different length counts as well.
export const changes = (a: string, b: string) =>
  Math.abs(a.length - b.length) + [...a].filter((c, i) => i < b.length && c !== b[i]).length
type Print = { text: string; tries: number }
export const cyPrint = bench<Print>({
  start: () => ({ text: letter, tries: 0 }),
  above: (s) => [{ type: 'text', name: 'The letter', value: s.text, button: 'Take its fingerprint' }],
  act: (s, _, value) => ({
    text: String(value).slice(0, 60),
    tries: s.tries + (String(value) === s.text ? 0 : 1),
  }),
  scene: (s) => {
    const a = sha(bytes(letter)),
      b = sha(bytes(s.text))
    return {
      parts: [
        {
          kind: 'pixels',
          high: 130,
          pics: [
            { name: 'Yesterday', rows: square(a) },
            { name: 'Now', rows: square(b, a) },
          ],
        },
        sheet([
          [{ text: 'yesterday  ' }, { text: print(letter).slice(0, 32) + '…' }],
          [
            { text: 'now        ' },
            { text: print(s.text).slice(0, 32) + '…', tone: bitsApart(a, b) ? 'bad' : 'good' },
          ],
        ]),
      ],
      note: 'The first line says: “' + letter + '” Each square is one of 256 bits',
    }
  },
  facts: (s) => [
    ['Changed letters', changes(letter, s.text)],
    ['Changed bits', `${bitsApart(sha(bytes(letter)), sha(bytes(s.text)))} of 256`],
  ],
  say: (s) => {
    const n = changes(letter, s.text),
      b = bitsApart(sha(bytes(letter)), sha(bytes(s.text)))
    return !n
      ? 'The same letter has the same fingerprint, today, tomorrow, and on every computer. Now change a single character.'
      : n === 1
        ? `One character, and ${b} bits are different. Nothing shows that the two texts are nearly the same.`
        : `${plural(n, 'character')} changed, and ${b} bits are different. That isn’t more than with a single one, is it?`
  },
  now: (s) => ({
    bits: changes(letter, s.text) === 1 ? bitsApart(sha(bytes(letter)), sha(bytes(s.text))) : 0,
  }),
})

// Guests and their birthdays. How many does it take until two are on the same day?
type Party = { days: number; guests: number[]; round: number }
export const sameDay = (days: number, guests: number) => {
  let none = 1
  for (let i = 0; i < guests; i++) none *= Math.max(0, 1 - i / days)
  return 1 - none
}
const firstTwin = (g: number[]) => g.findIndex((d, i) => g.indexOf(d) < i)
const arrives = (s: Party, n: number): Party => {
  const guests = [...s.guests],
    roll = dice(s.round * 7919 + s.days)
  for (const _ of guests) roll()
  for (let i = 0; i < n; i++) {
    const day = Math.floor(roll() * s.days),
      twin = guests.includes(day)
    guests.push(day)
    if (twin) break
  }
  return { ...s, guests }
}
export const cyTwins = bench<Party>({
  start: () => ({ days: 365, guests: [], round: 2 }),
  above: (s) => [
    {
      pick: 'days',
      name: 'How many different ones are there?',
      value: String(s.days),
      options: [
        ['365', '365 birthdays'],
        ['10000', '10,000 door codes'],
        ['65536', '65,536 short fingerprints'],
      ],
    },
  ],
  below: (s) => [
    { do: 'one', name: 'One more guest', main: true, off: firstTwin(s.guests) >= 0 },
    { do: 'many', name: 'Until two are alike', off: firstTwin(s.guests) >= 0 },
    { do: 'party', name: 'Another party', off: !s.guests.length },
  ],
  act: (s, what, value) =>
    what === 'days'
      ? { days: Number(value), guests: [], round: s.round }
      : what === 'party'
        ? { ...s, guests: [], round: s.round + 1 }
        : arrives(s, what === 'one' ? 1 : 2000),
  scene: (s) => {
    const n = s.guests.length,
      twin = firstTwin(s.guests),
      end = Math.ceil(2.4 * Math.sqrt(s.days)),
      size = Math.ceil(Math.sqrt(s.days))
    return {
      parts: [
        {
          kind: 'plane',
          name: 'Each dot is a guest in the field of all possibilities',
          size,
          high: 150,
          dots: s.guests.slice(-400).map((d, i) => ({
            id: 'g' + i,
            x: (d % size) + 0.5,
            y: size - Math.floor(d / size) - 0.5,
            tone: (twin >= 0 && d === s.guests[twin] ? 'bad' : undefined) as Tone | undefined,
          })),
        },
        {
          kind: 'curve',
          name: 'How likely are two alike?',
          lines: [
            {
              name: 'chance in %',
              points: range(41).map((i) => {
                const g = Math.round((i * end) / 40)
                return [g, Math.round(100 * sameDay(s.days, g))] as [number, number]
              }),
            },
          ],
          x: 'guests',
          y: '',
          top: 100,
          at: Math.min(n, end),
          high: 110,
        },
      ],
    }
  },
  facts: (s) => [
    ['Guests', s.guests.length],
    [
      'Pairs',
      (s.guests.length && (s.guests.length * (s.guests.length - 1)) / 2).toLocaleString('en-US'),
    ],
    ['Chance of two alike', Math.round(100 * sameDay(s.days, s.guests.length)) + '%'],
  ],
  say: (s) => {
    const n = s.guests.length,
      half = range(2000).find((g) => sameDay(s.days, g) >= 0.5)!
    if (firstTwin(s.guests) >= 0)
      return `Guest ${n} has the same one as guest ${s.guests.indexOf(s.guests[n - 1]) + 1}. That’s ${n} guests for ${s.days.toLocaleString('en-US')} possibilities. Play again, and it’ll usually be somewhere near ${half}.`
    return n
      ? `Nobody yet. But each new guest is compared with all ${n} who are there already. That’s why the curve gets steep so quickly.`
      : 'How many guests do you need until two are alike? Most people say about half of all the days.'
  },
  now: (s) => ({
    twins: firstTwin(s.guests) >= 0 ? 1 : 0,
    days: s.days,
    guests: s.guests.length,
  }),
})

// Two secrets on a clock. Going forward is quick, and going back means trying everything.
const clocks: Record<string, [clock: number, base: number, name: string]> = {
  small: [23, 5, '23 hours'],
  middle: [10007, 5, '10,007 hours'],
  large: [2147483647, 7, '2,147,483,647 hours'],
}
type Clock = { clock: string; ana: number; ben: number }
const most = 22
export const agreed = (s: Clock) => {
  const [n, g] = clocks[s.clock],
    // The same slider on a larger clock: a larger secret
    far = (x: number) => (s.clock === 'small' ? x : Math.floor((x * (n - 2)) / (most + 1)) + 1)
  const a = far(s.ana),
    b = far(s.ben)
  return { a, b, left: power(g, a, n), right: power(g, b, n), key: power(power(g, b, n), a, n), n, g }
}
const spot = (k: number, of: number) => ({
  x: 2 + 1.9 * Math.sin((2 * Math.PI * k) / of),
  y: 2 - 1.9 * Math.cos((2 * Math.PI * k) / of),
})
export const cyClock = bench<Clock>({
  start: () => ({ clock: 'small', ana: 3, ben: 7 }),
  above: (s) => [
    {
      pick: 'clock',
      name: 'The clock',
      value: s.clock,
      options: Object.entries(clocks).map(([k, c]) => [k, c[2]]),
    },
    {
      slide: 'ana',
      name: 'Ana’s secret number',
      value: s.ana,
      min: 1,
      max: most,
      show: agreed(s).a.toLocaleString('en-US'),
    },
    {
      slide: 'ben',
      name: 'Ben’s secret number',
      value: s.ben,
      min: 1,
      max: most,
      show: agreed(s).b.toLocaleString('en-US'),
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'clock' ? String(value) : Number(value) }),
  scene: (s) => {
    const { a, left, right, key, n, g } = agreed(s)
    const path = s.clock === 'small' ? range(a + 1).map((i) => power(g, i, n)) : []
    const num = (x: number) => x.toLocaleString('en-US')
    return {
      parts: [
        s.clock === 'small'
          ? {
              kind: 'web',
              name: `Ana multiplies by ${g}, ${a} times`,
              high: 235,
              nodes: range(22).map((i) => ({
                id: 'h' + (i + 1),
                text: String(i + 1),
                ...spot(i + 1, 23),
                tone: (i + 1 === left ? 'hot' : path.includes(i + 1) ? 'new' : undefined) as
                  Tone | undefined,
              })),
              ways: path
                .slice(-6)
                .slice(1)
                .map((to, i) => ({
                  from: 'h' + path.slice(-6)[i],
                  to: 'h' + to,
                  one: true,
                  tone: 'hot' as Tone,
                })),
            }
          : {
              kind: 'plane',
              name: `${g} times ${g} times ${g} … 200 steps, from left to right`,
              size: 100,
              wide: 200,
              high: 150,
              dots: range(200).map((i) => ({
                id: 'p' + i,
                x: i + 0.5,
                y: (100 * power(g, i * 5 + 40, n)) / n,
              })),
            },
        {
          kind: 'slots',
          wide: true,
          slots: [
            {
              name: 'In the hallway',
              cells: [
                { text: num(left), tone: 'bad' },
                { text: num(right), tone: 'bad' },
              ],
            },
            { name: 'Ana gets', cells: [{ text: num(key), tone: 'good' }] },
            { name: 'Ben gets', cells: [{ text: num(power(left, agreed(s).b, n)), tone: 'good' }] },
          ],
        },
      ],
    }
  },
  facts: (s) => [
    ['Steps for Ana', plural(Math.ceil(Math.log2(agreed(s).a + 1)) * 2, 'multiplication')],
    ['Steps for the listener', big(Math.min(agreed(s).a, agreed(s).b))],
  ],
  say: (s) => {
    const r = agreed(s),
      n = Math.min(r.a, r.b)
    return s.clock === 'small'
      ? `The listener hears ${r.left} and ${r.right}, and wants to know how many steps that was. On this small clock, trying is enough: ${plural(n, 'try', 'tries')}.`
      : n < 1e6
        ? `There’s no order in these dots. So the listener has to go through them one by one, up to step ${n.toLocaleString('en-US')}. For a computer, that’s nothing.`
        : `Ana only needs a few dozen multiplications, because squaring takes large steps. The listener would need ${big(n)} tries. Real clocks have a number with hundreds of digits.`
  },
  now: (s) => ({ tries: Math.min(agreed(s).a, agreed(s).b) }),
})

// A box that anyone can close: two primes, multiplied
export const primes = [11, 17, 61, 211, 1009, 10007, 50021]
type Lock = { p: number; q: number; word: string }
export const keysFor = (p: number, q: number) => {
  const round = (p - 1) * (q - 1),
    e = [17, 5, 7, 257, 3].find((x) => undo(x, round))!
  return { n: p * q, e, d: undo(e, round) }
}
export const splits = (n: number) => {
  let tries = 1
  for (let t = 3; t * t <= n; t += 2, tries++) if (n % t === 0) break
  return tries
}
export const cyBox = bench<Lock>({
  start: () => ({ p: 0, q: 1, word: 'tea' }),
  above: (s) => [
    {
      slide: 'p',
      name: 'Ben’s first prime',
      value: s.p,
      min: 0,
      max: primes.length - 1,
      show: primes[s.p].toLocaleString('en-US'),
    },
    {
      slide: 'q',
      name: 'Ben’s second prime',
      value: s.q,
      min: 0,
      max: primes.length - 1,
      show: primes[s.q].toLocaleString('en-US'),
    },
    {
      pick: 'word',
      name: 'Ana’s message',
      value: s.word,
      options: ['tea', 'noon', 'key'].map((w) => [w, w]),
    },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'word' ? String(value) : Number(value) }),
  scene: (s) => {
    const p = primes[s.p],
      q = primes[s.q]
    if (p === q)
      return {
        parts: [
          sheet([
            [{ text: 'Twice the same prime? Then a square root is enough to find it.', tone: 'bad' }],
          ]),
        ],
      }
    const { n, e, d } = keysFor(p, q),
      plain = [...s.word].map((c) => c.charCodeAt(0)),
      sent = plain.map((m) => power(m, e, n)),
      cells = (list: (string | number)[], tone?: Tone): Cell[] =>
        list.map((t) => ({ text: t.toLocaleString('en-US'), tone }))
    return {
      parts: [
        {
          kind: 'slots',
          wide: true,
          slots: [
            {
              name: 'In the hallway: lock',
              cells: [
                { text: n.toLocaleString('en-US'), tone: 'hot' },
                { text: '^ ' + e, tone: 'hot' },
              ],
            },
            {
              name: 'In Ben’s pocket: key',
              cells: [{ text: '^ ' + d.toLocaleString('en-US'), tone: 'good' }],
            },
          ],
        },
        {
          kind: 'grid',
          sides: ['letter', 'number', 'locked', 'opened'],
          rows: [
            cells([...s.word]),
            cells(plain),
            cells(sent, 'bad'),
            cells(
              sent.map((c) => power(c, d, n)),
              'good',
            ),
          ],
        },
      ],
      note: '^ means: multiply the number with itself this often, on a clock with as many hours as the lock says',
    }
  },
  facts: (s) =>
    s.p === s.q
      ? []
      : [
          ['Tries to split the lock', splits(primes[s.p] * primes[s.q]).toLocaleString('en-US')],
          ['If you have the key', '1'],
        ],
  say: (s) => {
    if (s.p === s.q) return 'Take two different ones.'
    const t = splits(primes[s.p] * primes[s.q]),
      low = Math.min(primes[s.p], primes[s.q])
    return (
      `The listener knows the lock, ${(primes[s.p] * primes[s.q]).toLocaleString('en-US')}, and tries to split it: 3, 5, 7 … ` +
      (t < 1000
        ? `After ${plural(t, 'try', 'tries')}, ${low} fits, and the key is no secret anymore.`
        : `That takes ${t.toLocaleString('en-US')} tries. Multiplying was a single step. Real primes have more than 300 digits.`) +
      (s.word === 'noon'
        ? ' Did you notice? Equal letters still look equal. So you’d never lock letters one by one.'
        : '')
    )
  },
  now: (s) => ({ tries: s.p === s.q ? 0 : splits(primes[s.p] * primes[s.q]) }),
})

// A signature covers the fingerprint. If that’s too short, another text fits it, too.
const honest = 'I owe Ana 10 euros.',
  wanted = 'I owe Ana 9000 euros.'
const signer = keysFor(50021, 10007)
type Sign = { size: number; tries: number }
const ending = (n: number) => (n ? ' No. ' + n : '')
// The first bytes of the fingerprint, as a number
export const short = (text: string, size: number) =>
  sha(bytes(text))
    .slice(0, size)
    .reduce((a, b) => a * 256 + b, 0)
const fit = (size: number, n: number) => short(wanted + ending(n), size) === short(honest, size)
const fitting = new Map<number, number>()
const firstFit = (size: number) => {
  if (!fitting.has(size)) {
    let n = 0
    while (!fit(size, n)) n++
    fitting.set(size, n)
  }
  return fitting.get(size)!
}
export const cySign = bench<Sign>({
  start: () => ({ size: 1, tries: 0 }),
  above: (s) => [
    {
      pick: 'size',
      name: 'Length of the fingerprint',
      value: String(s.size),
      options: [
        ['1', '1 byte'],
        ['32', '32 bytes'],
      ],
    },
  ],
  below: (s) => [
    { do: 'one', name: 'Change the end a little', main: true, off: s.size < 3 && fit(s.size, s.tries) },
    { do: 'many', name: 'Try 200 endings', off: s.size < 3 && fit(s.size, s.tries) },
  ],
  act: (s, what, value) => {
    if (what === 'size') return { size: Number(value), tries: 0 }
    const to = s.tries + (what === 'one' ? 1 : 200)
    return { ...s, tries: s.size < 3 ? Math.min(to, Math.max(s.tries, firstFit(s.size))) : to }
  },
  scene: (s) => {
    const small = Math.min(s.size, 2),
      say = (t: string) =>
        print(t)
          .slice(0, s.size * 2)
          .slice(0, 16) + (s.size > 8 ? '…' : ''),
      f = short(honest, small),
      signed = power(f, signer.d, signer.n),
      text = wanted + ending(s.tries),
      ok = s.size < 3 && fit(s.size, s.tries)
    return {
      parts: [
        {
          ...sheet([
            [{ text: honest }],
            [{ text: 'fingerprint ' }, { text: say(honest), tone: 'hot' }],
            [{ text: 'signed by Hedda ' }, { text: signed.toLocaleString('en-US'), tone: 'good' }],
          ]),
          name: 'What Hedda has signed',
        },
        {
          ...sheet([
            [{ text, tone: ok ? 'bad' : undefined }],
            [{ text: 'fingerprint ' }, { text: say(text), tone: ok ? 'hot' : 'bad' }],
            [
              { text: 'signature ' },
              { text: signed.toLocaleString('en-US'), tone: ok ? 'good' : 'gone' },
            ],
            [ok ? { text: 'It fits.', tone: 'good' } : { text: 'It doesn’t fit.', tone: 'bad' }],
          ]),
          name: 'The same signature under your text',
        },
      ],
    }
  },
  facts: (s) => [
    ['Endings tried', s.tries.toLocaleString('en-US')],
    [
      'Different fingerprints',
      s.size > 2 ? 'a number with 78 digits' : (256 ** s.size).toLocaleString('en-US'),
    ],
  ],
  say: (s) =>
    s.size < 3 && fit(s.size, s.tries)
      ? `Ending number ${s.tries} has the same short fingerprint as the honest letter. So Hedda’s signature fits, although Hedda never saw this text. Nobody stole a key.`
      : s.size < 3
        ? 'You don’t have Hedda’s key, so you can’t sign anything. But you can change your text a little, again and again, until its fingerprint happens to be the same.'
        : s.tries
          ? 'You can go on like this for the rest of your life. With 32 bytes, nobody has ever found two texts with the same fingerprint.'
          : 'Now the whole fingerprint counts, all 32 bytes of it. Try it.',
  now: (s) => ({ forged: s.size < 3 && fit(s.size, s.tries) ? 1 : 0, size: s.size, tries: s.tries }),
})

// Somebody in the middle: two conversations that look like one. The numbers are from the small clock.
type Middle = { ana: boolean; bank: boolean; paper: boolean; sent: boolean }
const secrets = { ana: 6, bank: 15, guest: 9 }
const half = (x: number) => power(5, x, 23)
export const halves = (s: Pick<Middle, 'ana' | 'bank'>) => {
  const toBank = s.ana ? half(secrets.guest) : half(secrets.ana),
    toAna = s.bank ? half(secrets.guest) : half(secrets.bank)
  const ana = power(toAna, secrets.ana, 23),
    bank = power(toBank, secrets.bank, 23)
  return {
    toBank,
    toAna,
    ana,
    bank,
    withAna: s.bank ? power(half(secrets.ana), secrets.guest, 23) : 0,
    withBank: s.ana ? power(half(secrets.bank), secrets.guest, 23) : 0,
  }
}
export const cyMiddle = bench<Middle>({
  start: () => ({ ana: false, bank: false, paper: false, sent: false }),
  above: (s) => [
    { turn: 'ana', name: 'Swap the half that goes to the bank', on: s.ana },
    { turn: 'bank', name: 'Swap the half that goes to Ana', on: s.bank },
    { turn: 'paper', name: 'Ana checks the bank’s certificate', on: s.paper },
  ],
  below: (s) => [{ do: 'send', name: 'Ana sends the PIN', main: true, off: s.sent }],
  act: (s, what, value) =>
    what === 'send' ? { ...s, sent: true } : { ...s, [what]: !!value, sent: false },
  scene: (s) => {
    const h = halves(s),
      stopped = s.paper && s.bank,
      reads = s.sent && !stopped && s.bank && s.ana
    const same = h.ana === h.bank
    return {
      parts: [
        {
          kind: 'web',
          high: 80,
          nodes: [
            { id: 'ana', text: 'Ana', x: 0, y: 1, tone: stopped ? 'good' : undefined },
            { id: 'guest', text: 'room 12', x: 1, y: 1, tone: s.ana || s.bank ? 'bad' : 'soft' },
            { id: 'bank', text: 'bank', x: 2, y: 1 },
          ],
          ways: [
            {
              from: 'ana',
              to: 'guest',
              text: s.bank ? `gets ${h.toAna}, not ${half(secrets.bank)}` : `gets ${h.toAna}`,
              tone: s.bank ? 'hot' : undefined,
            },
            {
              from: 'guest',
              to: 'bank',
              text: s.ana ? `gets ${h.toBank}, not ${half(secrets.ana)}` : `gets ${h.toBank}`,
              tone: s.ana ? 'hot' : undefined,
            },
          ],
        },
        {
          kind: 'slots',
          wide: true,
          slots: [
            {
              name: 'Ana’s key',
              cells: [
                { text: stopped ? 'hangs up' : String(h.ana), tone: stopped || same ? 'good' : 'bad' },
              ],
            },
            { name: 'The bank’s key', cells: [{ text: String(h.bank), tone: same ? 'good' : 'bad' }] },
            {
              name: 'Keys in room 12',
              cells: [
                ...(h.withAna ? [{ text: String(h.withAna), tone: 'hot' as Tone }] : []),
                ...(h.withBank ? [{ text: String(h.withBank), tone: 'hot' as Tone }] : []),
                ...(h.withAna || h.withBank ? [] : [{ text: 'none' }]),
              ],
            },
          ],
        },
        ...(s.sent
          ? [
              sheet([
                [
                  {
                    text: stopped
                      ? 'Ana: “This certificate isn’t from my bank. Goodbye.”'
                      : reads
                        ? 'Room 12 reads: “My PIN is 4711.” And the bank gets it, too.'
                        : same
                          ? 'The bank reads the PIN. Room 12 hears noise.'
                          : 'The bank: “I can’t open this. What’s going on?”',
                    tone: stopped || same ? 'good' : reads ? 'bad' : 'hot',
                  },
                ] as Ink[],
              ]),
            ]
          : []),
      ],
    }
  },
  say: (s) => {
    const h = halves(s)
    if (s.paper && s.bank)
      return 'The half that arrives isn’t the one in the certificate, and the guest can’t sign a new certificate. So Ana hangs up before anything was said.'
    if (s.sent && s.ana && s.bank)
      return 'The guest has one key with Ana and another one with the bank. Everything is opened, read, locked again and passed on. Both sides see perfect encryption.'
    if (s.ana !== s.bank)
      return `Only one half was swapped. Ana has ${h.ana} and the bank has ${h.bank}, so nothing can be opened, and the guest has been noticed.`
    if (s.ana)
      return 'Both halves are swapped. Ana and the bank have a key each, and the guest has both. Nobody has noticed anything yet.'
    return 'You’re the guest in room 12, and everything goes through your hands. If you only listen, 8 and 19 are no use to you.'
  },
  now: (s) => ({
    read: s.sent && s.ana && s.bank && !s.paper ? 1 : 0,
    stopped: s.sent && s.paper && s.bank ? 1 : 0,
  }),
})

// Six recorded conversations, and two bad days in the future
type Years = { how: 'box' | 'fresh' | 'both'; stolen: boolean; quantum: boolean }
export const readable = (s: Years) => (s.stolen && s.how === 'box') || (s.quantum && s.how !== 'both')
export const cyYears = bench<Years>({
  start: () => ({ how: 'box', stolen: false, quantum: false }),
  above: (s) => [
    {
      pick: 'how',
      name: 'How each conversation gets its key',
      value: s.how,
      options: [
        ['box', 'In a box for the bank’s long-lived key'],
        ['fresh', 'From fresh halves, thrown away afterward'],
        ['both', 'Fresh halves and a new kind of math'],
      ],
    },
    { turn: 'stolen', name: '2031: somebody steals the bank’s key', on: s.stolen },
    { turn: 'quantum', name: '2040: there’s a large quantum computer', on: s.quantum },
  ],
  act: (s, what, value) => ({ ...s, [what]: what === 'how' ? value : !!value }),
  scene: (s) => {
    const open = readable(s)
    const when = s.stolen && s.how === 'box' ? 2031 : 2040
    return {
      parts: [
        {
          kind: 'spans',
          name: 'How long nobody else can read it',
          from: 2026,
          to: 2050,
          ticks: [2026, 2031, 2040, 2050].map((y) => [y, String(y)] as [number, string]),
          line: open ? when : undefined,
          rows: range(6).map((i) => ({
            name: ['balance', 'medical bill', 'love letter', 'bank PIN', 'diagnosis', 'contract'][i],
            bars: open
              ? [
                  { id: 's' + i, from: 2026, to: when, tone: 'good' as Tone },
                  { id: 'o' + i, from: when, to: 2050, text: 'open', tone: 'bad' as Tone },
                ]
              : [{ id: 's' + i, from: 2026, to: 2050, text: 'secret', tone: 'good' as Tone }],
          })),
        },
      ],
      note: 'Room 12 records everything in 2026, and waits',
    }
  },
  facts: (s) => [['Conversations that get out', readable(s) ? 6 : 0]],
  say: (s) => {
    if (s.stolen && s.how === 'box')
      return 'One stolen key opens every conversation that was ever recorded. They were all locked in boxes for the same key.'
    if (s.quantum && s.how !== 'both')
      return 'The large computer finds the secret numbers behind the public halves. And the recordings were still there. “Collect now, read later” works, if you’re patient.'
    if (s.stolen && s.quantum)
      return 'Both bad days have come, and everything from 2026 is still secret. The stolen key only proves who the bank is, and the new math has withstood both kinds of computer so far.'
    if (s.stolen)
      return 'The thief can pretend to be the bank from now on, and that’s bad enough. But the keys of old conversations don’t exist anymore.'
    return 'Nothing has happened yet. Let something go wrong in the future, and see what it does to the past.'
  },
  now: (s) => ({
    bad: (s.stolen ? 1 : 0) + (s.quantum ? 1 : 0),
    out: readable(s) ? 6 : 0,
  }),
})
