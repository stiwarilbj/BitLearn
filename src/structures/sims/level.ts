import { bench, dice, plural, range } from '../bench.ts'
import type { Part, TreeNode } from '../scene.ts'
import {
  at,
  draw,
  find,
  grow,
  height,
  inOrder,
  plant,
  size,
  turnLeft,
  turnRight,
  way,
  type Node,
  type Tree,
} from '../tree.ts'

const key = (what: string) => Number(what.slice(1))
const read = (t: Tree): Part => ({
  kind: 'row',
  name: 'read from left to right',
  from: false,
  cells: inOrder(t).map((k) => ({ id: 'r' + k, text: String(k) })),
})

// Tap a node, and it changes places with the one above it.
type Turn = { t: Tree; turns: number; last: number }
export const lift = (t: Tree, k: number): Tree => {
  const path = way(t, k)
  if (path.length < 2) return t
  const above = path.at(-2)!
  return at(t, above, (n) => (k < above ? turnRight(n) : turnLeft(n)))
}
export const dsTurn = bench<Turn>({
  start: () => ({ t: grow([1, 2, 3, 4, 5, 6, 7]), turns: 0, last: 0 }),
  tap: (s, what, text) => (key(what) === s.t!.key ? undefined : `Lift ${text}`),
  act: (s, _, value) => ({
    t: lift(s.t, key(String(value))),
    turns: s.turns + 1,
    last: key(String(value)),
  }),
  scene: (s) => ({ parts: [draw(s.t, { tone: (k) => (k === s.last ? 'new' : undefined) }), read(s.t)] }),
  facts: (s) => [
    ['Floors', height(s.t)],
    ['Turns', s.turns],
  ],
  say: (s) =>
    !s.turns
      ? 'Tap a number. It moves up, and the one above it moves down to the other side.'
      : height(s.t) === 3
        ? 'Three floors for seven numbers. It can’t get any flatter.'
        : `${s.last} moved up. Look at the lower row: the order hasn’t changed.`,
  now: (s) => ({ floors: height(s.t), turns: s.turns }),
})

// AVL: nobody may lean by more than one
const lean = (n: Node) => height(n.left) - height(n.right)
export const crooked = (t: Tree): Node | null => {
  // The lowest one that leans too far
  if (!t) return null
  return crooked(t.left) ?? crooked(t.right) ?? (Math.abs(lean(t)) > 1 ? t : null)
}
export const straighten = (n: Node): Node => {
  if (lean(n) > 1) {
    const left = n.left!
    return turnRight(lean(left) < 0 ? { ...n, left: turnLeft(left) } : n)
  }
  if (lean(n) < -1) {
    const right = n.right!
    return turnLeft(lean(right) > 0 ? { ...n, right: turnRight(right) } : n)
  }
  return n
}
const guests = [10, 20, 30, 40, 50, 60, 70, 80, 90, 65, 63, 61]
type Avl = { t: Tree; next: number; turns: number; worst: number }
export const dsLean = bench<Avl>({
  start: () => ({ t: null, next: 0, turns: 0, worst: 0 }),
  below: (s) => [
    {
      do: 'plant',
      name: s.next < guests.length ? `Plant ${guests[s.next]}` : 'Plant',
      off: s.next >= guests.length,
    },
    { do: 'turn', name: 'Straighten it up', main: true, off: !crooked(s.t) },
  ],
  act: (s, what) => {
    if (what === 'plant') return { ...s, t: plant(s.t, guests[s.next]), next: s.next + 1 }
    const n = crooked(s.t)!
    return { ...s, t: at(s.t, n.key, straighten), turns: s.turns + 1 }
  },
  scene: (s) => {
    const bad = crooked(s.t)
    return {
      parts: [
        draw(s.t, {
          tone: (k) => (k === bad?.key ? 'bad' : k === guests[s.next - 1] ? 'new' : undefined),
          sub: (n) => (lean(n) > 0 ? '+' : '') + String(lean(n)).replace('-', '−'),
        }),
      ],
    }
  },
  facts: (s) => [
    ['Floors', height(s.t)],
    ['Planted', s.next],
    ['Turned', s.turns],
  ],
  say: (s) => {
    const bad = crooked(s.t)
    if (!s.t) return 'The number below a node: floors on the left, minus floors on the right.'
    return bad
      ? `${bad.key} leans by ${Math.abs(lean(bad))}. Only one is allowed, so it has to be straightened up.`
      : 'Nobody leans by more than one. Everything’s fine.'
  },
  now: (s) => ({ planted: s.next, floors: height(s.t), turns: s.turns, crooked: +!!crooked(s.t) }),
})

