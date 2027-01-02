import { bench, dice, plural, range, type Cell, type Tone } from '../kit.ts'

// Eight places for a name, and the next ones belong to somebody else.
const after = ['0', '0', '0', '0', '9', '0']
const meaning = ['is it staff?', '', '', '', 'nights', '']
type Typing = { text: string; check: boolean }
export const memory = (s: Typing) => {
  const cells = [...Array(8).fill('·'), ...after]
  const text = s.check ? s.text.slice(0, 8) : s.text.slice(0, cells.length)
  ;[...text].forEach((c, i) => (cells[i] = c))
  return cells
}
const staff = (s: Typing) => memory(s)[8] !== '0'
export const cyOverflow = bench<Typing>({
  start: () => ({ text: 'Ottilie', check: false }),
  above: (s) => [
    { type: 'text', name: 'The name of the guest', value: s.text, button: 'Write it into the box' },
    { turn: 'check', name: 'Count the letters first', on: s.check },
  ],
  act: (s, what, value) =>
    what === 'check'
      ? { ...s, check: !!value }
      : { ...s, text: String(value).replace(/\s/g, '_').slice(0, 20) },
  scene: (s) => {
    const m = memory(s),
      part = (from: number, to: number): Cell[] =>
        range(to - from).map((k) => {
          const i = from + k,
            hit = i >= 8 && m[i] !== after[i - 8]
          return {
            id: 'm' + i,
            text: m[i],
            tone: hit ? 'bad' : i < 8 ? (m[i] === '·' ? 'soft' : 'hot') : undefined,
          }
        })
    return {
      parts: [
        {
          kind: 'row',
          name: 'The box for the name: 8 places',
          from: 1,
          cells: part(0, 8),
        },
        {
          kind: 'row',
          name: 'Right behind it',
          from: 9,
          cells: part(8, 14),
          marks: meaning.map((t, i) => [i, t] as [number, string]).filter((t) => t[1]),
        },
        {
          kind: 'slots',
          wide: true,
          name: 'What the program does next',
          slots: [
            {
              name: 'May this person open the safe?',
              cells: [
                staff(s)
                  ? { text: 'yes, it’s staff', tone: 'bad' as Tone }
                  : { text: 'no', tone: 'good' as Tone },
              ],
            },
          ],
        },
      ],
    }
  },
  facts: (s) => [
    ['Letters typed', s.text.length],
    ['Letters over the edge', s.check ? 0 : Math.max(0, Math.min(s.text.length, 14) - 8)],
  ],
  say: (s) =>
    s.check
      ? s.text.length > 8
        ? `The program counts: ${s.text.length} letters, and there’s room for 8. So it stops after the eighth one. Nothing happens to the neighbors.`
        : 'The program counts before it writes. Now type something long.'
      : staff(s)
        ? `Nobody asked for the ninth letter, and nobody stopped it. It landed in the field “is it staff?”, and everything that isn’t a 0 counts as a yes there.`
        : 'The name fits. But the program never looked at how long it is. What happens with nine letters?',
  now: (s) => ({ staff: staff(s) ? 1 : 0, check: s.check ? 1 : 0 }),
})

