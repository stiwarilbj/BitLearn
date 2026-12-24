import { useMemo, useState } from 'react'
import { Dices, FlaskConical, Scissors, Trophy } from 'lucide-react'
import {
  breed,
  camp,
  climb,
  cool,
  crossings,
  field,
  fitness,
  ground,
  hike,
  left,
  nearest,
  people,
  perfect,
  rocks,
  scatter,
  trip,
  turn as flip,
  untangle,
  variety,
  width,
  type Land,
  type Way,
} from './climb'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  plural,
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

const styles: [Way, string, string][] = [
  ['climb', 'Only upward', 'It takes the best step nearby, and stops when nothing nearby is higher.'],
  ['restart', 'Start again elsewhere', 'Whenever it’s stuck, it starts again at a random place.'],
  [
    'cool',
    'Sometimes downward',
    'While it’s warm, it also takes steps down. That gets rarer as it cools.',
  ],
]
export function Peaks({ set }: { set: Sims['peaks'] }) {
  const [land, open] = useState<Land>(set.land ?? 'bumpy'),
    [way, choose] = useState<Way>(set.way ?? 'climb'),
    [from, place] = useState(set.at ?? 6),
    [heat, warm] = useState(set.heat ?? 40),
    [cooling, rate] = useState(set.cooling ?? 2),
    [reach, spread] = useState(set.reach ?? 1),
    [fog, hide] = useState(set.fog ?? false),
    [tests, test] = useState<number>()
  const [c, put] = useState(() => camp(set.at ?? 6, set.heat ?? 40)),
    y = useMemo(() => ground(land), [land])
  const top = Math.max(...y),
    there = y[c.best] === top
  const wide = way === 'cool' ? Math.max(2, reach) : reach
  const next = (now: typeof c) => climb(now, y, way, wide, cooling / 100)
  const over = c.stuck || (way === 'restart' && there) || c.steps >= 1200
  const again = (at = from, h = heat) => (put(camp(at, h)), turn(false), test(undefined))
  const [on, turn] = useClock(
    () => {
      if (over) return false
      let n = c
      for (let i = 0; i < (way === 'cool' ? 4 : 1) && !n.stuck; i++) n = next(n)
      put(n)
    },
    way === 'cool' ? 45 : 200,
  )
  const px = (x: number) => 12 + (x / (width - 1)) * 376,
    py = (h: number) => 206 - h * 1.75
  const known = new Set(c.trail.flatMap((t) => [-2, -1, 0, 1, 2].map((d) => t + d)))
  const line = 'M' + y.map((h, x) => `${px(x)} ${py(h)}`).join('L')
  return (
    <>
      <Goal
        now={{
          height: y[c.at],
          top: +there,
          steps: c.steps,
          tries: c.tries,
          stuck: +c.stuck,
          rate: tests ?? NaN,
          reach: wide,
        }}
      />
      <Stage
        h={214}
        label="A landscape from the side. Tap it to choose a starting point."
        tap={(x) => {
          const at = Math.max(0, Math.min(width - 1, Math.round(((x - 12) / 376) * (width - 1))))
          place(at)
          again(at)
        }}
      >
        <path d={`${line}L388 212L12 212Z`} className={fog ? 'as-hill fog' : 'as-hill'} />
        {!fog && <path d={line} className="as-ridge" />}
        {fog &&
          y.map(
            (h, x) =>
              known.has(x) && <circle key={x} cx={px(x)} cy={py(h)} r={3} className="as-known" />,
          )}
        {way !== 'climb' &&
          c.trail.map((t, i) => (
            <circle
              key={i}
              cx={px(t)}
              cy={py(y[t]) - 6}
              r={3}
              fill="#e4572e"
              opacity={((i + 1) / c.trail.length) * 0.6}
            />
          ))}
        <path d={`M${px(c.best)} ${py(y[c.best])}v-26l13 5-13 5`} className="as-flag" />
        <circle cx={px(c.at)} cy={py(y[c.at]) - 9} r={9} className="sim-ball" />
      </Stage>
      <Say>
        {tests !== undefined
          ? `${tests} of 100 runs reached the summit.`
          : there && over
            ? `That’s the summit, after ${plural(c.steps, 'step')}${c.tries > 1 ? ` and ${c.tries} starts` : ''}.`
            : c.stuck
              ? `Stuck at ${Math.round(y[c.at])}. Nothing within ${plural(wide, 'step')} is higher, but the summit is at ${Math.round(top)}.`
              : way === 'cool' && c.steps
                ? `Temperature ${c.heat.toFixed(1)}. ${c.heat > 8 ? 'It wanders almost anywhere.' : c.heat > 2 ? 'It rarely goes down now.' : 'It practically only climbs.'}`
                : styles.find((s) => s[0] === way)![2]}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={() => put(next(c))}
        reset={() => again()}
        done={over}
        fresh={!c.steps}
      />
      <Stats
        items={[
          ['Height', Math.round(y[c.at])],
          ['Best so far', Math.round(y[c.best])],
          ['Steps', c.steps],
          ...(way === 'restart' ? [['Starts', c.tries] as const] : []),
        ]}
      />
      <Options
        set={set}
        items={[
          [
            'way',
            <Pick
              label="How it climbs"
              options={styles.map((s) => [s[0], s[1]] as const)}
              value={way}
              set={(w) => (choose(w), again())}
            />,
          ],
          [
            'cooling',
            way === 'cool' && (
              <>
                <Slide
                  label="Temperature at the start"
                  value={heat}
                  min={2}
                  max={60}
                  set={(h) => (warm(h), again(from, h))}
                />
                <Slide
                  label="Cools by, per step"
                  value={cooling}
                  min={0.5}
                  max={10}
                  step={0.5}
                  show={cooling + '%'}
                  set={(n) => (rate(n), again())}
                />
                <Row>
                  <Do
                    run={() => {
                      let n = 0
                      for (let k = 1; k <= 100; k++) {
                        let s = { ...camp(from, heat), seed: k * 7919 }
                        while (!s.stuck && s.steps < 1500) s = next(s)
                        n += +(y[s.at] === top)
                      }
                      test(n)
                    }}
                  >
                    <FlaskConical />
                    Run it 100 times
                  </Do>
                </Row>
              </>
            ),
          ],
          [
            'reach',
            <Slide
              label="How far it can step"
              value={wide}
              min={way === 'cool' ? 2 : 1}
              max={10}
              set={(n) => (spread(n), again())}
            />,
          ],
          [
            'fog',
            <Row>
              <Toggle on={fog} set={hide}>
                Fog, see what it sees
              </Toggle>
            </Row>,
          ],
          [
            'land',
            <Pick
              label="Landscape"
              options={[
                ['one', 'One hill'],
                ['two', 'Two hills'],
                ['bumpy', 'Bumpy'],
                ['flat', 'Needle in a plain'],
              ]}
              value={land}
              set={(l) => (open(l), again())}
            />,
          ],
        ]}
      />
    </>
  )
}

