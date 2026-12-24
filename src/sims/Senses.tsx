import { useEffect, useRef, useState } from 'react'
import { Ear, Eye, Footprints, Play, Ruler } from 'lucide-react'
import { Chart } from './chart'
import {
  Do,
  Goal,
  Hit,
  Options,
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
  useClock,
} from './kit'
import {
  alike,
  around,
  counts,
  field,
  noticed,
  pitches,
  repairs,
  searched,
  sprinkle,
  stations,
  trains,
  walkOf,
  type Loud,
  type Odd,
  type Repair,
  type Rest,
} from './senses'
import type { Sims } from './model'
import './hci.css'

export function GulfsSim({ set }: { set: Sims['gulfs'] }) {
  const [done, fix] = useState<Repair[]>(set.fixed ?? []),
    [who, send] = useState(0),
    [at, walk] = useState(-1)
  const { stuck, made, share } = around(done),
    stop = who ? walkOf(share, who * 97) : -1
  const [on, turn] = useClock(() => {
    if (at >= stop) return false
    walk(at + 1)
  }, 420)
  const spot = (i: number) => {
    const a = (-90 + (i * 360) / 7) * (Math.PI / 180)
    return [200 + 138 * Math.cos(a), 146 + 108 * Math.sin(a)]
  }
  const lit = at >= 3 && at < 8,
    [x, y] = spot(Math.max(0, at) % 7)
  return (
    <>
      <Goal now={{ made, fixes: done.length }} />
      <Stage
        h={296}
        label={`Seven steps in a circle around a projector. ${made} of 100 people get around.`}
      >
        <path className="hc-arc do" d="M232 40A138 108 0 0 1 262 240" />
        <path className="hc-arc see" d="M138 240A138 108 0 0 1 168 40" />
        <g transform="translate(200 146)">
          <rect className="hc-body" x="-46" y="-20" width="92" height="44" rx="10" />
          <circle cx="-20" cy="2" r="12" fill={lit && done.includes('light') ? '#ffcf4a' : '#5d6675'} />
          <rect
            x={done.includes('big') ? 4 : 12}
            y={done.includes('big') ? -9 : -4}
            width={done.includes('big') ? 36 : 22}
            height={done.includes('big') ? 22 : 12}
            rx="4"
            fill="#fff"
          />
          <text className="small on" x="23" y="6" textAnchor="middle" style={{ fontSize: 9 }}>
            {done.includes('word') ? 'Start' : 'I/O'}
          </text>
          <text className="small hc-soft" y="42" textAnchor="middle">
            the projector
          </text>
        </g>
        {stations.map(([name], i) => {
          const [x, y] = spot(i),
            top = i === 0
          return (
            <g key={name} transform={`translate(${x} ${y})`}>
              <circle className="sim-dot" r="19" fill={i < 1 ? '#fff' : i < 4 ? '#9fc3ff' : '#7fe5b4'} />
              <text className="on" y="5" textAnchor="middle" children={i + 1} />
              <text
                x={top ? 26 : x > 230 ? 0 : x < 170 ? 0 : 0}
                y={top ? 5 : 35}
                textAnchor={top ? 'start' : 'middle'}
                className="halo"
                children={name}
              />
              {!!stuck[i] && (
                <g transform={top ? 'translate(-22 -14)' : 'translate(19 -17)'}>
                  <rect className="hc-lost" x="-15" y="-10" width="30" height="19" rx="9.5" />
                  <text className="small hc-white" y="4" textAnchor="middle" children={'−' + stuck[i]} />
                </g>
              )}
            </g>
          )
        })}
        {who > 0 && at >= 0 && (
          <g className="hc-glide" style={{ transform: `translate(${x}px, ${y}px)` }}>
            <circle r="9" fill={!on && stop < 7 ? '#e4572e' : '#ffcf4a'} className="sim-dot" />
          </g>
        )}
      </Stage>
      <Say>
        {at < 0 ? (
          <>
            <b>{made} of 100</b> people get their slides on the wall. Red numbers got stuck on the way.
          </>
        ) : at >= 7 ? (
          <>“There they are!” This person made it around.</>
        ) : (
          <>
            “{stations[at][1]}” {!on && at >= stop && <b>And here they give up.</b>}
          </>
        )}
      </Say>
      <Row>
        {(Object.keys(repairs) as Repair[]).map((r) => (
          <Toggle
            key={r}
            on={done.includes(r)}
            set={(on) => fix(on ? [...done, r] : done.filter((d) => d !== r))}
          >
            {repairs[r][0]}
          </Toggle>
        ))}
      </Row>
      <Row>
        <Do
          main
          off={on}
          run={() => {
            send(who + 1)
            walk(-1)
            turn(true)
          }}
        >
          <Footprints />
          Send one person
        </Do>
      </Row>
    </>
  )
}

