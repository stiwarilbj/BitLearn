import { useMemo, useState } from 'react'
import { ArrowRight, Eye, Hand } from 'lucide-react'
import {
  Count,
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
  beacons,
  carry,
  doors,
  draw,
  error,
  exact,
  follow,
  hall,
  look,
  lost,
  measured,
  middle,
  nets,
  road,
  room,
  screen,
  step,
  swarm,
  ticks,
  tunnel,
  wander,
  type NetName,
  type Node,
} from './odds'
import { RobotFace } from './Worlds.tsx'

export function ScreenSim({ set }: { set: Sims['screen'] }) {
  const [rare, some] = useState(set.rare ?? 10),
    [hits, good] = useState(set.catches ?? 90),
    [alarms, bad] = useState(set.alarms ?? 9),
    [tests, again] = useState(set.tests ?? 1),
    [only, zoom] = useState(set.only ?? false)
  const s = screen(rare, hits, alarms, tests),
    hit = Math.round(s.hit),
    wrong = Math.round(s.wrong)
  // The rare ones stand together, so they're easy to find.
  const kind = (i: number) =>
    i < hit ? 'hit' : i < rare ? 'missed' : i < rare + wrong ? 'wrong' : 'fine'
  const fills = { hit: '#e4572e', missed: '#5b2dbb', wrong: '#ffcf4a', fine: 'var(--line)' }
  return (
    <>
      <Goal
        now={{
          rare,
          chance: Math.round(s.chance),
          flagged: hit + wrong,
          missed: rare - hit,
          tests,
          alarms,
          catches: hits,
        }}
      />
      <Stage
        h={250}
        label={`1,000 people. ${hit + wrong} of them have a positive test, and ${hit} of those have it.`}
      >
        {range(1000).map((i) => {
          const k = kind(i)
          return (
            <circle
              key={i}
              cx={5 + (i % 40) * 10}
              cy={5 + Math.floor(i / 40) * 10}
              r={4.1}
              fill={fills[k]}
              opacity={only && (k === 'fine' || k === 'missed') ? 0.15 : 1}
            />
          )
        })}
      </Stage>
      <Row>
        {(
          [
            ['hit', `${hit} have it, positive`],
            ['wrong', `${wrong} don’t, but positive`],
            ['missed', `${rare - hit} missed`],
          ] as const
        ).map(([k, t]) => (
          <span key={k} className="as-key">
            <i style={{ background: fills[k] }} />
            {t}
          </span>
        ))}
      </Row>
      <Say>
        Of {plural(hit + wrong, 'person', 'people')} with a positive result, {hit} really{' '}
        {hit === 1 ? 'has' : 'have'} it. That’s <b>{Math.round(s.chance)}%</b>.
      </Say>
      <Options
        set={set}
        items={[
          ['rare', <Slide label="Have it, of 1,000" value={rare} min={1} max={500} set={some} />],
          [
            'catches',
            <Slide label="Test finds it" value={hits} min={50} max={100} show={hits + '%'} set={good} />,
          ],
          [
            'alarms',
            <Slide label="False alarms" value={alarms} max={30} show={alarms + '%'} set={bad} />,
          ],
          [
            'tests',
            <Row>
              <Count label="Positive tests in a row" value={tests} max={4} set={again} />
            </Row>,
          ],
          [
            'only',
            <Row>
              <Toggle on={only} set={zoom}>
                Only show the positive ones
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

const titles: Record<NetName, string> = {
  lawn: 'Why is the lawn wet?',
  alarm: 'The alarm goes off',
  car: 'The car won’t start',
}
export function Belief({ set }: { set: Sims['belief'] }) {
  const [name, open] = useState<NetName>(set.net ?? 'lawn'),
    net = nets[name] as Node[]
  const parse = (text = '', list = net) =>
    list.map((n) =>
      text.split(' ').includes(n.key) ? true : text.split(' ').includes('!' + n.key) ? false : undefined,
    )
  const [seen, note] = useState<(boolean | undefined)[]>(() => parse(set.seen)),
    [forced, push] = useState<boolean[]>([]),
    [tool, hold] = useState<'see' | 'do'>('see'),
    [n, more] = useState(set.samples ?? 0)
  const real = useMemo(() => exact(net, seen, forced), [net, seen, forced]),
    drawn = useMemo(() => (n ? draw(net, seen, n, 3) : undefined), [net, seen, n])
  const p = drawn ? drawn.share : real,
    off = drawn ? Math.max(...drawn.share.map((s, i) => Math.abs(s - real[i]))) * 100 : 0
  const any = seen.some((s) => s !== undefined)
  const clear = () => (note(net.map(() => undefined)), push([]))
  const tap = (i: number) => {
    const next = seen[i] === undefined ? true : seen[i] ? false : undefined
    note(net.map((_, k) => (k === i ? next : seen[k])))
    push(net.map((_, k) => (k === i ? tool === 'do' && next !== undefined : !!forced[k])))
  }
  const list = net.map((x, i) => [x.key, Math.round(100 * real[i])] as const)
  return (
    <>
      <Goal
        now={{
          ...Object.fromEntries(list),
          seen: seen.filter((s) => s !== undefined).length,
          forced: forced.filter(Boolean).length,
          samples: n,
          kept: drawn?.kept ?? NaN,
          off: Math.round(off),
        }}
      />
      <Stage w={380} h={222} live label={titles[name] + ' Choose a circle to say yes, no or unknown.'}>
        <defs>
          <marker
            id="as-tip"
            viewBox="0 0 10 10"
            refX={8}
            refY={5}
            markerWidth={5}
            markerHeight={5}
            orient="auto"
          >
            <path d="M0 0L10 5L0 10Z" fill="var(--soft)" />
          </marker>
        </defs>
        {net.flatMap((b, i) =>
          b.up.map((u) => {
            const a = net[u],
              dx = b.x - a.x,
              dy = b.y - a.y,
              l = Math.hypot(dx, dy)
            const sx = 52 * Math.min(1, Math.abs((dx / l) * 1.3)) + 12
            return (
              <path
                key={u + '-' + i}
                d={`M${a.x + (dx / l) * sx} ${a.y + (dy / l) * 24}L${b.x - (dx / l) * sx} ${b.y - (dy / l) * 30}`}
                className={'as-wire' + (forced[i] ? ' sim-axis dash' : '')}
                markerEnd="url(#as-tip)"
              />
            )
          }),
        )}
        {net.map((x, i) => (
          <Hit
            key={x.key}
            at={`translate(${x.x} ${x.y})`}
            label={`${x.name}: ${seen[i] === undefined ? Math.round(100 * p[i]) + '%' : seen[i] ? 'yes' : 'no'}${forced[i] ? ', set by hand' : ''}`}
            run={() => tap(i)}
          >
            <rect
              x={-60}
              y={-21}
              width={120}
              height={42}
              rx={10}
              className="sim-dot"
              strokeWidth={seen[i] === undefined ? 2 : 4}
              fill="#fff"
            />
            <rect
              x={-58.5}
              y={6}
              width={117 * p[i]}
              height={13}
              rx={6}
              fill={seen[i] === undefined ? '#9fc3ff' : seen[i] ? '#7fe5b4' : '#ffa593'}
            />
            <text y={-5} textAnchor="middle" className="on small">
              {x.name}
            </text>
            <text y={17} textAnchor="middle" className="on small">
              {seen[i] === undefined
                ? (p[i] < 0.0995 && p[i] > 0 ? (100 * p[i]).toFixed(1) : Math.round(100 * p[i])) + '%'
                : (forced[i] ? 'set to ' : '') + (seen[i] ? 'yes' : 'no')}
            </text>
          </Hit>
        ))}
      </Stage>
      <Say>
        {drawn
          ? drawn.kept
            ? `${plural(drawn.kept, 'drawn world fits', 'drawn worlds fit')} what you saw, out of ${n.toLocaleString('en-US')}. The biggest error is ${Math.round(off)} points.`
            : 'None of the drawn worlds fits what you saw, so there’s nothing to count.'
          : any
            ? 'Every percentage already takes into account what you know.'
            : 'Tap a box to say yes, tap again for no, and once more to leave it open.'}
      </Say>
      <Options
        set={set}
        items={[
          [
            'tool',
            <Pick
              label="Tapping a box means"
              options={[
                ['see', 'I saw it'],
                ['do', 'I did it myself'],
              ]}
              value={tool}
              set={hold}
            />,
          ],
          [
            'samples',
            <Pick
              label="Work it out"
              options={[
                [0, 'Exactly'],
                [50, '50 samples'],
                [1000, '1,000'],
                [20000, '20,000'],
              ]}
              value={n}
              set={more}
            />,
          ],
          [
            'net',
            <Pick
              label="Situation"
              options={(Object.keys(nets) as NetName[]).map((k) => [k, titles[k]] as const)}
              value={name}
              set={(k) => (open(k), note(nets[k].map(() => undefined)), push([]))}
            />,
          ],
        ]}
      />
      <Row>
        <Reset off={!any} run={clear} name="Forget everything" />
      </Row>
    </>
  )
}

export function Locate({ set }: { set: Sims['locate'] }) {
  const [good, trust] = useState(set.good ?? 90),
    [slip, wet] = useState(set.slip ?? 0),
    [l, put] = useState(() => lost(set.at ?? 5)),
    [seen, show] = useState(set.show ?? false)
  const most = Math.max(...l.belief),
    guess = l.belief.indexOf(most)
  const wide = 400 / hall
  const again = () => put(lost(set.at ?? 5))
  return (
    <>
      <Goal
        now={{
          sure: Math.round(100 * most),
          right: +(guess === l.at),
          looks: l.looks,
          steps: l.steps,
          slip,
          good,
          found: +(most >= 0.9 && guess === l.at),
        }}
      />
      <Stage
        h={186}
        label={`A round hallway with ${hall} places. The robot is ${Math.round(100 * most)}% sure of place ${guess + 1}.`}
      >
        {range(hall).map((i) => (
          <g key={i} transform={`translate(${i * wide} 0)`}>
            <rect
              x={2}
              y={104 - 92 * l.belief[i]}
              width={wide - 4}
              height={Math.max(2, 92 * l.belief[i])}
              rx={3}
              fill={i === guess ? '#ffcf4a' : '#9fc3ff'}
              className="as-edge thin"
            />
            {l.belief[i] > 0.095 && (
              <text x={wide / 2} y={98 - 92 * l.belief[i]} textAnchor="middle" className="small">
                {Math.round(100 * l.belief[i])}
              </text>
            )}
            <rect x={0} y={108} width={wide} height={60} fill="var(--shade)" />
            {doors.includes(i) && (
              <>
                <rect
                  x={3.5}
                  y={116}
                  width={wide - 7}
                  height={52}
                  rx={3}
                  fill="#c98a5a"
                  className="as-edge"
                />
                <circle cx={wide - 8} cy={144} r={1.8} fill="#15171b" />
              </>
            )}
            <text x={wide / 2} y={182} textAnchor="middle" className="small">
              {i + 1}
            </text>
          </g>
        ))}
        {seen && <RobotFace x={(l.at + 0.5) * wide} y={150} r={11} />}
      </Stage>
      <Say>
        {l.saw !== undefined
          ? `It sees ${l.saw ? 'a door' : 'a bare wall'}. Now it’s ${Math.round(100 * most)}% sure of place ${guess + 1}.`
          : l.steps
            ? slip
              ? 'It moved, and the floor was slippery. The bars moved along and got blurry.'
              : 'It moved one place to the right, and all bars moved along.'
            : 'It has a map with five doors, and no idea where it is.'}
      </Say>
      <Row>
        <Do main run={() => put(look(l, good / 100))}>
          <Eye />
          Look
        </Do>
        <Do run={() => put(step(l, slip / 100))}>
          <ArrowRight />
          Move
        </Do>
        <Reset off={!l.looks && !l.steps} run={again} />
        <Toggle on={seen} set={show}>
          Show the robot
        </Toggle>
      </Row>
      <Options
        set={set}
        items={[
          [
            'good',
            <Slide
              label="Its eyes are right"
              value={good}
              min={50}
              max={100}
              step={5}
              show={good + '%'}
              set={(g) => (trust(g), again())}
            />,
          ],
          [
            'slip',
            <Slide
              label="Steps that go wrong"
              value={slip}
              max={60}
              step={5}
              show={slip + '%'}
              set={(s) => (wet(s), again())}
            />,
          ],
        ]}
      />
    </>
  )
}

export function SwarmSim({ set }: { set: Sims['swarm'] }) {
  const [n, many] = useState(set.dots ?? 300),
    [lights, lit] = useState(set.lights ?? 3),
    [shake, noise] = useState(set.shake ?? 8),
    [fresh, let_] = useState(set.fresh ?? false),
    [s, put] = useState(() => swarm(set.dots ?? 300))
  const m = useMemo(() => middle(s), [s])
  const [on, turn] = useClock(() => {
    if (s.steps >= 300) return false
    put(wander(s, lights, shake, fresh))
  }, 200)
  const again = (k = n) => (put(swarm(k)), turn(false))
  const found = m.off < 25 && m.share >= 50
  return (
    <>
      <Goal
        now={{
          off: s.steps ? m.off : NaN,
          share: m.share,
          steps: s.steps,
          dots: n,
          lights,
          moved: +s.moved,
          found: +(s.steps > 0 && found),
        }}
      />
      <Stage
        w={room.w}
        h={room.h}
        label={`A robot among ${n} dots. The densest group is ${m.off} away from it.`}
      >
        <defs>
          <clipPath id="as-room">
            <rect width={room.w} height={room.h} rx={10} />
          </clipPath>
        </defs>
        <rect width={room.w} height={room.h} rx={10} fill="var(--shade)" className="as-edge" />
        <g clipPath="url(#as-room)">
          {beacons.slice(0, lights).map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={Math.hypot(s.me[0] - x, s.me[1] - y)} className="sim-axis dash" />
              <circle cx={x} cy={y} r={8} className="sim-dot" fill="#cbb5ff" />
            </g>
          ))}
          {s.dots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2.6} fill="#2f6fd0" opacity={0.6} />
          ))}
          <RobotFace x={s.me[0]} y={s.me[1]} r={11} />
          <circle cx={m.x} cy={m.y} r={17} fill="none" stroke="#e4572e" strokeWidth={3} />
        </g>
      </Stage>
      <Say>
        {!s.steps
          ? `${n} dots, and each of them is a guess: maybe the robot is here.`
          : found
            ? `The guesses agree. The densest group is ${plural(m.off, 'unit')} from the robot.`
            : m.share > 80
              ? `The guesses agree with each other, but they’re ${m.off} units off.`
              : `The guesses are spread out. The densest group holds ${m.share}% of them.`}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={() => put(wander(s, lights, shake, fresh))}
        reset={() => again()}
        fresh={!s.steps}
        play="Drive"
      />
      <Row>
        <Do off={!s.steps} run={() => put(carry(s))}>
          <Hand />
          Carry the robot somewhere else
        </Do>
      </Row>
      <Options
        set={set}
        items={[
          [
            'dots',
            <Pick
              label="Guesses"
              options={[
                [30, '30'],
                [100, '100'],
                [300, '300'],
              ]}
              value={n}
              set={(k) => (many(k), again(k))}
            />,
          ],
          [
            'lights',
            <Row>
              <Count label="Beacons" value={lights} max={3} set={(k) => (lit(k), again())} />
            </Row>,
          ],
          [
            'fresh',
            <Row>
              <Toggle on={fresh} set={let_}>
                Always keep a few random guesses
              </Toggle>
            </Row>,
          ],
          [
            'shake',
            <Slide label="How much the distances shake" value={shake} max={40} step={2} set={noise} />,
          ],
        ]}
      />
    </>
  )
}

