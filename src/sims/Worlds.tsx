import { useMemo, useState } from 'react'
import { Play, Route, Shuffle } from 'lucide-react'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  paint,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import type { Sims } from './model'
import './ai.css'
import {
  beeline,
  drive,
  floor,
  guess,
  links,
  office,
  points,
  pour,
  pours,
  reachable,
  shortest,
  shuffle,
  slide,
  slides,
  solve,
  solved,
  tidy,
  towns,
  walls,
  type Hint,
  type Jugs,
  type Mind,
} from './worlds'

export function RobotFace({
  x,
  y,
  r = 17,
  fill = '#ffcf4a',
}: {
  x: number
  y: number
  r?: number
  fill?: string
}) {
  return (
    <g className="as-robot" style={{ transform: `translate(${x}px, ${y}px) scale(${r / 17})` }}>
      <path d="M0-17v-7" className="as-ink" />
      <circle cy={-25} r={3.5} fill="#ffa593" className="as-edge" />
      <rect x={-17} y={-17} width={34} height={32} rx={11} fill={fill} className="as-edge" />
      <circle cx={-6.5} cy={-2} r={3.4} fill="#15171b" />
      <circle cx={6.5} cy={-2} r={3.4} fill="#15171b" />
      <path d="M-5 7q5 3.5 10 0" className="as-ink" />
    </g>
  )
}