// A note with the way back, right behind the box. Everything is one letter, so you can read it.
type Back = { text: string; guard: boolean; leak: boolean; round: number }
const doors: Record<string, string> = { G: 'say goodbye', S: 'open the safe', K: 'ring the kitchen' }
const guardOf = (round: number) => 'QWRTZPLMNBX'[Math.floor(dice(round * 31 + 5)() * 11)]
export const frame = (s: Back) => {
  const g = guardOf(s.round),
    cells = [...Array(6).fill('·'), ...(s.guard ? [g] : []), 'G']
  ;[...s.text].slice(0, cells.length).forEach((c, i) => (cells[i] = c))
  const way = cells.at(-1)!,
    caught = s.guard && cells[6] !== g
  return { cells, way, caught, guard: g }
}
export const cyReturn = bench<Back>({
  start: () => ({ text: 'Romy', guard: false, leak: false, round: 1 }),
  above: (s) => [
    { type: 'text', name: 'What the guest types', value: s.text, button: 'Send it' },
    { turn: 'guard', name: 'Put a secret letter in front of the note', on: s.guard },
    { turn: 'leak', name: 'Another mistake shows the secret letter', on: s.leak },
  ],
  act: (s, what, value) =>
    what === 'text'
      ? { ...s, text: String(value).replace(/\s/g, '_').slice(0, 16), round: s.round + (s.leak ? 0 : 1) }
      : { ...s, [what]: !!value },
  scene: (s) => {
    const f = frame(s)
    return {
      parts: [
        {
          kind: 'row',
          name: 'A page from the program’s memory',
          from: 1,
          cells: f.cells.map((c, i) => ({
            id: 'f' + i,
            text: s.guard && i === 6 && !s.leak && !f.caught && s.text.length < 7 ? '?' : c,
            tone: (i < 6
              ? c === '·'
                ? 'soft'
                : 'hot'
              : i === f.cells.length - 1
                ? c === 'G'
                  ? 'good'
                  : 'bad'
                : f.caught
                  ? 'bad'
                  : 'new') as Tone,
          })),
          marks: [
            [0, 'name'],
            ...(s.guard ? [[6, s.leak ? `secret: ${f.guard}` : 'secret'] as [number, string]] : []),
            [f.cells.length - 1, 'next'],
          ] as [number, string][],
        },
        {
          kind: 'slots',
          wide: true,
          name: 'Where the program goes',
          slots: [
            ...Object.entries(doors).map(([k, name]) => ({
              name: `${k}: ${name}`,
              cells: [
                {
                  text: !f.caught && f.way === k ? 'here' : '',
                  tone: (!f.caught && f.way === k ? (k === 'S' ? 'bad' : 'good') : 'empty') as Tone,
                },
              ],
            })),
            {
              name: 'nowhere',
              cells: [
                {
                  text: f.caught ? 'stops' : doors[f.way] ? '' : 'crash',
                  tone: (f.caught ? 'good' : doors[f.way] ? 'empty' : 'hot') as Tone,
                },
              ],
            },
          ],
        },
      ],
    }
  },
  say: (s) => {
    const f = frame(s)
    if (f.caught)
      return `The secret letter was ${f.guard}, and now there’s ${s.text[6] === '_' ? 'a space' : s.text[6]}. Somebody must have walked right over it. The program stops before it reads the note.`
    if (f.way === 'S')
      return s.guard
        ? 'The secret letter is right, because you knew it. The note behind it isn’t. A guard only helps as long as nobody can read it.'
        : 'The note says S now, so the program goes to the safe. It doesn’t remember where it came from. It only knows what’s on the note.'
    if (!doors[f.way])
      return `The note says ${f.way}, and there’s nothing at that place. The program crashes. For an attacker, that’s good news: the note can be changed.`
    return 'When the program is done with the name, it reads the note and goes where it says. Six letters fit into the box. What’s behind them?'
  },
  now: (s) => {
    const f = frame(s)
    return { safe: !f.caught && f.way === 'S' ? 1 : 0, caught: f.caught ? 1 : 0, guard: s.guard ? 1 : 0 }
  },
})