export function Tour({ set }: { set: Sims['tour'] }) {
  const [n, size] = useState(set.cities ?? 12),
    [seed, mix] = useState(set.seed ?? 3)
  const s = useMemo(() => scatter(n, seed), [n, seed]),
    best = useMemo(() => perfect(s), [s])
  const begin = (list: typeof s) => (set.start === 'near' ? nearest(list) : list.map((_, i) => i))
  const [tour, go] = useState(() => begin(s)),
    [moves, count] = useState(0),
    [picked, pick] = useState<number>()
  const long = trip(s, tour),
    over = Math.round(100 * (long / best - 1)),
    knots = crossings(s, tour)
  const load = (k: number, sd: number) => {
    size(k)
    mix(sd)
    go(begin(scatter(k, sd)))
    count(0)
    pick(undefined)
  }
  const act = (t: number[]) => (go(t), count(moves + 1), pick(undefined))
  const better = untangle(s, tour)
  const [on, turn] = useClock(() => {
    const t = untangle(s, tour)
    if (t === tour) return false
    act(t)
  }, 420)
  return (
    <>
      <Goal
        now={{ length: Math.round(long), over, crossings: knots, cities: n, moves, best: +(over === 0) }}
      />
      <Stage
        w={360}
        h={220}
        live
        label={`A round trip through ${n} cities, ${Math.round(long)} km long.`}
      >
        <path
          d={'M' + tour.map((c) => s[c].join(' ')).join('L') + 'Z'}
          className={over === 0 ? 'as-tour best' : 'as-tour'}
        />
        {s.map(([x, y], i) => (
          <Hit
            key={i}
            at={`translate(${x} ${y})`}
            label={`City ${i + 1}, stop ${tour.indexOf(i) + 1}`}
            on={picked === i}
            run={() => {
              if (picked === undefined || picked === i) return pick(picked === i ? undefined : i)
              const [a, b] = [tour.indexOf(picked), tour.indexOf(i)].sort((x, y) => x - y)
              act(flip(tour, a, b))
            }}
          >
            <circle
              r={11}
              className="sim-dot"
              fill={picked === i ? '#ffcf4a' : i ? '#fff' : '#ffa593'}
            />
            <text y={4} textAnchor="middle" className="on small">
              {tour.indexOf(i) + 1}
            </text>
          </Hit>
        ))}
      </Stage>
      <Say>
        {picked !== undefined
          ? 'Now tap a second city. The piece between the two is turned around.'
          : over === 0
            ? `${Math.round(long)} km. No round trip through these cities is shorter.`
            : `${Math.round(long)} km, ${over}% longer than the best trip, with ${plural(knots, 'crossing')}.`}
      </Say>
      <Row>
        <Do main run={() => act(nearest(s))} off={on}>
          Nearest city first
        </Do>
        <Do run={() => act(better)} off={better === tour || on}>
          <Scissors />
          Turn one piece
        </Do>
        <Do run={() => turn(!on)} off={better === tour && !on}>
          {on ? 'Pause' : 'Keep turning'}
        </Do>
        <Do run={() => act(cool(s, tour, 20000, 4))} off={on}>
          <Dices />
          Shake and cool
        </Do>
      </Row>
      <Row>
        <Reset off={!moves} run={() => load(n, seed)} />
        <Do run={() => load(n, seed + 1)}>Other cities</Do>
        <Count label="Cities" value={n} min={5} max={13} set={(k) => load(k, seed)} />
      </Row>
    </>
  )
}