// Four ways for three numbers to be crooked
export const kinds: Record<string, number[]> = {
  'left left': [30, 20, 10],
  'right right': [10, 20, 30],
  'left right': [30, 10, 20],
  'right left': [10, 30, 20],
}
type Kinds = { kind: string; t: Tree; turns: number; done: string[] }
export const dsKinds = bench<Kinds>({
  start: () => ({ kind: 'left left', t: grow(kinds['left left']), turns: 0, done: [] }),
  above: (s) => [
    {
      pick: 'kind',
      name: 'Crooked to the …',
      value: s.kind,
      options: Object.keys(kinds).map((k) => [
        k,
        k.replace(' ', ', then ') + (s.done.includes(k) ? ' ✓' : ''),
      ]),
    },
  ],
  below: (s) => {
    const t = s.t!,
      low = t.left ?? t.right!
    const flat = height(t) < 3
    return [
      { do: 'topL', name: 'Turn the top one left', off: flat || !t.right },
      { do: 'topR', name: 'Turn the top one right', off: flat || !t.left },
      { do: 'lowL', name: 'Turn the middle one left', off: flat || !low.right },
      { do: 'lowR', name: 'Turn the middle one right', off: flat || !low.left },
    ]
  },
  act: (s, what, value) => {
    if (what === 'kind') return { ...s, kind: String(value), t: grow(kinds[String(value)]), turns: 0 }
    let t = s.t!
    const turn = what.endsWith('L') ? turnLeft : turnRight
    if (what.startsWith('top')) t = turn(t)
    else t = t.left ? { ...t, left: turn(t.left) } : { ...t, right: turn(t.right!) }
    const done = height(t) < 3 && !s.done.includes(s.kind) ? [...s.done, s.kind] : s.done
    return { ...s, t, turns: s.turns + 1, done }
  },
  scene: (s) => ({ parts: [draw(s.t, { tone: () => (height(s.t) < 3 ? 'good' : undefined) })] }),
  facts: (s) => [
    ['Turns', s.turns],
    ['Straightened up', `${s.done.length} of 4`],
  ],
  say: (s) =>
    height(s.t) < 3
      ? s.turns === 1
        ? 'One turn was enough. All three leaned in the same direction.'
        : s.turns === 2
          ? 'Two turns: first make it a straight line, then turn the top.'
          : 'Done. It works with fewer turns as well.'
      : s.turns
        ? 'Still three floors. Is it a straight line now?'
        : s.kind.split(' ')[0] === s.kind.split(' ')[1]
          ? 'A straight line. Turn the top one to the other side.'
          : 'A zigzag. If you turn the top one now, you’ll only get the mirror image.',
  now: (s) => ({ done: s.done.length, turns: s.turns }),
})

