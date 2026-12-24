import { useEffect, useRef, useState } from 'react'
import { Hand, Play, Volume2 } from 'lucide-react'
import { Chart } from './chart'
import {
  Do,
  Goal,
  Hit,
  paints,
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
} from './kit'
import {
  ballAt,
  changes,
  channels,
  driving,
  drops,
  film,
  inks,
  jobs,
  lamp,
  messages,
  most,
  night,
  order,
  rests,
  senders,
  throws,
  trail,
  words,
  workday,
  type Job,
  type Rule,
  type Sender,
} from './mind'
import type { Sims } from './model'
import './hci.css'

const mean = (list: number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0)

const light = [
  [70, 70],
  [330, 80],
  [200, 176],
]
const dark = [
  [130, 150],
  [270, 160],
  [205, 62],
]
export function PassesSim(_: { set: Sims['passes'] }) {
  const [t, run] = useState(-1),
    [again, replay] = useState(false),
    [runs, end] = useState(0),
    [mine, count] = useState(0),
    frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const play = (second: boolean) => {
    const start = performance.now()
    replay(second)
    if (!second) count(0)
    const tick = () => {
      const now = (performance.now() - start) / 1000
      run(now)
      if (now < film) frame.current = requestAnimationFrame(tick)
      else {
        run(-1)
        end((n) => n + 1)
      }
    }
    cancelAnimationFrame(frame.current)
    tick()
  }
  const on = t >= 0,
    now = Math.max(0, t)
  const sway = (i: number) => [Math.sin(now * 1.7 + i * 2) * 12, Math.cos(now * 1.3 + i) * 8]
  const ball = (team: number[][], order: number[], times: number[], k: number) => {
    const { from, to, part } = ballAt(now, order, times)
    const [a, b] = [from, to].map((i) => team[i].map((v, j) => v + sway(i + k)[j]))
    return [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part - Math.sin(part * Math.PI) * 14]
  }
  const people = (team: number[][], k: number, shirt: string) =>
    team.map(([x, y], i) => (
      <g key={i} transform={`translate(${x + sway(i + k)[0]} ${y + sway(i + k)[1]})`}>
        <path className="hc-person" d="M-15 34V10A15 13 0 0 1 15 10V34Z" fill={shirt} />
        <circle className="hc-person" cy="-10" r="11" fill={['#f1c8a0', '#b67a4b', '#7a4a2b'][i]} />
      </g>
    ))
  const cat = -40 + ((now - 2.6) / 4.6) * 480,
    one = ball(light, [0, 1, 2], throws, 0),
    two = ball(dark, [0, 2, 1], [0.4, 1.9, 2.9, 4.4, 5.4, 6.4, 8], 3)
  const seen = runs > 0 && !on
  return (
    <>
      <Goal now={{ runs }} />
      <Stage h={224} label="Three players in light shirts and three in dark ones throw two balls around">
        <rect className="hc-floor" width="400" height="224" rx="12" />
        {people(dark, 3, '#2a2f3a')}
        {people(light, 0, '#fff')}
        <g transform={`translate(${on ? cat : -80} 178)`}>
          {again && on && <circle className="hc-found" cx="2" cy="-4" r="46" />}
          <path
            fill="#15171b"
            d="M-26 -4C-40 -10 -42 -30 -34 -34C-36 -22 -30 -14 -18 -14H14L12 -30L20 -24H28L36 -30L35 -12C34 -4 28 0 22 0V22H15V4H-14V22H-21V6C-25 4 -26 0 -26 -4Z"
          />
        </g>
        <circle className="sim-dot still" cx={two[0]} cy={two[1]} r="8" fill="#5b7fb5" />
        <circle className="sim-dot still" cx={one[0]} cy={one[1]} r="8" fill="#ff9d3c" />
        {!on && (
          <>
            <rect width="400" height="224" rx="12" fill="#15171b" opacity=".66" />
            <text className="hc-white" x="200" y={seen ? 100 : 118} textAnchor="middle">
              {seen
                ? again
                  ? 'There it goes.'
                  : `${throws.length} passes. You counted ${mine}.`
                : 'Count the passes between light shirts.'}
            </text>
            {seen && !again && (
              <text className="hc-white" x="200" y="126" textAnchor="middle">
                And a black cat walked through.
              </text>
            )}
          </>
        )}
      </Stage>
      <Row>
        <Do main off={on} run={() => play(false)}>
          <Play />
          {runs ? 'Play the film again' : 'Start the film'}
        </Do>
        <Do off={!on || again} run={() => count(mine + 1)}>
          <Hand />
          Pass!
        </Do>
        <Do off={!runs || on} run={() => play(true)}>
          Point out the cat
        </Do>
      </Row>
      <Say>
        {on && !again
          ? `Press at each throw of the orange ball. ${plural(mine, 'pass', 'passes')} so far.`
          : seen
            ? 'If you didn’t see it, you’re in good company. In the famous version of this film, about half miss the gorilla.'
            : 'The film takes nine seconds.'}
      </Say>
    </>
  )
}