export function FoveaSim({ set }: { set: Sims['fovea'] }) {
  const town = set.town ?? 'Salem'
  const [size, grow] = useState(set.size ?? 34),
    [path, look] = useState([[200, 24]])
  const [x, y] = path.at(-1)!,
    row = trains.findIndex((t) => t[1] === town),
    found = Math.hypot(Math.max(0, Math.abs(x - 178) - 26), y - (45 + row * 24)) < size * 0.72
  const lines = trains.map(([time, name, track], i) => (
    <g key={name} transform={`translate(0 ${50 + i * 24})`}>
      <text className="hc-board" x="56" children={time} />
      <text className="hc-board" x="140" children={name} />
      <text className="hc-board" x="318" children={'Track ' + track} />
    </g>
  ))
  const go = (dx: number, dy: number) =>
    look([...path, [Math.max(30, Math.min(370, x + dx)), Math.max(24, Math.min(256, y + dy))]])
  return (
    <>
      <Goal now={{ found: +found, looks: path.length - 1, size }} />
      <Stage
        h={272}
        live
        tap={found ? undefined : (x, y) => look([...path, [x, y]])}
        label={`A departure board, blurred except for one round spot. ${plural(path.length - 1, 'look')} so far.`}
      >
        <defs>
          <filter id="hc-blur">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <clipPath id="hc-spot">
            <circle cx={x} cy={y} r={size} />
          </clipPath>
        </defs>
        <rect className="hc-panel" width="400" height="272" rx="14" />
        <g filter="url(#hc-blur)">
          <text className="hc-board head" x="56" y="24" children="Time" />
          {lines}
        </g>
        <g clipPath="url(#hc-spot)">
          <rect className="hc-panel" width="400" height="272" />
          {lines}
        </g>
        <polyline className="hc-saccade" points={path.map((p) => p.join()).join(' ')} />
        {path.slice(0, -1).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.5" fill="#ffa593" />
        ))}
        <circle className="hc-ring" cx={x} cy={y} r={size} />
      </Stage>
      <Say>
        {found ? (
          <>
            There it is: {town}, {trains[row][0]}, track {trains[row][2]}. It took{' '}
            <b>{plural(path.length - 1, 'look')}</b>, or about{' '}
            {((path.length - 1) * 0.25).toFixed(1).replace('.0', '')} seconds for real eyes.
          </>
        ) : (
          <>
            Tap the board to look somewhere else. Real eyes jump like this three or four times a second.
          </>
        )}
      </Say>
      <Slide
        label="Size of the sharp spot"
        value={size}
        min={20}
        max={130}
        step={2}
        show={(size / 17).toFixed(1) + '°'}
        set={grow}
      />
      <Row>
        <Do run={() => go(0, -30)} off={found}>
          Look up
        </Do>
        <Do run={() => go(0, 30)} off={found}>
          Look down
        </Do>
        <Reset run={() => look([[200, 24]])} off={path.length < 2} />
      </Row>
    </>
  )
}

