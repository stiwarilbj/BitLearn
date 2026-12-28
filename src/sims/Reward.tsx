import { useMemo, useState } from 'react'
import { Footprints } from 'lucide-react'
import {
  Do,
  Goal,
  Hit,
  Options,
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
  besidePit,
  cellsOf,
  choose,
  ends,
  pays,
  policy,
  practice,
  pull,
  pulled,
  pupil,
  slots,
  span,
  start,
  sweep,
  walk,
  type Cell,
  type Plot,
  type Slots,
  type Style,
} from './reward'
import { RobotFace } from './Worlds.tsx'

const side = 66
const at = (i: number) => [(i % span.wide) * side, Math.floor(i / span.wide) * side] as const
const words: Record<Cell, string> = { '.': 'free', '#': 'wall', G: 'gold', X: 'pit', c: 'coin' }
function Ground({ c }: { c: Cell }) {
  return (
    <>
      {c === 'G' && (
        <path
          d="M33 14l5.6 12 13 1.6-9.6 9 2.6 13L33 43l-11.6 6.6 2.6-13-9.6-9 13-1.6z"
          fill="#ffcf4a"
          className="as-edge"
        />
      )}
      {c === 'X' && (
        <>
          <ellipse cx={33} cy={35} rx={23} ry={16} fill="#15171b" />
          <ellipse cx={33} cy={39} rx={17} ry={10} fill="#e4572e" />
        </>
      )}
      {c === 'c' && (
        <>
          <circle cx={51} cy={15} r={8.5} fill="#ffcf4a" className="as-edge" />
          <path d="M51 11v8" className="as-ink" style={{ stroke: '#15171b' }} />
        </>
      )}
    </>
  )
}
const arrow = (d: number, i: number, big = 1) => {
  const [x, y] = at(i)
  return (
    <path
      transform={`translate(${x + side / 2} ${y + 22}) rotate(${d * 90}) scale(${big})`}
      d="M-10 0H7M1-6l7 6-7 6"
      className="as-ink"
    />
  )
}
const tint = (v: number) =>
  v >= 0
    ? `color-mix(in srgb, #7fe5b4 ${Math.round(Math.min(100, v))}%, var(--shade))`
    : `color-mix(in srgb, #ffa593 ${Math.round(Math.min(100, -v))}%, var(--shade))`