export function FlickerSim({ set }: { set: Sims['flicker'] }) {
  const [round, next] = useState(0),
    [blank, cover] = useState(set.blank ?? true),
    [phase, turn] = useState(-1),
    [found, find] = useState<{ what: string; s: number; blank: boolean }[]>([]),
    [wrong, slip] = useState(''),
    since = useRef(0)
  const on = phase >= 0,
    change = changes[round % 3],
    second = phase === 2 || phase === 3
  useEffect(() => {
    if (!on) return
    // Picture, cover, other picture, cover
    const id = setTimeout(() => turn((phase + (blank ? 1 : 2)) % 4), phase % 2 ? 110 : 520)
    return () => clearTimeout(id)
  }, [on, phase, blank])
  const start = () => {
    since.current = performance.now()
    slip('')
    turn(0)
  }
  const tap = (what: string) => {
    if (!on) return
    if (what !== change) return slip(what)
    find([...found, { what, s: (performance.now() - since.current) / 1000, blank }])
    turn(-1)
    next(round + 1)
  }
  const other = (what: string) => second && change === what
  const part = (name: string, body: React.ReactNode) => (
    <Hit key={name} label={name} run={() => tap(name)}>
      {body}
    </Hit>
  )
  return (
    <>
      <Goal now={{ hard: found.filter((f) => f.blank).length, found: found.length }} />
      <Stage h={236} live label="A street that changes in one place, again and again">
        <rect width="400" height="236" rx="12" fill="#cfe6ff" />
        <path d="M0 176H400V224A12 12 0 0 1 388 236H12A12 12 0 0 1 0 224Z" fill="#8b919c" />
        <path d="M20 206H380" stroke="#fff" strokeWidth="4" strokeDasharray="24 18" />
        {part('Sun', <circle cx="352" cy="38" r="20" fill="#ffd34d" />)}
        {part(
          'Cloud',
          <path
            d="M60 50A14 14 0 0 1 86 40A18 18 0 0 1 120 48A12 12 0 0 1 116 70H64A11 11 0 0 1 60 50Z"
            fill="#fff"
          />,
        )}
        {part('Roof', <path d="M108 92L172 50L236 92Z" fill={other('Roof') ? '#7a5bb0' : '#c4573a'} />)}
        {part('House', <rect x="118" y="92" width="108" height="84" fill="#ffe6b8" />)}
        {part('Door', <rect x="160" y="126" width="26" height="50" fill="#7a4a2b" />)}
        {part(
          'Windows',
          <>
            <rect x="128" y="106" width="22" height="22" fill="#6fa8dc" />
            <rect x="196" y="106" width="22" height="22" fill="#6fa8dc" />
          </>,
        )}
        {part(
          'Tree',
          <g transform={other('Tree') ? 'translate(-34 0)' : undefined}>
            <rect x="288" y="120" width="13" height="56" fill="#8a5a34" />
            <circle cx="294" cy="100" r="34" fill="#4fae6b" />
          </g>,
        )}
        {part(
          'Bench',
          <path d="M26 158H88M32 158V176M82 158V176M28 146H86" stroke="#6b4a2f" strokeWidth="6" />,
        )}
        {part(
          'Car',
          <g>
            <path
              d="M196 216V200L212 198L226 184H268L284 198L300 202V216Z"
              fill={other('Car') ? '#e0a03a' : '#3f7de8'}
            />
            <circle cx="220" cy="216" r="9" fill="#15171b" />
            <circle cx="276" cy="216" r="9" fill="#15171b" />
          </g>,
        )}
        {part(
          'Lamp',
          <path d="M366 176V92H350M350 92V100" stroke="#15171b" strokeWidth="5" fill="none" />,
        )}
        {on && blank && phase % 2 === 1 && <rect width="400" height="236" rx="12" fill="#c9cdd4" />}
      </Stage>
      <Say>
        {on ? (
          wrong ? (
            <>The {wrong.toLowerCase()} stays as it is. Keep looking.</>
          ) : (
            <>One thing changes back and forth. Tap it.</>
          )
        ) : found.length ? (
          <>
            The {found.at(-1)!.what.toLowerCase()}! That took you{' '}
            <b>{found.at(-1)!.s.toFixed(1)} seconds</b>
            {found.at(-1)!.blank ? '' : ' without the cover'}.
          </>
        ) : (
          <>Two pictures take turns, with a short gray cover between them.</>
        )}
      </Say>
      <Row>
        <Do main off={on} run={start}>
          <Play />
          {found.length ? 'Another change' : 'Start'}
        </Do>
        <Toggle on={blank} set={cover}>
          Gray cover between the pictures
        </Toggle>
      </Row>
    </>
  )
}