export function PopoutSim({ set }: { set: Sims['popout'] }) {
  const [kind, use] = useState<Odd>(set.kind ?? 'one'),
    [log, add] = useState<{ kind: Odd; n: number; s: number }[]>([]),
    [open, show] = useState(false),
    since = useRef(0)
  const mine = log.filter((l) => l.kind === kind),
    n = counts[mine.length % 3],
    things = field(kind, n, 31 * log.length + (kind === 'one' ? 5 : 11))
  useEffect(() => {
    if (open) since.current = performance.now()
  }, [open])
  const colors = { one: '#ffcf4a', two: '#8a5cf5' }
  return (
    <>
      <Goal
        now={{
          one: log.filter((l) => l.kind === 'one').length,
          two: log.filter((l) => l.kind === 'two').length,
        }}
      />
      <Pick
        label="The one to find"
        options={[
          ['one', 'The only red one'],
          ['two', 'The only red square'],
        ]}
        value={kind}
        set={(k) => {
          use(k)
          show(false)
        }}
      />
      <Stage h={250} live label={open ? `A field with ${n} shapes` : 'An empty field'}>
        <rect className="hc-field" width="400" height="250" rx="12" />
        {open ? (
          things.map((t, i) => {
            const shape = t.square ? (
              <rect
                x={t.x - 9}
                y={t.y - 9}
                width="18"
                height="18"
                fill={t.red ? '#e4572e' : '#5b7fb5'}
              />
            ) : (
              <circle cx={t.x} cy={t.y} r="10" fill={t.red ? '#e4572e' : '#5b7fb5'} />
            )
            return t.target ? (
              <Hit
                key={i}
                label="The odd one"
                run={() => {
                  add([...log, { kind, n, s: (performance.now() - since.current) / 1000 }])
                  show(false)
                }}
              >
                <circle cx={t.x} cy={t.y} r="17" fill="transparent" />
                {shape}
              </Hit>
            ) : (
              <g key={i}>{shape}</g>
            )
          })
        ) : (
          <text x="200" y="130" textAnchor="middle">
            {mine.length ? `Found in ${mine.at(-1)!.s.toFixed(1)} seconds` : 'Ready?'}
          </text>
        )}
      </Stage>
      <Row>
        <Do main off={open} run={() => show(true)}>
          <Eye />
          Show {n} shapes
        </Do>
      </Row>
      <Chart
        h={170}
        x={[0, 45]}
        y={[0, 3]}
        xs={counts.map((c) => [c, String(c)])}
        ys={[0, 1, 2, 3].map((v) => [v, v + ' s'])}
        name="shapes in the field"
        label="Your own times against the number of shapes"
        lines={(['one', 'two'] as const).map((k) => ({
          at: [
            [5, searched(k, 5)],
            [42, searched(k, 42)],
          ],
          color: colors[k],
          dash: true,
        }))}
        dots={log.map((l) => ({ x: l.n, y: l.s, fill: colors[l.kind] }))}
      />
      <p className="sim-note">Dots are your times. The dashed lines show what’s typical in the lab.</p>
    </>
  )
}