export function Track({ set }: { set: Sims['track'] }) {
  const [noise, shake] = useState(set.noise ?? 8),
    [trust, hold] = useState(set.trust ?? 100),
    [auto, own] = useState(set.auto ?? false),
    [gap, dig] = useState(set.tunnel ?? false),
    [seed, reseed] = useState(4)
  const seen = useMemo(
    () => measured(noise, seed).map((z, t) => (gap && t >= tunnel[0] && t < tunnel[1] ? undefined : z)),
    [noise, seed, gap],
  )
  const est = useMemo(
    () => follow(seen, noise, auto ? undefined : trust / 100),
    [seen, noise, auto, trust],
  )
  const x = (t: number) => 4 + (392 * t) / (ticks - 1),
    y = (m: number) => 206 - m * 2
  const bad = error(est.map((e) => e.x)),
    raw = error(seen)
  const line = (v: number[]) => 'M' + v.map((m, t) => `${x(t)} ${y(m)}`).join('L')
  const band =
    auto &&
    line(est.map((e) => e.x + 2 * e.spread)) +
      'L' +
      est
        .map((e, t) => `${x(t)} ${y(e.x - 2 * e.spread)}`)
        .reverse()
        .join('L') +
      'Z'
  return (
    <>
      <Goal
        now={{
          error: +bad.toFixed(1),
          raw: +raw.toFixed(1),
          gain: Math.round(100 * (1 - bad / raw)),
          trust,
          auto: +auto,
          tunnel: +gap,
          noise,
        }}
      />
      <Stage
        h={212}
        label={`The position of a car over ${ticks} seconds: the truth, what was measured, and the estimate.`}
      >
        <defs>
          <clipPath id="as-frame">
            <rect width={400} height={212} />
          </clipPath>
        </defs>
        <g clipPath="url(#as-frame)">
          {gap && (
            <>
              <rect
                x={x(tunnel[0])}
                width={x(tunnel[1] - 1) - x(tunnel[0])}
                height={212}
                fill="var(--shade)"
              />
              <text x={x(35)} y={16} textAnchor="middle" className="small">
                Tunnel
              </text>
            </>
          )}
          {band && <path d={band} fill="#ffcf4a" opacity={0.35} />}
          <path d={line(road)} className="as-true" />
          {seen.map(
            (z, t) => z !== undefined && <circle key={t} cx={x(t)} cy={y(z)} r={3} fill="#2f6fd0" />,
          )}
          <path d={line(est.map((e) => e.x))} className="sim-line" />
        </g>
      </Stage>
      <Row>
        <span className="as-key">
          <i style={{ background: 'var(--soft)', opacity: 0.5 }} />
          Real way
        </span>
        <span className="as-key">
          <i style={{ background: '#2f6fd0' }} />
          Measured
        </span>
        <span className="as-key">
          <i style={{ background: '#e4572e' }} />
          Estimate
        </span>
      </Row>
      <Say>
        The estimate is off by {bad.toFixed(1)} m on average. The sensor alone is off by {raw.toFixed(1)}{' '}
        m.
        {auto && ' The yellow band shows how sure it is.'}
      </Say>
      <Options
        set={set}
        items={[
          [
            'trust',
            <Slide
              label="Trust in the sensor"
              value={trust}
              min={5}
              max={100}
              step={5}
              show={auto ? 'auto' : trust + '%'}
              off={auto}
              set={hold}
            />,
          ],
          [
            'auto',
            <Row>
              <Toggle on={auto} set={own}>
                Let the filter decide
              </Toggle>
            </Row>,
          ],
          [
            'noise',
            <Slide
              label="The sensor shakes by"
              value={noise}
              max={16}
              show={noise + ' m'}
              set={shake}
            />,
          ],
          [
            'tunnel',
            <Row>
              <Toggle on={gap} set={dig}>
                Drive through a tunnel
              </Toggle>
              <Do run={() => reseed(seed + 1)}>Measure again</Do>
            </Row>,
          ],
        ]}
      />
    </>
  )
}