// Where in memory is the useful piece? Each wrong guess crashes the program.
type Street = {
  bits: number
  leak: boolean
  alarm: boolean
  crashes: number
  hit: boolean
  round: number
}
export const chanceOf = (s: Pick<Street, 'bits' | 'leak'>) => (s.leak ? 1 : 1 / 2 ** s.bits)
const limit = 20
const tries = (s: Street, n: number): Street => {
  const roll = dice(s.round * 977 + s.bits * 13 + s.crashes)
  let crashes = s.crashes
  for (let i = 0; i < n; i++) {
    if (s.alarm && crashes >= limit) break
    if (roll() < chanceOf(s)) return { ...s, crashes, hit: true }
    crashes++
  }
  return { ...s, crashes }
}
export const cyShuffle = bench<Street>({
  start: () => ({ bits: 0, leak: false, alarm: false, crashes: 0, hit: false, round: 1 }),
  above: (s) => [
    {
      slide: 'bits',
      name: 'Places where it could be',
      value: s.bits,
      min: 0,
      max: 16,
      step: 2,
      show: (2 ** s.bits).toLocaleString('en-US'),
    },
    { turn: 'leak', name: 'An error message shows an address', on: s.leak },
    { turn: 'alarm', name: `Somebody looks after ${limit} crashes`, on: s.alarm },
  ],
  below: (s) => [
    { do: 'one', name: 'Guess a place', main: true, off: s.hit || (s.alarm && s.crashes >= limit) },
    { do: 'many', name: 'Guess 500 times', off: s.hit || (s.alarm && s.crashes >= limit) },
  ],
  act: (s, what, value) => {
    if (what === 'one' || what === 'many') return tries(s, what === 'one' ? 1 : 500)
    return {
      ...s,
      [what]: what === 'bits' ? Number(value) : !!value,
      crashes: 0,
      hit: false,
      round: s.round + 1,
    }
  },
  scene: (s) => {
    const spots = 28,
      roll = dice(s.round * 7 + s.crashes * 3)
    const real = s.bits ? Math.floor(roll() * spots) : 5,
      guess = s.hit ? real : (real + 1 + Math.floor(roll() * (spots - 1))) % spots
    return {
      parts: [
        {
          kind: 'row',
          name: 'A street in memory. Tonight, it’s here:',
          from: false,
          wide: 14,
          cells: range(spots).map((i) => ({
            id: 'h' + i,
            text: i === real ? '⌂' : '',
            tone: (i === real
              ? s.hit
                ? 'bad'
                : 'hot'
              : s.crashes && i === guess && !s.hit
                ? 'gone'
                : 'soft') as Tone,
          })),
        },
        {
          kind: 'bars',
          top: 2000,
          bars: [
            {
              name: 'crashes',
              value: Math.min(2000, s.crashes),
              say: s.crashes.toLocaleString('en-US'),
              tone: 'bad',
            },
            {
              name: 'expected',
              value: Math.min(2000, s.leak ? 0 : 2 ** s.bits - 1),
              say: s.leak ? '0' : (2 ** s.bits - 1).toLocaleString('en-US'),
            },
          ],
        },
      ],
      note: 'After every crash, the program starts again, and everything is somewhere else',
    }
  },
  say: (s) => {
    if (s.hit && s.leak)
      return 'The error message said “Problem at house 21.” So the attacker knew where to go. One small leak, and all the shuffling was for nothing.'
    if (s.hit)
      return s.crashes
        ? `Found after ${plural(s.crashes, 'crash', 'crashes')}. With this few places, it’s only a matter of patience.`
        : 'The first try was right. In a building where everything is always in the same place, a map from home is enough.'
    if (s.alarm && s.crashes >= limit)
      return `${limit} crashes in a row, and Samir gets a call. The attack is over before it has begun. Shuffling makes noise, and somebody has to listen.`
    if (s.crashes > 400)
      return 'Hundreds of crashes, and nothing. But nobody seems to mind. Is there really nobody who looks at them?'
    return s.bits
      ? 'Everything moves with each start. Wrong guesses crash the program.'
      : 'Everything’s always in the same place. Guess once.'
  },
  now: (s) => ({
    stopped: !s.hit && s.alarm && s.crashes >= limit ? 1 : 0,
    hit: s.hit ? 1 : 0,
    bits: s.bits,
    crashes: s.crashes,
  }),
})

