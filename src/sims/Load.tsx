import { useState } from 'react'
import { Play } from 'lucide-react'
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
  useClock,
} from './kit'
import { n0 } from './Gear'
import { Bars, Crowd, flip, Picks, Plot, type Hue } from './Rig'
import type { Sims } from './model'
import * as m from './load'

const ms = (n: number) =>
  n === Infinity ? '∞' : n < 1000 ? n0(n) + ' ms' : (n / 1000).toFixed(1) + ' s'

// ——— The ceiling
export function CeilingSim({ set: _ }: { set: Sims['ceiling'] }) {
  const [load, push] = useState(60),
    [workers, hire] = useState(3)
  const top = m.top(workers),
    takes = m.wait(load, workers),
    busy = Math.min(1, load / top),
    line = Math.min(26, takes === Infinity ? 26 : Math.round(((takes - m.each) / 1000) * load))
  return (
    <>
      <Goal now={{ load, takes, workers }} />
      <Slide label="Visitors per second" value={load} set={push} min={10} max={400} step={10} />
      <Count label="Cooks in the kitchen" value={workers} set={hire} max={8} />
      <Plot
        label={`Waiting time for every load up to 400 per second. It shoots up near ${top}.`}
        rows={[
          {
            name: 'How long an answer takes',
            hue: 'cool',
            at: range(81).map((i) => Math.min(400, m.wait(i * 5, workers))),
          },
        ]}
        top={200}
        zones={top < 400 ? [{ from: top / 400, to: 1, hue: 'bad' }] : []}
        now={load / 400}
        unit="Milliseconds until the answer"
        from="0"
        to="400 visitors per second"
      />
      <Stage h={62} label={`${plural(workers, 'cook')}, and about ${line} orders waiting`}>
        {range(workers).map((i) => (
          <g key={i}>
            <rect
              className={'rg-shape ' + (i < busy * workers ? 'warm' : 'dim')}
              x={350 - i * 24}
              y={18}
              width={19}
              height={26}
              rx={6}
            />
          </g>
        ))}
        {range(line).map((i) => (
          <circle
            key={i}
            className="rg-shape bad"
            cx={350 - workers * 24 + 8 - i * 7.4}
            cy={31}
            r={5}
            strokeWidth={1.4}
          />
        ))}
        <text className="rg-ink soft" x="200" y="59">
          {line ? 'waiting' : 'nobody waits'}
        </text>
      </Stage>
      <Say>
        {takes === Infinity ? (
          <>
            <b>The line grows forever.</b> {n0(load)} come each second, and the kitchen can do {n0(top)}.
          </>
        ) : (
          <>
            <b>An answer takes {ms(takes)}.</b> The work itself is {m.each} ms, and the rest is waiting.
            The kitchen is {n0(busy * 100)}% busy.
          </>
        )}
      </Say>
    </>
  )
}

// ——— The narrowest place
export function NarrowSim({ set: _ }: { set: Sims['narrow'] }) {
  const [count, build] = useState([1, 1, 1, 1]),
    [cached, keep] = useState(false)
  const now = m.flow(count, cached),
    wide = (n: number) => 14 + (Math.min(n, 1600) / 1600) * 96,
    slot = 92
  const pipe = m.stations.map((_, i) => ({ x: 16 + i * slot, h: wide(now.room[i]) }))
  return (
    <>
      <Goal now={{ through: now.through, cost: now.cost }} />
      <Stage h={182} live label="A pipe with four parts. Tap one to widen it.">
        {pipe.map((p, i) => (
          <Hit
            key={i}
            label={`Widen ${m.stations[i].name}, now ${now.room[i]} per second`}
            run={() => count[i] < 6 && build(count.map((c, k) => (k === i ? c + 1 : c)))}
          >
            <rect
              className={'rg-shape ' + (i === now.tight ? 'bad' : 'cool')}
              x={p.x}
              y={74 - p.h / 2}
              width={slot - 6}
              height={p.h}
              rx={9}
            />
            <text className="rg-ink dark" x={p.x + 43} y={79}>
              {n0(now.room[i])}
            </text>
            <text className="rg-ink" x={p.x + 43} y={150}>
              {m.stations[i].name}
            </text>
            <text className="rg-ink soft" x={p.x + 43} y={167}>
              {plural(count[i], 'server')}
            </text>
          </Hit>
        ))}
        <path
          d={`M2 74H396`}
          stroke="#15171b"
          strokeWidth={2 + (now.through / 1600) * 22}
          opacity={0.18}
          strokeLinecap="round"
        />
      </Stage>
      <Row>
        <Toggle on={cached} set={keep}>
          Remember half of the answers ($80)
        </Toggle>
        <Reset
          run={() => {
            build([1, 1, 1, 1])
            keep(false)
          }}
          off={!cached && count.every((c) => c === 1)}
        />
      </Row>
      <Stats
        items={[
          ['Gets through', n0(now.through) + ' per second'],
          ['Narrowest place', m.stations[now.tight].name],
          ['Cost', '$' + n0(now.cost) + ' a month'],
        ]}
      />
      <Say>
        <b>{m.stations[now.tight].name} decides.</b> Everything else has room to spare, and none of it
        helps.
      </Say>
    </>
  )
}