export function ChannelsSim({ set }: { set: Sims['channels'] }) {
  const [job, take] = useState<Job>(set.job ?? 'none'),
    [traffic, fill] = useState(set.traffic ?? 2)
  const { road, extra, missed, drift } = driving(job, traffic)
  const path = range(51).map((i) => {
    const x = i * 8,
      y =
        52 +
        (traffic ? 1 : 0) * drift * 0.62 * (Math.sin(i * 0.43) * 0.6 + Math.sin(i * 0.19 + 1) * 0.55)
    return `${x} ${Math.max(16, Math.min(88, y)).toFixed(1)}`
  })
  const last = path[42].split(' ')
  return (
    <>
      <Goal now={{ missed, traffic, message: +jobs[job].message }} />
      <Stage
        h={250}
        label={`A car on the road, seen from above. The driver misses ${missed} of 100 signals.`}
      >
        <rect className="hc-road" width="400" height="104" rx="10" />
        <path d="M0 14H400M0 90H400" stroke="#fff" strokeWidth="3" strokeDasharray="22 14" />
        <polyline className="hc-way" points={path.slice(0, 43).join(',').replace(/ /g, ',')} />
        <g transform={`translate(${last[0]} ${last[1]})`}>
          <rect className="sim-dot" x="-4" y="-12" width="44" height="24" rx="7" fill="#ffcf4a" />
          <rect x="18" y="-9" width="9" height="18" rx="3" fill="#2a3040" />
        </g>
        {channels.map((c, i) => {
          const x = 56 + i * 74,
            a = road[c] * 14,
            b = (extra[c] ?? 0) * 14
          return (
            <g key={c}>
              <rect
                className="hc-cup"
                x={x - 17}
                y={230 - 7.6 * 14}
                width="34"
                height={7.6 * 14}
                rx="5"
              />
              <rect x={x - 17} y={230 - a} width="34" height={a} fill="#9fc3ff" />
              <rect
                x={x - 17}
                y={230 - a - b}
                width="34"
                height={b}
                fill={road[c] + (extra[c] ?? 0) > most ? '#e4572e' : '#ffcf4a'}
              />
              <text x={x} y="246" textAnchor="middle" className="small" children={c} />
            </g>
          )
        })}
        <path className="hc-mark" d={`M24 ${230 - most * 14}H376`} />
        <text className="small halo" x="396" y={226 - most * 14} textAnchor="end" children="full" />
      </Stage>
      <Pick
        label="While driving"
        options={(Object.keys(jobs) as Job[]).map((j) => [j, jobs[j].name] as const)}
        value={job}
        set={take}
      />
      <Pick
        label="On the road"
        options={[
          [0, 'Standing still'],
          [1, 'Empty road'],
          [2, 'Normal traffic'],
          [3, 'Busy city'],
        ]}
        value={traffic}
        set={fill}
      />
      <Say>
        The driver misses <b>{missed} of 100</b> signals.{' '}
        {missed > 20
          ? 'Two tasks want the same eyes.'
          : missed > 5
            ? 'The hands are free, but the mind is full.'
            : jobs[job].message
              ? 'The message got through, and the road still gets what it needs.'
              : 'There’s room to spare.'}
      </Say>
      <p className="sim-note">Blue is what driving needs, yellow is the second task, red is too much.</p>
    </>
  )
}