// Paint a tree red and black, so that all rules are kept.
const canvas = grow([40, 20, 60, 50, 80, 70, 90, 10])
type Paint = { red: number[] }
export function rules(t: Tree, red: number[]) {
  const ways: number[] = [],
    pairs: number[] = []
  const visit = (n: Tree, black: number, above: boolean) => {
    if (!n) return void ways.push(black)
    const r = red.includes(n.key)
    if (r && above) pairs.push(n.key)
    visit(n.left, black + +!r, r)
    visit(n.right, black + +!r, r)
  }
  visit(t, 0, false)
  return { root: !red.includes(t!.key), pairs, ways, even: new Set(ways).size === 1 }
}
export const dsPaint = bench<Paint>({
  start: () => ({ red: [] }),
  tap: (s, what, text) => `Paint ${text} ${s.red.includes(key(what)) ? 'black' : 'red'}`,
  act: (s, _, value) => {
    const k = key(String(value))
    return { red: s.red.includes(k) ? s.red.filter((r) => r !== k) : [...s.red, k] }
  },
  scene: (s) => ({ parts: [draw(canvas, { tone: (k) => (s.red.includes(k) ? 'red' : 'black') })] }),
  facts: (s) => {
    const r = rules(canvas, s.red)
    return [
      ['The root is black', r.root ? 'yes' : 'no'],
      ['No red below red', r.pairs.length ? 'no: ' + r.pairs.join(', ') : 'yes'],
      [
        'Black on each way down',
        r.even ? `${r.ways[0]} everywhere` : `${Math.min(...r.ways)} to ${Math.max(...r.ways)}`,
      ],
    ]
  },
  say: (s) => {
    const r = rules(canvas, s.red)
    return r.root && r.even && !r.pairs.length
      ? 'All rules are kept. The short ways are all black, and the long ones alternate.'
      : !r.even
        ? 'Some ways have more black nodes than others. Paint one red on the long ways.'
        : 'The number of black ones is right. Now look at the other rules.'
  },
  now: (s) => {
    const r = rules(canvas, s.red)
    return { kept: +(r.root && r.even && !r.pairs.length), red: s.red.length }
  },
})

// Drawers for two: a 2-3 tree
export type Drawer = { keys: number[]; kids: Drawer[] }
export function put(
  d: Drawer,
  k: number,
  room = 2,
): { d: Drawer } | { left: Drawer; up: number; right: Drawer } {
  let keys = d.keys,
    kids = d.kids
  if (kids.length) {
    const i = keys.filter((x) => x < k).length
    const r = put(kids[i], k, room)
    if ('d' in r) kids = kids.map((c, j) => (j === i ? r.d : c))
    else {
      keys = [...keys.slice(0, i), r.up, ...keys.slice(i)]
      kids = [...kids.slice(0, i), r.left, r.right, ...kids.slice(i + 1)]
    }
  } else keys = [...keys, k].sort((a, b) => a - b)
  if (keys.length <= room) return { d: { keys, kids } }
  const h = keys.length >> 1
  return {
    left: { keys: keys.slice(0, h), kids: kids.slice(0, h + 1) },
    up: keys[h],
    right: { keys: keys.slice(h + 1), kids: kids.slice(h + 1) },
  }
}
export const add = (d: Drawer, k: number, room = 2): Drawer => {
  const r = put(d, k, room)
  return 'd' in r ? r.d : { keys: [r.up], kids: [r.left, r.right] }
}
export const floors = (d: Drawer): number => 1 + (d.kids.length ? floors(d.kids[0]) : 0)
export const drawerPart = (d: Drawer, hot?: number): Part => {
  const nodes: TreeNode[] = []
  const visit = (x: Drawer) => {
    nodes.push({
      id: 'd' + x.keys[0],
      text: x.keys.join(' '),
      tone: hot !== undefined && x.keys.includes(hot) ? 'new' : undefined,
      kids: x.kids.map((c) => ['d' + c.keys[0], ''] as [string, string]),
    })
    x.kids.forEach(visit)
  }
  visit(d)
  return { kind: 'tree', roots: ['d' + d.keys[0]], nodes }
}
// A drawer with two numbers becomes a black node with a red one on its left.
export const colored = (d: Drawer | undefined): Tree => {
  if (!d) return null
  const [a, b] = d.keys
  return b === undefined
    ? { key: a, left: colored(d.kids[0]), right: colored(d.kids[1]), color: 'black' }
    : {
        key: b,
        color: 'black',
        left: { key: a, color: 'red', left: colored(d.kids[0]), right: colored(d.kids[1]) },
        right: colored(d.kids[2]),
      }
}
type Drawers = { d: Drawer; n: number; mixed: boolean; colors: boolean; last: number }
const feed = (mixed: boolean) =>
  mixed ? [50, 20, 80, 30, 60, 10, 90, 40, 70, 25, 55] : [10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99]