const tricks = {
  lines: {
    name: 'Two lines',
    label: 'Length of the right line',
    min: 80,
    max: 170,
    start: 90,
    real: 124,
  },
  grays: {
    name: 'Two grays',
    label: 'Gray of the right square',
    min: 90,
    max: 220,
    start: 205,
    real: 150,
  },
  dots: { name: 'Two dots', label: 'Size of the right dot', min: 26, max: 64, start: 30, real: 44 },
}
type Trick = keyof typeof tricks
export function IllusionSim({ set }: { set: Sims['illusion'] }) {
  const [kind, use] = useState<Trick>(set.kind ?? 'lines'),
    [sizes, change] = useState({ lines: 90, grays: 205, dots: 30 }),
    [measured, measure] = useState<Partial<Record<Trick, number>>>({})
  const t = tricks[kind],
    mine = sizes[kind],
    done = measured[kind] !== undefined,
    off = Math.round((100 * (mine - t.real)) / t.real)
  const arrow = (x: number, way: number) => `M${x + way * 16} 66L${x} 82L${x + way * 16} 98`
  const wreath = (r: number, big: number, n: number) =>
    range(n).map((i) => {
      const a = (i / n) * 2 * Math.PI
      return <circle key={i} cx={r * Math.cos(a)} cy={r * Math.sin(a)} r={big} fill="#9fc3ff" />
    })
  return (
    <>
      <Goal now={{ measured: Object.keys(measured).length, off: Math.abs(off) }} />
      <Pick
        label="Look at"
        options={(Object.keys(tricks) as Trick[]).map((k) => [k, tricks[k].name] as const)}
        value={kind}
        set={use}
      />
      <Stage h={170} label={`${t.name} in surroundings that fool the eye`}>
        {kind === 'lines' && (
          <g className="hc-lines">
            {[
              [100, t.real, 1],
              [300, mine, -1],
            ].map(([x, long, way]) => (
              <g key={x}>
                <path d={`M${x - long / 2} 82H${x + long / 2}`} />
                <path
                  className={done ? 'faint' : ''}
                  d={arrow(x - long / 2, way) + arrow(x + long / 2, -way)}
                />
                {done && <text x={x} y="130" textAnchor="middle" children={long + ' pixels'} />}
              </g>
            ))}
          </g>
        )}
        {kind === 'grays' &&
          [
            [0, 45, t.real],
            [200, 225, mine],
          ].map(([x, back, gray]) => (
            <g key={x}>
              <rect
                x={x}
                width="200"
                height="170"
                fill={done ? 'transparent' : `rgb(${back},${back},${back})`}
              />
              <rect x={x + 65} y="45" width="70" height="70" fill={`rgb(${gray},${gray},${gray})`} />
              {done && <text x={x + 100} y="140" textAnchor="middle" children={'gray ' + gray} />}
            </g>
          ))}
        {kind === 'dots' &&
          [
            [100, t.real, 26, 58, 6],
            [300, mine, 8, 38, 8],
          ].map(([x, size, big, r, n]) => (
            <g key={x} transform={`translate(${x} 84)`}>
              {!done && wreath(r, big, n)}
              <circle r={size / 2} fill="#e4572e" />
              {done && <text y="56" textAnchor="middle" children={size + ' pixels'} />}
            </g>
          ))}
      </Stage>
      <Slide
        label={t.label}
        value={mine}
        min={t.min}
        max={t.max}
        show={done ? String(mine) : '…'}
        off={done}
        set={(v) => change({ ...sizes, [kind]: v })}
      />
      <Say>
        {!done ? (
          <>Move the slider until both look exactly the same. Then get out the ruler.</>
        ) : Math.abs(off) < 2 ? (
          <>They really are the same. Your eye resisted this one.</>
        ) : (
          <>
            You made the right one <b>{Math.abs(off)}%</b>{' '}
            {kind === 'grays' ? (off > 0 ? 'lighter' : 'darker') : off > 0 ? 'bigger' : 'smaller'} than
            the left one, and it looked the same.
          </>
        )}
      </Say>
      <Row>
        <Do main off={done} run={() => measure({ ...measured, [kind]: off })}>
          <Ruler />
          Measure
        </Do>
        <Reset
          name="Again"
          off={!done}
          run={() => {
            const { [kind]: _, ...rest } = measured
            measure(rest)
          }}
        />
      </Row>
    </>
  )
}