// Throwing nonsense at a program that only falls over for one word
const secret = 'KEY!'
const signsIn = 'ABEGHIKLNORSTYZ!'
type Fuzz = { way: 'chance' | 'learn'; tried: number; best: string; found: number; seed: number }
export const depth = (text: string) => {
  let d = 0
  while (d < secret.length && text[d] === secret[d]) d++
  return d
}
const throws = (s: Fuzz, n: number): Fuzz => {
  const roll = dice(s.seed * 103 + s.tried + (s.way === 'learn' ? 7 : 0))
  const any = () => signsIn[Math.floor(roll() * signsIn.length)]
  let { tried, best, found } = s
  for (let i = 0; i < n && !found; i++) {
    tried++
    let text = ''
    if (s.way === 'chance' || !best) text = any() + any() + any() + any()
    else {
      // One small change to the most interesting input so far
      const at = Math.floor(roll() * secret.length)
      text = best.slice(0, at) + any() + best.slice(at + 1)
    }
    if (depth(text) === secret.length) {
      found = tried
      best = text
    } else if (!best || depth(text) > depth(best)) best = text
  }
  return { ...s, tried, best, found }
}
export const cyFuzz = bench<Fuzz>({
  start: () => ({ way: 'chance', tried: 0, best: '', found: 0, seed: 1 }),
  above: (s) => [
    {
      pick: 'way',
      name: 'How to throw',
      value: s.way,
      options: [
        ['chance', 'Pure chance'],
        ['learn', 'Keep what leads somewhere new'],
      ],
    },
  ],
  below: (s) => [
    { do: 'few', name: 'Throw 100', main: true, off: !!s.found },
    { do: 'many', name: 'Throw 5,000', off: !!s.found },
  ],
  act: (s, what, value) =>
    what === 'way'
      ? { ...s, way: value as Fuzz['way'], tried: 0, best: '', found: 0, seed: s.seed + 1 }
      : throws(s, what === 'few' ? 100 : 5000),
  scene: (s) => {
    const d = s.best ? depth(s.best) : 0
    const names = ['first sign is K?', 'then an E?', 'then a Y?', 'and a !?']
    return {
      parts: [
        {
          kind: 'web',
          name: 'Inside the program: how far did anybody get?',
          high: 170,
          nodes: [
            ...names.map((n, i) => ({
              id: 'q' + i,
              text: n,
              x: i,
              y: i * 0.75,
              tone: (i < d ? 'good' : i === d && s.tried ? 'hot' : 'soft') as Tone,
            })),
            {
              id: 'end',
              text: s.found ? 'crash!' : 'dark',
              x: 3,
              y: 3.2,
              tone: (s.found ? 'bad' : 'soft') as Tone,
            },
          ],
          ways: range(4).map((i) => ({
            from: 'q' + i,
            to: i < 3 ? 'q' + (i + 1) : 'end',
            one: true,
            tone: (i < d ? 'good' : undefined) as Tone | undefined,
          })),
        },
        {
          kind: 'row',
          name: 'The input that got the furthest',
          from: false,
          cells: [...(s.best || '····')].map((c, i) => ({
            id: 'b' + i,
            text: c,
            tone: (i < d ? 'good' : 'soft') as Tone,
          })),
        },
      ],
    }
  },
  facts: (s) => [
    ['Inputs thrown', s.tried.toLocaleString('en-US')],
    ['Different inputs there are', (signsIn.length ** 4).toLocaleString('en-US')],
  ],
  say: (s) => {
    if (s.found)
      return s.way === 'learn'
        ? `A crash after ${s.found.toLocaleString('en-US')} inputs. Each time an input got one step further, the next ones were made from it. So it had to guess one sign at a time, and not four at once.`
        : `A crash after ${s.found.toLocaleString('en-US')} inputs. Chance does get there. But with eight signs instead of four, it would need 65,536 times as long.`
    if (!s.tried)
      return 'Somewhere in this program, there’s a mistake. You don’t know where. So throw random signs at it, and watch how deep they get.'
    return s.way === 'chance'
      ? 'Most of it bounces off at the very first question. Nobody remembers the good ones.'
      : 'The best input so far is kept and changed a little. Keep going.'
  },
  now: (s) => ({
    learned: s.found && s.way === 'learn' ? 1 : 0,
    found: s.found ? 1 : 0,
    tried: s.tried,
  }),
})