export const dsDrawers = bench<Drawers>({
  start: () => ({ d: { keys: [50], kids: [] }, n: 1, mixed: true, colors: false, last: 50 }),
  above: (s) => [
    {
      pick: 'mixed',
      name: 'They arrive',
      value: String(s.mixed),
      options: [
        ['true', 'shuffled'],
        ['false', 'in order'],
      ],
    },
    { turn: 'colors', name: 'Show the same tree in red and black', on: s.colors },
  ],
  below: (s) => [
    { do: 'put', name: s.n < 11 ? `Put ${feed(s.mixed)[s.n]} in` : 'Put it in', off: s.n >= 11 },
  ],
  act: (s, what, value) => {
    if (what === 'mixed') {
      const mixed = value === 'true',
        k = feed(mixed)[0]
      return { ...s, mixed, d: { keys: [k], kids: [] }, n: 1, last: k }
    }
    if (what === 'colors') return { ...s, colors: !!value }
    const k = feed(s.mixed)[s.n]
    return { ...s, d: add(s.d, k), n: s.n + 1, last: k }
  },
  scene: (s) => ({ parts: [s.colors ? draw(colored(s.d)) : drawerPart(s.d, s.last)] }),
  facts: (s) => [
    ['Numbers', s.n],
    ['Floors of drawers', floors(s.d)],
    ...(s.colors ? ([['Floors in red and black', height(colored(s.d))]] as const) : []),
  ],
  say: (s) =>
    s.colors
      ? s.d.keys.length > 1 || inOrder(colored(s.d)).some((k) => find(colored(s.d), k)?.color === 'red')
        ? 'Two numbers in one drawer became a black node with a red one below it. Red means: we belong together.'
        : 'There’s only one number in each drawer at the moment, so everything is black.'
      : floors(s.d) > 1
        ? 'All leaves are on the same floor. Always. The tree grows at the top, not at the bottom.'
        : 'Each drawer has room for two. With the third, it splits, and the middle one moves up.',
  now: (s) => ({ numbers: s.n, floors: floors(s.d), colors: +s.colors }),
})

// A treap: search order from left to right, and the largest dice number at the top
export const treap = (keys: number[], roll: () => number): Tree =>
  keys.reduce<Tree>((t, k) => {
    const note = Math.floor(roll() * 99) + 1
    const put = (n: Tree): Node => {
      if (!n) return { key: k, left: null, right: null, note }
      if (k < n.key) {
        const m = { ...n, left: put(n.left) }
        return m.left.note! > n.note! ? turnRight(m) : m
      }
      const m = { ...n, right: put(n.right) }
      return m.right.note! > n.note! ? turnLeft(m) : m
    }
    return put(t)
  }, null)
type Dice = { n: number; seed: number; on: boolean; rolls: number }
const diceTree = (s: Dice) => {
  const keys = range(s.n).map((i) => i + 1)
  return s.on ? treap(keys, dice(s.seed * 97 + 5)) : grow(keys)
}
export const dsDice = bench<Dice>({
  start: () => ({ n: 7, seed: 1, on: false, rolls: 0 }),
  above: (s) => [
    { turn: 'on', name: 'Everybody rolls the dice', on: s.on },
    { slide: 'n', name: 'Numbers, planted in order', value: s.n, min: 3, max: 15 },
  ],
  below: (s) => [{ do: 'roll', name: 'Roll again', off: !s.on }],
  act: (s, what, value) =>
    what === 'on'
      ? { ...s, on: !!value }
      : what === 'n'
        ? { ...s, n: Number(value) }
        : { ...s, seed: s.seed + 1, rolls: s.rolls + 1 },
  scene: (s) => ({
    parts: [draw(diceTree(s), { sub: (n) => (n.note === undefined ? undefined : String(n.note)) })],
  }),
  facts: (s) => [
    ['Floors', height(diceTree(s))],
    ['At best', Math.ceil(Math.log2(s.n + 1))],
    ['Rolled again', plural(s.rolls, 'time')],
  ],
  say: (s) =>
    !s.on
      ? 'They come in order, so the tree becomes a chain.'
      : `${diceTree(s)!.key} has the highest number, so it’s at the top. Nobody has a higher number than the one above it.`,
  now: (s) => ({ n: s.n, floors: height(diceTree(s)), dice: +s.on }),
})