const bases = [10, 40, 160]
export function WeberSim({ set }: { set: Sims['weber'] }) {
  const [base, use] = useState(set.base ?? 10),
    [more, add] = useState(0),
    [marks, mark] = useState<Record<number, number>>({})
  const seen = Object.entries(marks).map(([b, m]) => [+b, m]),
    share = seen.length ? seen.reduce((s, [b, m]) => s + m / b, 0) / seen.length : 0
  return (
    <>
      <Goal now={{ marks: seen.length, base, more }} />
      <Stage
        h={186}
        label={`Two round fields. The left one has ${base} dots, the right one a few more.`}
      >
        {[base, base + more].map((n, i) => (
          <g key={i} transform={`translate(${100 + i * 200} 93)`}>
            <circle className="hc-plate" r="91" />
            {sprinkle(n, i ? 71 : 23).map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r="3" fill="#15171b" />
            ))}
          </g>
        ))}
      </Stage>
      <Pick
        label="Dots on the left"
        options={bases.map((b) => [b, b + ' dots'] as const)}
        value={base}
        set={(b) => {
          use(b)
          add(0)
        }}
      />
      <Slide label="Extra dots on the right" value={more} max={base === 160 ? 80 : 30} set={add} />
      <Row>
        <Do main off={!more} run={() => mark({ ...marks, [base]: more })}>
          <Eye />
          Now I can see it
        </Do>
      </Row>
      <Chart
        h={170}
        x={[0, 175]}
        y={[0, 60]}
        xs={bases.map((b) => [b, String(b)])}
        ys={[
          [0, '0'],
          [30, '+30'],
          [60, '+60'],
        ]}
        name="dots on the left"
        label="How many extra dots you needed at each size"
        lines={
          share
            ? [
                {
                  at: [
                    [0, 0],
                    [175, 175 * share],
                  ],
                  dash: true,
                  color: '#8a5cf5',
                },
              ]
            : []
        }
        dots={seen.map(([x, y]) => ({ x, y, fill: '#ffcf4a', r: 6 }))}
      />
      <Say>
        {marks[base] ? (
          <>
            Next to {base} dots, you noticed <b>{marks[base]} more</b>. That’s{' '}
            {Math.round((100 * marks[base]) / base)}%.
          </>
        ) : (
          <>Add dots until you can just tell the two fields apart, without counting.</>
        )}
      </Say>
    </>
  )
}

export function LaunchSim({ set }: { set: Sims['launch'] }) {
  const [delay, wait] = useState(set.delay ?? 0),
    [gap, part] = useState(set.gap ?? 0),
    [t, run] = useState(-1),
    [marks, mark] = useState<{ delay: number; pushed: boolean }[]>([]),
    [open, ask] = useState(false),
    frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const play = () => {
    const start = performance.now()
    ask(false)
    const tick = () => {
      const now = performance.now() - start
      run(now)
      if (now < 1150 + delay) frame.current = requestAnimationFrame(tick)
      else ask(true)
    }
    cancelAnimationFrame(frame.current)
    tick()
  }
  const first = 30 + Math.min(1, Math.max(0, t) / 500) * (120 - gap),
    second = 186 + Math.min(1, Math.max(0, t - 500 - delay) / 500) * 150
  const sort = (pushed: boolean) => {
    mark([...marks.filter((m) => m.delay !== delay), { delay, pushed }])
    ask(false)
  }
  return (
    <>
      <Goal now={{ delays: marks.length, delay }} />
      <Stage h={104} label="A red ball rolls toward a blue one, stops, and the blue one rolls on">
        <path className="sim-axis" d="M10 88H390" />
        <circle className="sim-dot still" cx={first} cy="69" r="18" fill="#e4572e" />
        <circle className="sim-dot still" cx={second} cy="69" r="18" fill="#9fc3ff" />
      </Stage>
      <Slide
        label="Pause between them"
        value={delay}
        max={400}
        step={20}
        show={delay + ' ms'}
        set={wait}
      />
      <Options
        set={set}
        items={[
          [
            'gap',
            <Slide
              label="Space between them"
              value={gap}
              max={60}
              step={5}
              show={gap + ' px'}
              set={part}
            />,
          ],
        ]}
      />
      <Row>
        <Do main run={play}>
          <Play />
          Play
        </Do>
        <Do off={!open} run={() => sort(true)}>
          Looks like a push
        </Do>
        <Do off={!open} run={() => sort(false)}>
          Looks like two events
        </Do>
      </Row>
      <Chart
        h={104}
        x={[0, 400]}
        y={[0, 2]}
        xs={[0, 100, 200, 300, 400].map((v) => [v, String(v)])}
        ys={[]}
        name="pause in milliseconds"
        label="Which pauses looked like a push to you"
        dots={marks.map((m) => ({
          x: m.delay,
          y: m.pushed ? 1.4 : 0.6,
          fill: m.pushed ? '#7fe5b4' : '#ffa593',
          r: 7,
        }))}
      >
        {(px) => <path className="hc-mark" d={`M${px(100)} 12V68`} />}
      </Chart>
      <p className="sim-note">
        Green looked like a push, red like two events. The mark is at a tenth of a second.
      </p>
    </>
  )
}

