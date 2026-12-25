import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import {
  Count,
  Do,
  Goal,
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
import { n0 } from './Gear'
import { Bars, Crowd, flip, Head, Log, Picks } from './Rig'
import type { Sims } from './model'
import * as m from './growth'

// ——— One program or thirty?
export function ServicesSim({ set: _ }: { set: Sims['services'] }) {
  const [group, set] = useState([0, 0, 0, 0, 0, 0, 0, 0]),
    [people, hire] = useState(20)
  const now = m.cutUp(group, people),
    at = (i: number) => {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2
      return [200 + Math.cos(a) * 128, 104 + Math.sin(a) * 80]
    }
  const next = (i: number) => {
    // The next color: any that’s in use, or one new one
    const used = new Set(group).size,
      top = Math.min(7, group.filter((g) => g === group[i]).length === 1 ? used - 1 : used)
    let g = group.map((x, k) => (k === i ? (x + 1) % (top + 1) : x))
    const names = [...new Set(g)].sort()
    g = g.map((x) => names.indexOf(x))
    set(g)
  }
  return (
    <>
      <Goal now={{ people, across: now.across, crowd: now.crowd, lonely: now.lonely }} />
      <Stage
        h={208}
        label={`${plural(now.services, 'program')}. Each click needs ${now.across} calls between them.`}
      >
        {m.calls.map(([a, b, n]) => {
          const [x1, y1] = at(a),
            [x2, y2] = at(b),
            out = group[a] !== group[b]
          return (
            <path
              key={a + '-' + b}
              d={`M${x1} ${y1}L${x2} ${y2}`}
              stroke={out ? '#e4572e' : 'var(--dim)'}
              strokeWidth={1 + n * 0.6}
              strokeDasharray={out ? '7 5' : undefined}
            />
          )
        })}
        {m.parts.map((p, i) => {
          const [x, y] = at(i)
          return (
            <g key={p}>
              <rect
                x={x - 36}
                y={y - 14}
                width={72}
                height={28}
                rx={9}
                fill={paint(group[i])}
                stroke="#15171b"
                strokeWidth={2}
              />
              <text className="rg-ink dark" x={x} y={y + 4.5}>
                {p}
              </text>
            </g>
          )
        })}
      </Stage>
      <Head>Tap a part to put it into another program</Head>
      <Row>
        {m.parts.map((p, i) => (
          <Do key={p} run={() => next(i)}>
            <i
              style={{
                background: paint(group[i]),
                width: 11,
                height: 11,
                borderRadius: 4,
                border: '1.5px solid #15171b',
                display: 'inline-block',
              }}
            />
            {p}
          </Do>
        ))}
        <Reset run={() => set(range(8).map(() => 0))} off={now.services === 1} />
      </Row>
      <Slide label="People in the company" value={people} set={hire} min={3} max={60} />
      <Stats
        items={[
          ['Programs', String(now.services)],
          ['Calls between them', `${now.across} per click`],
          ['Extra time', '+' + now.ms + ' ms'],
        ]}
      />
      <Say>
        <b>
          {now.crowd
            ? `${plural(now.crowd + 1, 'team')} share one program and wait for each other.`
            : now.lonely
              ? `${plural(now.lonely, 'program')} too many. Nobody has the time to look after all of them.`
              : now.across > 8
                ? 'The right number, but cut through the middle of where they talk the most.'
                : 'Each team has its own, and the thick lines stay inside.'}
        </b>
      </Say>
    </>
  )
}

// ——— Don’t wait for everyone
export function HedgeSim({ set: _ }: { set: Sims['hedge'] }) {
  const [helpers, ask] = useState(10),
    [hedge, set] = useState(0),
    [enough, need] = useState(100),
    [round, next] = useState(4)
  const now = m.ask(round, helpers, hedge, enough),
    all = m.many(helpers, hedge, enough),
    x = (ms: number) => 8 + (Math.min(900, ms) / 900) * 380,
    h = Math.min(11, 150 / helpers)
  return (
    <>
      <Goal now={{ helpers, enough, slow: all.slow, extra: all.extra }} />
      <Slide label="Helpers you ask" value={helpers} set={ask} min={1} max={60} />
      <Slide
        label="Ask a second one after"
        value={hedge}
        set={set}
        max={200}
        step={5}
        show={hedge ? hedge + ' ms' : 'never'}
      />
      <Slide label="Enough answers" value={enough} set={need} min={80} max={100} show={enough + '%'} />
      <Stage h={178} label={`This time, the page waited ${n0(now.wait)} milliseconds.`}>
        {now.times.map((t, i) => (
          <g key={i}>
            <rect
              className={
                'rg-shape ' + (t.done > now.wait + 0.01 ? 'dim' : t.done > 200 ? 'bad' : 'good')
              }
              strokeWidth={h > 7 ? 0.8 : 0}
              x={8}
              y={8 + i * h}
              width={Math.max(3, x(t.done) - 8)}
              height={Math.max(1.6, h - 1.6)}
              rx={1.5}
            />
            {t.twice && (
              <circle
                className="rg-shape warm"
                cx={x(hedge)}
                cy={8 + i * h + h / 2}
                r={3.4}
                strokeWidth={1.2}
              />
            )}
          </g>
        ))}
        <path className="rg-now" d={`M${x(now.wait)} 3V160`} />
        <path className="rg-axis" d="M8 160H392" />
        <text className="rg-ink soft start" x={8} y={174}>
          0
        </text>
        <text className="rg-ink soft" x={370} y={174}>
          900 ms
        </text>
      </Stage>
      <Row>
        <Do run={() => next(round + 1)}>
          <RefreshCw />
          Load the page again
        </Do>
      </Row>
      <Crowd
        label={`${n0(all.slow)} of 100 pages are slow`}
        groups={[
          ['bad', Math.round(all.slow), 'slow pages'],
          ['good', 100 - Math.round(all.slow), 'quick pages'],
        ]}
      />
      <Say>
        <b>
          Each helper is slow 3 times out of 100.{' '}
          {helpers === 1
            ? 'So is the page.'
            : `With ${plural(helpers, 'helper')}, it hits ${n0(all.slow)} of 100 pages.`}
        </b>{' '}
        {hedge
          ? `You send ${all.extra.toFixed(1)}% more questions.`
          : enough < 100
            ? 'The missing answers are simply left out.'
            : ''}
      </Say>
    </>
  )
}

// ——— A thousand customers, one house
export function NeighborsSim({ set: _ }: { set: Sims['neighbors'] }) {
  const [party, loud] = useState(40),
    [limit, set] = useState(3000),
    [rooms, build] = useState(1)
  const now = m.house(party, limit, rooms)
  return (
    <>
      <Goal now={{ party, sleepless: now.sleepless, used: now.used }} />
      <Slide
        label="The loud one wants"
        value={party}
        set={loud}
        min={40}
        max={3000}
        step={20}
        show={n0(party) + ' per second'}
      />
      <Slide
        label="Limit for each customer"
        value={limit}
        set={set}
        min={40}
        max={3000}
        step={20}
        show={limit >= 3000 ? 'none' : n0(limit) + ' per second'}
      />
      <Pick
        label="Machines"
        options={[
          [1, 'All on one'],
          [4, 'Split into 4'],
          [12, 'One for each'],
        ]}
        value={rooms}
        set={build}
      />
      <Stage h={156} label={`${now.sleepless} of 12 neighbors don’t get what they need.`}>
        <path className="rg-shape dim" d="M196 6L384 40H8Z" strokeLinejoin="round" />
        {now.guests.map((g, i) => (
          <g key={i}>
            <rect
              className={'rg-shape ' + (g.fine ? 'good' : 'bad')}
              x={16 + (i % 6) * 52}
              y={48 + Math.floor(i / 6) * 50}
              width={46}
              height={42}
              rx={7}
              strokeWidth={1.7}
            />
            <text className="rg-ink dark" x={39 + (i % 6) * 52} y={74 + Math.floor(i / 6) * 50}>
              {n0(g.got)}
            </text>
          </g>
        ))}
        <rect className="rg-shape violet" x={330} y={48} width={50} height={92} rx={7} />
        <text className="rg-ink dark" x={355} y={90}>
          loud
        </text>
        <text className="rg-ink dark" x={355} y={108}>
          {n0(now.loudGets)}
        </text>
      </Stage>
      <Stats
        items={[
          ['Neighbors who can’t sleep', `${now.sleepless} of 12`],
          ['The machines are busy', n0(now.used) + '%'],
        ]}
      />
      <Say>
        <b>
          {now.sleepless
            ? `${plural(now.sleepless, 'customer')} did nothing wrong, and it’s slow for ${now.sleepless === 1 ? 'that one' : 'all of them'}.`
            : 'Each one gets the 40 per second they need.'}
        </b>{' '}
        {rooms > 1 && now.sleepless
          ? 'The others live in another part of the house and hear nothing.'
          : !now.sleepless && now.used < 90
            ? 'But a good part of what you’re paying for is idle.'
            : ''}
      </Say>
    </>
  )
}

// ——— Closer to the people
export function CloserSim({ set: _ }: { set: Sims['closer'] }) {
  const [on, set] = useState<number[]>([0]),
    [chatty, talk] = useState(false)
  const home = on[0],
    now = m.near(on, home, chatty)
  const px = (i: number) => m.cities[i].x * 3.9 + 4,
    py = (i: number) => m.cities[i].y * 1.9 + 2
  const nearest = (i: number) => on.reduce((a, b) => (m.trip(i, b) < m.trip(i, a) ? b : a))
  return (
    <>
      <Goal now={{ mean: now.mean, worst: now.worst, cost: now.cost }} />
      <Stage
        h={172}
        label={`Servers in ${on.map((i) => m.cities[i].name).join(', ')}. An answer takes ${n0(now.mean)} milliseconds on average.`}
      >
        {m.cities.map((c, i) => {
          const to = nearest(i)
          return (
            to !== i && (
              <path
                key={c.name}
                d={`M${px(i)} ${py(i)}Q${(px(i) + px(to)) / 2} ${Math.min(py(i), py(to)) - 26} ${px(to)} ${py(to)}`}
                fill="none"
                stroke="var(--dim)"
                strokeWidth={1.8}
                strokeDasharray="5 5"
              />
            )
          )
        })}
        {m.cities.map((c, i) => (
          <g key={c.name}>
            <circle
              className={'rg-shape ' + (now.read[i] < 40 ? 'good' : now.read[i] < 130 ? 'warm' : 'bad')}
              cx={px(i)}
              cy={py(i)}
              r={7 + c.people / 4}
            />
            {on.includes(i) && (
              <rect
                className="rg-shape cool"
                x={px(i) - 5}
                y={py(i) - 5}
                width={10}
                height={10}
                rx={2.5}
                strokeWidth={1.6}
              />
            )}
            <text className="rg-ink" x={Math.min(344, px(i))} y={py(i) + 21 + c.people / 4}>
              {c.name} {n0(now.read[i])} ms
            </text>
          </g>
        ))}
      </Stage>
      <Head>Where do you put servers?</Head>
      <Row>
        {m.cities.map((c, i) => (
          <Toggle
            key={c.name}
            on={on.includes(i)}
            set={(yes) => set(yes ? [...on, i] : on.length > 1 ? on.filter((x) => x !== i) : on)}
          >
            {c.name}
          </Toggle>
        ))}
      </Row>
      <Row>
        <Toggle on={chatty} set={talk}>
          The page goes back and forth four times
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Reading, on average', n0(now.mean) + ' ms'],
          ['The farthest city', n0(now.worst) + ' ms'],
          [`Writing, always in ${m.cities[home].name}`, n0(now.meanWrite) + ' ms'],
        ]}
      />
      <Say>
        <b>
          {on.length === 1
            ? `Everybody travels to ${m.cities[home].name}.`
            : `${on.length} places to run, to pay for and to keep the same.`}
        </b>{' '}
        {chatty
          ? 'Each round trip counts, so four of them hurt four times as much.'
          : 'Bigger circles are more people. No faster server could make the lines shorter.'}
      </Say>
    </>
  )
}