export function TrailsSim(_: { set: Sims['trails'] }) {
  const [mixed, mix] = useState(false),
    [round, next] = useState(0),
    [step, go] = useState(0),
    [slips, slip] = useState(0),
    [times, log] = useState<{ mixed: boolean; s: number }[]>([]),
    since = useRef(0)
  const way = order(mixed),
    spots = trail(12, 100 + round),
    done = step === 12
  const tap = (name: string) => {
    if (done || way.indexOf(name) < step) return
    if (name !== way[step]) return slip(slips + 1)
    if (!step) since.current = performance.now()
    if (step === 11) log([...times, { mixed, s: (performance.now() - since.current) / 1000 }])
    go(step + 1)
  }
  const again = (m: boolean) => {
    mix(m)
    go(0)
    slip(0)
    next(round + 1)
  }
  const [apart, both] = [false, true].map((m) => times.filter((t) => t.mixed === m).map((t) => t.s))
  const price = apart.length && both.length ? (mean(both) - mean(apart)) / 9 : 0
  return (
    <>
      <Goal now={{ apart: apart.length, mixed: both.length }} />
      <Pick
        label="Tap the circles in this order"
        options={[
          ['a', '1 2 3 4 5 6, then A B C D E F'],
          ['b', '1 A 2 B 3 C 4 D 5 E 6 F'],
        ]}
        value={mixed ? 'b' : 'a'}
        set={(v) => again(v === 'b')}
      />
      <Stage h={240} live label="Twelve circles with numbers and letters">
        <polyline
          className="hc-trail"
          points={way
            .slice(0, step)
            .map((n) => spots[order(false).indexOf(n)].join())
            .join(' ')}
        />
        {order(false).map((name, i) => (
          <Hit
            key={round + name}
            label={'Circle ' + name}
            run={() => tap(name)}
            at={`translate(${spots[i][0]} ${spots[i][1]})`}
          >
            <circle
              className="sim-dot"
              r="19"
              fill={way.indexOf(name) < step ? '#7fe5b4' : i < 6 ? '#ffe7a3' : '#cfe0ff'}
            />
            <text className="on" y="5" textAnchor="middle" style={{ fontSize: 16 }} children={name} />
          </Hit>
        ))}
      </Stage>
      <Say>
        {done ? (
          <>
            {times.at(-1)!.s.toFixed(1)} seconds{slips ? `, with ${plural(slips, 'slip')}` : ''}.{' '}
            {price > 0 ? (
              <>
                Taking turns costs you about <b>{Math.round(price * 1000)} ms per switch</b>.
              </>
            ) : (
              <>Now try the other order.</>
            )}
          </>
        ) : step ? (
          <>Keep going, as fast as you can.</>
        ) : (
          <>The clock starts when you tap 1.</>
        )}
      </Say>
      <Stats
        items={[
          ['One after the other', apart.length ? mean(apart).toFixed(1) + ' s' : '–'],
          ['Taking turns', both.length ? mean(both).toFixed(1) + ' s' : '–'],
        ]}
      />
      <Row>
        <Do main={done} run={() => again(done && !both.length ? true : mixed)}>
          {done && !both.length ? 'Now taking turns' : 'New circles'}
        </Do>
      </Row>
    </>
  )
}