// ——— How many are inside
export function InsideSim({ set: _ }: { set: Sims['inside'] }) {
  const [come, open] = useState(6),
    [stay, hold] = useState(8),
    [t, move] = useState(0)
  const all = m.inside(come, stay),
    here = all[t],
    most = Math.max(...all.slice(0, t + 1))
  const [on, turn] = useClock(() => {
    if (t >= 40) return false
    move(t + 1)
  }, 130)
  const change = (set: (n: number) => void) => (n: number) => {
    set(n)
    move(0)
    turn(false)
  }
  return (
    <>
      <Goal now={{ come, most, ran: t }} />
      <Slide label="Come in per minute" value={come} set={change(open)} min={1} max={15} />
      <Slide label="Minutes they stay" value={stay} set={change(hold)} min={1} max={15} />
      <Row>
        <Do main run={() => (t >= 40 ? (move(0), turn(true)) : turn(!on))}>
          <Play />
          {on ? 'Pause' : t >= 40 ? 'Once more' : 'Open the doors'}
        </Do>
      </Row>
      <Crowd
        label={`${here} people inside, and there are 48 seats`}
        wide={16}
        groups={[
          ['cool', Math.min(48, here)],
          ['bad', Math.min(96, Math.max(0, here - 48))],
          ['dim', Math.max(0, 48 - here)],
        ]}
      />
      <Plot
        label={`People inside over 40 minutes. After ${stay} minutes, it stays at ${come * stay}.`}
        rows={[
          {
            name: 'Inside',
            hue: here > 48 ? 'bad' : 'cool',
            at: all
              .map((n, i) => (i <= t ? n : NaN))
              .filter((n) => !Number.isNaN(n))
              .concat(range(40 - t).map(() => here))
              .map((n, i) => (i > t ? here : n)),
          },
        ]}
        limit={{ at: 48, say: '48 seats' }}
        top={Math.max(60, come * stay * 1.15)}
        now={t / 40}
        h={150}
        from="opens"
        to="40 minutes later"
      />
      <Say>
        <b>
          {plural(here, 'person', 'people')} inside after {plural(t, 'minute')}.
        </b>{' '}
        {t > stay
          ? `From now on, as many leave as come in. ${come} per minute × ${plural(stay, 'minute')} = ${come * stay}.`
          : t
            ? 'Nobody has left yet, so it keeps filling up.'
            : 'Open the doors and watch it fill.'}
      </Say>
    </>
  )
}