// ——— What does a click cost?
export function BillSim({ set: _ }: { set: Sims['bill'] }) {
  const [clicks, count] = useState(40),
    [on, set] = useState<m.Post[]>([])
  const now = m.bill(clicks, on),
    most = 320
  return (
    <>
      <Goal now={{ clicks, month: now.month / 1000, fixes: on.length }} />
      <Slide
        label="Clicks per month"
        value={clicks}
        set={count}
        min={1}
        max={100}
        show={clicks + ' million'}
      />
      <Bars
        label="Dollars per million clicks"
        rows={m.posts.map((p) => {
          const c = on.includes(p.key) ? p.lean : p.full
          return {
            name: p.name,
            part: c / most,
            say: '$' + c,
            hue: on.includes(p.key) ? ('good' as const) : ('warm' as const),
          }
        })}
      />
      <Picks
        label="What do you fix?"
        items={m.posts.map((p) => ({ key: p.key, name: p.fix, say: p.say, cost: p.name }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Say>
        <b>
          ${n0(now.month)} a month. One click costs {(now.per * 100).toFixed(3)} cents.
        </b>{' '}
        {on.includes('logs') && on.includes('traffic')
          ? 'The two biggest ones weren’t even servers.'
          : 'Most people start with the servers. Look at the bars first.'}
      </Say>
    </>
  )
}

// ——— Less is faster
export function DietSim({ set: _ }: { set: Sims['diet'] }) {
  const [mbit, set] = useState(10),
    [on, cut] = useState<m.Piece[]>([])
  const now = m.weigh(on, mbit),
    all = m.weigh([], 10).kb
  let left = 8
  return (
    <>
      <Goal now={{ seconds: now.seconds, mbit, fixes: on.length }} />
      <Slide label="Connection" value={mbit} set={set} min={1} max={100} show={mbit + ' Mbit/s'} />
      <Stage h={82} label={`The page weighs ${n0(now.kb)} kilobytes.`}>
        <rect
          x={8}
          y={16}
          width={384}
          height={36}
          rx={8}
          fill="none"
          stroke="var(--dim)"
          strokeWidth={1.6}
          strokeDasharray="5 5"
        />
        {m.pieces.map((p, i) => {
          const kb = on.includes(p.key) ? p.slim : p.kb,
            w = (kb / all) * 384,
            x = left
          left += w
          return (
            <g key={p.key}>
              <rect
                x={x}
                y={16}
                width={w}
                height={36}
                fill={paint(i)}
                stroke="#15171b"
                strokeWidth={kb ? 1.7 : 0}
                rx={4}
              />
              {w > 44 && (
                <text className="rg-ink dark" x={x + w / 2} y={38.5} style={{ fontSize: 11 }}>
                  {p.name}
                </text>
              )}
            </g>
          )
        })}
        <text className="rg-ink soft start" x={8} y={72}>
          {n0(now.kb)} of {n0(all)} KB
        </text>
      </Stage>
      <Picks
        label="What do you slim down?"
        items={m.pieces.map((p) => ({
          key: p.key,
          name: `${p.name}: ${n0(p.kb)} → ${n0(p.slim)} KB`,
          say: p.say,
        }))}
        on={on}
        flip={(k) => cut(flip(on, k))}
      />
      <Say>
        <b>
          {now.seconds.toFixed(1)} seconds until the page is there, and ${n0(now.money)} per million
          visits.
        </b>{' '}
        {on.length ? 'You haven’t bought a single server for that.' : ''}
      </Say>
    </>
  )
}

// ——— From a garage to a stadium
export function GarageSim({ set: _ }: { set: Sims['garage'] }) {
  const [f, set] = useState(m.firm()),
    s = m.stages[f.stage],
    more = m.stages[f.stage + 1]
  return (
    <>
      <Goal now={{ stage: f.stage + 1, downs: f.downs, wasted: f.wasted }} />
      <Stage h={96} label={`${s.name} users. ${f.built.length} things have been built.`}>
        {m.stages.map((x, i) => {
          const r = 7 + i * 5
          return (
            <g key={x.name}>
              <circle
                className={'rg-shape ' + (i < f.stage ? 'good' : i === f.stage ? 'warm' : 'dim')}
                cx={32 + i * 66}
                cy={42}
                r={r}
              />
              <text className={'rg-ink' + (i === f.stage ? '' : ' soft')} x={32 + i * 66} y={90}>
                {x.name}
              </text>
            </g>
          )
        })}
      </Stage>
      <Stats
        items={[
          ['Users', s.name],
          ['Money', '$' + n0(f.cash) + 'k'],
          ['Breakdowns', String(f.downs)],
          ['Built too early', String(f.wasted)],
        ]}
      />
      <Picks
        label="What do you build now?"
        items={m.moves.map((x) => ({
          key: x.key,
          name: x.name,
          say: f.built.includes(x.key)
            ? 'Built.'
            : f.cash < x.cost
              ? 'You can’t afford it yet.'
              : 'You could.',
          cost: '$' + x.cost + 'k',
        }))}
        on={f.built}
        flip={(k) => set(m.build(f, k))}
      />
      <Row>
        <Do run={() => set(m.grow(f))} off={!more} main>
          {more ? `Grow to ${more.name} users` : 'You’ve filled the stadium'}
        </Do>
        <Reset run={() => set(m.firm())} off={!f.log.length} />
      </Row>
      <Log label="How it went" items={f.log.slice(-5)} />
      <Say>
        {f.stage === 5 ? (
          <b>
            {f.downs + f.wasted
              ? 'You made it, with a few scars. Can you do it without?'
              : 'Everything was ready just in time, and nothing too early.'}
          </b>
        ) : (
          'Think about the next size, and not about the one after it.'
        )}
      </Say>
    </>
  )
}