export function ReactSim({ set }: { set: Sims['react'] }) {
  const [n, use] = useState(set.lamps ?? 1),
    [log, add] = useState<{ n: number; ms: number }[]>([]),
    [phase, turn] = useState<'off' | 'wait' | 'lit'>('off'),
    [left, plan] = useState(0),
    [early, hurry] = useState(false),
    [tries, count] = useState(0),
    lit = useRef(0)
  const { at, wait } = lamp(n, tries)
  useEffect(() => {
    if (phase !== 'wait') return
    const id = setTimeout(() => {
      lit.current = performance.now()
      turn('lit')
    }, wait)
    return () => clearTimeout(id)
  }, [phase, wait, tries])
  const press = (i: number) => {
    if (phase === 'off') return
    if (phase === 'wait') {
      hurry(true)
      count(tries + 1)
      return
    }
    if (i !== at) return hurry(false)
    add([...log, { n, ms: performance.now() - lit.current }])
    hurry(false)
    count(tries + 1)
    plan(left - 1)
    turn(left > 1 ? 'wait' : 'off')
  }
  const by = (k: number) => log.filter((l) => l.n === k).map((l) => l.ms)
  return (
    <>
      <Goal now={{ one: by(1).length, two: by(2).length, four: by(4).length }} />
      <Pick
        label="Lamps"
        options={[1, 2, 4].map((k) => [k, plural(k, 'lamp')] as const)}
        value={n}
        set={(k) => {
          use(k)
          turn('off')
        }}
      />
      <Stage h={128} live label={`${plural(n, 'lamp')}. Press the one that lights up.`}>
        {range(n).map((i) => {
          const on = phase === 'lit' && i === at
          return (
            <Hit
              key={i}
              label={'Lamp ' + (i + 1)}
              run={() => press(i)}
              at={`translate(${200 + (i - (n - 1) / 2) * 92} 62)`}
            >
              <circle className={'hc-lamp' + (on ? ' on' : '')} r="38" />
              <path
                d="M-22 -10A25 25 0 0 1 -6 -26"
                stroke="#fff"
                strokeWidth="4"
                fill="none"
                opacity=".5"
              />
            </Hit>
          )
        })}
      </Stage>
      <Row>
        <Do
          main
          off={phase !== 'off'}
          run={() => {
            plan(3)
            hurry(false)
            turn('wait')
          }}
        >
          <Play />
          Start three tries
        </Do>
      </Row>
      <Say>
        {early
          ? 'Too early! Wait for the light.'
          : phase !== 'off'
            ? 'Watch the lamps…'
            : log.length
              ? `Your last try took ${Math.round(log.at(-1)!.ms)} ms.`
              : 'Press the lamp as soon as it lights up.'}
      </Say>
      <Chart
        h={170}
        x={[0.5, 4.5]}
        y={[0, 900]}
        xs={[
          [1, '1 lamp'],
          [2, '2 lamps'],
          [4, '4 lamps'],
        ]}
        ys={[0, 300, 600, 900].map((v) => [v, String(v)])}
        name="how many lamps it could be"
        side="milliseconds"
        label="Your reaction times"
        lines={[
          {
            at: [1, 2, 3, 4].map((k) => [k, 190 + 95 * Math.log2(k + 1)]),
            dash: true,
            color: '#8a5cf5',
          },
        ]}
        dots={[
          ...log.map((l) => ({ x: l.n, y: l.ms, fill: '#ffe7a3', r: 3.5 })),
          ...[1, 2, 4]
            .filter((k) => by(k).length)
            .map((k) => ({ x: k, y: mean(by(k)), fill: '#e4572e', r: 6 })),
        ]}
      />
      <p className="sim-note">Red marks your average. The dashed line follows Hick’s law.</p>
    </>
  )
}