// Splay: whoever is used moves to the top, two steps at a time.
export function splay(t: Tree, k: number): Tree {
  for (;;) {
    const path = way(t, k)
    if (path.length < 2 || path.at(-1) !== k) return t
    const [up, top] = [path.at(-2)!, path.at(-3)]
    if (top === undefined) return lift(t, k)
    // The same direction twice: the one above goes first. A zigzag: twice itself.
    t = k < up === up < top ? lift(lift(t, up), k) : lift(lift(t, k), k)
  }
}
const flat = [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]
type Fame = { t: Tree; learns: boolean; asked: number; steps: number; kinds: number[]; last: number }
export const dsFame = bench<Fame>({
  start: () => ({ t: grow(flat), learns: true, asked: 0, steps: 0, kinds: [], last: 0 }),
  above: (s) => [{ turn: 'learns', name: 'Whoever’s used moves to the top', on: s.learns }],
  tap: (_, __, text) => `Use ${text}`,
  act: (s, what, value) => {
    if (what === 'learns')
      return { t: grow(flat), learns: !!value, asked: 0, steps: 0, kinds: [], last: 0 }
    const k = key(String(value))
    return {
      ...s,
      steps: s.steps + way(s.t, k).length,
      t: s.learns ? splay(s.t, k) : s.t,
      asked: s.asked + 1,
      kinds: s.kinds.includes(k) ? s.kinds : [...s.kinds, k],
      last: k,
    }
  },
  scene: (s) => ({
    parts: [
      draw(s.t, { tone: (k) => (k === s.last ? 'new' : s.kinds.includes(k) ? 'hot' : undefined) }),
    ],
  }),
  facts: (s) => [
    ['Asked', s.asked],
    ['Questions in all', s.steps],
    ['On average', s.asked ? (s.steps / s.asked).toFixed(1) : '-'],
  ],
  say: (s) =>
    !s.asked
      ? 'Tap a number to use it. Then use the same one again.'
      : s.learns
        ? `${s.last} is at the top now. Yellow ones were used before, and they’re still close by.`
        : 'The tree never changes. Whoever’s at the bottom stays there, even if everybody wants it.',
  now: (s) => ({ asked: s.asked, steps: s.steps, kinds: s.kinds.length }),
})

// A skip list: a chain with faster lanes above it
export const stops = range(16).map((i) => (i + 1) * 5)
export const lanes = (seed: number, p: number) => {
  const roll = dice(seed * 41 + 3)
  return stops.map(() => {
    let h = 1
    while (h < 4 && roll() < p) h++
    return h
  })
}
export function ride(high: number[], wanted: number) {
  const path: [level: number, at: number][] = []
  let here = -1
  for (let level = 3; level >= 0; level--) {
    for (;;) {
      let next = here + 1
      while (next < high.length && high[next] <= level) next++
      if (next >= high.length) break
      path.push([level, next])
      if (stops[next] === wanted) return { path, looks: path.length }
      if (stops[next] > wanted) break
      here = next
    }
  }
  return { path, looks: path.length }
}
export const coins = {
  none: 'no fast lanes',
  quarter: '1 in 4 moves up',
  half: '1 in 2 moves up',
} as const
const odds = { none: 0, quarter: 0.25, half: 0.5 }
type Skip = { coin: keyof typeof coins; seed: number; wanted: number }
export const dsSkip = bench<Skip>({
  start: () => ({ coin: 'none', seed: 1, wanted: 65 }),
  above: (s) => [
    { pick: 'coin', name: 'The coin', value: s.coin, options: Object.entries(coins) },
    { slide: 'wanted', name: 'Ride to', value: s.wanted, min: 5, max: 80, step: 5 },
  ],
  below: (s) => [{ do: 'toss', name: 'Toss the coins again', off: s.coin === 'none' }],
  act: (s, what, value) =>
    what === 'toss'
      ? { ...s, seed: s.seed + 1 }
      : what === 'wanted'
        ? { ...s, wanted: Number(value) }
        : { ...s, coin: value as Skip['coin'] },
  scene: (s) => {
    const high = lanes(s.seed, odds[s.coin]),
      { path } = ride(high, s.wanted)
    return {
      parts: [
        {
          kind: 'levels',
          nodes: stops.map((k, i) => ({
            id: 's' + k,
            text: String(k),
            high: high[i],
            tone: k === s.wanted ? 'good' : undefined,
          })),
          lit: path.map(([level, i]) => [level, 's' + stops[i]]),
        },
      ],
    }
  },
  facts: (s) => {
    const high = lanes(s.seed, odds[s.coin])
    return [
      ['Looks', ride(high, s.wanted).looks],
      ['Strings in all', high.reduce((a, b) => a + b, 0)],
    ]
  },
  say: (s) =>
    s.coin === 'none'
      ? 'Only the ground floor. That’s an ordinary chain, and you stop everywhere.'
      : 'Start at the top. Ride until the next stop would be too far, and then go down one floor.',
  now: (s) => {
    const high = lanes(s.seed, odds[s.coin])
    return {
      looks: ride(high, s.wanted).looks,
      wanted: s.wanted,
      strings: high.reduce((a, b) => a + b, 0),
    }
  },
})