// A program that copies itself from computer to computer
type Worm = { patched: number; walls: boolean; day: number; ill: number[]; seen: number[] }
const size = 120,
  rooms = 6
const shielded = (i: number, patched: number) => dice(i * 37 + 11)() * 100 < patched
export const spread = (s: Worm): Worm => {
  const roll = dice(s.day * 419 + 23),
    ill = new Set(s.ill)
  for (const from of s.ill)
    for (let k = 0; k < 2; k++) {
      // Behind walls, only one try in forty gets into another room.
      const room = Math.floor(from / (size / rooms)),
        far = roll() < 1 / 40,
        pick = Math.floor(roll() * (s.walls && !far ? size / rooms : size))
      const to = s.walls && !far ? room * (size / rooms) + pick : pick
      if (!shielded(to, s.patched)) ill.add(to)
    }
  return { ...s, day: s.day + 1, ill: [...ill], seen: [...s.seen, ill.size] }
}
const first = [42]
const fresh = (s: Pick<Worm, 'patched' | 'walls'>): Worm => ({ ...s, day: 0, ill: first, seen: [1] })
const lastDay = 10
export const cyWorm = bench<Worm>({
  start: () => fresh({ patched: 0, walls: false }),
  above: (s) => [
    {
      slide: 'patched',
      name: 'Computers with the update',
      value: s.patched,
      min: 0,
      max: 90,
      step: 10,
      show: s.patched + '%',
    },
    { turn: 'walls', name: 'Walls between the departments', on: s.walls },
  ],
  below: (s) => [
    { do: 'day', name: 'One more hour', main: true, off: s.day >= lastDay },
    { do: 'all', name: 'Until the evening', off: s.day >= lastDay },
  ],
  act: (s, what, value) => {
    if (what === 'patched') return fresh({ patched: Number(value), walls: s.walls })
    if (what === 'walls') return fresh({ patched: s.patched, walls: !!value })
    let n = s
    do n = spread(n)
    while (what === 'all' && n.day < lastDay)
    return n
  },
  scene: (s) => ({
    parts: [
      {
        kind: 'plane',
        size: 10,
        wide: 24,
        high: 150,
        areas: range(rooms).map((r) => ({
          id: 'r' + r,
          x: (r % 3) * 8 + 0.2,
          y: r < 3 ? 5.2 : 0.2,
          w: 7.6,
          h: 4.6,
          tone: (s.walls ? 'hot' : 'soft') as Tone,
        })),
        dots: range(size).map((i) => {
          const r = Math.floor(i / 20),
            k = i % 20
          return {
            id: 'c' + i,
            x: (r % 3) * 8 + 1.2 + (k % 5) * 1.4,
            y: (r < 3 ? 5.2 : 0.2) + 0.75 + Math.floor(k / 5) * 1.05,
            tone: (s.ill.includes(i) ? 'bad' : shielded(i, s.patched) ? 'good' : undefined) as
              Tone | undefined,
          }
        }),
      },
      {
        kind: 'curve',
        lines: [{ name: 'infected', points: s.seen.map((n, i) => [i, n] as [number, number]) }],
        x: 'hours',
        y: '',
        top: size,
        dots: true,
        high: 110,
      },
    ],
    note: '120 computers in six departments. Green ones have the update',
  }),
  facts: (s) => [
    ['Infected', `${s.ill.length} of ${size}`],
    ['Hour', s.day],
  ],
  say: (s) => {
    const open = range(size).filter((i) => i === first[0] || !shielded(i, s.patched)).length
    if (!s.day)
      return 'One computer in the second row is infected. Each infected one knocks on two doors per hour, without anybody clicking on anything.'
    if (s.day >= lastDay)
      return s.ill.length <= 12
        ? `It’s evening, and only ${plural(s.ill.length, 'computer')} got it. Most knocks hit a computer with the update or a wall. So each one infects less than one other, and the thing dies out.`
        : s.ill.length > open * 0.8
          ? `Nearly every computer without the update has it: ${s.ill.length} of ${open}. First it looked harmless, and then it was everywhere.`
          : `${s.ill.length} computers have it. It’s slower, but it hasn’t stopped.`
    return `Hour ${s.day}: ${s.ill.length} infected. Each of them is knocking now, too.`
  },
  now: (s) => ({ evening: s.day >= lastDay ? 1 : 0, ill: s.ill.length, patched: s.patched }),
})