const pure = ['#d2341f', '#2463d1', '#16864a', '#c99700']
export function StroopSim({ set }: { set: Sims['stroop'] }) {
  const [clash, mix] = useState(set.clash ?? false),
    [at, go] = useState(-1),
    [round, next] = useState(0),
    [slips, slip] = useState(0),
    [log, add] = useState<{ clash: boolean; ms: number }[]>([]),
    since = useRef(0)
  const list = words(clash, 50 + round),
    now = list[at],
    [same, other] = [false, true].map((c) => log.filter((l) => l.clash === c).map((l) => l.ms))
  const press = (i: number) => {
    if (!now) return
    if (i !== now.ink) return slip(slips + 1)
    if (at === 7) {
      add([...log, { clash, ms: (performance.now() - since.current) / 8 }])
      next(round + 1)
      go(-1)
    } else go(at + 1)
  }
  return (
    <>
      <Goal now={{ match: same.length, clash: other.length }} />
      <Pick
        label="The words"
        options={[
          ['a', 'Say their own color'],
          ['b', 'Say another color'],
        ]}
        value={clash ? 'b' : 'a'}
        set={(v) => {
          mix(v === 'b')
          go(-1)
        }}
      />
      <Stage
        h={112}
        label={now ? `The word ${inks[now.word]}, printed in ${inks[now.ink]}` : 'No word yet'}
      >
        <rect className="hc-field" width="400" height="112" rx="12" />
        {now ? (
          <text x="200" y="74" textAnchor="middle" style={{ fontSize: 50, fill: pure[now.ink] }}>
            {inks[now.word]}
          </text>
        ) : (
          <text x="200" y="62" textAnchor="middle">
            {log.length ? `${Math.round(log.at(-1)!.ms)} ms per word` : 'Which color is the ink?'}
          </text>
        )}
      </Stage>
      <Row>
        {inks.map((name, i) => (
          <Do key={name} off={!now} run={() => press(i)}>
            {name}
          </Do>
        ))}
      </Row>
      <Row>
        <Do
          main
          off={!!now}
          run={() => {
            since.current = performance.now()
            slip(0)
            go(0)
          }}
        >
          <Play />
          Start eight words
        </Do>
      </Row>
      <Stats
        items={[
          ['Word and ink agree', same.length ? Math.round(mean(same)) + ' ms' : '–'],
          ['They disagree', other.length ? Math.round(mean(other)) + ' ms' : '–'],
          ['Slips this round', slips],
        ]}
      />
      <Say>
        {same.length && other.length ? (
          mean(other) > mean(same) ? (
            <>
              Reading got in the way: <b>{Math.round(mean(other) - mean(same))} ms</b> more for each
              word.
            </>
          ) : (
            <>You kept reading out of it. Few people manage that.</>
          )
        ) : (
          <>
            Press the color of the <em>ink</em>, whatever the word says.
          </>
        )}
      </Say>
    </>
  )
}

export function WardSim({ set }: { set: Sims['ward'] }) {
  const [limit, move] = useState(set.limit ?? 92),
    [delay, wait] = useState(set.delay ?? 0)
  const { rings, wrong, missed, help } = night(limit, delay)
  const x = (h: number) => 58 + (h / 8) * 330
  return (
    <>
      <Goal now={{ alarms: rings.length, missed, help, wrong }} />
      <Stage
        h={212}
        label={`One night with eight patients. ${plural(rings.length, 'alarm')}, ${wrong} of them for nothing.`}
      >
        {range(8).map((bed) => (
          <g key={bed}>
            <text
              className="small hc-soft"
              x="48"
              y={20 + bed * 22}
              textAnchor="end"
              children={'Bed ' + (bed + 1)}
            />
            <path className="hc-grid" d={`M58 ${16 + bed * 22}H388`} />
          </g>
        ))}
        {rings
          .filter((d) => !d.real)
          .map((d, i) => (
            <path key={i} className="hc-tick" d={`M${x(d.at)} ${9 + d.bed * 22}v14`} />
          ))}
        {drops
          .filter((d) => d.real)
          .map((d) => {
            const heard = rings.includes(d)
            return (
              <circle
                key={d.bed}
                className="sim-dot"
                cx={x(d.at)}
                cy={16 + d.bed * 22}
                r="8"
                fill={heard ? '#e4572e' : 'var(--bg)'}
              />
            )
          })}
        {[0, 2, 4, 6, 8].map((h) => (
          <text
            key={h}
            className="small hc-soft"
            x={x(h)}
            y="196"
            textAnchor="middle"
            children={((22 + h) % 24) + ':00'}
          />
        ))}
      </Stage>
      <p className="sim-note">
        Gray ticks are false alarms. Circles are real trouble, and an empty one was missed.
      </p>
      <Slide label="Ring below" value={limit} min={80} max={94} show={limit + '%'} set={move} />
      <Slide
        label="And only if it lasts"
        value={delay}
        max={60}
        step={5}
        show={delay + ' s'}
        set={wait}
      />
      <Stats
        items={[
          ['Alarms', rings.length],
          ['False', wrong],
          ['Missed', missed],
          ['Until help comes', help + ' s'],
        ]}
      />
    </>
  )
}