export function Worth({ set }: { set: Sims['worth'] }) {
  const [plot, open] = useState<Plot>(set.plot ?? 'cliff'),
    [cells, build] = useState(() => cellsOf(set.plot ?? 'cliff')),
    [slip, wet] = useState(set.slip ?? 0),
    [later, wait] = useState(set.later ?? 100),
    [price, pay] = useState(set.price ?? 2)
  const [v, put] = useState<number[]>(() => cells.map(() => 0)),
    [rounds, count] = useState(0)
  const t = { slip: slip / 100, later: later / 100, price }
  const next = sweep(cells, v, t),
    change = Math.max(...next.map((x, i) => Math.abs(x - v[i]))),
    calm = rounds > 0 && change < 0.05
  const [on, turn] = useClock(() => {
    if (calm || rounds >= 300) return false
    put(next)
    count(rounds + 1)
  }, 160)
  const clear = (c = cells) => {
    build(c)
    put(c.map(() => 0))
    count(0)
    turn(false)
  }
  const way = policy(cells, v, t),
    path = walk(cells, way)
  return (
    <>
      <Goal
        now={{
          rounds,
          settled: +calm,
          start: Math.round(v[start]),
          steps: calm && path.home ? path.path.length - 1 : NaN,
          home: +(calm && path.home),
          pits: calm && path.home ? besidePit(cells, path.path) : NaN,
          slip,
          later,
          price,
        }}
      />
      <Stage
        w={side * span.wide}
        h={side * span.high}
        columns={span.wide}
        live
        label="A small world with gold and pits. Choose a square to build or remove a wall."
      >
        {cells.map((c, i) => {
          const [x, y] = at(i)
          return (
            <Hit
              key={i}
              cell={i}
              at={`translate(${x} ${y})`}
              label={`Row ${Math.floor(i / span.wide) + 1}, column ${(i % span.wide) + 1}: ${words[c]}${ends(c) || c === '#' ? '' : `, worth ${Math.round(v[i])}`}`}
              run={() =>
                (c === '.' || c === '#') &&
                i !== start &&
                clear(cells.map((k, n) => (n === i ? (c === '#' ? '.' : '#') : k)))
              }
            >
              <rect
                x={1.5}
                y={1.5}
                width={side - 3}
                height={side - 3}
                rx={8}
                fill={c === '#' ? 'var(--soft)' : ends(c) ? 'var(--shade)' : tint(v[i])}
                className={calm && path.home && path.path.includes(i) ? 'as-path' : undefined}
              />
              <Ground c={c} />
              {!ends(c) && c !== '#' && (
                <text x={side / 2} y={side - 11} textAnchor="middle" className="small">
                  {i === start ? 'Start ' : ''}
                  {Math.round(v[i])}
                </text>
              )}
            </Hit>
          )
        })}
        <g pointerEvents="none">
          {way.map((d, i) => d >= 0 && Math.abs(v[i]) > 0.5 && <g key={i}>{arrow(d, i)}</g>)}
        </g>
      </Stage>
      <Say>
        {calm
          ? path.home
            ? `Settled after ${plural(rounds, 'round')}. From the start, it’s ${plural(path.path.length - 1, 'step')} to the gold${cells.includes('X') ? `, ${besidePit(cells, path.path)} of them past a pit` : ''}.`
            : `Settled after ${plural(rounds, 'round')}. From the start, the arrows don’t lead to the gold.`
          : rounds
            ? `Round ${rounds}. The biggest change was ${change.toFixed(change < 10 ? 1 : 0)}.`
            : 'Only the gold (+100) and the pits (−100) count at first. Everything else is worth 0.'}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={() => (put(next), count(rounds + 1))}
        reset={() => clear()}
        done={calm || rounds >= 300}
        fresh={!rounds}
        play="Until it settles"
      />
      <Options
        set={set}
        items={[
          [
            'slip',
            <Slide
              label="Slips to the side"
              value={slip}
              max={60}
              step={5}
              show={slip + '%'}
              set={(s) => (wet(s), clear())}
            />,
          ],
          [
            'price',
            <Slide label="Each step costs" value={price} max={60} set={(p) => (pay(p), clear())} />,
          ],
          [
            'later',
            <Slide
              label="Later points count"
              value={later}
              min={50}
              max={100}
              step={5}
              show={later + '%'}
              set={(l) => (wait(l), clear())}
            />,
          ],
          [
            'plot',
            <Pick
              label="World"
              options={[
                ['cliff', 'Along the pits'],
                ['rooms', 'Two rooms'],
              ]}
              value={plot}
              set={(p) => (open(p), clear(cellsOf(p)))}
            />,
          ],
        ]}
      />
    </>
  )
}