// Which parts of a browser live in the same room? If one of them falls, its room goes with it.
const parts: [name: string, worth: number, risk: number][] = [
  ['game', 0, 0.4],
  ['pictures', 0, 0.3],
  ['add-on', 0, 0.2],
  ['bank tab', 30, 0.1],
  ['passwords', 60, 0.01],
  ['your files', 40, 0.02],
]
export const danger = (at: number[]) =>
  range(6).reduce((sum, r) => {
    const here = parts.filter((_, i) => at[i] === r)
    const worth = here.reduce((a, p) => a + p[1], 0),
      safe = here.reduce((a, p) => a * (1 - p[2]), 1)
    return sum + worth * (1 - safe)
  }, 0)
const usedRooms = (at: number[]) => new Set(at).size
export const cyRooms = bench<{ at: number[] }>({
  start: () => ({ at: [0, 0, 0, 0, 0, 0] }),
  tap: (s, what) =>
    parts[Number(what)] ? `Move “${parts[Number(what)][0]}” to the next room` : undefined,
  act: (s, _, value) => ({ at: s.at.map((r, i) => (i === Number(value) ? (r + 1) % 4 : r)) }),
  scene: (s) => ({
    parts: [
      {
        kind: 'slots',
        wide: true,
        slots: range(4).map((r) => ({
          name: 'Room ' + (r + 1),
          cells: parts
            .map((p, i): Cell & { at: number } => ({
              id: String(i),
              at: s.at[i],
              text: p[0],
              tone: p[1] ? 'good' : 'bad',
            }))
            .filter((c) => c.at === r),
        })),
      },
      {
        kind: 'bars',
        name: 'Damage to expect in a year',
        top: 100,
        bars: range(4).map((r) => {
          const d = danger(s.at.map((x) => (x === r ? r : 9)))
          return {
            name: 'room ' + (r + 1),
            value: d,
            say: d ? d.toFixed(1) : '0',
            tone: d > 6 ? 'bad' : 'good',
          }
        }),
      },
    ],
    note: 'Red: gets things from strangers. Green: worth something. Tap to move',
  }),
  facts: (s) => [
    ['Rooms in use', usedRooms(s.at)],
    ['Damage in total', danger(s.at).toFixed(1)],
  ],
  say: (s) => {
    const d = danger(s.at)
    if (usedRooms(s.at) === 1)
      return 'Everything’s in the same room. A broken picture from the game is enough, and the passwords are gone. Tap on something to move it.'
    if (d <= 6)
      return usedRooms(s.at) <= 3
        ? 'Three rooms are enough. Whatever’s full of strangers’ things lives on its own, and there’s nothing to steal there. You didn’t repair a single mistake.'
        : 'Very safe. But each room costs memory, and some browsers use hundreds of them. Could you do with one less?'
    return `Damage of ${d.toFixed(1)} a year. Look for a room with something red *and* something green in it.`.replace(
      '*and*',
      'and',
    )
  },
  now: (s) => ({ rooms: usedRooms(s.at), damage: +danger(s.at).toFixed(2) }),
})

