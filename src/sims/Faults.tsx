import { useMemo, useState } from 'react'
import { Check, Shuffle, Undo2 } from 'lucide-react'
import {
  Count,
  Do,
  Goal,
  Hit,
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
} from './kit'
import { Cable, Cross, Device, n0, Share, Under, type Point } from './Gear'
import type { Sims } from './model'
import { reseed } from './goal'
import * as f from './faults'

// ——— Read what really happened
const flags = { start: 'hello', data: 'data', again: 'again', reset: 'no!' }
export function CaptureSim({ set: _ }: { set: Sims['capture'] }) {
  const [who, ask] = useState('all'),
    [port, narrow] = useState(0),
    [flag, only] = useState('all')
  const r = useMemo(() => f.sift({ who, port, flag }), [who, port, flag]),
    n = r.rows.length,
    shown = r.rows.slice(0, 9),
    // The whole story: a question without an answer, and the second try
    found = n <= 5 && r.gap >= 5
  return (
    <>
      <Goal now={{ shown: n, gap: r.gap, found: +found }} />
      <div className="nw-tape">
        <table>
          <caption>
            {n0(n)} of {n0(f.capture.length)} packets
          </caption>
          <thead>
            <tr>
              <th>Second</th>
              <th>From</th>
              <th>To</th>
              <th>Port</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((p, i) => (
              <tr key={i} className={p.flag + (n < 60 && i === r.at && r.gap > 1 ? ' late' : '')}>
                <td>{p.t.toFixed(3)}</td>
                <td>{p.from}</td>
                <td>{p.to}</td>
                <td>{p.port}</td>
                <td>
                  <b>{flags[p.flag]}</b> {p.say}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {n > 9 && <p>… and {n0(n - 9)} more</p>}
        {!n && <p>Nothing fits this filter.</p>}
      </div>
      <Say>
        {found ? (
          <>
            <b>There it is: {r.gap.toFixed(0)} seconds of nothing.</b> The first name server never
            answered. After five seconds, Ana’s computer asked the second one, and it took 12 ms.
          </>
        ) : n > 300 ? (
          <>
            <b>{n0(n)} packets are too many to read.</b> The answer is among them, but you’d never see
            it.
          </>
        ) : who !== 'Ana' ? (
          <>
            <b>{n0(n)} left, but they belong to everybody.</b> It’s Ana who’s complaining.
          </>
        ) : (
          <>
            <b>{n0(n)} left.</b> All of these worked fine. What does a computer do before it says hello
            to a shop?
          </>
        )}
      </Say>
      <Pick
        label="Whose packets?"
        options={[['all', 'Everybody’s'], ...f.people.slice(0, 4).map((p) => [p, p] as const)]}
        value={who}
        set={ask}
      />
      <Pick
        label="Which port?"
        options={[
          [0, 'All ports'],
          [53, '53 (names)'],
          [443, '443 (web)'],
          [445, '445 (files)'],
        ]}
        value={port}
        set={narrow}
      />
      <Pick
        label="What kind?"
        options={[
          ['all', 'All kinds'],
          ['start', 'Only the first word'],
          ['again', 'Only repeats'],
          ['reset', 'Only refusals'],
        ]}
        value={flag}
        set={only}
      />
      <Under>Ana says: “The shop took forever to open. After that, it was fast.”</Under>
    </>
  )
}

// ——— Cut the problem in half
const looks = [
  'laptop',
  'tower',
  'switch',
  'router',
  'cloud',
  'firewall',
  'balancer',
  'server',
  'database',
]
export function HalvingSim({ set: _ }: { set: Sims['halving'] }) {
  const [fault, hide] = useState(6),
    [tried, go] = useState<number[]>([])
  const s = f.left(fault, tried),
    done = s.places === 1,
    spot = (i: number): Point => (i < 5 ? [42 + i * 79, 46] : [358 - (i - 5) * 79, 142])
  return (
    <>
      <Goal now={{ found: +done, tests: tried.length }} />
      <Stage
        h={190}
        label={`${plural(s.places, 'place')} could still be broken after ${plural(tried.length, 'test')}.`}
      >
        {range(8).map((i) => (
          <Cable
            key={i}
            a={i === 4 ? [358, 84] : spot(i)}
            b={spot(i + 1)}
            wide={6}
            tone={i + 1 <= s.good ? 'good' : i >= s.bad ? 'idle' : done ? 'bad' : 'lit'}
          />
        ))}
        {f.chain.map((name, i) => {
          const was = tried.includes(i),
            ok = f.reach(fault, i)
          const node = (
            <>
              <Device
                at={spot(i)}
                kind={looks[i]}
                name={name}
                tone={
                  i === 0
                    ? 'hot'
                    : was
                      ? ok
                        ? 'good'
                        : 'bad'
                      : i <= s.good
                        ? 'good'
                        : i >= s.bad && s.bad < 8
                          ? 'idle'
                          : 'plain'
                }
              />
              {was && !ok && <Cross at={[spot(i)[0] + 15, spot(i)[1] - 15]} r={6} />}
            </>
          )
          return i ? (
            <Hit
              key={name}
              label={`Test ${name}`}
              off={was || done}
              on={was}
              run={() => go([...tried, i])}
            >
              {node}
            </Hit>
          ) : (
            <g key={name}>{node}</g>
          )
        })}
      </Stage>
      <Say>
        {done ? (
          <>
            <b>
              Found with {plural(tried.length, 'test')}: it’s between {f.chain[s.good]} and{' '}
              {f.chain[s.bad]}.
            </b>{' '}
            {tried.length <= 3
              ? 'With eight places, it can’t be done with fewer in general.'
              : 'Three would have been enough.'}
          </>
        ) : !tried.length ? (
          <>
            The page doesn’t open. The fault is on one of the eight yellow links. Tap a station to see if
            your laptop can reach it.
          </>
        ) : (
          <>
            <b>{plural(s.places, 'place')} left.</b>{' '}
            {f.reach(fault, tried.at(-1)!)
              ? `${f.chain[tried.at(-1)!]} answers, so everything before it is fine.`
              : `${f.chain[tried.at(-1)!]} doesn’t answer, so the fault lies before it.`}
          </>
        )}
      </Say>
      <Row>
        <Do
          run={() => {
            hide(1 + (reseed(fault * 7919) % 8))
            go([])
          }}
        >
          <Shuffle /> Another fault
        </Do>
        <Reset run={() => go([])} off={!tried.length} />
      </Row>
    </>
  )
}

// ——— How fast is it really?
export function SpeedtestSim({ set: _ }: { set: Sims['speedtest'] }) {
  const [t, change] = useState<f.Test>({
      line: 1000,
      air: true,
      far: true,
      streams: 1,
      seconds: 3,
      others: true,
    }),
    set = (p: Partial<f.Test>) => change({ ...t, ...p }),
    r = f.speed(t)
  const stations = [
    ['Server', r.limits.server],
    ['Distance', r.limits.window],
    ['Your line', r.limits.line],
    [t.air ? 'Wi-Fi' : 'Cable', Math.min(5000, r.limits.air)],
  ] as const
  const wide = (v: number) => Math.max(5, Math.min(92, Math.sqrt(v / 1000) * 74)),
    x = (i: number) => 30 + i * 88,
    tight = stations.reduce((a, b, i) => (b[1] < stations[a][1] ? i : a), 0)
  const why = {
    line: t.others
      ? 'Somebody else is using the line, and your test only gets what’s left.'
      : 'At last, the line itself is the limit. That’s what you wanted to measure.',
    air: 'You’ve measured your Wi-Fi. The line could do far more.',
    window: 'One connection over a long way can’t have more on the road. You’ve measured the distance.',
    server: 'The test server is the limit.',
    start: 'Most of the test was spent picking up speed. You’ve measured the start.',
  }[r.who]
  return (
    <>
      <Goal now={{ shown: r.shown, line: t.line }} />
      <Stage
        h={172}
        label={`The test shows ${n0(r.shown)} megabits per second. The narrowest place is: ${stations[tight][0]}.`}
      >
        {stations.map(([name, v], i) => (
          <g key={name}>
            <rect
              className="nw-pipe"
              x={x(i)}
              y={78 - wide(v) / 2}
              width="82"
              height={wide(v)}
              rx="6"
              style={{ fill: i === tight ? '#ff9478' : '#9ec1ff' }}
            />
            <text className="nw-ink" x={x(i) + 41} y="146">
              {name}
            </text>
            <text className="nw-ink soft" x={x(i) + 41} y="162">
              {n0(v)}
            </text>
          </g>
        ))}
        <path className="nw-trip good" d="M8 78H396" />
      </Stage>
      <div className="nw-gauge">
        <b>{n0(r.shown)}</b> <span>Mbit/s, says the test</span>
      </div>
      <Say>
        <b>{why}</b>
      </Say>
      <Slide
        label="Your contract"
        value={t.line}
        min={100}
        max={2000}
        step={100}
        set={(line) => set({ line })}
        show={n0(t.line) + ' Mbit/s'}
      />
      <Row>
        <Count
          label="Connections"
          value={t.streams}
          min={1}
          max={16}
          set={(streams) => set({ streams })}
        />
        <Count label="Seconds" value={t.seconds} min={1} max={15} set={(seconds) => set({ seconds })} />
      </Row>
      <Row>
        <Toggle on={t.air} set={(air) => set({ air })}>
          Over Wi-Fi
        </Toggle>
        <Toggle on={t.far} set={(far) => set({ far })}>
          Server on another continent
        </Toggle>
        <Toggle on={t.others} set={(others) => set({ others })}>
          Someone’s watching a film
        </Toggle>
      </Row>
    </>
  )
}

// ——— An average hides the spike
const sizes = [1000, 200, 50, 10, 5, 1]
export function BurstsSim({ set: _ }: { set: Sims['bursts'] }) {
  const [zoom, look] = useState(0),
    [even, spread] = useState(false),
    [seed, roll] = useState(1),
    [seen, keep] = useState(0)
  const t = useMemo(() => f.traffic(even, seed), [even, seed]),
    bars = f.look(t.load, sizes[zoom]),
    top = Math.max(...bars),
    y = (v: number) => 178 - Math.min(290, v) * 0.52,
    wide = 344 / bars.length
  return (
    <>
      <Goal now={{ seen: Math.max(seen, top), lost: t.lost }} />
      <Stage
        h={212}
        label={`Measured every ${sizes[zoom]} milliseconds, the highest bar is ${Math.round(top)}%.`}
      >
        {bars.map((v, i) => (
          <rect
            key={i}
            x={42 + i * wide}
            y={y(v)}
            width={Math.max(0.5, wide - (bars.length < 120 ? 1 : 0))}
            height={178 - y(v)}
            style={{ fill: v > 100 ? '#e4572e' : paint(1) }}
          />
        ))}
        <path className="nw-rule bad" d={`M42 ${y(100)}H386`} />
        <path className="nw-grid" d="M42 26V178H386" />
        {[0, 100, 200].map((v) => (
          <text key={v} className="nw-ink soft right" x="37" y={y(v) + 4}>
            {v}%
          </text>
        ))}
        <text className="nw-ink soft" x="214" y="200">
          the same second, each time →
        </text>
      </Stage>
      <Say>
        <b>
          {top > 100
            ? `For a few milliseconds, ${Math.round(top)}% wants to get in.`
            : `The highest bar shows ${Math.round(top)}%.`}{' '}
          {t.lost ? `${t.lost}% of all data is lost.` : 'Nothing is lost.'}
        </b>{' '}
        {t.lost
          ? top > 100
            ? 'The line is full for the blink of an eye, and idle the rest of the time.'
            : 'By this graph, that’s impossible.'
          : 'The same amount as before, only spread over more time.'}
      </Say>
      <Slide
        label="One bar for every"
        value={zoom}
        min={0}
        max={5}
        set={(z) => {
          look(z)
          keep(Math.max(seen, ...f.look(t.load, sizes[z])))
        }}
        show={sizes[zoom] === 1000 ? 'second' : sizes[zoom] + ' ms'}
      />
      <Row>
        <Toggle on={even} set={spread}>
          The senders spread their data out
        </Toggle>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Another second
        </Do>
      </Row>
    </>
  )
}

// ——— Change it without fear
export function ChangeSim({ set: _ }: { set: Sims['change'] }) {
  const [s, go] = useState(f.site),
    off = f.locked(s),
    done = f.finished(s),
    run = (d: f.Deed) => () => go(f.act(s, d))
  return (
    <>
      <Goal now={{ done: +done, drives: s.drives, down: s.down }} />
      <Stage h={118} label={off ? 'You can’t reach the router.' : 'You’re connected to the router.'}>
        <Cable
          a={[70, 50]}
          b={[330, 50]}
          wide={6}
          tone={off ? 'bad' : 'good'}
          say={off ? 'nothing gets through' : '120 km'}
        />
        <Device at={[56, 50]} kind="laptop" name="You" r={23} tone="hot" />
        <Device at={[344, 50]} kind="router" name="The branch" r={23} tone={off ? 'bad' : 'plain'} />
        {s.timer > 0 && (
          <text className="nw-ink" x="344" y="112">
            undo in {s.timer} min
          </text>
        )}
      </Stage>
      <div className={'nw-screen' + (off ? ' dead' : '')} aria-hidden>
        <p>rules in use: {s.rules === 'old' ? 'the old ones' : 'the new ones'}</p>
        {s.draft === 'bad' ? (
          <>
            <p>
              new 1: <b>drop anyone → anywhere</b>
            </p>
            <p>new 2: allow office → router, port 22</p>
          </>
        ) : (
          <>
            <p>
              new 1: <b>allow office → router, port 22</b>
            </p>
            <p>new 2: drop anyone → anywhere</p>
          </>
        )}
      </div>
      <Say>
        <b>{done ? 'Done. The new rules are running, and you’re still in.' : s.said}</b>
        {done && ` It took ${s.minutes} minutes, and the branch was offline for ${s.down}.`}
      </Say>
      <Stats
        items={[
          ['Minutes', n0(s.minutes)],
          ['Branch offline', n0(s.down) + ' min'],
        ]}
      />
      <Row>
        <Do run={run('timer')} off={off || !!s.timer || done}>
          <Undo2 /> Undo by itself in 10 minutes
        </Do>
        <Do run={run('read')} off={s.read || done}>
          Read the new rules once more
        </Do>
        <Do main run={run('load')} off={off || s.rules !== 'old' || done}>
          Switch to the new rules
        </Do>
      </Row>
      <Row>
        <Do run={run('check')} off={done}>
          Am I still in?
        </Do>
        <Do run={run('keep')} off={off || !s.timer || s.rules === 'old'}>
          <Check /> Keep it
        </Do>
        <Do run={run('wait')} off={done}>
          Wait 5 minutes
        </Do>
        <Do run={run('drive')} off={!off}>
          Drive there
        </Do>
      </Row>
      <Row>
        <Reset run={() => go(f.site())} off={!s.minutes} />
      </Row>
    </>
  )
}

// ——— Two of everything?
const ups = [99, 99.5, 99.9, 99.99]
const span = (h: number) =>
  h >= 1
    ? h.toFixed(h < 10 ? 1 : 0) + ' h'
    : h * 60 >= 1
      ? Math.round(h * 60) + ' min'
      : Math.round(h * 3600) + ' s'
export function SpareSim({ set: _ }: { set: Sims['spare'] }) {
  const [plan, draw] = useState<f.Plan>({ up: 99.5, count: 1, duct: true, power: true, auto: false }),
    [seed, roll] = useState(2),
    set = (p: Partial<f.Plan>) => draw({ ...plan, ...p }),
    o = f.outage(plan),
    d = useMemo(() => f.decade(plan, seed), [plan, seed]),
    x = (t: number) => 74 + t * 31
  return (
    <>
      <Goal now={{ hours: o.sum, count: plan.count, up: plan.up }} />
      <Stage
        h={64 + plan.count * 28}
        label={`Ten years with ${plural(plan.count, 'line')}. Outages: ${span(o.sum)} per year.`}
      >
        {d.lines.map((marks, i) => (
          <g key={i}>
            <text className="nw-ink soft right" x="68" y={26 + i * 28}>
              Line {i + 1}
            </text>
            <rect
              x={x(0)}
              y={12 + i * 28}
              width={x(10) - x(0)}
              height="19"
              rx="4"
              style={{ fill: '#7fe5b4' }}
            />
            {marks.map(([t, w], k) => (
              <rect
                key={k}
                x={x(t)}
                y={12 + i * 28}
                width={Math.max(1.6, w * 31)}
                height="19"
                style={{ fill: '#15171b' }}
              />
            ))}
          </g>
        ))}
        {d.both.map(([t], k) => (
          <rect
            key={k}
            x={x(t) - 2.5}
            y="7"
            width="5"
            height={plan.count * 28 + 2}
            rx="2"
            style={{ fill: '#e4572e' }}
          />
        ))}
        <text className="nw-ink soft" x={x(5)} y={28 + plan.count * 28 + 6}>
          ten years →
        </text>
      </Stage>
      <Say>
        <b>{span(o.sum)} offline per year.</b>{' '}
        {plan.count === 1
          ? 'With one line, each failure is an outage.'
          : o.duct + o.power > o.swap + o.alone
            ? 'Most of it comes from things that hit all lines at once, the red marks. Another line won’t help.'
            : o.swap > o.alone
              ? 'Most of it is the time until somebody has switched over.'
              : 'Now it takes real bad luck: both lines have to fail at the same moment.'}
      </Say>
      <Share
        label="Where the hours come from"
        parts={[
          ['All lines down by chance', o.alone],
          ['Excavator', o.duct],
          ['Power', o.power],
          ['Switching over', o.swap],
        ]}
        say={span}
      />
      <Row>
        <Count label="Lines" value={plan.count} min={1} max={3} set={(count) => set({ count })} />
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Another ten years
        </Do>
      </Row>
      <Slide
        label="Each line works"
        value={ups.indexOf(plan.up)}
        min={0}
        max={3}
        set={(i) => set({ up: ups[i] })}
        show={plan.up + '%'}
      />
      <Row>
        <Toggle on={plan.duct} set={(duct) => set({ duct })}>
          All in the same trench
        </Toggle>
        <Toggle on={plan.power} set={(power) => set({ power })}>
          All on the same socket
        </Toggle>
        <Toggle on={plan.auto} set={(auto) => set({ auto })}>
          Switches over by itself
        </Toggle>
      </Row>
    </>
  )
}

// ——— Too many guests at the door
export function FloodedSim({ set: _ }: { set: Sims['flooded'] }) {
  const [wave, meet] = useState(0),
    [guard, put] = useState<f.Guard>({ upstream: false, cookies: false, limit: 100 }),
    set = (p: Partial<f.Guard>) => put({ ...guard, ...p }),
    r = f.siege(wave, guard),
    worst = Math.min(...f.waves.map((_, i) => f.siege(i, guard).served)),
    places = [
      ['The line', r.line, '10 Gbit/s'],
      ['The guest list', r.table, '4,000 lines'],
      ['The server', r.server, '3,000 per second'],
    ] as const,
    first = places.findIndex(([, v]) => v < 0.95),
    limits = [1, 5, 20, 100]
  return (
    <>
      <Goal now={{ worst, served: r.served }} />
      <Pick
        label="Who’s coming?"
        options={f.waves.map((w, i) => [i, w.name] as const)}
        value={wave}
        set={meet}
      />
      <div
        className="nw-doors"
        role="img"
        aria-label={places.map(([n, v]) => `${n}: ${Math.round(v * 100)}% get through`).join('. ')}
      >
        {places.map(([name, v, room], i) => (
          <div key={name} className={v < 0.95 ? (i === first ? 'bad' : 'worse') : 'ok'}>
            <b>{name}</b>
            <small>{room}</small>
            <p>
              <i style={{ height: Math.max(3, v * 100) + '%' }} />
            </p>
            <span>{v < 0.005 ? 'under 1' : Math.round(v * 100)}% get through</span>
          </div>
        ))}
        <div className="end">
          <b>Real customers</b>
          <small>200 per second</small>
          <strong>{r.served < 1 ? 'under 1' : Math.round(r.served)}%</strong>
          <span>are served</span>
        </div>
      </div>
      <Say>
        {r.served >= 95 ? (
          <>
            <b>The shop is open, and hardly any customer notices a thing.</b> Now try the other two.
          </>
        ) : first === 0 ? (
          <>
            <b>The line itself is full.</b> Whatever you build behind it, the real customers don’t even
            get that far. It has to be stopped before it reaches you.
          </>
        ) : first === 1 ? (
          <>
            <b>The guest list is full of people who said hello and left.</b> Real customers find no free
            line.
          </>
        ) : first === 2 ? (
          <>
            <b>The server is busy with guests who only pretend.</b> Each one asks for something
            expensive, over and over.
          </>
        ) : (
          <>
            <b>Your own rule is too strict.</b> A whole school shares one address, and you’ve shut it
            out.
          </>
        )}
      </Say>
      <Slide
        label="Each address may ask"
        value={limits.indexOf(guard.limit)}
        min={0}
        max={3}
        set={(i) => set({ limit: limits[i] })}
        show={guard.limit === 100 ? 'as often as it likes' : guard.limit + ' times a second'}
      />
      <Row>
        <Toggle on={guard.cookies} set={(cookies) => set({ cookies })}>
          Write down only those who answer
        </Toggle>
        <Toggle on={guard.upstream} set={(upstream) => set({ upstream })}>
          The provider filters it far away
        </Toggle>
      </Row>
    </>
  )
}

// ——— Ten past three
export function NightSim({ set: _ }: { set: Sims['night'] }) {
  const [s, go] = useState(f.night),
    run = (d: f.Step) => () => go(f.next(s, d)),
    lit = s.fixed ? 'good' : 'bad'
  return (
    <>
      <Goal now={{ fixed: +s.fixed, minutes: s.minutes, told: s.told || 99 }} />
      <Stage h={146} label={s.fixed ? 'Everything is running again.' : 'The core routers are down.'}>
        <Cable a={[200, 34]} b={[60, 100]} tone={lit} wide={4} />
        <Cable a={[200, 34]} b={[154, 100]} tone={lit} wide={4} />
        <Cable a={[200, 34]} b={[248, 100]} tone={lit} wide={4} />
        {s.inside && <Cable a={[200, 34]} b={[342, 100]} tone="lit" wide={3} />}
        <Device at={[200, 34]} kind="router" r={23} tone={s.fixed ? 'good' : 'bad'} />
        <Device at={[60, 100]} kind="shop" name="Shop" tone={s.fixed ? 'plain' : 'idle'} />
        <Device at={[154, 100]} kind="phone" name="Phones" tone={s.fixed ? 'plain' : 'idle'} />
        <Device at={[248, 100]} kind="person" name="VPN" tone={s.fixed ? 'plain' : 'idle'} />
        <Device at={[342, 100]} kind="laptop" name="You" tone="hot" />
      </Stage>
      <ol className="nw-log">
        {s.log.map((l, i) => {
          const [time, ...rest] = l.split(' ')
          return (
            <li key={i}>
              <time>{time}</time> {rest.join(' ')}
            </li>
          )
        })}
      </ol>
      <Stats
        items={[
          ['Minutes since the call', String(s.minutes)],
          ['Others know', s.told ? `after ${s.told} min` : 'not yet'],
        ]}
      />
      <Row>
        <Do run={run('ask')} off={s.asked || s.fixed}>
          Look up who changed what
        </Do>
        <Do run={run('graphs')} off={s.seen || s.fixed}>
          Look at the graphs
        </Do>
        <Do run={run('tell')} off={!!s.told || s.fixed}>
          Tell everybody
        </Do>
      </Row>
      <Row>
        <Do run={run('restart')} off={s.fixed}>
          Restart the routers
        </Do>
        <Do run={run('side')} off={s.inside || s.fixed}>
          Use the side entrance
        </Do>
        <Do main run={run('undo')} off={s.fixed}>
          Undo the last change
        </Do>
      </Row>
      <Row>
        <Reset run={() => go(f.night())} off={!s.minutes} />
      </Row>
    </>
  )
}