// ——— The slowest one percent
export function TailsSim({ set: _ }: { set: Sims['tails'] }) {
  const [slow, foul] = useState(1),
    [parts, ask] = useState(1),
    [look, turn] = useState<'mean' | 50 | 99>('mean')
  const all = m.answers(slow),
    mean = all.reduce((a, b) => a + b, 0) / all.length,
    says = look === 'mean' ? mean : m.percentile(all, look),
    pages = m.slowPages(slow, parts),
    bins = range(32).map((i) => all.filter((a) => Math.floor(a / 50) === i).length)
  return (
    <>
      <Goal now={{ parts, pages, slow }} />
      <Pick
        label="What’s on your dashboard?"
        options={[
          ['mean', 'The average'],
          [50, 'The middle one'],
          [99, 'The 99th of 100'],
        ]}
        value={look}
        set={turn}
      />
      <Stage
        h={150}
        label={`1,000 answers sorted by time. Most take under 100 ms, and ${slow}% take about a second.`}
      >
        {bins.map((n, i) => (
          <rect
            key={i}
            className={'rg-shape ' + (i > 12 ? 'bad' : 'cool')}
            strokeWidth={1.2}
            x={14 + i * 11.8}
            y={120 - (n ? 4 + Math.sqrt(n / 1000) * 96 : 0)}
            width={9.4}
            height={n ? 4 + Math.sqrt(n / 1000) * 96 : 0}
            rx={2}
          />
        ))}
        <path className="rg-axis" d="M10 121H394" />
        <path className="rg-now" d={`M${14 + (says / 50) * 11.8} 12V121`} />
        <text className="rg-ink" x={Math.max(46, Math.min(360, 14 + (says / 50) * 11.8))} y={141}>
          {ms(says)}
        </text>
        <text className="rg-ink soft" x={330} y={20}>
          1,000 answers
        </text>
      </Stage>
      <Slide
        label="Slow answers"
        value={slow}
        set={foul}
        min={0.1}
        max={5}
        step={0.1}
        show={slow.toFixed(1) + '%'}
      />
      <Slide label="Servers that one page asks" value={parts} set={ask} min={1} max={100} />
      <Crowd
        label={`${n0(pages)} of 100 pages are slow`}
        wide={25}
        groups={[
          ['bad', pages, 'slow pages'],
          ['good', 100 - Math.round(pages), 'fast pages'],
        ]}
      />
      <Say>
        <b>{pages < 10 ? pages.toFixed(1) : n0(pages)} of 100 visitors wait about a second.</b>{' '}
        {look === 'mean'
          ? `The dashboard says ${ms(says)}, and everything looks fine.`
          : look === 50
            ? `Half of the answers are faster than ${ms(says)}. That says nothing about the others.`
            : `One in a hundred answers takes longer than ${ms(says)}.`}
      </Say>
    </>
  )
}

// ——— What can’t be shared
export function HelpersSim({ set: _ }: { set: Sims['helpers'] }) {
  const [helpers, hire] = useState(4),
    [alone, bake] = useState(25),
    [chat, talk] = useState(false)
  const cost = chat ? 0.0025 : 0,
    f = (n: number) => m.faster(n, alone / 100, cost),
    now = f(helpers),
    part = (1 - alone / 100) / helpers,
    extra = cost * (helpers - 1),
    curve = range(32).map((i) => f(i + 1)),
    peak = curve.indexOf(Math.max(...curve)) + 1
  const rows = Math.min(helpers, 12),
    x = (n: number) => 14 + n * 372
  return (
    <>
      <Goal now={{ faster: now, helpers, chat: +chat }} />
      <Slide label="Cooks" value={helpers} set={hire} min={1} max={32} />
      <Slide
        label="Work that only one can do"
        value={alone}
        set={bake}
        max={60}
        step={1}
        show={alone + '%'}
      />
      <Row>
        <Toggle on={chat} set={talk}>
          The cooks have to agree with each other
        </Toggle>
      </Row>
      <Stage
        h={34 + rows * 9}
        label={`With ${helpers} cooks, dinner is ready ${now.toFixed(1)} times as fast.`}
      >
        <path
          className="rg-limit"
          d={`M${x(1)} 4V${20 + rows * 9}`}
          stroke="var(--dim)"
          strokeDasharray="4 4"
        />
        <rect
          className="rg-shape bad"
          x={x(0)}
          y={12}
          width={Math.max(0, x(alone / 100) - x(0))}
          height={8 + rows * 9 - 9}
          rx={4}
        />
        {range(rows).map((i) => (
          <rect
            key={i}
            fill={paint(i)}
            stroke="#15171b"
            strokeWidth={1.2}
            x={x(alone / 100)}
            y={12 + i * 9}
            width={Math.max(2, part * 372)}
            height={7}
            rx={2}
          />
        ))}
        {chat && helpers > 1 && (
          <rect
            className="rg-shape dim"
            x={x(alone / 100 + part)}
            y={12}
            width={Math.min(372 * (1 - alone / 100 - part), extra * 372)}
            height={8 + rows * 9 - 9}
            rx={4}
          />
        )}
        <text className="rg-ink soft start" x={x(0)} y={30 + rows * 9}>
          red: the only oven{chat ? ' · gray: talking' : ''}
        </text>
        <text className="rg-ink soft" x={x(1) - 40} y={30 + rows * 9}>
          alone: 100%
        </text>
      </Stage>
      <Plot
        label={`Speed for 1 to 32 cooks. It ends near ${(1 / Math.max(alone / 100, 0.001)).toFixed(1)}.`}
        rows={[
          { name: 'What you hope for', hue: 'dim', dash: true, at: range(32).map((i) => i + 1) },
          { name: 'What you get', hue: 'cool', at: curve },
        ]}
        top={Math.max(8, Math.min(32, now * 1.6))}
        now={(helpers - 1) / 31}
        unit="Times as fast as one cook"
        h={160}
        from="1 cook"
        to="32 cooks"
      />
      <Say>
        <b>
          {now.toFixed(1)} times as fast with {plural(helpers, 'cook')}.
        </b>{' '}
        {chat && helpers > peak
          ? `With ${peak}, it was faster. Now they mostly talk.`
          : alone
            ? `Even a thousand cooks would never get past ${(100 / alone).toFixed(1)}, because of the oven.`
            : 'Without the oven, each cook counts in full.'}
      </Say>
    </>
  )
}