export function Learner({ set }: { set: Sims['learner'] }) {
  const [plot, open] = useState<Plot>(set.plot ?? 'cliff'),
    [explore, dare] = useState(set.explore ?? 20),
    [rate, trust] = useState(set.rate ?? 50),
    [coin, pay] = useState(set.coin ?? true),
    [p, put] = useState(pupil)
  const cells = useMemo(
    () => (coin ? cellsOf(plot) : cellsOf(plot).map((c) => (c === 'c' ? '.' : c))),
    [plot, coin],
  )
  const t = { slip: 0, later: 0.95, price: 2 }
  const train = (n: number) => {
    let s = p
    for (let i = 0; i < n; i++) s = practice(s, cells, t, explore / 100, rate / 100)
    put(s)
  }
  const again = () => (put(pupil()), turn(false))
  const [on, turn] = useClock(() => {
    if (p.rounds >= 1000) return false
    train(1)
  }, 160)
  const way = p.q.map((r, i) =>
    cells[i] === '#' || ends(cells[i]) ? -1 : r.every((x) => x === 0) ? -1 : r.indexOf(Math.max(...r)),
  )
  const found =
    way[start] < 0
      ? { path: [start], home: false }
      : walk(
          cells,
          way.map((d) => Math.max(0, d)),
        )
  const ten = p.log.slice(-10),
    home = ten.filter((l) => l.home).length,
    mean = ten.length ? Math.round(ten.reduce((s, l) => s + l.won, 0) / ten.length) : 0
  const loops = p.rounds >= 20 && !found.home && cells.includes('c')
  return (
    <>
      <Goal
        now={{
          rounds: p.rounds,
          home: ten.length === 10 ? home : NaN,
          best: +found.home,
          steps: found.home ? found.path.length - 1 : NaN,
          points: mean,
          loops: +loops,
          explore,
        }}
      />
      <Stage
        w={side * span.wide}
        h={side * span.high}
        label={`A small world after ${p.rounds} rounds of practice.`}
      >
        {cells.map((c, i) => {
          const [x, y] = at(i),
            q = p.q[i],
            free = c !== '#' && !ends(c)
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect
                x={1.5}
                y={1.5}
                width={side - 3}
                height={side - 3}
                rx={8}
                fill={c === '#' ? 'var(--soft)' : 'var(--shade)'}
              />
              {free &&
                range(4).map((d) => (
                  <path
                    key={d}
                    transform={`rotate(${d * 90} 33 33)`}
                    d="M33 33L62 5V61Z"
                    fill={q[d] ? tint(q[d]) : 'transparent'}
                    stroke="var(--bg)"
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                  />
                ))}
              <Ground c={c} />
              {i === start && (
                <text x={5} y={60} className="small halo">
                  Start
                </text>
              )}
            </g>
          )
        })}
        {way.map(
          (d, i) =>
            d >= 0 && (
              <g key={i} transform="translate(0 11)">
                {arrow(d, i)}
              </g>
            ),
        )}
        {p.last.length > 1 && (
          <RobotFace x={at(p.last.at(-1)!)[0] + 33} y={at(p.last.at(-1)!)[1] + 38} r={13} />
        )}
      </Stage>
      <Say>
        {!p.rounds
          ? 'It knows nothing yet, not even where the gold is. Green will mean good, and red bad.'
          : loops
            ? `It collects the coin again and again, ${mean} points per round, and ignores the gold.`
            : found.home
              ? `Round ${p.rounds}. If it follows its arrows now, it reaches the gold in ${plural(found.path.length - 1, 'step')}.`
              : `Round ${p.rounds}. Its arrows don’t lead to the gold yet.`}
      </Say>
      <Row>
        <Do main off={on} run={() => train(1)}>
          <Footprints />
          One round
        </Do>
        <Do off={on} run={() => train(10)}>
          10 rounds
        </Do>
        <Do off={on} run={() => train(100)}>
          100 rounds
        </Do>
        <Do run={() => turn(!on)}>{on ? 'Pause' : 'Watch'}</Do>
        <Reset off={!p.rounds} run={again} />
      </Row>
      <Stats
        items={[
          ['Rounds', p.rounds],
          ['Gold in the last 10', ten.length ? home : '–'],
          ['Points per round', ten.length ? mean : '–'],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            'explore',
            <Slide
              label="Tries something random"
              value={explore}
              max={100}
              step={5}
              show={explore + '%'}
              set={dare}
            />,
          ],
          [
            'coin',
            plot === 'coin' && (
              <Row>
                <Toggle on={coin} set={(c) => (pay(c), again())}>
                  The coin pays 6 points, every time
                </Toggle>
              </Row>
            ),
          ],
          [
            'rate',
            <Slide
              label="Weight of what just happened"
              value={rate}
              min={5}
              max={100}
              step={5}
              show={rate + '%'}
              set={trust}
            />,
          ],
          [
            'plot',
            <Pick
              label="World"
              options={[
                ['cliff', 'Along the pits'],
                ['rooms', 'Two rooms'],
                ['coin', 'With a coin'],
              ]}
              value={plot}
              set={(w) => (open(w), again())}
            />,
          ],
        ]}
      />
    </>
  )
}

