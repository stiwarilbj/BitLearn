import { useMemo, useState } from 'react'
import { DoorOpen, Eye, Undo2 } from 'lucide-react'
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
  useClock,
} from './kit'
import { Bars } from './Rig'
import { Part } from './Reef'
import { Beads, Facts, Movers } from './Cast'
import { Knots, Plane, shade, Shifts } from '../read/Strings'
import { dice } from './goal'
import type { Sims } from './model'
import * as m from './tangle'

const two = ['Ivo', 'Mara']

// ——— Crown here, sword there
export function DoomedSim({ set: _ }: { set: Sims['doomed'] }) {
  const [same, rule] = useState(false),
    [path, go] = useState(''),
    [stuck, freeze] = useState(false),
    [made, through] = useState(false),
    [show, paint] = useState(false)
  const t = m.trip(same),
    w = m.ways(t),
    [i, j] = m.spot(path),
    ways = (['R', 'U'] as const).map((c) => m.go(t, path, c) !== path),
    end = i === t.x.length && j === t.y.length,
    dead = !end && !ways.some(Boolean)
  const step = (c: 'R' | 'U') => {
    const next = m.go(t, path, c),
      [a, b] = m.spot(next)
    go(next)
    if (a === t.x.length && b === t.y.length) through(true)
    else if ((['R', 'U'] as const).every((d) => m.go(t, next, d) === next)) freeze(true)
  }
  const has = (thing: string) => {
    const at = t.walls.find((x) => x.say === thing)
    if (same) return i >= 1 && i <= 4 ? 'Ivo' : j >= 1 && j <= 4 ? 'Mara' : 'nobody'
    return at && i >= at.x[0] && i <= at.x[1]
      ? 'Ivo'
      : at && j >= at.y[0] && j <= at.y[1]
        ? 'Mara'
        : 'nobody'
  }
  const next = (list: string[], k: number, free: boolean) =>
    k === list.length ? 'Done' : free ? list[k] : `${list[k]}: not free`
  return (
    <>
      <Goal now={{ stuck: +stuck, made: +made }} />
      <Plane
        x={t.x}
        y={t.y}
        names={['Ivo', 'Mara']}
        walls={t.walls}
        path={path}
        doom={show}
        label={`A map of all situations. Ivo has done ${plural(i, 'step')}, Mara ${plural(j, 'step')}.`}
      />
      <Movers
        go={(k) => step(k ? 'U' : 'R')}
        list={[
          { name: 'Ivo', next: next(t.x, i, ways[0]), off: !ways[0], note: 'goes right' },
          { name: 'Mara', next: next(t.y, j, ways[1]), off: !ways[1], note: 'goes up' },
        ]}
      />
      <Facts
        list={['crown', 'sword'].map((x) => ({
          name: 'The ' + x + ' is with',
          say: has(x),
          who: has(x) === 'nobody' ? undefined : has(x),
        }))}
      />
      <Row>
        <Toggle on={same} set={(v) => (rule(v), go(''))}>
          Mara takes the crown first, too
        </Toggle>
        <Toggle on={show} set={paint}>
          <Eye /> Show the trap
        </Toggle>
      </Row>
      <Row>
        <Do run={() => go(path.slice(0, -1))} off={!path}>
          <Undo2 /> Back
        </Do>
        <Reset run={() => go('')} off={!path} />
      </Row>
      <Say>
        {end ? (
          <b>Both have played. There are {w.through} ways through, and you’ve found one.</b>
        ) : dead ? (
          <>
            <b>Stuck.</b> Ivo has the crown and wants the sword, Mara has the sword and wants the crown.
            Of {w.through + w.stuck} ways, {w.stuck} end like this.
          </>
        ) : same ? (
          <>
            One big wall and no corner to get caught in. Whoever has the crown will get the sword as
            well.
          </>
        ) : i && j ? (
          <>Nothing has gone wrong yet. But look at the map: is there still a way out?</>
        ) : (
          <>
            Every point is a situation. In the red areas, both would have the same thing, so you can’t go
            there. You only go right and up: nobody can undo a step.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Four things at once
export function FourlegsSim({ set: _ }: { set: Sims['fourlegs'] }) {
  const [gone, cut] = useState([false, false, false, false]),
    [tried, note] = useState<number[]>([])
  const s = useMemo(() => m.season(gone), [gone]),
    n = gone.filter(Boolean).length,
    alone = n === 1 ? gone.indexOf(true) : -1
  const kick = (i: number) => {
    const next = gone.map((g, k) => (k === i ? !g : g))
    cut(next)
    if (next.filter(Boolean).length === 1) note([...new Set([...tried, next.indexOf(true)])])
  }
  return (
    <>
      <Goal now={{ tried: tried.length, frozen: s.frozen }} />
      <Stage
        h={206}
        label={n ? 'The table has fallen over.' : 'A table called deadlock stands on four legs.'}
      >
        {m.legs.map((l, i) => {
          const x = 20 + i * 92,
            y = gone[i] ? 140 : 80,
            words = l.name.split(' ')
          const rows = words.reduce<string[]>((r, w) => {
            const last = r.at(-1)
            return last && (last + ' ' + w).length <= 12
              ? [...r.slice(0, -1), last + ' ' + w]
              : [...r, w]
          }, [])
          return (
            <Hit
              key={l.name}
              label={(gone[i] ? 'Put back: ' : 'Kick out: ') + l.name}
              run={() => kick(i)}
              on={gone[i]}
            >
              <rect
                x={x}
                y={y}
                width={84}
                height={198 - y}
                rx={8}
                fill={gone[i] ? 'none' : ['#9fc3ff', '#7fe5b4', '#ffcf4a', '#cbb5ff'][i]}
                stroke={gone[i] ? 'var(--soft)' : '#15171b'}
                strokeWidth={2.4}
                strokeDasharray={gone[i] ? '5 5' : undefined}
              />
              {rows.map((w, k) => (
                <text
                  key={k}
                  x={x + 42}
                  y={(y + 198) / 2 + 4 + (k - (rows.length - 1) / 2) * 15}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={700}
                  style={{ fill: gone[i] ? 'var(--soft)' : '#15171b' }}
                >
                  {w}
                </text>
              ))}
            </Hit>
          )
        })}
        <g transform={n ? `translate(0 -8) rotate(${gone[0] || gone[1] ? -5 : 5} 200 60)` : undefined}>
          <rect
            x={12}
            y={46}
            width={376}
            height={30}
            rx={8}
            fill={n ? '#e6eaf2' : '#ffa593'}
            stroke="#15171b"
            strokeWidth={2.8}
          />
          <text
            x={200}
            y={66}
            textAnchor="middle"
            fontSize={15}
            fontWeight={800}
            style={{ fill: '#15171b' }}
          >
            {n ? 'No deadlock' : 'Deadlock'}
          </text>
        </g>
      </Stage>
      <Row>
        {m.legs.map((l, i) => (
          <Toggle key={l.cut} on={gone[i]} set={() => kick(i)}>
            {l.cut}
          </Toggle>
        ))}
      </Row>
      <Part name="1,000 evenings with Ivo and Mara">
        <Bars
          label="How the evenings end"
          rows={[
            { name: 'Got stuck', part: s.frozen / 1000, say: String(s.frozen), hue: 'bad' },
            { name: 'Had to start over', part: s.again / 1000, say: String(s.again), hue: 'warm' },
            {
              name: 'Minutes, if it ends',
              part: s.minutes / 20,
              say: s.minutes.toFixed(1),
              hue: 'cool',
            },
          ]}
        />
      </Part>
      <Say>
        {!n ? (
          <>
            All four legs are standing, and {s.frozen} of 1,000 evenings end with two puppets that wait
            forever. Kick out a leg.
          </>
        ) : alone >= 0 ? (
          <>
            <b>Not a single evening gets stuck.</b> {m.legs[alone].price}
          </>
        ) : (
          <>One leg would have been enough. The others only cost you something extra.</>
        )}
      </Say>
    </>
  )
}

// ——— Always in the same order
const things = ['Crown', 'Sword', 'Rope']
export function OrderingSim({ set: _ }: { set: Sims['ordering'] }) {
  const [flips, turn] = useState([false, false, false, false])
  const list = m.turned(flips),
    o = m.orders(list),
    ties = list.map((p) => p.takes),
    hot = m.circle(ties),
    swaps = flips.filter(Boolean).length,
    all = o.ok + o.stuck
  return (
    <>
      <Goal now={{ swaps, stuck: Number(o.stuck) }} />
      <div className="ct-pairs">
        {list.map((p, i) => (
          <button
            key={p.name}
            style={{ background: shade(p.name) }}
            aria-label={`${p.name}: swap the order`}
            onClick={() => turn(flips.map((f, k) => (k === i ? !f : f)))}
          >
            <b>{p.name}</b>
            <span>
              1. {p.takes[0]}
              <br />
              2. {p.takes[1]}
            </span>
          </button>
        ))}
      </div>
      <Knots
        nodes={things.map((x) => '#' + x)}
        ties={list.map((p, i) => ({
          from: p.takes[0],
          to: p.takes[1],
          say: p.name,
          hot: hot.includes(i),
        }))}
        label={hot.length ? 'The arrows make a circle.' : 'The arrows don’t make a circle.'}
      />
      <Stats
        items={[
          ['Possible orders', all.toLocaleString('en-US')],
          ['Get stuck', o.stuck.toLocaleString('en-US')],
          ['Swapped', swaps],
        ]}
      />
      <Say>
        {!hot.length ? (
          <b>
            No circle, and none of the {all.toLocaleString('en-US')} orders gets stuck. You can now read
            a rule from the arrows: always take what comes first.
          </b>
        ) : (
          <>
            An arrow goes from what somebody takes first to what they take next. The red ones make a
            circle, and {o.stuck.toLocaleString('en-US')} of {all.toLocaleString('en-US')} orders get
            stuck there.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Who’s waiting for whom?
export function WaitgraphSim({ set: _ }: { set: Sims['waitgraph'] }) {
  const [cut, send] = useState<string[]>([])
  const r = m.rescue(cut)
  return (
    <>
      <Goal now={{ circles: r.circles, lost: r.lost, sent: cut.length }} />
      <div
        className="ct-dump"
        role="group"
        aria-label="Everyone who waits. Tap a line to send that person home."
      >
        {m.dump.map((l) => (
          <button
            key={l.name}
            aria-pressed={cut.includes(l.name)}
            aria-label={`${l.name}: send home`}
            style={{ '--who': shade(l.name) } as React.CSSProperties}
            onClick={() =>
              send(cut.includes(l.name) ? cut.filter((x) => x !== l.name) : [...cut, l.name])
            }
          >
            <b>{l.name}</b>
            <span>
              has the {l.holds}, waits for the {l.waits}
            </span>
            <em>{l.minutes} min</em>
          </button>
        ))}
      </div>
      <Knots
        nodes={m.dump.map((l) => l.name)}
        cut={cut}
        ties={r.ties.map(([from, to], i) => ({
          from,
          to,
          wants: !r.hot.includes(i),
          hot: r.hot.includes(i),
        }))}
        label={`Who waits for whom. ${plural(r.circles, 'circle')} left.`}
      />
      <Stats
        items={[
          ['Circles', r.circles],
          ['Sent home', cut.length],
          ['Work lost', r.lost + ' min'],
        ]}
      />
      <Say>
        {r.circles === 0 ? (
          r.lost <= 14 ? (
            <b>
              Nobody is stuck anymore, and only 14 minutes of work have to be done again. It can’t be
              cheaper.
            </b>
          ) : (
            <>
              Everyone can go on, but {r.lost} minutes of work are gone. Whoever stands in a circle and
              has done the least is the better choice.
            </>
          )
        ) : cut.some((c) => ['Bo', 'Cleo'].includes(c)) ? (
          <>
            Bo and Cleo wait as well, but they aren’t part of a circle. Sending them home doesn’t free
            anybody.
          </>
        ) : (
          <>
            Red arrows make a circle: nobody in there will ever go on. The minutes say how much somebody
            has done already and would have to do again.
          </>
        )}
      </Say>
    </>
  )
}

// ——— After you. No, after you!
export function AfteryouSim({ set: _ }: { set: Sims['afteryou'] }) {
  const [p, ivo] = useState(100),
    [q, mara] = useState(100),
    [seed, again] = useState(1),
    [film, load] = useState<[number, number][]>([[0, 0]]),
    [at, frame] = useState(0)
  const mean = 1 / m.chance(p / 100, q / 100),
    tries = useMemo(() => {
      const roll = dice(p * 101 + q + 1)
      const all = range(1000).map(() => m.corridor(p / 100, q / 100, roll).steps)
      return [1, 2, 3, 4, 5].map((n) => all.filter((x) => (n < 5 ? x === n : !x || x >= 5)).length)
    }, [p, q])
  const [on, turn] = useClock(() => {
    if (at >= film.length - 1) return false
    frame(at + 1)
  }, 420)
  const [a, b] = film[Math.min(at, film.length - 1)],
    past = a !== b,
    far = past ? 56 : 0
  const clear = () => (turn(false), load([[0, 0]]), frame(0))
  const Head = (o: { x: number; lane: number; name: string }) => (
    <g className="ct-glide" style={{ transform: `translate(${o.x}px, ${o.lane ? 96 : 44}px)` }}>
      <circle r={20} fill={shade(o.name)} stroke="#15171b" strokeWidth={2.6} />
      <text y={5} textAnchor="middle" fontSize={12.5} fontWeight={700} style={{ fill: '#15171b' }}>
        {o.name}
      </text>
    </g>
  )
  return (
    <>
      <Goal now={{ average: Number.isFinite(mean) ? mean : 999 }} />
      <Stage
        h={140}
        label={past ? 'They have walked past each other.' : 'They stand in front of each other.'}
      >
        <path d="M10 14H390M10 126H390" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
        <path d="M20 70H380" stroke="var(--line)" strokeWidth={2.5} strokeDasharray="8 8" />
        <Head name="Ivo" x={150 + far * 2.2} lane={a} />
        <Head name="Mara" x={250 - far * 2.2} lane={b} />
      </Stage>
      <Row>
        <Do
          main
          off={on}
          run={() => {
            const f = m.corridor(p / 100, q / 100, dice(seed * 77 + p + q), 14).film
            again(seed + 1)
            load(f)
            frame(0)
            turn(true)
          }}
        >
          <DoorOpen /> Let them meet
        </Do>
      </Row>
      <Slide
        label="Ivo steps aside"
        value={p}
        max={100}
        step={10}
        set={(v) => (ivo(v), clear())}
        show={p + '%'}
      />
      <Slide
        label="Mara steps aside"
        value={q}
        max={100}
        step={10}
        set={(v) => (mara(v), clear())}
        show={q + '%'}
      />
      <Part name="1,000 meetings: how many steps does it take?">
        <Bars
          label="How often they need this many steps"
          rows={tries.map((n, i) => ({
            name: i < 4 ? plural(i + 1, 'step') : '5 or more',
            part: n / 1000,
            say: String(n),
            hue: i < 4 ? 'good' : 'bad',
          }))}
        />
      </Part>
      <Say>
        {!Number.isFinite(mean) ? (
          <>
            <b>Forever.</b>{' '}
            {p
              ? 'Both always step aside, at the same moment, to the same side.'
              : 'Both stand there and wait for the other one to move.'}
          </>
        ) : mean < 1.01 ? (
          <b>
            One step, every time. They aren’t equally polite anymore: one always moves, and the other
            never does.
          </b>
        ) : (
          <>
            On average, it takes {mean.toFixed(1)} steps.{' '}
            {p === q && p === 50
              ? 'If both follow the same rule, it doesn’t get better than two.'
              : p === q
                ? 'Both follow the same rule. What’s the best number for both?'
                : 'The more they differ, the quicker it goes.'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— The one who never gets a turn
export function BoostSim({ set: _ }: { set: Sims['boost'] }) {
  const [boost, lend] = useState(false),
    [radio, talk] = useState(25)
  const r = m.rover(boost, radio)
  return (
    <>
      <Goal now={{ boost: +boost, radio, late: +r.late }} />
      <Slide
        label="The radio talks for"
        value={radio}
        max={30}
        step={5}
        set={talk}
        show={radio + ' ms'}
      />
      <Row>
        <Toggle on={boost} set={lend}>
          Whoever holds the list borrows the importance of whoever waits for it
        </Toggle>
      </Row>
      <Shifts
        label={`The bus job is done after ${r.done} milliseconds. The watchdog barks at ${m.alarm}.`}
        rows={r.rows}
        unit="ms"
        end={42}
        mark={{ at: m.alarm, say: 'Watchdog' }}
      />
      <Facts
        list={[
          { name: 'Bus', say: 'goes first', who: 'Ivo' },
          { name: 'Radio', say: 'second', who: 'Mara' },
          { name: 'Weather', say: 'last', who: 'Pim' },
        ]}
      />
      <Stats
        items={[
          ['The bus waits', r.wait + ' ms'],
          ['Done at', r.done + ' ms'],
          ['The computer', r.late ? 'restarts' : 'keeps running'],
        ]}
      />
      <Say>
        {r.late ? (
          <>
            <b>Restart.</b> The bus waits for the list, the list is with the weather, and the weather
            can’t finish because the radio is more important. So the most important job waits for the
            middle one.
          </>
        ) : boost ? (
          <b>
            As long as the bus waits, the weather counts as very important. It gives back the list after
            four milliseconds, and the radio talks later.
          </b>
        ) : (
          <>
            It works, but only because the radio is brief today. On a busy day, that’s going to change.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Put it together: five puppets, five spoons
export function FivespoonsSim({ set: _ }: { set: Sims['fivespoons'] }) {
  const [hands, turn] = useState([false, false, false, false, false]),
    [seats, sit] = useState(5)
  const s = useMemo(() => m.suppers(hands, seats), [hands, seats]),
    total = s.meals.reduce((a, b) => a + b, 0),
    low = Math.min(...s.meals),
    high = Math.max(...s.meals),
    at = (i: number, r: number) => {
      const a = (i / 5) * 2 * Math.PI - Math.PI / 2
      return [200 + r * 1.12 * Math.cos(a), 128 + r * Math.sin(a)]
    }
  return (
    <>
      <Goal now={{ frozen: s.frozen, soups: total, low, seats }} />
      <Stage
        h={256}
        label={`Five puppets around a table. ${m.guests.map((g, i) => `${g} takes the ${hands[i] ? 'right' : 'left'} spoon first`).join(', ')}.`}
      >
        <ellipse cx={200} cy={128} rx={82} ry={70} fill="#ffcf4a" stroke="#15171b" strokeWidth={2.8} />
        <ellipse cx={200} cy={126} rx={26} ry={20} fill="#ffa593" stroke="#15171b" strokeWidth={2.4} />
        {range(5).map((i) => {
          const [x, y] = at(i - 0.5, 56)
          const a = ((i - 0.5) / 5) * 360
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) rotate(${a})`}
              stroke="#15171b"
              strokeWidth={2.2}
            >
              <path d="M0 -4V15" strokeWidth={3.4} strokeLinecap="round" />
              <ellipse cy={-9} rx={5} ry={7} fill="#fff" />
            </g>
          )
        })}
        {m.guests.map((g, i) => {
          const [x, y] = at(i, 101),
            [hx, hy] = at(i + (hands[i] ? 0.3 : -0.3), 80)
          return (
            <Hit
              key={g}
              label={`${g}: start with the other hand`}
              run={() => turn(hands.map((h, k) => (k === i ? !h : h)))}
            >
              <path
                d={`M${x} ${y}L${hx} ${hy}`}
                stroke="#15171b"
                strokeWidth={9}
                strokeLinecap="round"
              />
              <path
                d={`M${x} ${y}L${hx} ${hy}`}
                stroke={shade(g)}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <circle cx={x} cy={y} r={23} fill={shade(g)} stroke="#15171b" strokeWidth={2.6} />
              <text
                x={x}
                y={y + 1}
                textAnchor="middle"
                fontSize={12.5}
                fontWeight={700}
                style={{ fill: '#15171b' }}
              >
                {g}
              </text>
              <text x={x} y={y + 14} textAnchor="middle" fontSize={10} style={{ fill: '#15171b' }}>
                {hands[i] ? 'right' : 'left'}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Slide
        label="How many may sit down at once?"
        value={seats}
        min={1}
        max={5}
        set={sit}
        show={String(seats)}
      />
      <Part name="60 evenings with four hours each">
        <Bars
          label="Bowls of soup per evening"
          rows={m.guests.map((g, i) => ({
            name: g,
            part: s.meals[i] / 42,
            say: s.meals[i].toFixed(0) + ' bowls',
            hue: s.meals[i] === low ? 'warm' : 'good',
          }))}
        />
      </Part>
      <Stats
        items={[
          ['Evenings that froze', `${s.frozen} of 60`],
          ['Bowls per evening', total.toFixed(0)],
          ['Eat at once', s.at.toFixed(1)],
        ]}
      />
      <Say>
        {s.frozen ? (
          <>
            <b>Everybody holds one spoon and waits for the next.</b> It only takes one evening in which
            all five reach out at the same time.
          </>
        ) : seats < 5 && high - low < 1 ? (
          <>
            Nobody freezes, because somebody always has two free spoons. It’s fair as well: everyone gets
            about {low.toFixed(0)} bowls. The empty chair costs some soup, though.
          </>
        ) : high - low > 6 ? (
          <>
            <b>Nobody freezes, and more soup gets eaten.</b> But not everybody gets the same:{' '}
            {low.toFixed(0)} bowls for one, {high.toFixed(0)} for another. What’s more important to you?
          </>
        ) : (
          <>Nobody freezes. Is there a table where they eat even more?</>
        )}
      </Say>
    </>
  )
}