const signals = ['Message', 'Saved', 'Alarm']
export function TonesSim({ set }: { set: Sims['tones'] }) {
  const [tunes, write] = useState(
      set.tunes ?? [
        [2, 3, 4, 0],
        [2, 3, 5, 0],
        [2, 4, 5, 0],
      ],
    ),
    [at, open] = useState(0),
    [beat, hit] = useState(-1),
    [played, count] = useState(0),
    sound = useRef<AudioContext>(null),
    timers = useRef<number[]>([])
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      void sound.current?.close()
    },
    [],
  )
  const pairs = [
    [0, 1],
    [0, 2],
    [1, 2],
  ].map(([a, b]) => alike(tunes[a], tunes[b]))
  const play = () => {
    sound.current ??= new AudioContext()
    const ctx = sound.current,
      pace = at === 2 ? 0.13 : 0.19
    void ctx.resume()
    tunes[at].forEach((n, i) => {
      timers.current.push(window.setTimeout(() => hit(i), i * pace * 1000))
      if (!n) return
      const tone = ctx.createOscillator(),
        loud = ctx.createGain(),
        t = ctx.currentTime + 0.03 + i * pace
      tone.type = at === 2 ? 'square' : 'triangle'
      tone.frequency.value = pitches[n]
      loud.gain.setValueAtTime(0, t)
      loud.gain.linearRampToValueAtTime(at === 2 ? 0.05 : 0.14, t + 0.015)
      loud.gain.exponentialRampToValueAtTime(0.0008, t + pace * 1.5)
      tone.connect(loud).connect(ctx.destination)
      tone.start(t)
      tone.stop(t + pace * 1.6)
    })
    timers.current.push(window.setTimeout(() => hit(-1), 4 * pace * 1000))
    count(played + 1)
  }
  return (
    <>
      <Goal now={{ alike: Math.max(...pairs), played }} />
      <Pick label="Signal" options={signals.map((s, i) => [i, s] as const)} value={at} set={open} />
      <Stage h={196} live columns={4} label={`The notes of the signal ${signals[at]}, from low to high`}>
        {range(6).map((row) =>
          range(4).map((col) => {
            const on = tunes[at][col] === 6 - row
            return (
              <Hit
                key={row + '-' + col}
                cell={row * 4 + col}
                label={`Note ${col + 1}, height ${6 - row}`}
                on={on}
                run={() =>
                  write(
                    tunes.map((t, i) =>
                      i === at ? t.map((n, k) => (k === col ? (on ? 0 : 6 - row) : n)) : t,
                    ),
                  )
                }
              >
                <rect
                  className={'hc-note' + (on ? ' on' : '') + (beat === col ? ' beat' : '')}
                  x={62 + col * 70}
                  y={4 + row * 31}
                  width="64"
                  height="26"
                  rx="8"
                  style={{ fill: on ? paints[at] : undefined }}
                />
              </Hit>
            )
          }),
        )}
        <text className="small hc-soft" x="50" y="21" textAnchor="end" children="high" />
        <text className="small hc-soft" x="50" y="176" textAnchor="end" children="low" />
      </Stage>
      <Row>
        <Do main run={play}>
          <Ear />
          Play “{signals[at]}”
        </Do>
      </Row>
      <Stats
        items={[
          ['Message and Saved', pairs[0] + '% alike'],
          ['Message and Alarm', pairs[1] + '% alike'],
          ['Saved and Alarm', pairs[2] + '% alike'],
        ]}
      />
    </>
  )
}