const minds: [Mind, string, string][] = [
  ['reflex', 'Only this square', 'It sees the square it stands on, and wanders around at random.'],
  [
    'memory',
    'A map of its own',
    'It remembers where it has been, and heads for squares it hasn’t seen.',
  ],
  ['camera', 'Sees everything', 'A camera on the ceiling shows it every bit of dirt, at every step.'],
]
export function Rooms({ set }: { set: Sims['rooms'] }) {
  const [mind, choose] = useState<Mind>(set.mind ?? 'reflex'),
    [cat, let_] = useState(set.cat ?? false),
    [f, put] = useState(() => office())
  const dirty = f.dirt.filter(Boolean).length
  const [on, turn] = useClock(() => {
    if (f.stopped || f.steps >= 400) return false
    put(tidy(f, mind, cat))
  }, 170)
  const again = () => (turn(false), put(office()))
  const side = 56
  return (
    <>
      <Goal
        now={{
          dirty,
          steps: f.steps,
          cleaned: f.cleaned,
          points: points(f),
          stopped: +f.stopped,
          clean: +(dirty === 0),
        }}
      />
      <Stage
        w={side * floor.wide}
        h={side * floor.high}
        columns={floor.wide}
        live
        label="An office floor. Choose a square to make it dirty or clean."
      >
        {range(floor.wide * floor.high).map((i) => {
          const x = (i % floor.wide) * side,
            y = Math.floor(i / floor.wide) * side,
            wall = walls.includes(i)
          return (
            <Hit
              key={i}
              cell={i}
              at={`translate(${x} ${y})`}
              label={`Row ${Math.floor(i / floor.wide) + 1}, column ${(i % floor.wide) + 1}: ${wall ? 'desk' : f.dirt[i] ? 'dirty' : 'clean'}${i === f.at ? ', robot' : ''}`}
              run={() =>
                !wall && put({ ...f, stopped: false, dirt: f.dirt.map((d, k) => (k === i ? !d : d)) })
              }
            >
              <rect
                x={1.5}
                y={1.5}
                width={side - 3}
                height={side - 3}
                rx={8}
                fill={
                  wall
                    ? '#c98a5a'
                    : mind === 'memory' && f.seen[i]
                      ? 'color-mix(in srgb, #9fc3ff 42%, var(--shade))'
                      : 'var(--shade)'
                }
              />
              {wall && <path d="M11 20h34M11 20v22M45 20v22M18 12h20v8H18z" className="as-ink" />}
              {f.dirt[i] && (
                <g fill="#8a5a34">
                  <ellipse cx={20} cy={38} rx={7} ry={5} />
                  <circle cx={34} cy={41} r={4} />
                  <circle cx={39} cy={30} r={2.6} />
                  <circle cx={14} cy={27} r={2.6} />
                  <circle cx={28} cy={29} r={3.2} />
                </g>
              )}
            </Hit>
          )
        })}
        <RobotFace
          x={(f.at % floor.wide) * side + side / 2}
          y={Math.floor(f.at / floor.wide) * side + side / 2 + 5}
          fill={f.stopped ? '#c9ccd3' : '#ffcf4a'}
        />
      </Stage>
      <Say>
        {f.stopped
          ? dirty
            ? `It believes the job is done and went to sleep, with ${plural(dirty, 'dirty square')} left.`
            : `Everything is clean after ${plural(f.steps, 'step')}, and the robot knows it.`
          : f.steps && !dirty && mind === 'reflex'
            ? 'Everything is clean, but nobody told the robot. It keeps on wandering.'
            : minds.find((m) => m[0] === mind)![2]}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={() => put(tidy(f, mind, cat))}
        reset={again}
        done={f.stopped || f.steps >= 400}
        fresh={!f.steps}
      />
      <Stats
        items={[
          ['Dirty', dirty],
          ['Steps', f.steps],
          ['Cleaned', f.cleaned],
          ['Points', points(f)],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            'mind',
            <Pick
              label="What the robot knows"
              options={minds.map((m) => [m[0], m[1]] as const)}
              value={mind}
              set={(m) => (choose(m), again())}
            />,
          ],
          [
            'cat',
            <Row>
              <Toggle on={cat} set={(c) => (let_(c), again())}>
                A cat makes new dirt
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

export function JugsSim({ set }: { set: Sims['jugs'] }) {
  const [size, grow] = useState<Jugs>([set.a ?? 5, set.b ?? 3]),
    [goal, aim] = useState(set.goal ?? 4),
    [trail, go] = useState<Jugs[]>([[0, 0]]),
    [map, show] = useState(set.map ?? false)
  const at = trail.at(-1)!,
    done = at.includes(goal)
  const all = useMemo(() => reachable(size), [size]),
    way = useMemo(() => shortest(size, goal), [size, goal])
  const change = (next: Jugs) => (grow(next), go([[0, 0]]), aim(Math.min(goal, Math.max(...next))))
  const gx = 196 / Math.max(1, size[0]),
    gy = 176 / Math.max(1, size[1])
  const dot = ([a, b]: Jugs) => [184 + a * gx, 206 - b * gy] as const
  const jug = (x: number, k: 0 | 1) => {
    const h = 24 + size[k] * 14,
      level = at[k] * 14
    return (
      <g>
        <rect x={x} y={206 - level} width={52} height={level} fill="#8fc7ff" className="as-water" />
        {range(size[k] - 1).map((i) => (
          <path key={i} d={`M${x} ${192 - i * 14}h9`} className="sim-axis thin" />
        ))}
        <path d={`M${x} ${206 - h + 24}V206h52V${206 - h + 24}`} className="as-ink thick" />
        <text x={x + 26} y={232} textAnchor="middle">
          {'AB'[k]}: {at[k]} of {size[k]}
        </text>
      </g>
    )
  }
  return (
    <>
      <Goal
        now={{
          moves: trail.length - 1,
          goal: +done,
          best: way?.length ?? NaN,
          states: all.size,
          never: +!way,
        }}
      />
      <Stage
        h={map ? 240 : 240}
        w={map ? 400 : 180}
        label={`Jug A holds ${at[0]} of ${size[0]} liters, and jug B holds ${at[1]} of ${size[1]}.`}
      >
        {jug(18, 0)}
        {jug(100, 1)}
        {map && (
          <g>
            <text x={184} y={14} className="small">
              Every amount you can reach
            </text>
            {[...all.values()].map((s) => {
              if (!s.from) return null
              const [x1, y1] = dot(all.get(s.from)!.at),
                [x2, y2] = dot(s.at)
              return <path key={s.at.join()} d={`M${x1} ${y1}L${x2} ${y2}`} className="sim-axis thin" />
            })}
            <path
              d={'M' + trail.map((s) => dot(s).join(' ')).join('L')}
              className="sim-line"
              strokeLinecap="round"
            />
            {[...all.values()].map((s) => {
              const [x, y] = dot(s.at),
                here = s.at.join() === at.join()
              return (
                <circle
                  key={s.at.join()}
                  cx={x}
                  cy={y}
                  r={here ? 8.5 : 6}
                  className="sim-dot"
                  fill={here ? '#ffcf4a' : s.at.includes(goal) ? '#7fe5b4' : 'var(--bg)'}
                />
              )
            })}
            <text x={282} y={232} textAnchor="middle" className="small">
              A across, B upward, green = goal
            </text>
          </g>
        )}
      </Stage>
      <Say>
        {done
          ? `There are the ${plural(goal, 'liter')}, after ${plural(trail.length - 1, 'move')}. The shortest way takes ${way!.length}.`
          : way
            ? `One jug should hold exactly ${plural(goal, 'liter')}.`
            : `Out of ${all.size} states, none has ${plural(goal, 'liter')}. This goal can’t be reached.`}
      </Say>
      <Row>
        {pours.map((p, k) => {
          const next = pour(at, size, k)
          return (
            <Do key={p} off={next.join() === at.join()} run={() => go([...trail, next])}>
              {p}
            </Do>
          )
        })}
      </Row>
      <Row>
        <Do off={trail.length < 2} run={() => go(trail.slice(0, -1))}>
          Take back
        </Do>
        <Do
          off={!way}
          run={() => {
            const next: Jugs[] = [[0, 0]]
            way!.forEach((k) => next.push(pour(next.at(-1)!, size, k)))
            go(next)
          }}
        >
          <Route />
          Show the shortest way
        </Do>
        <Reset off={trail.length < 2} run={() => go([[0, 0]])} />
      </Row>
      <Options
        set={set}
        items={[
          [
            'map',
            <Row>
              <Toggle on={map} set={show}>
                Show the map of states
              </Toggle>
            </Row>,
          ],
          [
            'a',
            <Row>
              <Count label="Jug A" value={size[0]} min={2} max={9} set={(n) => change([n, size[1]])} />
              <Count label="Jug B" value={size[1]} min={1} max={9} set={(n) => change([size[0], n])} />
            </Row>,
          ],
          [
            'goal',
            <Row>
              <Count
                label="Goal"
                value={goal}
                max={Math.max(...size)}
                set={(n) => (aim(n), go([[0, 0]]))}
              />
            </Row>,
          ],
        ]}
      />
    </>
  )
}

const hints: [Hint, string, string][] = [
  ['none', 'No guess', 'It looks at everything that’s one move away, then two, then three.'],
  ['wrong', 'Tiles out of place', 'It counts the tiles that aren’t where they belong.'],
  ['far', 'Distance to go', 'It adds up how far every tile still is from its place.'],
]
export function SlideSim({ set }: { set: Sims['slide'] }) {
  const [mix, stir] = useState({ steps: set.steps ?? 20, seed: 3 }),
    [b, move] = useState(() => shuffle(set.steps ?? 20, 3)),
    [count, tally] = useState(0),
    [hint, choose] = useState<Hint>(set.hint ?? 'far'),
    [runs, note] = useState<Partial<Record<Hint, { opened: number; length: number }>>>({}),
    [film, plan] = useState<number[][]>([])
  const fresh = useMemo(() => shuffle(mix.steps, mix.seed), [mix])
  const done = b.join() === solved.join()
  const [on, turn] = useClock(() => {
    if (!film.length) return false
    move(film[0])
    plan(film.slice(1))
  }, 330)
  const search = (h: Hint) => {
    const r = solve(fresh, h)
    note({ ...runs, [h]: { opened: r.opened, length: r.way.length - 1 } })
    return r
  }
  const load = (steps: number, seed: number) => {
    stir({ steps, seed })
    move(shuffle(steps, seed))
    tally(0)
    note({})
    plan([])
    turn(false)
  }
  const most = Math.log10(200000)
  return (
    <>
      <Goal
        now={{
          moves: count,
          solved: +done,
          opened: runs[hint]?.opened ?? NaN,
          length: runs[hint]?.length ?? NaN,
          tried: Object.keys(runs).length,
          guess: guess(b, 'far'),
        }}
      />
      <Stage
        w={400}
        h={214}
        live
        label="A sliding puzzle with eight tiles. Choose a tile next to the gap to move it."
      >
        <rect x={4} y={4} width={206} height={206} rx={14} fill="#c98a5a" className="as-edge" />
        {b.map((t, i) =>
          t ? (
            <Hit
              key={t}
              at=""
              off={on}
              label={`Tile ${t}${slides(b).includes(i) ? ', can move' : ''}`}
              run={() => {
                if (!slides(b).includes(i)) return
                move(slide(b, i))
                tally(count + 1)
              }}
            >
              <g
                className="as-tile"
                style={{
                  transform: `translate(${10 + (i % 3) * 65}px, ${10 + Math.floor(i / 3) * 65}px)`,
                }}
              >
                <rect
                  width={63}
                  height={63}
                  rx={10}
                  fill={solved[i] === t ? '#7fe5b4' : '#fff'}
                  className="as-edge"
                />
                <text x={31.5} y={42} textAnchor="middle" className="on as-big">
                  {t}
                </text>
              </g>
            </Hit>
          ) : null,
        )}
        <text x={226} y={20} className="small">
          Boards it had to look at:
        </text>
        {hints.map(([h, name], i) => {
          const r = runs[h],
            y = 56 + i * 54
          return (
            <g key={h}>
              <text x={226} y={y} className="small">
                {name}
              </text>
              <text x={396} y={y} textAnchor="end" className="small as-quiet">
                {r ? r.opened.toLocaleString('en-US') : 'not yet'}
              </text>
              <rect x={226} y={y + 7} width={170} height={22} rx={5} fill="var(--shade)" />
              {r && (
                <rect
                  x={226}
                  y={y + 7}
                  width={Math.max(8, (170 * Math.log10(r.opened)) / most)}
                  height={22}
                  rx={5}
                  fill={paint(i + 1)}
                  className="as-edge thin"
                />
              )}
            </g>
          )
        })}
      </Stage>
      <Say>
        {done
          ? `Solved${count ? ` by you in ${plural(count, 'move')}` : ''}.`
          : on
            ? `${plural(film.length, 'move')} left.`
            : hints.find((h) => h[0] === hint)![2]}
      </Say>
      <Pick
        label="Guess for the search"
        options={hints.map((h) => [h[0], h[1]] as const)}
        value={hint}
        set={choose}
      />
      <Row>
        <Do
          main
          off={on}
          run={() => {
            const r = search(hint)
            move(fresh)
            tally(0)
            plan(r.way.slice(1))
            turn(true)
          }}
        >
          <Play />
          Search and solve
        </Do>
        <Do off={on} run={() => load(mix.steps, mix.seed + 1)}>
          <Shuffle />
          New puzzle
        </Do>
        <Reset off={on || b === fresh} run={() => (move(fresh), tally(0))} />
      </Row>
      <Options
        set={set}
        items={[
          [
            'steps',
            <Pick
              label="How mixed up"
              options={[
                [8, 'A little'],
                [20, 'Quite a bit'],
                [60, 'A lot'],
              ]}
              value={mix.steps}
              set={(n) => load(n, mix.seed)}
            />,
          ],
        ]}
      />
    </>
  )
}

const plansOf = [
  ['1,0', 'Way so far'],
  ['1,1', 'Way + guess'],
  ['1,2', 'Way + 2 × guess'],
  ['0,1', 'Guess only'],
] as const
export function Atlas({ set }: { set: Sims['atlas'] }) {
  const [from, start] = useState(set.from ?? 0),
    [to, end] = useState(set.to ?? 13),
    [mode, choose] = useState<string>(`${set.way ?? 1},${set.factor ?? 0}`),
    [jams, jam] = useState<number[]>(set.jams ?? []),
    [tool, hold] = useState<'to' | 'from' | 'jam'>('to'),
    [at, move] = useState(0)
  const [way, factor] = mode.split(',').map(Number)
  const r = useMemo(() => drive(from, to, way, factor, jams), [from, to, way, factor, jams]),
    best = useMemo(() => drive(from, to, 1, 0, jams).cost, [from, to, jams])
  const done = at >= r.order.length,
    state = r.states[at - 1],
    seen = r.order.slice(0, at)
  const [on, turn] = useClock(() => {
    if (done) return false
    move(at + 1)
  }, 450)
  const tap = (i: number) => {
    if (tool === 'jam' || i === from || i === to) return
    ;(tool === 'to' ? end : start)(i)
    move(0)
  }
  const extra = Math.round(100 * (r.cost / best - 1))
  return (
    <>
      <Goal
        now={{
          opened: done ? r.order.length : NaN,
          cost: done ? r.cost : NaN,
          best: +(done && r.cost === best),
          extra: done ? extra : NaN,
          factor,
          way,
          jams: jams.length,
          found: +done,
        }}
      />
      <Stage
        w={384}
        h={256}
        live
        label={`A map with fourteen towns. From ${towns[from][0]} to ${towns[to][0]}.`}
      >
        {links.map((l, i) => {
          const [, x1, y1] = towns[l.a],
            [, x2, y2] = towns[l.b]
          const used =
            done &&
            r.path.some((p, k) => k && [p, r.path[k - 1]].sort().join() === [l.a, l.b].sort().join())
          const stuck = jams.includes(i)
          const line = (
            <path d={`M${x1} ${y1}L${x2} ${y2}`} className={'as-road' + (used ? ' used' : '')} />
          )
          return (
            <g key={i}>
              {tool === 'jam' ? (
                <Hit
                  label={`Road from ${towns[l.a][0]} to ${towns[l.b][0]}, ${l.km} kilometers${stuck ? ', jammed' : ''}`}
                  on={stuck}
                  run={() => (jam(stuck ? jams.filter((j) => j !== i) : [...jams, i]), move(0))}
                >
                  <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="transparent" strokeWidth={18} />
                  {line}
                </Hit>
              ) : (
                line
              )}
              {stuck && <path d={`M${x1} ${y1}L${x2} ${y2}`} className="as-jam" />}
              <text
                x={(x1 + x2) / 2}
                y={(y1 + y2) / 2 + 4}
                textAnchor="middle"
                className="small halo as-quiet"
              >
                {l.km * (stuck ? 3 : 1)}
              </text>
            </g>
          )
        })}
        {towns.map(([name, x, y], i) => {
          const order = seen.indexOf(i),
            waits = state?.open.includes(i)
          return (
            <Hit
              key={name}
              at={`translate(${x} ${y})`}
              label={`${name}${i === from ? ', start' : i === to ? ', goal' : ''}${order >= 0 ? `, opened as number ${order + 1}` : ''}`}
              run={() => tap(i)}
            >
              <circle
                r={14}
                className="sim-dot"
                fill={
                  i === from
                    ? '#fff'
                    : i === to
                      ? '#ffa593'
                      : order >= 0
                        ? '#9fc3ff'
                        : waits
                          ? '#7fe5b4'
                          : 'var(--bg)'
                }
              />
              <text
                y={4.5}
                textAnchor="middle"
                className={i === from || i === to || order >= 0 || waits ? 'on' : undefined}
              >
                {order >= 0 ? order + 1 : i === from ? 'S' : i === to ? 'G' : ''}
              </text>
              <text y={-18} textAnchor="middle" className="small halo">
                {name}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Say>
        {done
          ? `${r.path.map((i) => towns[i][0]).join(' → ')}: ${r.cost} km${extra ? `, ${extra}% longer than necessary` : ', the shortest way'}. It opened ${plural(r.order.length, 'town')}.`
          : at
            ? `${towns[r.order[at - 1]][0]} is ${state.g[r.order[at - 1]]} km from the start, and ${beeline(r.order[at - 1], to)} km from the goal as the crow flies.`
            : 'The numbers in the towns show the order in which they’re opened.'}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={() => move(at + 1)}
        reset={() => (move(0), turn(false))}
        done={done}
        fresh={!at}
        play="Search"
      />
      <Options
        set={set}
        items={[
          [
            'factor',
            <Pick
              label="Continue where this is lowest"
              options={plansOf}
              value={mode}
              set={(m) => (choose(m), move(0), turn(false))}
            />,
          ],
          [
            'to',
            <Pick
              label="Tap the map to place"
              options={[
                ['to', 'Goal'],
                ['from', 'Start'],
                ['jam', 'Traffic jam (× 3)'],
              ]}
              value={tool}
              set={hold}
            />,
          ],
        ]}
      />
    </>
  )
}