// ——— Bigger or more
export function BiggerSim({ set: _ }: { set: Sims['bigger'] }) {
  const [size, pick] = useState(4),
    [count, add] = useState(1),
    [dead, kill] = useState<number[]>([])
  const broken = dead.filter((d) => d < count).length,
    now = m.fleet(size, count, broken),
    s = m.sizes[size],
    side = [22, 29, 38, 52, 72][size],
    per = Math.floor(390 / (side + 8)),
    rows = Math.ceil(count / per)
  return (
    <>
      <Goal now={{ worst: now.worst, cost: now.cost, broken }} />
      <Pick
        label="Size of a machine"
        options={m.sizes.map((x, i) => [i, x.name] as const)}
        value={size}
        set={(i) => {
          pick(i)
          kill([])
        }}
      />
      <Count
        label="How many of them"
        value={count}
        set={(n) => {
          add(n)
          kill([])
        }}
        max={14}
      />
      <Stage h={rows * (side + 8) + 16} live label="Your machines. Tap one to break it.">
        {range(count).map((i) => {
          const row = Math.floor(i / per),
            inRow = Math.min(per, count - row * per),
            x = 200 - (inRow * (side + 8)) / 2 + (i % per) * (side + 8) + 4,
            y = 8 + row * (side + 8),
            off = dead.includes(i)
          return (
            <Hit
              key={i}
              label={`Machine ${i + 1}${off ? ', broken' : ''}`}
              on={off}
              run={() => kill(flip(dead, i))}
            >
              <rect
                className={'rg-shape ' + (off ? 'bad' : 'violet')}
                x={x}
                y={y}
                width={side}
                height={side}
                rx={side / 5}
              />
              <path
                d={
                  off
                    ? `M${x + side * 0.3} ${y + side * 0.3}l${side * 0.4} ${side * 0.4}m0 ${-side * 0.4}l${-side * 0.4} ${side * 0.4}`
                    : `M${x + side * 0.25} ${y + side * 0.35}h${side * 0.5}M${x + side * 0.25} ${y + side * 0.62}h${side * 0.5}`
                }
                stroke="#15171b"
                strokeWidth={Math.max(2, side / 12)}
                strokeLinecap="round"
              />
            </Hit>
          )
        })}
      </Stage>
      <Bars
        label="What the machines can do"
        rows={[
          {
            name: 'Now',
            part: now.does / 8000,
            say: n0(now.does) + ' per second',
            hue: now.does >= m.wanted ? 'good' : 'bad',
            limit: m.wanted / 8000,
          },
          {
            name: 'With one broken',
            part: now.worst / 8000,
            say: n0(now.worst),
            hue: now.worst >= m.wanted ? 'good' : 'bad',
            limit: m.wanted / 8000,
          },
        ]}
      />
      <Say>
        <b>${n0(now.cost)} a month.</b> You need {n0(m.wanted)} requests per second, which is the black
        mark.{' '}
        {now.does === 0
          ? 'Now nothing works at all.'
          : count === 1
            ? 'If this one breaks, everything is gone.'
            : `One of them is ${n0(100 / count)}% of everything, so losing it ${count > 5 ? 'hardly hurts' : 'hurts'}.`}{' '}
        Per dollar, the {s.name.toLowerCase()} one does {n0(s.does / s.cost)}.
      </Say>
    </>
  )
}