const styles: [Style, string, string][] = [
  ['hand', 'Me', 'Pull whichever you like.'],
  [
    'favorite',
    'Always the favorite',
    'It tries each machine once, and then always pulls the best one so far.',
  ],
  ['some', 'Now and then another', 'One pull in ten goes to a random machine.'],
  ['curious', 'Curious', 'Machines that were pulled rarely get a bonus for being unknown.'],
]
export function SlotsSim({ set }: { set: Sims['slots'] }) {
  const [style, choose_] = useState<Style>(set.style ?? 'hand'),
    [s, put] = useState<Slots>(() => slots(set.seed ?? 6)),
    [truth, tell] = useState(false),
    [seed, reseed] = useState(set.seed ?? 6)
  const n = pulled(s),
    won = s.wins.reduce((a, b) => a + b, 0),
    best = n ? Math.round((100 * s.pulls[3]) / n) : 0
  const go = (k: number) => {
    let x = s
    for (let i = 0; i < k; i++) x = pull(x, choose(x, style))
    put(x)
  }
  const again = (sd = seed) => put(slots(sd))
  return (
    <>
      <Goal
        now={{
          pulls: n,
          won,
          lost: +s.missed.toFixed(1),
          best: n ? best : NaN,
          tested: s.pulls.filter(Boolean).length,
        }}
      />
      <Stage h={210} live label="Four slot machines. Choose one to pull it.">
        {pays.map((chance, i) => {
          const rate = s.pulls[i] ? s.wins[i] / s.pulls[i] : 0,
            x = 6 + i * 99
          return (
            <Hit
              key={i}
              at={`translate(${x} 0)`}
              off={style !== 'hand'}
              label={`Machine ${i + 1}: ${s.wins[i]} coins from ${plural(s.pulls[i], 'pull')}`}
              run={() => put(pull(s, i))}
            >
              <rect
                y={4}
                width={90}
                height={128}
                rx={12}
                fill={['#ffcf4a', '#9fc3ff', '#ffa593', '#7fe5b4'][i]}
                className="as-edge"
              />
              <rect x={12} y={18} width={66} height={36} rx={6} fill="#fff" className="as-edge" />
              <text x={45} y={43} textAnchor="middle" className="on as-mid">
                {s.pulls[i] ? Math.round(100 * rate) + '%' : '?'}
              </text>
              <text x={45} y={78} textAnchor="middle" className="on small">
                {plural(s.pulls[i], 'pull')}
              </text>
              <text x={45} y={96} textAnchor="middle" className="on small">
                {plural(s.wins[i], 'coin')}
              </text>
              {truth && (
                <text x={45} y={120} textAnchor="middle" className="on small">
                  really {Math.round(100 * chance)}%
                </text>
              )}
            </Hit>
          )
        })}
        {s.log.slice(-190).map((m, i) => (
          <circle
            key={i}
            cx={6 + (i % 48) * 8.2}
            cy={150 + Math.floor(i / 48) * 15 + m * 3}
            r={3}
            fill={['#d79a00', '#2f6fd0', '#e4572e', '#1f9d68'][m]}
          />
        ))}
      </Stage>
      <Say>
        {n
          ? `${plural(won, 'coin')} from ${plural(n, 'pull')}. ${s.missed >= 0.5 ? `The best machine alone would have brought about ${Math.round(s.missed)} more.` : 'Not a pull was wasted.'}`
          : styles.find((x) => x[0] === style)![2]}
      </Say>
      <Row>
        {style !== 'hand' && (
          <>
            <Do main run={() => go(1)}>
              One pull
            </Do>
            <Do run={() => go(20)}>20 pulls</Do>
            <Do run={() => go(200)}>200 pulls</Do>
          </>
        )}
        <Reset off={!n} run={() => again()} />
        <Do run={() => (reseed(seed + 1), again(seed + 1))}>Another day</Do>
      </Row>
      <Options
        set={set}
        items={[
          [
            'style',
            <Pick
              label="Who chooses"
              options={styles.map((x) => [x[0], x[1]] as const)}
              value={style}
              set={(x) => (choose_(x), again())}
            />,
          ],
          [
            'truth',
            <Row>
              <Toggle on={truth} set={tell}>
                Show the real chances
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}