const states = [
  ['free', 'Free', '#7fe5b4', '#dff5ea', '○'],
  ['drive', 'Driving', '#ffcf4a', '#fff2cc', '▸'],
  ['care', 'On scene', '#9fc3ff', '#e2edff', '+'],
  ['clinic', 'At clinic', '#cbb5ff', '#eee7ff', 'H'],
]
export function WallSim({ set }: { set: Sims['wall'] }) {
  const [urgent, shout] = useState<Loud>(set.urgent ?? 'word'),
    [rest, tint] = useState<Rest>(set.rest ?? 'bright'),
    [sign, add] = useState(set.sign ?? false),
    [first, sort] = useState(false),
    [round, next] = useState(0),
    [mine, log] = useState(0),
    since = useRef(0)
  const { secs, worst, restless } = noticed(urgent, rest, sign, first)
  const where = first ? 0 : [16, 9, 21, 4, 13, 18][round % 6],
    own = round > 0 && !mine
  useEffect(() => {
    since.current = performance.now()
  }, [round])
  return (
    <>
      <Goal now={{ secs, worst, restless }} />
      <Stage h={236} live label="A wall screen with 24 ambulances. One of them needs help.">
        <rect className="hc-panel" width="400" height="236" rx="12" />
        {range(24).map((i) => {
          const bad = i === where,
            big = bad && (urgent === 'big' || urgent === 'blink') ? 5 : 0
          const [, word, bright, soft, mark] = states[(i * 7 + (i >> 2)) % 4]
          const fill = bad
            ? urgent === 'word'
              ? { bright: '#ffcf4a', soft: '#fff2cc', gray: '#d5d9e0' }[rest]
              : '#ff6b4a'
            : { bright, soft, gray: '#d5d9e0' }[rest]
          const tile = (
            <>
              <rect
                className={'hc-tile' + (bad && urgent === 'blink' ? ' blink' : '')}
                x={-28 - big}
                y={-22 - big}
                width={56 + big * 2}
                height={44 + big * 2}
                rx="7"
                fill={fill}
              />
              <text
                className="on"
                y="-5"
                textAnchor="middle"
                children={(sign ? (bad ? '! ' : mark + ' ') : '') + 'A' + (i + 11)}
              />
              <text
                className="on"
                y="10"
                textAnchor="middle"
                style={{ fontSize: 9 }}
                children={bad ? 'Needs help' : word}
              />
            </>
          )
          const at = `translate(${38 + (i % 6) * 65} ${32 + Math.floor(i / 6) * 57})`
          return bad ? (
            <Hit
              key={i}
              at={at}
              label="The ambulance that needs help"
              run={() => own && log((performance.now() - since.current) / 1000)}
            >
              {tile}
            </Hit>
          ) : (
            <g key={i} transform={at}>
              {tile}
            </g>
          )
        })}
      </Stage>
      <Pick
        label="The one that needs help"
        options={[
          ['word', 'Words only'],
          ['red', 'Red'],
          ['big', 'Red and bigger'],
          ['blink', 'And blinking'],
        ]}
        value={urgent}
        set={shout}
      />
      <Pick
        label="All the others"
        options={[
          ['bright', 'Four bright colors'],
          ['soft', 'Soft colors'],
          ['gray', 'Gray'],
        ]}
        value={rest}
        set={tint}
      />
      <Row>
        <Toggle on={sign} set={add}>
          A symbol for each state
        </Toggle>
        <Toggle on={first} set={sort}>
          Trouble always comes first
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Noticed after', (secs / 10).toFixed(1) + ' s'],
          ['By a color-blind person', (worst / 10).toFixed(1) + ' s'],
          ['Restless', restless + ' of 9'],
        ]}
      />
      <Row>
        <Do
          run={() => {
            log(0)
            next(round + 1)
          }}
        >
          New emergency
        </Do>
        <span className="sim-note">
          {mine
            ? `You found it in ${mine.toFixed(1)} seconds.`
            : own
              ? 'Now tap the one that needs help!'
              : 'Try it yourself.'}
        </span>
      </Row>
    </>
  )
}