export function Evolve({ set }: { set: Sims['evolve'] }) {
  const [n, size] = useState(set.crowd ?? 40),
    [mix, cross] = useState(set.mix ?? true),
    [change, rate] = useState(set.change ?? 5),
    [seed, reseed] = useState(3)
  const [crowd, put] = useState(() => people(set.crowd ?? 40, 3)),
    [age, grow] = useState(0),
    [log, note] = useState<number[]>([])
  const best = useMemo(() => [...crowd].sort((a, b) => fitness(a) - fitness(b))[0], [crowd])
  const road = hike(best),
    far = left[road.at(-1)!],
    kinds = variety(crowd),
    done = far === 0
  const again = (k = n, sd = seed) => {
    put(people(k, sd))
    grow(0)
    note([])
    turn(false)
  }
  const step = () => {
    put(breed(crowd, mix, change / 100, seed * 1000 + age))
    grow(age + 1)
    note([...log, far])
  }
  const [on, turn] = useClock(() => {
    if (done || age >= 400) return false
    step()
  }, 130)
  const side = 24,
    spot = (i: number) => [(i % 16) * side + 12, Math.floor(i / 16) * side + 12] as const
  const draw = (way: number[]) => 'M' + way.map((i) => spot(i).join(' ')).join('L')
  return (
    <>
      <Goal now={{ generation: age, left: far, solved: +done, variety: kinds, change }} />
      <Stage
        w={384}
        h={262}
        label={`Generation ${age}. The best walker ends ${far} squares from the goal.`}
      >
        <rect width={384} height={216} rx={10} fill="var(--shade)" />
        {rocks.map((i) => {
          const [x, y] = spot(i)
          return <rect key={i} x={x - 12} y={y - 12} width={24} height={24} rx={4} fill="var(--soft)" />
        })}
        {crowd.slice(0, 40).map((g, i) => (
          <path key={i} d={draw(hike(g))} className="as-walk" />
        ))}
        <path d={draw(road)} className="as-walk best" />
        <circle
          cx={spot(field.start)[0]}
          cy={spot(field.start)[1]}
          r={9}
          className="sim-dot"
          fill="#fff"
        />
        <circle
          cx={spot(field.goal)[0]}
          cy={spot(field.goal)[1]}
          r={9}
          className="sim-dot"
          fill="#7fe5b4"
        />
        <path
          d={
            `M4 ${228 + (30 * (log[0] ?? far)) / 24}` +
            [...log, far]
              .map((v, i) => `L${4 + (376 * i) / Math.max(20, log.length)} ${256 - (v / 24) * 26}`)
              .join('')
          }
          className="sim-line"
          style={{ opacity: age ? 1 : 0 }}
        />
      </Stage>
      <Say>
        {done
          ? `Solved in generation ${age}. Nobody ever told a walker where the walls are.`
          : age
            ? `Generation ${age}: the best walker ends ${plural(far, 'square')} from the goal${kinds === 1 ? '. Everyone is identical now, so nothing new can happen.' : '.'}`
            : `${n} walkers with random steps. The orange line is the best one.`}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={step}
        reset={() => again()}
        done={done || age >= 400}
        fresh={!age}
        play="Evolve"
      />
      <Stats
        items={[
          ['Generation', age],
          ['Squares left', far],
          ['Different walkers', kinds],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            'change',
            <Slide
              label="Steps changed at random"
              value={change}
              max={30}
              show={change + '%'}
              set={(c) => (rate(c), again())}
            />,
          ],
          [
            'mix',
            <Row>
              <Toggle on={mix} set={(m) => (cross(m), again())}>
                Children have two parents
              </Toggle>
            </Row>,
          ],
          [
            'crowd',
            <Slide
              label="Walkers"
              value={n}
              min={10}
              max={100}
              step={10}
              set={(k) => (size(k), again(k))}
            />,
          ],
          [
            'other',
            <Row>
              <Do run={() => (reseed(seed + 1), again(n, seed + 1))}>Other first walkers</Do>
            </Row>,
          ],
        ]}
      />
    </>
  )
}