export function NotifySim({ set }: { set: Sims['notify'] }) {
  const [rules, rule] = useState<Record<Sender, Rule>>(
    set.rules ?? { family: 'now', server: 'now', boss: 'now', team: 'now', shops: 'now' },
  )
  const { rings, late, blocks, focus } = workday(rules)
  const x = (h: number) => 14 + ((h - 8) / 10) * 372
  return (
    <>
      <Goal now={{ focus, late, rings }} />
      <Stage
        h={122}
        label={`A working day from 8 to 18. ${plural(rings, 'interruption')}, ${focus} minutes of deep work.`}
      >
        {blocks.map((b, i) => (
          <rect
            key={i}
            x={x(b.from) + 1}
            y="34"
            width={Math.max(1, x(b.to) - x(b.from) - 2)}
            height="40"
            rx="5"
            fill={b.to - b.from >= 0.75 ? '#7fe5b4' : '#dfe3ea'}
          />
        ))}
        {rests.map((r) => (
          <g key={r}>
            <rect
              x={x(r) - 7}
              y="30"
              width="14"
              height="48"
              rx="4"
              fill="#ffcf4a"
              className="sim-dot still"
            />
            <text className="small" x={x(r)} y="22" textAnchor="middle" children="break" />
          </g>
        ))}
        {messages.map((m, i) =>
          rules[m.who] === 'now' ? (
            <path key={i} className={'hc-tick' + (m.urgent ? ' hot' : '')} d={`M${x(m.at)} 26V82`} />
          ) : (
            m.urgent && (
              <text key={i} className="ux-red" x={x(m.at)} y="96" textAnchor="middle" children="late!" />
            )
          ),
        )}
        {[8, 10, 12, 14, 16, 18].map((h) => (
          <text
            key={h}
            className="small hc-soft"
            x={x(h)}
            y="114"
            textAnchor="middle"
            children={h + ':00'}
          />
        ))}
      </Stage>
      <div className="hc-rules">
        {(Object.keys(senders) as Sender[]).map((s) => (
          <div key={s}>
            <span>
              <b>{senders[s][0]}</b> {senders[s][1]}
            </span>
            <div role="group" aria-label={senders[s][0]}>
              {(
                [
                  ['now', 'Now'],
                  ['break', 'At a break'],
                  ['evening', 'Evening'],
                ] as const
              ).map(([r, name]) => (
                <button
                  key={r}
                  className="sim-key"
                  aria-pressed={rules[s] === r}
                  onClick={() => rule({ ...rules, [s]: r })}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Stats
        items={[
          ['Interruptions', rings],
          ['Undisturbed work', `${Math.floor(focus / 60)} h ${focus % 60} min`],
          ['Urgent and late', late],
        ]}
      />
      <p className="sim-note">Green is a stretch of at least 45 minutes. Shorter ones hardly count.</p>
      <Row>
        <Reset
          run={() => rule({ family: 'now', server: 'now', boss: 'now', team: 'now', shops: 'now' })}
        />
      </Row>
    </>
  )
}
