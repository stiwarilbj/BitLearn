import { useMemo, useState } from 'react'
import { ArrowUp, Eraser, Pause, Play, Plus, Search, Shuffle, StepForward } from 'lucide-react'
import type { Shape, Sims, Sort, Way } from './model'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  paint,
  plural,
  range,
  useClock,
} from './kit'
import { dice } from './goal'
import {
  bars,
  clash,
  hashes,
  heapPop,
  heapPush,
  height,
  high,
  insert,
  keysOf,
  maps,
  queens,
  remove,
  search,
  sortSteps,
  trail,
  unfold,
  wide,
  type Call,
  type Node,
} from './algorithms'

const names: Record<Sort, string> = {
  bubble: 'Bubble',
  insertion: 'Insertion',
  selection: 'Selection',
  merge: 'Merge',
  quick: 'Quick',
  heap: 'Heap',
}
export function Sorts({ set }: { set: Sims['sorts'] }) {
  const [pair, choose] = useState<Sort[]>([set.a ?? 'insertion', set.b ?? 'merge']),
    [n, size] = useState(set.n ?? 16),
    [shape, form] = useState<Shape>(set.shape ?? 'mixed'),
    [seed, reseed] = useState(1),
    [at, move] = useState(0)
  const start = useMemo(() => bars(n, shape, seed), [n, shape, seed]),
    runs = useMemo(() => pair.map((s) => sortSteps(s, start)), [pair, start])
  const end = Math.max(...runs.map((r) => r.length))
  const pace = Math.max(1, Math.round(end / 260))
  const step = () => {
    if (at >= end) return false
    move(Math.min(end, at + pace))
  }
  const [on, turn] = useClock(step, 45)
  const restart = () => {
    move(0)
    turn(false)
  }
  return (
    <>
      <Goal now={{ left: runs[0].length, right: runs[1].length, done: +(at >= end) }} />
      <div className="sorts">
        {runs.map((run, k) => {
          const t = Math.min(at, run.length),
            list = run.slice(0, t).findLast((m) => m.list)?.list ?? start,
            look: number[] = t && t < run.length ? run[t - 1].look! : []
          return (
            <section key={k}>
              <select
                aria-label={['Upper algorithm', 'Lower algorithm'][k]}
                value={pair[k]}
                onChange={(e) => {
                  choose(pair.map((p, i) => (i === k ? (e.target.value as Sort) : p)))
                  restart()
                }}
              >
                {(Object.keys(names) as Sort[]).map((s) => (
                  <option key={s} value={s}>
                    {names[s]} sort
                  </option>
                ))}
              </select>
              <b>{t >= run.length ? `done after ${plural(run.length, 'step')}` : plural(t, 'step')}</b>
              <Stage h={84} label={`${names[pair[k]]} sort after ${t} steps: ${list.join(', ')}`}>
                {list.map((v, i) => (
                  <rect
                    key={i}
                    x={(i * 400) / n + 1}
                    y={84 - (v / n) * 80}
                    width={400 / n - 2}
                    height={(v / n) * 80}
                    rx={2}
                    fill={t >= run.length ? '#7fe5b4' : look.includes(i) ? '#e4572e' : '#9fc3ff'}
                  />
                ))}
              </Stage>
            </section>
          )
        })}
      </div>
      <Row>
        <Do main off={at >= end || on} run={() => move(at + 1)}>
          <StepForward />
          Step
        </Do>
        <Do
          run={() => {
            if (at >= end) move(0)
            turn(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Race'}
        </Do>
        <Reset off={!at} run={restart} />
      </Row>
      <Slide
        label="Move through time"
        max={end}
        value={Math.min(at, end)}
        set={move}
        show={String(at)}
      />
      <Pick
        label="At the start"
        options={[
          ['mixed', 'Mixed'],
          ['nearly', 'Nearly sorted'],
          ['sorted', 'Sorted'],
          ['backward', 'Backward'],
          ['few', 'Few values'],
        ]}
        value={shape}
        set={(s) => {
          form(s)
          restart()
        }}
      />
      <Slide
        label="Bars"
        min={6}
        max={60}
        value={n}
        set={(v) => {
          size(v)
          restart()
        }}
      />
      {(shape === 'mixed' || shape === 'few' || shape === 'nearly') && (
        <Row>
          <Do run={() => (reseed(seed + 1), restart())}>
            <Shuffle />
            Mix again
          </Do>
        </Row>
      )}
      <p className="sim-note">A step is one comparison or one move.</p>
    </>
  )
}

const ways: [Way, string, string][] = [
  ['bfs', 'Breadth first', 'It spreads out evenly and counts steps, but it doesn’t see mud.'],
  [
    'dfs',
    'Depth first',
    'It runs in one direction until it’s stuck. Its first way is rarely a short one.',
  ],
  ['dijkstra', 'Dijkstra', 'It always continues at the cheapest place so far.'],
  ['astar', 'A*', 'It adds a guess of the distance left, so it heads for the goal.'],
]
export function Maze({ set }: { set: Sims['maze'] }) {
  const load = (i: number) => {
    const all = maps[i].join('')
    return {
      cells: [...all].map((c) => (c === 'S' || c === 'G' ? '.' : c)),
      s: all.indexOf('S'),
      g: all.indexOf('G'),
    }
  }
  const [map, open] = useState(set.map ?? 0),
    [{ cells, s, g }, put] = useState(() => load(set.map ?? 0)),
    [way, choose] = useState<Way>(set.way ?? 'bfs'),
    [tool, hold] = useState('#'),
    [at, move] = useState(0)
  const walk = useMemo(() => search(cells, s, g, way), [cells, s, g, way])
  const end = walk.order.length
  const [on, turn] = useClock(() => {
    if (at >= end) return false
    move(at + 1)
  }, 45)
  const seen = walk.order.slice(0, at),
    edge = at && at < end ? walk.frontier[at - 1] : [],
    done = at >= end
  const tap = (i: number) => {
    move(0)
    turn(false)
    if (tool === 'S') return i !== g && put({ cells: cells.map((c, k) => (k === i ? '.' : c)), s: i, g })
    if (tool === 'G') return i !== s && put({ cells: cells.map((c, k) => (k === i ? '.' : c)), s, g: i })
    if (i === s || i === g) return
    put({ cells: cells.map((c, k) => (k === i ? (c === tool ? '.' : tool) : c)), s, g })
  }
  const side = 400 / wide
  return (
    <>
      <Goal
        now={{
          seen: done ? end : NaN,
          cost: done && walk.path.length ? walk.cost : NaN,
          found: +(done && !!walk.path.length),
          walls: cells.filter((c) => c === '#').length,
        }}
      />
      <Stage
        columns={wide}
        h={side * high}
        live
        label="A map of squares. Choose a square to build or remove something."
      >
        {cells.map((c, i) => {
          const x = (i % wide) * side,
            y = Math.floor(i / wide) * side,
            first = done && walk.path.includes(i)
          return (
            <Hit
              key={i}
              cell={i}
              at={`translate(${x} ${y})`}
              label={`Row ${Math.floor(i / wide) + 1}, column ${(i % wide) + 1}: ${i === s ? 'start' : i === g ? 'goal' : c === '#' ? 'wall' : c === '~' ? 'mud' : 'free'}`}
              run={() => tap(i)}
            >
              <rect
                x={0.8}
                y={0.8}
                width={side - 1.6}
                height={side - 1.6}
                rx={4}
                fill={
                  c === '#'
                    ? 'var(--soft)'
                    : first
                      ? '#ffcf4a'
                      : seen.includes(i)
                        ? '#9fc3ff'
                        : edge.includes(i)
                          ? '#7fe5b4'
                          : 'var(--shade)'
                }
              />
              {c === '~' && (
                <path
                  d="M5 10q4-5 8 0t8 0M5 17q4-5 8 0t8 0"
                  fill="none"
                  stroke="#a05a1c"
                  strokeWidth={2.4}
                />
              )}
              {(i === s || i === g) && (
                <>
                  <circle
                    cx={side / 2}
                    cy={side / 2}
                    r={10}
                    className="sim-dot"
                    fill={i === s ? '#fff' : '#ffa593'}
                  />
                  <text x={side / 2} y={side / 2 + 4.5} textAnchor="middle" className="on">
                    {i === s ? 'S' : 'G'}
                  </text>
                </>
              )}
            </Hit>
          )
        })}
      </Stage>
      <Say>
        {!done
          ? ways.find((w) => w[0] === way)![2]
          : walk.path.length
            ? `Found it. The way costs ${walk.cost}, after looking at ${plural(end, 'square')}.`
            : `There’s no way. It had to look at all ${plural(end, 'square')} to be sure.`}
      </Say>
      <Row>
        <Do main off={done || on} run={() => move(Math.min(end, at + 1))}>
          <StepForward />
          Step
        </Do>
        <Do
          run={() => {
            if (done) move(0)
            turn(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Search'}
        </Do>
        <Reset off={!at} run={() => (move(0), turn(false))} name="Rewind" />
      </Row>
      <Pick
        label="Way to search"
        options={ways.map((w) => [w[0], w[1]] as const)}
        value={way}
        set={(w) => (choose(w), move(0))}
      />
      <Pick
        label="Tap the map to place"
        options={[
          ['#', 'Wall'],
          ['~', 'Mud, costs 5'],
          ['S', 'Start'],
          ['G', 'Goal'],
        ]}
        value={tool}
        set={hold}
      />
      <Options
        set={set}
        items={[
          [
            ' map',
            <Pick
              label="Map"
              options={[
                [0, 'One wall'],
                [1, 'Mud'],
                [2, 'Maze'],
                [3, 'Empty'],
              ]}
              value={map}
              set={(m) => {
                open(m)
                put(load(m))
                move(0)
                turn(false)
              }}
            />,
          ],
        ]}
      />
    </>
  )
}

export function Tree({ set }: { set: Sims['tree'] }) {
  return set.kind === 'heap' ? <Heap set={set} /> : <SearchTree set={set} />
}
const KeyField = ({ text, set, go }: { text: string; set: (s: string) => void; go: () => void }) => (
  <input
    aria-label="Number"
    inputMode="numeric"
    value={text}
    onChange={(e) => set(e.target.value.replace(/\D/g, '').slice(0, 2))}
    onKeyDown={(e) => e.key === 'Enter' && go()}
    style={{ width: '4.5em' }}
  />
)
function SearchTree({ set }: { set: Sims['tree'] }) {
  const [even, keep] = useState(set.kind === 'balanced')
  const make = (keys: number[], b: boolean) =>
    keys.reduce<Node | undefined>((n, k) => insert(n, k, b), undefined)
  const [order, remember] = useState(set.keys),
    [root, grow] = useState(() => make(set.keys, set.kind === 'balanced')),
    [text, type] = useState('35'),
    [way, light] = useState<number[]>([]),
    [said, say] = useState('Smaller keys go left and larger ones right.')
  const keys = keysOf(root),
    deep = height(root)
  const spots: { key: number; x: number; y: number; up?: { x: number; y: number } }[] = []
  const walk = (n: Node | undefined, level: number, up?: { x: number; y: number }) => {
    if (!n) return
    const here = {
      x:
        200 +
        (keys.indexOf(n.key) - (keys.length - 1) / 2) * Math.min(34, 368 / Math.max(1, keys.length)),
      y: 22 + level * Math.min(46, 250 / Math.max(5, deep - 1)),
    }
    spots.push({ key: n.key, ...here, up })
    walk(n.left, level + 1, here)
    walk(n.right, level + 1, here)
  }
  walk(root, 0)
  const r = Math.min(15, 170 / Math.max(1, keys.length) + 4)
  const key = +text
  const add = (k = key) => {
    if (keys.includes(k) || keys.length > 23) return say(`${k} is already in the tree.`)
    const path = trail(root, k)
    grow(insert(root, k, even))
    remember([...order, k])
    light([...path, k])
    say(
      path.length
        ? `${k} was compared with ${path.join(', ')} and got its place.`
        : `${k} is the first key, so it’s the root.`,
    )
  }
  const find = () => {
    const path = trail(root, key)
    light(path)
    say(
      `${keys.includes(key) ? `Found ${key}` : `${key} isn’t here`} after ${plural(path.length, 'comparison')}. A list of ${keys.length} could take ${keys.length}.`,
    )
  }
  const luck = () => {
    const roll = dice(keys.length * 31 + deep)
    let k = 0
    do k = 1 + Math.floor(roll() * 98)
    while (keys.includes(k))
    add(k)
  }
  return (
    <>
      <Goal now={{ height: deep, keys: keys.length, steps: way.length }} />
      <Stage h={290} live label={`A search tree with ${keys.length} keys and ${deep} levels`}>
        {spots.map(
          (s) =>
            s.up && (
              <path key={'l' + s.key} d={`M${s.up.x} ${s.up.y}L${s.x} ${s.y}`} className="sim-axis" />
            ),
        )}
        {spots.map((s) => (
          <g key={s.key} className="sim-glide" style={{ transform: `translate(${s.x}px, ${s.y}px)` }}>
            <Hit
              label={`Take out ${s.key}`}
              run={() => {
                grow(remove(root, s.key, even))
                remember(order.filter((k) => k !== s.key))
                light([])
                say(`${s.key} is gone, and the order still holds.`)
              }}
            >
              <circle r={r} className="sim-dot" fill={way.includes(s.key) ? '#ffcf4a' : '#fff'} />
              <text y={4.5} textAnchor="middle" className={r < 13 ? 'on small' : 'on'}>
                {s.key}
              </text>
            </Hit>
          </g>
        ))}
        {!root && (
          <text x={200} y={130} textAnchor="middle">
            An empty tree
          </text>
        )}
      </Stage>
      <Say>{said}</Say>
      <div className="sim-field">
        <KeyField text={text} set={type} go={() => text && add()} />
        <Do off={!text || keys.length > 23} run={() => add()}>
          <Plus />
          Insert
        </Do>
        <Do off={!text || !root} run={find}>
          <Search />
          Find
        </Do>
        <Do main off={keys.length > 23} run={luck}>
          <Shuffle />
          Random key
        </Do>
      </div>
      <Stats
        items={[
          ['Keys', keys.length],
          ['Levels', deep],
          ['Fewest possible', Math.ceil(Math.log2(keys.length + 1))],
        ]}
      />
      <Row>
        <Toggle
          on={even}
          set={(b) => {
            keep(b)
            grow(make(order, b))
            light([])
            say(
              b
                ? 'Now it turns branches around as soon as one side gets too deep.'
                : 'Now it grows as the keys arrive.',
            )
          }}
        >
          Keep it balanced
        </Toggle>
        <Do
          run={() => {
            grow(make(set.keys, even))
            remember(set.keys)
            light([])
          }}
        >
          Start over
        </Do>
      </Row>
      <p className="sim-note">Tap a key in the tree to take it out.</p>
    </>
  )
}
function Heap({ set }: { set: Sims['tree'] }) {
  const begin = () => set.keys.reduce<number[]>((h, k) => heapPush(h, k).at(-1)!, [])
  const [film, roll] = useState<number[][]>(() => [begin()]),
    [at, move] = useState(0),
    [text, type] = useState('3'),
    [said, say] = useState('The smallest value is always on top.'),
    [out, gave] = useState<number[]>([])
  const list = film[at],
    last = film.at(-1)!,
    before = film[at - 1]
  const [on, turn] = useClock(() => {
    if (at >= film.length - 1) return false
    move(at + 1)
  }, 650)
  const play = (frames: number[][]) => {
    roll([last, ...frames])
    move(1)
    turn(true)
  }
  const place = (i: number) => {
    const level = Math.floor(Math.log2(i + 1)),
      first = 2 ** level - 1
    return [((i - first + 0.5) * 400) / 2 ** level, 24 + level * 48]
  }
  const push = (k: number) => {
    play(heapPush(last, k))
    say(`${k} starts at the bottom and climbs while its parent is larger.`)
  }
  return (
    <>
      <Goal
        now={{
          height: Math.ceil(Math.log2(last.length + 1)),
          keys: last.length,
          steps: film.length - 1,
        }}
      />
      <Stage h={236} label={`A heap: ${list.join(', ')}`}>
        {list.map((_, i) => {
          if (!i) return null
          const [x, y] = place(i),
            [px, py] = place((i - 1) >> 1)
          return <path key={i} d={`M${px} ${py}L${x} ${y}`} className="sim-axis" />
        })}
        {list.map((v, i) => {
          const [x, y] = place(i)
          return (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r={i > 14 ? 11 : 15}
                className="sim-dot"
                fill={before && before[i] !== v ? '#ffcf4a' : i ? '#fff' : '#7fe5b4'}
              />
              <text x={x} y={y + 4.5} textAnchor="middle" className="on">
                {v}
              </text>
            </g>
          )
        })}
        {!list.length && (
          <text x={200} y={110} textAnchor="middle">
            An empty heap
          </text>
        )}
      </Stage>
      <div className="code-cells heap-row" aria-label="The same heap as a list">
        {list.map((v, i) => (
          <span key={i} className={'code-cell' + (before && before[i] !== v ? ' new' : '')}>
            <b>{v}</b>
            <small>{i}</small>
          </span>
        ))}
      </div>
      <Say>{said}</Say>
      <div className="sim-field">
        <KeyField text={text} set={type} go={() => text && last.length < 24 && push(+text)} />
        <Do off={!text || on || last.length > 23} run={() => push(+text)}>
          <Plus />
          Insert
        </Do>
        <Do
          main
          off={on || !last.length}
          run={() => {
            gave([...out, last[0]])
            say(`${last[0]} leaves. The last value jumps to the top and sinks.`)
            play(heapPop(last))
          }}
        >
          <ArrowUp />
          Take the top
        </Do>
      </div>
      {!!out.length && <p className="sim-note">Taken so far: {out.slice(-14).join(', ')}</p>}
      <Row>
        <Reset
          run={() => {
            roll([begin()])
            move(0)
            turn(false)
            gave([])
          }}
          off={!out.length && film.length < 2}
        />
      </Row>
    </>
  )
}

export function Hash({ set }: { set: Sims['hash'] }) {
  const first = (set.keys ?? 'pear plum apple fig kiwi lime').split(' ')
  const [keys, put] = useState(first),
    [buckets, size] = useState(set.buckets ?? 6),
    [how, choose] = useState(set.how ?? 'length'),
    [grow, allow] = useState(set.grow ?? false),
    [text, type] = useState(''),
    [last, light] = useState('')
  const h = hashes[how],
    at = (k: string) => ((h(k) % buckets) + buckets) % buckets
  const longest = Math.max(...range(buckets).map((b) => keys.filter((k) => at(k) === b).length)),
    load = keys.length / buckets
  const add = (word: string) => {
    const k = word.trim().toLowerCase()
    if (!k || keys.length > 27) return
    light(k)
    type('')
    if (keys.includes(k)) return
    put([...keys, k])
    if (grow && (keys.length + 1) / buckets > 0.75) size(Math.min(16, buckets * 2))
  }
  const spare = [
    'grape',
    'mango',
    'cherry',
    'peach',
    'melon',
    'date',
    'guava',
    'berry',
    'orange',
    'banana',
    'lemon',
    'olive',
  ].find((w) => !keys.includes(w))
  const shown = last && keys.includes(last) ? last : ''
  return (
    <>
      <Goal now={{ keys: keys.length, buckets, longest, load: +load.toFixed(2) }} />
      <div className="hash-table">
        {range(buckets).map((b) => (
          <div key={b} className={shown && at(shown) === b ? 'here' : ''}>
            <b>{b}</b>
            {keys
              .filter((k) => at(k) === b)
              .map((k, i) => (
                <button
                  key={k}
                  style={{ background: k === shown ? '#ffcf4a' : paint(i + 1) }}
                  aria-label={`Remove ${k} from bucket ${b}`}
                  onClick={() => put(keys.filter((x) => x !== k))}
                >
                  {k}
                </button>
              ))}
          </div>
        ))}
      </div>
      <Say>
        {shown ? (
          <>
            “{shown}” has the hash {h(shown).toLocaleString('en-US')}, and the remainder after {buckets}{' '}
            is <b>{at(shown)}</b>. Finding it takes{' '}
            {plural(keys.filter((k) => at(k) === at(shown)).indexOf(shown) + 1, 'look')}.
          </>
        ) : (
          'Each word goes to the bucket with its hash modulo the number of buckets.'
        )}
      </Say>
      <div className="sim-field">
        <input
          aria-label="A word to store"
          value={text}
          maxLength={12}
          placeholder="Any word"
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add(text)}
        />
        <Do off={!text.trim()} run={() => add(text)}>
          <Plus />
          Store it
        </Do>
        <Do main off={!spare || keys.length > 27} run={() => add(spare!)}>
          <Shuffle />
          Another word
        </Do>
      </div>
      <Pick
        label="Hash"
        options={[
          ['length', 'Length of the word'],
          ['letter', 'First letter'],
          ['good', 'All letters mixed'],
        ]}
        value={how}
        set={choose}
      />
      <Slide label="Buckets" min={2} max={16} value={buckets} set={size} />
      <Stats
        items={[
          ['Words', keys.length],
          ['Load', load.toFixed(2)],
          ['Longest bucket', longest],
        ]}
      />
      <Row>
        <Toggle on={grow} set={allow}>
          Double the buckets above 0.75
        </Toggle>
        <Reset
          run={() => {
            put(first)
            size(set.buckets ?? 6)
            light('')
          }}
        />
      </Row>
    </>
  )
}

const jobs = {
  fib: ['Fibonacci', 'fib(n) = fib(n − 1) + fib(n − 2)'],
  stairs: ['Stairs', 'ways(n) = ways(n − 1) + ways(n − 2)'],
  coins: ['Coins 1, 3, 4', 'coins(n) = 1 + the best of coins(n − 1), coins(n − 3), coins(n − 4)'],
} as const
export function Calls({ set }: { set: Sims['calls'] }) {
  const [kind, choose] = useState(set.kind ?? 'fib'),
    [n, size] = useState(set.n ?? 5),
    [memo, keep] = useState(set.memo ?? false),
    [at, move] = useState(0)
  const { root, calls } = useMemo(() => unfold(kind, n, memo), [kind, n, memo]),
    plain = useMemo(() => unfold(kind, n, false).calls, [kind, n])
  const spots: { c: Call; x: number; y: number; up?: { x: number; y: number } }[] = []
  let leaf = 0
  const deep = (c: Call): number => 1 + Math.max(0, ...c.kids.map(deep))
  const levels = deep(root)
  const lay = (c: Call, level: number): number => {
    const mine = spots.push({ c, x: 0, y: 20 + level * Math.min(44, 230 / Math.max(1, levels - 1)) }) - 1
    const kids = c.kids.map((k) => {
      const i = spots.length
      lay(k, level + 1)
      return i
    })
    const x = kids.length ? kids.reduce((s, i) => s + spots[i].x, 0) / kids.length : leaf++
    spots[mine].x = x
    kids.forEach((i) => (spots[i].up = spots[mine]))
    return x
  }
  lay(root, 0)
  const gap = 384 / Math.max(1, leaf),
    r = Math.max(3.5, Math.min(15, gap * 0.46))
  const X = (v: number) => 8 + gap * (v + 0.5)
  const shown = at || calls
  const [on, turn] = useClock(
    () => {
      if (shown >= calls) return false
      move(shown + 1)
    },
    Math.max(40, Math.min(300, 6000 / calls)),
  )
  const seen = spots.filter((s) => s.c.order < shown)
  const now = spots.find((s) => s.c.order === shown - 1)
  const twins = now ? seen.filter((s) => s.c.n === now.c.n).length : 0
  return (
    <>
      <Goal now={{ calls, n, saved: plain - calls }} />
      <Stage h={262} label={`${jobs[kind][0]} of ${n} takes ${calls} calls`}>
        {seen.map(
          (s) =>
            s.up && (
              <path
                key={'l' + s.c.order}
                d={`M${X(s.up.x)} ${s.up.y}L${X(s.x)} ${s.y}`}
                className="sim-axis thin"
              />
            ),
        )}
        {seen.map((s) => (
          <g key={s.c.order}>
            <circle
              cx={X(s.x)}
              cy={s.y}
              r={r}
              className={r < 8 ? 'sim-dot still' : 'sim-dot'}
              fill={
                s === now && at
                  ? '#ffcf4a'
                  : s.c.saved
                    ? '#7fe5b4'
                    : now && at && s.c.n === now.c.n
                      ? '#ffa593'
                      : '#fff'
              }
            />
            {r > 7 && (
              <text x={X(s.x)} y={s.y + 4.5} textAnchor="middle" className={r < 11 ? 'on small' : 'on'}>
                {s.c.n}
              </text>
            )}
          </g>
        ))}
      </Stage>
      <Say>
        {at && now
          ? `Call ${shown} asks for ${now.c.n}. ${twins > 1 ? `That’s time number ${twins}${now.c.saved ? ', and the answer is in memory' : ''}.` : ''}`
          : `The answer for ${n} is ${root.value.toLocaleString('en-US')}, after ${plural(calls, 'call')}.`}
      </Say>
      <Row>
        <Do main off={on} run={() => move(shown >= calls ? 1 : shown + 1)}>
          <StepForward />
          Next call
        </Do>
        <Do
          run={() => {
            if (shown >= calls) move(1)
            turn(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Watch it grow'}
        </Do>
        <Toggle
          on={memo}
          set={(m) => {
            keep(m)
            move(0)
          }}
        >
          Remember answers
        </Toggle>
      </Row>
      <Slide
        label="n"
        min={1}
        max={kind === 'coins' ? 11 : 10}
        value={n}
        set={(v) => (size(v), move(0))}
      />
      <Stats
        items={[
          ['Calls', calls],
          ['Without a memory', plain],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            ' kind',
            <Pick
              label="Problem"
              options={Object.entries(jobs).map(([k, v]) => [k as keyof typeof jobs, v[0]] as const)}
              value={kind}
              set={(k) => (choose(k), move(0))}
            />,
          ],
        ]}
      />
      <p className="sim-note">{jobs[kind][1]}</p>
    </>
  )
}

export function Queens({ set }: { set: Sims['queens'] }) {
  const [n, size] = useState(set.n ?? 5),
    [mine, put] = useState<number[]>([]),
    [at, move] = useState(0)
  const film = useMemo(() => queens(n), [n])
  const [on, turn] = useClock(
    () => {
      if (at >= film.length) return false
      move(at + 1)
    },
    Math.max(30, Math.min(260, 9000 / film.length)),
  )
  const rows = at ? film[at - 1].rows : mine,
    placed = range(n).filter((r) => rows[r] !== undefined && rows[r] >= 0)
  const pairs = placed.flatMap((a) =>
    placed.filter((b) => b > a && clash(rows, a, b)).map((b) => [a, b]),
  )
  const s = Math.min(48, 336 / n),
    left = (400 - n * s) / 2
  const mid = (r: number) => [left + (rows[r] + 0.5) * s, 6 + (r + 0.5) * s]
  const solved = placed.length === n && !pairs.length
  const wipe = () => {
    put([])
    move(0)
    turn(false)
  }
  return (
    <>
      <Goal
        now={{ queens: placed.length, clashes: pairs.length, tries: at, solved: +(solved && !at) }}
      />
      <Stage key={n} columns={n} h={n * s + 12} live label={`A board with ${n} by ${n} squares`}>
        {range(n * n).map((i) => {
          const [r, c] = [Math.floor(i / n), i % n]
          return (
            <Hit
              key={i}
              cell={i}
              label={`Row ${r + 1}, column ${c + 1}${rows[r] === c ? ', queen' : ''}`}
              run={() => {
                turn(false)
                const next = range(n).map((k) => rows[k] ?? -1)
                next[r] = next[r] === c ? -1 : c
                put(next)
                move(0)
              }}
            >
              <rect
                x={left + c * s}
                y={6 + r * s}
                width={s}
                height={s}
                fill={(r + c) % 2 ? '#b8c9ea' : '#eef3fb'}
                stroke="#15171b"
                strokeWidth={0.8}
              />
            </Hit>
          )
        })}
        {pairs.map(([a, b]) => (
          <path key={a + '-' + b} d={`M${mid(a)}L${mid(b)}`} className="sim-line" pointerEvents="none" />
        ))}
        {placed.map((r) => (
          <path
            key={r}
            pointerEvents="none"
            transform={`translate(${mid(r)}) scale(${s / 44})`}
            d="M-14 12H14L17-9 8 0 0-15-8 0-17-9Z"
            className="sim-dot"
            fill={pairs.some((p) => p.includes(r)) ? '#ffa593' : '#ffcf4a'}
          />
        ))}
      </Stage>
      <Say>
        {at
          ? at >= film.length
            ? `Solved after ${plural(film.length, 'try', 'tries')}. All boards together would be ${(n ** n).toLocaleString('en-US')}.`
            : `Try ${at}: ${film[at - 1].bad === undefined ? 'this square is safe, so on to the next row' : 'an attack, so it moves on'}.`
          : solved
            ? 'All safe. Nobody can attack anybody.'
            : pairs.length
              ? `${plural(pairs.length, 'pair')} of queens can attack each other.`
              : `Place one queen in each of the ${n} rows, so that no two share a column or a diagonal.`}
      </Say>
      <Row>
        <Do main off={on || at >= film.length} run={() => move(at + 1)}>
          <StepForward />
          {at ? 'Next try' : 'Let it search'}
        </Do>
        <Do
          run={() => {
            if (at >= film.length) move(0)
            turn(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Play the search'}
        </Do>
        <Do off={!placed.length && !at} run={wipe}>
          <Eraser />
          Clear
        </Do>
      </Row>
      <Row>
        <Count
          label="Rows and queens"
          min={4}
          max={8}
          value={n}
          set={(v) => {
            size(v)
            wipe()
          }}
        />
      </Row>
    </>
  )
}