// ——— A dress rehearsal
export function RehearsalSim({ set: _ }: { set: Sims['rehearsal'] }) {
  const [on, set] = useState<m.Honest[]>([]),
    now = m.rehearse(on),
    end = 2400
  return (
    <>
      <Goal now={{ gap: now.gap, hours: now.hours }} />
      <Picks
        label="What do you put into the test?"
        items={m.honest.map((h) => ({ ...h, cost: plural(h.hours, 'hour') }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Plot
        label={`The test promises ${n0(now.says)} visitors per second. In truth, it ends at ${m.truth}.`}
        rows={[
          {
            name: 'What your test says',
            hue: 'cool',
            dash: true,
            at: range(97).map((i) => m.feel(now.says, i * 25)),
          },
          {
            name: 'What visitors will feel',
            hue: 'bad',
            at: range(97).map((i) => m.feel(m.truth, i * 25)),
          },
        ]}
        top={900}
        unit="Milliseconds until the answer"
        from="0"
        to={n0(end) + ' visitors per second'}
      />
      <Stats
        items={[
          ['The test says', n0(now.says) + ' per second'],
          ['The truth', m.truth + ' per second'],
          ['Work', plural(now.hours, 'hour')],
        ]}
      />
      <Say>
        {now.gap < 1 ? (
          <b>Test and truth agree. Now you can plan with this number.</b>
        ) : (
          <>
            <b>The test promises {(now.says / m.truth).toFixed(1)} times too much.</b> Each shortcut
            makes the pretend visitors nicer than real ones.
          </>
        )}
      </Say>
    </>
  )
}

// ——— The night before the sale
export function SaleplanSim({ set: _ }: { set: Sims['saleplan'] }) {
  const [come, let_] = useState(8000),
    [pay, hold] = useState(10),
    [servers, rent] = useState(6)
  const now = m.plan(come, pay, servers),
    tone = (n: number, warn: number): Hue => (n > 100 ? 'bad' : n > warn ? 'warm' : 'good'),
    fine = now.busy <= 70 && now.pay <= 100
  return (
    <>
      <Goal now={{ busy: now.busy, pay: now.pay, minutes: now.minutes, servers }} />
      <Slide
        label="People let in per minute"
        value={come}
        set={let_}
        min={200}
        max={8000}
        step={100}
        show={n0(come)}
      />
      <Slide label="Minutes to pay" value={pay} set={hold} min={2} max={15} />
      <Slide label="Servers" value={servers} set={rent} min={2} max={60} />
      <Bars
        label="How full everything is"
        rows={[
          {
            name: 'Servers',
            part: now.busy / 200,
            say: now.busy > 999 ? '999% +' : n0(now.busy) + '%',
            hue: tone(now.busy, 70),
            limit: 0.35,
          },
          {
            name: 'Payment partner',
            part: now.pay / 200,
            say: n0(now.pay) + '%',
            hue: tone(now.pay, 100),
            limit: 0.5,
          },
        ]}
      />
      <Stats
        items={[
          ['In the shop at once', n0(now.crowd)],
          ['Clicks per second', n0(now.clicks)],
          ['Sold out after', n0(now.minutes) + ' min'],
          ['Servers for the day', '$' + n0(now.cost * 24)],
        ]}
      />
      <Say>
        {fine ? (
          <>
            <b>This will hold.</b> {n0(come)} per minute × {m.sale.look + pay} minutes = {n0(now.crowd)}{' '}
            people in the shop, and everybody else can see their place in line.
          </>
        ) : now.pay > 100 ? (
          <>
            <b>The payment partner gives in first.</b> It takes {m.sale.pay} payments a minute, and you
            send it {n0(come * m.sale.buy)}. More servers don’t change that.
          </>
        ) : (
          <>
            <b>{now.busy > 100 ? 'The servers can’t keep up.' : 'That’s too close to the limit.'}</b> Add
            servers, let in fewer people, or give them less time to pay.
          </>
        )}
      </Say>
    </>
  )
}