// Three bad days, and what's left of the files
type Safe = { every: number; keep: number; second: boolean; away: boolean }
const everies = [1, 7, 30],
  keeps = [3, 14, 60]
// Days of work that are lost. 999 means: everything.
export const lost = (s: Safe, what: 'disk' | 'fire' | 'thief') => {
  const every = everies[s.every]
  if (what === 'disk') return s.second || s.away ? every : 999
  if (what === 'fire') return s.away ? every : 999
  // Somebody with all the keys has been inside for twelve days, and deletes whatever can be reached.
  if (!s.away) return 999
  const days = Math.ceil(12 / every) * every
  return keeps[s.keep] >= days ? days : 999
}
export const cySafe = bench<Safe>({
  start: () => ({ every: 1, keep: 0, second: true, away: false }),
  above: (s) => [
    {
      slide: 'every',
      name: 'A copy every',
      value: s.every,
      min: 0,
      max: 2,
      show: plural(everies[s.every], 'day'),
    },
    {
      slide: 'keep',
      name: 'Old copies are kept for',
      value: s.keep,
      min: 0,
      max: 2,
      show: plural(keeps[s.keep], 'day'),
    },
    { turn: 'second', name: 'A disk in the same network', on: s.second },
    { turn: 'away', name: 'A disk that’s unplugged, in another building', on: s.away },
  ],
  act: (s, what, value) => ({
    ...s,
    [what]: typeof s[what as keyof Safe] === 'number' ? Number(value) : !!value,
  }),
  scene: (s) => {
    const row = (name: string, n: number) => ({
      name,
      cells: [
        {
          text: n > 900 ? 'everything' : plural(n, 'day'),
          tone: (n > 900 ? 'bad' : n > 14 ? 'hot' : 'good') as Tone,
        },
      ],
    })
    const every = everies[s.every]
    const marks = range(28).filter((d) => d % every === 0 && d <= keeps[s.keep])
    return {
      parts: [
        {
          kind: 'row',
          name: 'The last four weeks. Somebody got in 12 days ago',
          from: false,
          wide: 14,
          cells: range(28)
            .reverse()
            .map((d) => ({
              id: 'd' + d,
              text: marks.includes(d) && (s.second || s.away) ? '▪' : '',
              tone: (d < 12
                ? marks.includes(d)
                  ? 'bad'
                  : 'soft'
                : marks.includes(d) && s.away
                  ? 'good'
                  : 'soft') as Tone,
            })),
        },
        {
          kind: 'slots',
          wide: true,
          name: 'How much work is lost?',
          slots: [
            row('A disk breaks', lost(s, 'disk')),
            row('The cellar burns', lost(s, 'fire')),
            row('Somebody locks all files', lost(s, 'thief')),
          ],
        },
      ],
      note: 'Each square is a day, and today’s on the right. Red copies were made while somebody was inside',
    }
  },
  say: (s) => {
    const t = lost(s, 'thief')
    if (t < 900 && lost(s, 'fire') <= 1)
      return 'All three days end well. The thief waited for twelve days, and there’s still an older copy that nobody could reach. Now try out if you can really *read* it.'.replace(
        '*read*',
        'read',
      )
    if (!s.away)
      return 'The copy is in the same network. Somebody with all the keys deletes it first, and only then locks the rest. To them, your backup is just one more folder.'
    if (t > 900)
      return `Nobody could reach the disk. But the oldest copy is ${plural(Math.min(keeps[s.keep], Math.floor(keeps[s.keep] / everies[s.every]) * everies[s.every]), 'day')} old, and by then, somebody was inside already. All copies may have the same guest in them.`
    return 'You’d get most of it back. How much work can the hotel afford to do twice?'
  },
  now: (s) => ({
    worst: Math.max(lost(s, 'disk'), lost(s, 'fire'), lost(s, 'thief')),
    usual: Math.max(lost(s, 'disk'), lost(s, 'fire')),
  }),
})
