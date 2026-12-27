import { useMemo, useState } from 'react'
import {
  Do,
  Goal,
  Hit,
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
import { Bars } from './Rig'
import * as m from './patterns'
import type { Sims } from './model'
import './mosaic.css'

// Patterns for Many Hands
const count = (n: number) => Math.round(n).toLocaleString('en-US')
const BLUE = '#3f7de8',
  CORAL = '#ff7f5c',
  SUN = '#ffcf4a',
  LEAF = '#4cc38a'

export function OneleftSim({ set: _ }: { set: Sims['oneleft'] }) {
  const [rule, ask] = useState<m.Rule>('add'),
    [shape, meet] = useState<m.Shape>('line'),
    [seen, note] = useState<string[]>([])
  const r = m.meet(rule, shape),
    all = [...new Set([...seen, `${rule} ${r.result}`])],
    odd = all.filter((x) => x.startsWith('minus')).length
  return (
    <>
      <Goal now={{ calls: rule === 'add' ? r.calls : 99, odd }} />
      <Pick
        label="What two of them do"
        value={rule}
        set={(v) => {
          note(all)
          ask(v)
        }}
        options={[
          ['add', 'Add up'],
          ['most', 'Keep the larger one'],
          ['minus', 'Subtract'],
        ]}
      />
      <Pick
        label="Who meets whom"
        value={shape}
        set={(v) => {
          note(all)
          meet(v)
        }}
        options={[
          ['line', 'One after the other'],
          ['halves', 'Two helpers'],
          ['pairs', 'Everybody in pairs'],
        ]}
      />
      <div
        className="mo-tree"
        role="img"
        aria-label={`${r.calls} rounds, and the result is ${r.result}`}
      >
        {r.rounds.map((row, k) => (
          <div key={k}>
            {row.map((c) => (
              <span
                key={c.from}
                className={c.to > c.from ? 'met' : ''}
                style={{ gridColumn: `${c.from + 1} / ${c.to + 2}` }}
              >
                {c.v}
              </span>
            ))}
          </div>
        ))}
      </div>
      <Stats
        items={[
          ['Rounds', r.calls],
          ['Result', r.result],
        ]}
      />
      <Say>
        {rule === 'minus'
          ? odd > 1
            ? `Different ways, different results: ${all
                .filter((x) => x.startsWith('minus'))
                .map((x) => x.slice(6))
                .join(' and ')}. Subtracting can’t be cut up like this.`
            : 'Now look at the result, and change who meets whom.'
          : shape === 'pairs'
            ? 'In each round, half of them are gone. 16 numbers take 4 rounds, and a million would take 20.'
            : shape === 'halves'
              ? 'Two helpers need about half the time. Now give everybody something to do.'
              : 'One person goes along the line, and 15 others watch.'}
      </Say>
    </>
  )
}

export function RibbonsSim({ set: _ }: { set: Sims['ribbons'] }) {
  const [length, cut] = useState(m.cuts),
    [said, say] = useState<number[]>([])
  const l = m.laid(length, said),
    total = length.reduce((a, b) => a + b, 0),
    w = 330 / Math.max(total, 12),
    tones = ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff', '#8fe3ee', '#f7b6dc', '#d3dc6b']
  return (
    <>
      <Goal now={{ wrong: l.wrong, calls: said.length }} />
      <Stage h={226} label="Eight ribbons, and where each person would lay theirs">
        {length.map((n, i) => (
          <Hit
            key={i}
            label={`Person ${i} has a ribbon of ${n} and starts at ${l.start[i]}. Make it longer`}
            run={() => {
              cut(length.map((x, k) => (k === i ? (x % 6) + 1 : x)))
              say([])
            }}
          >
            <rect x={0} y={i * 23} width={400} height={22} fill="transparent" />
            <text x={4} y={i * 23 + 16} className="mo-tag">
              {`Person ${i}`}
            </text>
            <rect
              x={64 + l.start[i] * w}
              y={i * 23 + 2}
              width={n * w - 1}
              height={18}
              rx={4}
              fill={tones[i]}
              stroke={l.start[i] === l.right[i] ? '#15171b' : '#e2583c'}
              strokeWidth={l.start[i] === l.right[i] ? 1 : 3}
            />
            <text
              x={64 + (l.start[i] + n / 2) * w}
              y={i * 23 + 16}
              textAnchor="middle"
              className="mo-ink"
            >
              {n}
            </text>
          </Hit>
        ))}
        <text x={4} y={212} className="mo-tag">
          Band
        </text>
        {length.map((n, i) => (
          <rect
            key={i}
            x={64 + l.start[i] * w}
            y={196}
            width={n * w - 1}
            height={22}
            rx={4}
            fill={tones[i]}
            fillOpacity={0.75}
            stroke="#15171b"
          />
        ))}
      </Stage>
      <div className="mo-calls">
        {[1, 2, 4].map((k) => (
          <button key={k} disabled={said.length > 4} onClick={() => say([...said, k])}>
            Add the sum {k} to the left
          </button>
        ))}
      </div>
      <Row>
        <Do run={() => say(said.slice(0, -1))} off={!said.length}>
          Take back the last call
        </Do>
        <Reset run={() => say([])} off={!said.length} />
      </Row>
      <Say>
        {!l.wrong
          ? `Every ribbon starts exactly where the one before it ends, after ${plural(said.length, 'call')}. Tap a ribbon to change its length.`
          : !said.length
            ? 'Nobody knows anything about the others yet, so all of them start at 0 and lie on top of each other.'
            : `${plural(l.wrong, 'ribbon')} still ${l.wrong === 1 ? 'lies' : 'lie'} in the wrong place, with a red edge.`}
      </Say>
    </>
  )
}

export function KeepgoodSim({ set: _ }: { set: Sims['keepgood'] }) {
  const [limit, allow] = useState(25),
    [step, go] = useState(0)
  const k = m.keep(limit),
    rows: [string, (number | string)[], (i: number) => string][] = [
      ['Scratches', m.scratches, (i) => (step > 0 ? (k.good[i] ? 'good' : 'gone') : '')],
      ['Good?', k.good, (i) => (k.good[i] ? 'good' : '')],
      ['Good ones before me', k.place, (i) => (k.good[i] ? 'good' : 'gone')],
      ['New list', range(16).map((i) => k.list[i] ?? ''), (i) => (i < k.kept ? 'good' : '')],
    ]
  return (
    <>
      <Goal now={{ kept: k.kept, step }} />
      <Slide label="Scratches I can live with" value={limit} set={allow} min={0} max={100} step={5} />
      <div className="mo-table" role="status" aria-label={`${k.kept} of 16 stones are kept`}>
        {rows.slice(0, step + 1).map(([name, cells, look]) => (
          <div key={name}>
            <small>{name}</small>
            <p>
              {cells.map((v, i) => (
                <span key={i} className={look(i)}>
                  {v}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
      <div className="mo-calls">
        {['Is mine good?', 'Count up to me', 'Go to my place'].map((a, i) => (
          <button key={a} disabled={step !== i} onClick={() => go(i + 1)}>
            {a}
          </button>
        ))}
      </div>
      <Row>
        <Reset run={() => go(0)} off={!step} />
      </Row>
      <Say>
        {
          [
            'Sixteen stones with more or fewer scratches, and 16 people. Everybody can do each step at the same time.',
            'A 1 for the good ones and a 0 for the others.',
            'This is the scan from the last lesson. The number says how many good ones stand in front of me, and so it’s my new place.',
            `${plural(k.kept, 'stone')} without a gap, still in the old order. Nobody had to wait for anybody.`,
          ][step]
        }
      </Say>
    </>
  )
}

const warmth = (v: number) =>
  v > 101 || v < -1
    ? v > 0
      ? '#fffdf6'
      : '#15171b'
    : `color-mix(in oklab, ${CORAL} ${Math.min(100, 11 * Math.sqrt(Math.max(0, v))).toFixed(0)}%, #bfd9ff)`
export function NeighborheatSim({ set: _ }: { set: Sims['neighborheat'] }) {
  const [now, put] = useState(m.warm),
    [much, turn] = useState(20),
    [two, take] = useState(true),
    [steps, note] = useState(0),
    [wild, saw] = useState(false)
  const h = m.heat(now),
    mad = h.most > 101 || h.least < -1,
    tick = () => {
      const then = m.spread(now, much / 100, two),
        x = m.heat(then)
      put(then)
      note(x.most > 101 || x.least < -1 ? 0 : steps + 1)
      if (x.most > 101 || x.least < -1) saw(true)
    },
    [on, play] = useClock(tick, 160),
    { wide } = m.plate
  return (
    <>
      <Goal now={{ wild: wild ? 1 : 0, calm: wild && two ? steps : 0 }} />
      <Slide
        label="How much each neighbor counts"
        value={much}
        set={turn}
        min={5}
        max={35}
        step={1}
        show={`${much}%`}
      />
      <Row>
        <Toggle on={two} set={take}>
          Read from the old wall, write to a new one
        </Toggle>
      </Row>
      <Stage
        h={200}
        label="A plate of 24 by 12 fields. Tap to heat it"
        tap={(x, y) =>
          put(
            now.map((v, i) =>
              Math.hypot(
                (i % wide) - (x / 400) * 24 + 0.5,
                Math.floor(i / wide) - (y / 200) * 12 + 0.5,
              ) < 1.8
                ? 100
                : v,
            ),
          )
        }
      >
        {now.map((v, i) => (
          <rect
            key={i}
            x={(i % wide) * 16.6 + 1}
            y={Math.floor(i / wide) * 16.6 + 1}
            width={15.4}
            height={15.4}
            rx={2}
            fill={warmth(v)}
          />
        ))}
      </Stage>
      <Transport
        on={on}
        turn={play}
        step={tick}
        reset={() => {
          play(false)
          put(m.warm())
          note(0)
        }}
      />
      <Stats
        items={[
          ['Hottest', mad ? 'out of control' : `${h.most.toFixed(1)}°`],
          ['Coldest', mad ? 'out of control' : `${h.least.toFixed(1)}°`],
          ['Calm steps', steps],
        ]}
      />
      <Say>
        {mad
          ? 'White and black fields are far beyond 100 and below 0. If the four neighbors together count for more than 100%, every step overshoots. Start over and go lower.'
          : !two && h.lean > 0.06
            ? 'The warm spot grows more to the right and down. Whoever comes later already sees the new values of those before them.'
            : 'Each field looks at four neighbors and moves a little toward them. Tap the plate to heat it somewhere else.'}
      </Say>
    </>
  )
}

const hands = [
  [6, 3, 8, 1, 7, 2, 5, 4],
  [8, 7, 6, 5, 4, 3, 2, 1],
  [2, 8, 1, 6, 4, 7, 3, 5],
  [5, 1, 7, 3, 8, 6, 4, 2],
]
export function SortnetSim({ set: _ }: { set: Sims['sortnet'] }) {
  const [off, cut] = useState<Set<string>>(new Set()),
    [hand, deal] = useState(0)
  const steps = m.sorted(hands[hand], off),
    bad = m.fails(off),
    end = steps[steps.length - 1],
    y = (i: number) => 16 + i * 25,
    // Comparisons in the same step that cross each other stand side by side.
    x = (j: (typeof m.joints)[number]) => {
      const col = m.net[j.c],
        k = col.findIndex(([a, b]) => a === j.a && b === j.b),
        before = col.slice(0, k).filter(([a, b]) => a <= j.b && b >= j.a).length
      return 44 + j.c * 58 + before * 10
    }
  return (
    <>
      <Goal now={{ removed: off.size, fails: bad }} />
      <Stage h={208} label="A net of 22 comparisons for eight numbers">
        {range(8).map((i) => (
          <g key={i}>
            <line x1={24} x2={376} y1={y(i)} y2={y(i)} stroke="var(--line)" strokeWidth={2} />
            <text x={10} y={y(i) + 5} textAnchor="middle" className="mo-tag">
              {hands[hand][i]}
            </text>
            <text
              x={388}
              y={y(i) + 5}
              textAnchor="middle"
              className="mo-tag"
              style={{ fill: end[i] === i + 1 ? '#2f9e5b' : '#e2583c' }}
            >
              {end[i]}
            </text>
          </g>
        ))}
        {m.joints.map((j) => {
          const gone = off.has(j.key),
            swap = !gone && steps[j.c][j.a] > steps[j.c][j.b],
            tone = gone ? 'var(--line)' : swap ? CORAL : BLUE
          return (
            <Hit
              key={j.key}
              label={`Step ${j.c + 1}: compare line ${j.a + 1} with line ${j.b + 1}${gone ? ', taken out' : ''}`}
              run={() => {
                const s = new Set(off)
                if (!s.delete(j.key)) s.add(j.key)
                cut(s)
              }}
            >
              <line x1={x(j)} x2={x(j)} y1={y(j.a)} y2={y(j.b)} stroke="transparent" strokeWidth={12} />
              <line
                x1={x(j)}
                x2={x(j)}
                y1={y(j.a)}
                y2={y(j.b)}
                stroke={tone}
                strokeWidth={3}
                strokeDasharray={gone ? '3 5' : undefined}
              />
              <circle cx={x(j)} cy={y(j.a)} r={4.5} fill={tone} />
              <circle cx={x(j)} cy={y(j.b)} r={4.5} fill={tone} />
            </Hit>
          )
        })}
      </Stage>
      <Row>
        <Do run={() => deal((hand + 1) % hands.length)}>Other numbers</Do>
        <Reset run={() => cut(new Set())} off={!off.size} name="All of them back" />
      </Row>
      <Stats
        items={[
          ['Taken out', off.size],
          ['Orders that go wrong', `${bad} of 256`],
        ]}
      />
      <Say>
        {bad
          ? `This one was needed. The net has been tried with all 256 rows of zeros and ones, and ${bad} of them come out wrong.`
          : off.size
            ? `The net still sorts everything, with ${22 - off.size} comparisons.`
            : 'Each vertical line compares two numbers and puts the smaller one on top. Coral means that they swap. Tap a line to take it out.'}
      </Say>
    </>
  )
}

export function MostlynothingSim({ set: _ }: { set: Sims['mostlynothing'] }) {
  const [share, fill] = useState(10),
    [row, look] = useState(3)
  const on = useMemo(() => m.filled(share), [share]),
    p = m.pack(on),
    { side } = m,
    from = p.starts[row],
    to = p.starts[row + 1]
  return (
    <>
      <Goal now={{ more: p.lists > p.full ? 1 : 0, filled: p.columns.length }} />
      <Slide label="How much isn’t zero" value={share} set={fill} min={1} max={70} show={`${share}%`} />
      <Slide label="Look at row" value={row} set={look} max={side - 1} />
      <div className="mo-sparse">
        <Stage
          w={200}
          h={200}
          label={`A table with 12 by 12 fields, ${p.columns.length} of them not zero`}
        >
          {on.map((f, i) => (
            <rect
              key={i}
              x={(i % side) * 16.5 + 1}
              y={Math.floor(i / side) * 16.5 + 1}
              width={15}
              height={15}
              rx={2}
              fill={
                f
                  ? Math.floor(i / side) === row
                    ? CORAL
                    : BLUE
                  : 'color-mix(in srgb, var(--ink) 9%, transparent)'
              }
              onClick={() => look(Math.floor(i / side))}
            />
          ))}
        </Stage>
        <div className="mo-lists">
          <p>
            <small>Where each row starts</small>
            {p.starts.map((s, i) => (
              <span key={i} className={i === row || i === row + 1 ? 'good' : ''}>
                {s}
              </span>
            ))}
          </p>
          <p>
            <small>Columns of the numbers, row by row</small>
            {p.columns.map((c, i) => (
              <span key={i} className={i >= from && i < to ? 'good' : ''}>
                {c}
              </span>
            ))}
          </p>
        </div>
      </div>
      <Bars
        label="Memory needed"
        rows={[
          {
            name: 'Full table',
            part: p.full / 900,
            say: `${count(p.full)} bytes`,
            hue: p.full < p.lists ? 'good' : 'dim',
          },
          {
            name: 'Three lists',
            part: p.lists / 900,
            say: `${count(p.lists)} bytes`,
            hue: p.lists < p.full ? 'good' : 'bad',
          },
        ]}
      />
      <Say>
        {p.lists > p.full
          ? 'Now the full table is smaller. For each number, the lists also have to write down its column, and that only pays if there are many gaps.'
          : to === from
            ? `Row ${row} is empty. Its start and the start of the next row are the same: ${from}.`
            : `Row ${row} goes from place ${from} to ${to - 1} in the lists. That’s all you need to know to find it.`}
      </Say>
    </>
  )
}

export function WavesSim({ set: _ }: { set: Sims['waves'] }) {
  const [start, from] = useState(0),
    [wave, go] = useState(0),
    [all, everybody] = useState(true)
  const w = m.waves(start),
    done = wave >= w.waves,
    tick = () => {
      go(Math.min(w.waves, wave + 1))
      return wave + 1 < w.waves
    },
    [on, play] = useClock(tick, 900),
    questions = range(wave).reduce((n, k) => n + m.asked(w.list[k], all), 0)
  return (
    <>
      <Goal now={{ done: done ? 1 : 0, waves: w.waves }} />
      <Row>
        <Toggle on={!all} set={(v) => everybody(!v)}>
          Only the newest ones ask
        </Toggle>
      </Row>
      <Stage h={262} label="18 stations and the tunnels between them. Tap one to start there">
        {m.tunnels.map(([a, b], i) => {
          const near = Math.min(w.far[a], w.far[b])
          return (
            <line
              key={i}
              x1={m.stations[a][1]}
              y1={m.stations[a][2]}
              x2={m.stations[b][1]}
              y2={m.stations[b][2]}
              stroke={near < wave && w.far[a] !== w.far[b] ? '#2f9e5b' : 'var(--line)'}
              strokeWidth={near < wave && w.far[a] !== w.far[b] ? 4 : 2.5}
            />
          )
        })}
        {m.stations.map(([name, x, y], i) => {
          const far = w.far[i],
            known = far <= wave
          return (
            <Hit
              key={name}
              label={`${name}${known ? `, reached in wave ${far}` : ', not reached yet'}. Start here`}
              run={() => {
                play(false)
                from(i)
                go(0)
              }}
            >
              <circle
                cx={x}
                cy={y}
                r={16}
                fill={!known ? 'var(--bg)' : far === wave ? CORAL : LEAF}
                stroke={i === start ? '#ffcf4a' : 'var(--ink)'}
                strokeWidth={i === start ? 5 : 1.8}
              />
              <text x={x} y={y + 5} textAnchor="middle" className={known ? 'mo-ink' : 'mo-tag'}>
                {known ? far : '?'}
              </text>
              <text x={x} y={y - 21} textAnchor="middle" className="mo-tag">
                {name}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Transport
        on={on}
        turn={play}
        step={tick}
        done={done}
        fresh={!wave}
        reset={() => {
          play(false)
          go(0)
        }}
      />
      <Stats
        items={[
          ['Wave', `${wave} of ${w.waves}`],
          ['Tunnels looked at', questions],
        ]}
      />
      <Say>
        {done
          ? `From ${m.stations[start][0]}, everybody knows after ${w.waves} waves. ${all ? 'In every wave, all stations have looked down all their tunnels.' : 'Only those who’ve just heard it have asked, so each tunnel was looked at only once from each end.'}`
          : wave
            ? `${plural(w.list[wave].length, 'station')} ${w.list[wave].length === 1 ? 'has' : 'have'} just heard it. All of them pass it on at the same time.`
            : `The news starts at ${m.stations[start][0]}. Tap another station to start there.`}
      </Say>
    </>
  )
}

const boxes = [3, 4, 5, 6, 8, 10, 20, 40, 50, 100, 200, 400]
export function SnowSim({ set: _ }: { set: Sims['snow'] }) {
  const [flakes, put] = useState(m.snowfall),
    [pick, choose] = useState(11),
    [time, pass] = useState(0)
  const box = boxes[pick],
    tick = () => {
      put(m.fall(flakes, time / 9))
      pass(time + 1)
    },
    [on, play] = useClock(tick, 110),
    n = useMemo(() => m.near(flakes, box), [flakes, box]),
    me = flakes.findIndex((f) => f.y > 70 && f.y < 130 && f.x > 150 && f.x < 250),
    asks = new Set(n.around(me)),
    col = n.home[me] % n.wide,
    row = Math.floor(n.home[me] / n.wide),
    { wide, high } = m.sky
  return (
    <>
      <Goal now={{ checks: n.checks, missed: n.missed }} />
      <Slide label="Size of a box" value={pick} set={choose} max={boxes.length - 1} show={`${box}`} />
      <Stage h={high} label={`400 flakes, ${plural(n.hit.size, 'one')} of them too close to another`}>
        <rect width={wide} height={high} rx={8} fill="#15233f" />
        {box >= 10 &&
          range(Math.ceil(wide / box) - 1).map((i) => (
            <line
              key={i}
              x1={(i + 1) * box}
              x2={(i + 1) * box}
              y2={high}
              stroke="#fff"
              strokeOpacity={0.16}
            />
          ))}
        {box >= 10 &&
          range(Math.ceil(high / box) - 1).map((i) => (
            <line
              key={i}
              y1={(i + 1) * box}
              y2={(i + 1) * box}
              x2={wide}
              stroke="#fff"
              strokeOpacity={0.16}
            />
          ))}
        <rect
          x={Math.max(0, (col - 1) * box)}
          y={Math.max(0, (row - 1) * box)}
          width={Math.min(wide, (col + 2) * box) - Math.max(0, (col - 1) * box)}
          height={Math.min(high, (row + 2) * box) - Math.max(0, (row - 1) * box)}
          fill={SUN}
          fillOpacity={0.22}
          stroke={SUN}
        />
        {flakes.map((f, i) => (
          <circle
            key={i}
            cx={f.x}
            cy={f.y}
            r={m.sky.size / 2}
            fill={i === me ? SUN : n.hit.has(i) ? CORAL : asks.has(i) ? '#ffe9a8' : '#dfeaff'}
          />
        ))}
      </Stage>
      <Row>
        <Do main run={() => play(!on)}>
          {on ? 'Stop the snow' : 'Let it snow'}
        </Do>
      </Row>
      <Stats
        items={[
          ['Boxes', count(n.boxes)],
          ['Comparisons', count(n.checks)],
          ['Close pairs found', n.found],
          ['Missed', n.missed],
        ]}
      />
      <Say>
        {n.missed
          ? 'A box is smaller than a flake now. A neighbor can be two boxes away, and nobody looks there.'
          : box >= 200
            ? 'One box for the whole sky: everybody asks everybody. The yellow flake has to look at all the others.'
            : 'The yellow flake only asks those in its own box and in the eight around it. Coral ones are too close to another.'}
      </Say>
    </>
  )
}