// Who's in place k? Every node knows how many are in its branch.
const hall = grow([50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 65, 90])
type Rank = { place: number; on: number; rest: number; asked: number; found: number; note: string }
const fresh = (place: number): Rank => ({ place, on: 50, rest: place, asked: 1, found: 0, note: '' })
export const dsRank = bench<Rank>({
  start: () => fresh(4),
  above: (s) => [{ slide: 'place', name: 'Who’s in place', value: s.place, min: 1, max: 13 }],
  below: (s) => [
    { do: 'left', name: 'Go left', off: !!s.found },
    { do: 'here', name: 'It’s this one', off: !!s.found },
    { do: 'right', name: 'Go right', off: !!s.found },
  ],
  act: (s, what, value) => {
    if (what === 'place') return fresh(Number(value))
    const n = find(hall, s.on)!,
      left = size(n.left)
    const right = s.rest <= left ? 'left' : s.rest === left + 1 ? 'here' : 'right'
    if (what !== right)
      return {
        ...s,
        note:
          what === 'left'
            ? `On the left, there are only ${left}. Place ${s.rest} can’t be there.`
            : what === 'here'
              ? `${plural(left, 'is', 'are')} on the left, so this one is in place ${left + 1} of its branch, and not ${s.rest}.`
              : `There are ${left} on the left. So place ${s.rest} comes before we get to the right side.`,
      }
    if (what === 'here') return { ...s, found: 1, note: '' }
    const next = (what === 'left' ? n.left : n.right)!
    return {
      ...s,
      on: next.key,
      rest: what === 'left' ? s.rest : s.rest - left - 1,
      asked: s.asked + 1,
      note:
        what === 'left'
          ? ''
          : `${left + 1} are behind you now. So from here on, you’re looking for place ${s.rest - left - 1}.`,
    }
  },
  scene: (s) => {
    const open = inOrder(find(hall, s.on))
    return {
      parts: [
        draw(hall, {
          tone: (k) => (k === s.on ? (s.found ? 'good' : 'hot') : open.includes(k) ? undefined : 'off'),
          sub: (n) => String(size(n)),
        }),
      ],
    }
  },
  facts: (s) => [
    ['Looking for place', s.rest],
    ['In the left branch', size(find(hall, s.on)!.left)],
    ['Questions', s.asked],
  ],
  say: (s) =>
    s.found
      ? `${s.on} is in place ${s.place}. Nobody had to be counted, because everybody knew how many they are.`
      : s.note || 'The small number says how many are in a branch. How many are on the left?',
  now: (s) => ({ found: s.found, place: s.place, asked: s.asked }),
})
