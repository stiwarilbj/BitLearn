import { useState } from 'react'
import { Goal, Pick, plural, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, flip, Grid, Head, Picks, Plot, short } from './Rig'
import type { Sims } from './model'
import * as m from './targets'

const long = (min: number) =>
  min < 1
    ? Math.round(min * 60) + ' s'
    : min < 100
      ? min.toFixed(min < 10 ? 1 : 0) + ' min'
      : min < 60 * 72
        ? (min / 60).toFixed(1) + ' h'
        : (min / 1440).toFixed(1) + ' days'

// ——— What does “up” mean?
export function IsupSim({ set: _ }: { set: Sims['isup'] }) {
  const [probe, ask] = useState<m.Probe>('ping'),
    [count, by] = useState<'hours' | 'visits'>('hours'),
    [at, look] = useState(10),
    now = m.report(probe, count),
    most = Math.max(...m.day.map((d) => d.visits)),
    x = (h: number) => 14 + h * 15.6,
    d = m.day[at]
  return (
    <>
      <Goal now={{ gap: now.gap }} />
      <Pick
        label="What does your robot check?"
        options={[
          ['ping', 'Does the server answer?'],
          ['page', 'Does a page come back?'],
          ['fast', 'Within a second?'],
          ['buy', 'Can it buy a ticket?'],
        ]}
        value={probe}
        set={ask}
      />
      <Pick
        label="Count"
        options={[
          ['hours', 'Good hours'],
          ['visits', 'Good visits'],
        ]}
        value={count}
        set={by}
      />
      <Stage
        h={150}
        label={`The report says ${now.says.toFixed(1)} percent. Customers got ${now.truth.toFixed(1)} percent.`}
      >
        {m.day.map((h, i) => {
          const tall = Math.max(3, (h.visits / most) * 86)
          return (
            <g key={i} onClick={() => look(i)}>
              <rect x={x(i)} y={98 - tall} width={12.6} height={tall} rx={2} fill="#ff8f77" />
              <rect
                x={x(i)}
                y={98 - tall * h.buy}
                width={12.6}
                height={tall * h.buy}
                rx={2}
                fill="#7fe3ae"
              />
              <rect
                x={x(i)}
                y={106}
                width={12.6}
                height={11}
                rx={2}
                fill={h[probe] === 1 ? '#1f9d63' : h[probe] === 0 ? '#e5484d' : '#ffcf4a'}
              />
              {i === at && (
                <rect
                  x={x(i) - 1.6}
                  y={8}
                  width={15.8}
                  height={112}
                  rx={4}
                  fill="none"
                  stroke="#3f7de8"
                  strokeWidth={2}
                />
              )}
            </g>
          )
        })}
        <text className="rg-ink soft start" x={14} y={134}>
          midnight
        </text>
        <text className="rg-ink soft" x={x(12) + 6} y={134}>
          noon
        </text>
        <text className="rg-ink soft start" x={14} y={148}>
          bars: what customers got · squares: what your robot sees
        </text>
      </Stage>
      <Slide
        label="Look at"
        value={at}
        set={look}
        min={0}
        max={23}
        show={`${at % 12 || 12} ${at < 12 ? 'am' : 'pm'}`}
      />
      <Stats
        items={[
          ['Your report', now.says.toFixed(1) + '%'],
          ['What customers got', now.truth.toFixed(1) + '%'],
          ['Unhappy visits', n0(now.unhappy)],
        ]}
      />
      <Say>
        <b>
          {d.why
            ? `${d.why}. ${d[probe] === 1 ? 'Your robot sees nothing wrong.' : 'Your robot notices it.'}`
            : 'A quiet hour. Everything works.'}
        </b>{' '}
        {now.gap < 1
          ? 'Now your number is the one customers would give you.'
          : now.says > now.truth + 10
            ? 'Everything’s green, and 476 people are angry.'
            : ''}
      </Say>
    </>
  )
}

// ——— How many nines?
export function NinesSim({ set: _ }: { set: Sims['nines'] }) {
  const [aim, target] = useState(3),
    [fixed, fix] = useState<m.Hole[]>([]),
    now = m.yearWith(fixed),
    room = m.minutes(m.levels[aim])
  return (
    <>
      <Goal now={{ level: m.levels[aim], over: Math.max(0, now.down - room), days: now.days }} />
      <Pick
        label="Your target"
        options={m.levels.map((l, i) => [i, l + '%'] as const)}
        value={aim}
        set={target}
      />
      <Picks
        label="Last year’s holes. What will you close?"
        items={m.holes.map((h) => ({
          key: h.key,
          name: h.fix,
          say: `${h.name}: ${h.min} min`,
          cost: plural(h.days, 'day'),
        }))}
        on={fixed}
        flip={(k) => fix(flip(fixed, k))}
      />
      <Bars
        label="One year"
        rows={[
          { name: 'Allowed', part: Math.min(1, room / 800), say: long(room), hue: 'cool' },
          {
            name: 'Still down',
            part: Math.min(1, now.down / 800),
            say: long(now.down),
            hue: now.down > room ? 'bad' : 'good',
          },
        ]}
      />
      <Stats
        items={[
          ['You reach', now.percent >= 100 ? '100%' : now.percent.toFixed(3) + '%'],
          ['Allowed a month', long(room / 12)],
          ['Work', plural(now.days, 'day')],
        ]}
      />
      <Say>
        <b>
          {m.levels[aim] >= 99.999
            ? 'Five minutes in a whole year. Nobody who gets woken up can be that fast. Machines have to do it on their own.'
            : now.down <= room
              ? `You stay within ${m.levels[aim]} percent, with ${long(room - now.down)} to spare for whatever nobody thought of.`
              : `${long(now.down - room)} too much.`}
        </b>
      </Say>
    </>
  )
}

// ——— Chains and spares
export function ChainsSim({ set: _ }: { set: Sims['chains'] }) {
  const [spare, add] = useState<m.Link[]>([]),
    [loose, free] = useState(false),
    [apart, move] = useState(false),
    now = m.chain(spare, loose, apart)
  return (
    <>
      <Goal now={{ up: now.up, cost: now.cost }} />
      <Head>To buy a ticket, everything in this row has to work.</Head>
      <Stage h={168} label={`The whole chain works ${now.up.toFixed(2)} percent of the time.`}>
        <path d="M14 62H386" stroke="var(--ink)" strokeWidth={2.5} />
        {now.list.map((l, i) => {
          const x = 14 + i * 76
          return (
            <g key={l.key}>
              {(l.two ? [34, 72] : [52]).map((y, k) => (
                <g key={k}>
                  <rect
                    x={x}
                    y={y}
                    width={66}
                    height={30}
                    rx={7}
                    fill={
                      !l.counts
                        ? '#c9ced8'
                        : l.own > 0.9999
                          ? '#7fe3ae'
                          : l.own > 0.998
                            ? '#ffcf4a'
                            : '#ff8f77'
                    }
                    stroke="#15171b"
                    strokeWidth={2}
                  />
                  <text className="rg-ink dark" x={x + 33} y={y + 19}>
                    {(l.up * 100).toFixed(l.up > 0.9995 ? 2 : 1)}%
                  </text>
                </g>
              ))}
              {l.name.split(' ').map((w, k) => (
                <text key={k} className="rg-ink soft" x={x + 33} y={122 + k * 13}>
                  {w}
                </text>
              ))}
            </g>
          )
        })}
        <text className="rg-ink soft" x={200} y={160}>
          {apart ? 'the spares stand in another building' : 'everything stands in one building'}
        </text>
      </Stage>
      <Row>
        {m.links.map((l) => (
          <Toggle key={l.key} on={spare.includes(l.key)} set={() => add(flip(spare, l.key))}>
            Second {l.name.toLowerCase()} ({l.cost})
          </Toggle>
        ))}
      </Row>
      <Row>
        <Toggle on={loose} set={free}>
          Send the mail later, don’t wait for it
        </Toggle>
        <Toggle on={apart} set={move}>
          Put the spares in another building (2)
        </Toggle>
      </Row>
      <Stats
        items={[
          ['The whole chain', now.up.toFixed(2) + '%'],
          ['Down in a year', long(now.down * 60)],
          ['Cost in weeks', String(now.cost)],
        ]}
      />
      <Say>
        <b>
          {now.up < 98.5
            ? 'The weakest link is 99 percent, and the chain is worse than that. Each link takes a little away.'
            : !loose
              ? 'Does a purchase really have to fail because a mail can’t be sent?'
              : spare.length && !apart
                ? 'Two servers behind one power cable aren’t two servers when the cable is pulled.'
                : now.up > 99.95
                  ? 'Good parts, spares for the weak ones, and one link taken out entirely.'
                  : 'Taking a link out of the chain costs nothing, and helped more than most spares.'}
        </b>
      </Say>
    </>
  )
}

// ——— A budget for mistakes
export function MistakesSim({ set: _ }: { set: Sims['mistakes'] }) {
  const [size, pack] = useState(20),
    [back, undo] = useState(30),
    [stop, hold] = useState(false),
    now = m.month({ size, back, stop, goal: 99.9 })
  return (
    <>
      <Goal now={{ done: now.done, left: now.left }} />
      <Pick
        label="40 improvements this month. How many in one update?"
        options={[1, 2, 5, 10, 20].map((n) => [n, String(n)] as const)}
        value={size}
        set={pack}
      />
      <Pick
        label="Way back when something breaks"
        options={[60, 30, 10, 3].map((n) => [n, n + ' min'] as const)}
        value={back}
        set={undo}
      />
      <Row>
        <Toggle on={stop} set={hold}>
          Budget empty? Then no more updates this month
        </Toggle>
      </Row>
      <Plot
        label={`Minutes used up in 30 days: ${Math.round(now.budget - now.left)} of ${Math.round(now.budget)}`}
        rows={[
          {
            name: 'Minutes used up',
            hue: now.left < 0 ? 'bad' : 'good',
            at: now.line.map((l) => now.budget - l),
          },
        ]}
        limit={{ at: now.budget, say: '43 minutes allowed' }}
        top={Math.max(56, (now.budget - now.left) * 1.15)}
        from="the 1st"
        to="the 30th"
      />
      <Stats
        items={[
          ['Updates', String(now.events.length)],
          ['Went wrong', String(now.broken)],
          ['Improvements live', `${now.done} of 40`],
          ['Budget left', Math.round(now.left) + ' min'],
        ]}
      />
      <Say>
        <b>
          {now.left < 0
            ? stop
              ? `The budget ran out, so the rest has to wait. ${40 - now.done} improvements are late.`
              : 'The budget ran out, and you just kept going. Your customers have noticed.'
            : now.left > 25
              ? 'Forty improvements, and there’s still room for bad luck. Small steps, and a quick way back.'
              : 'It’s enough, just about.'}
        </b>
      </Say>
    </>
  )
}

// ——— When should the phone ring?
export function BurnrateSim({ set: _ }: { set: Sims['burnrate'] }) {
  const [hours, back] = useState(1 / 12),
    [speed, loud] = useState(1),
    [still, check] = useState(false),
    now = m.rings({ hours, speed, still }),
    x = (min: number) => 14 + (min / 4320) * 372,
    clock = (min: number) => (min < 1 ? 'at once' : 'after ' + long(min))
  return (
    <>
      <Goal now={{ missed: now.missed, noise: now.noise, after: now.after }} />
      <Pick
        label="Look back over"
        options={[
          [1 / 12, '5 minutes'],
          [1, '1 hour'],
          [6, '6 hours'],
          [72, '3 days'],
        ]}
        value={hours}
        set={back}
      />
      <Pick
        label="Ring when the budget burns"
        options={[1, 3, 6, 14.4].map(
          (s) => [s, s === 1 ? 'as planned' : s + ' times too fast'] as const,
        )}
        value={speed}
        set={loud}
      />
      <Row>
        <Toggle on={still} set={check}>
          And only if it’s still going on
        </Toggle>
      </Row>
      <Stage h={118} label="Three days with three troubles, and when the phone rings.">
        <path className="rg-axis" d="M14 58H388" />
        {now.list.map((t, i) => (
          <g key={t.name}>
            <rect
              x={x(t.from)}
              y={t.share === 1 ? 20 : 48}
              width={Math.max(4, x(t.from + t.long) - x(t.from))}
              height={t.share === 1 ? 38 : 10}
              fill={t.real ? '#ff8f77' : '#c3c9d3'}
              stroke="#15171b"
              strokeWidth={1.5}
            />
            {t.on >= 0 && (
              <rect
                x={x(t.from + t.on)}
                y={68}
                width={Math.max(
                  4,
                  Math.min(388, x(Math.max(t.from + t.long, t.from + t.on) + t.after)) -
                    x(t.from + t.on),
                )}
                height={10}
                rx={3}
                fill="#3f7de8"
              />
            )}
            <text className="rg-ink soft" x={[42, 96, 224][i]} y={i === 1 ? 12 : i ? 42 : 12}>
              {['3 am', 'noon', 'a slow leak'][i]}
            </text>
          </g>
        ))}
        <text className="rg-ink soft start" x={14} y={96}>
          blue: the phone is ringing
        </text>
        <text className="rg-ink soft" x={362} y={112}>
          three days
        </text>
      </Stage>
      <Grid
        label="The three troubles"
        head={['What happened', 'Budget it cost', 'The phone rings']}
        rows={now.list.map((t) => ({
          key: t.name,
          cells: [
            t.name,
            Math.round((100 * t.share * t.long) / 43.2) + '%',
            t.on < 0 ? 'never' : clock(t.on) + (t.after > 90 ? `, and ${long(t.after)} too long` : ''),
          ],
          hue:
            t.real === t.on >= 0
              ? t.after > 40
                ? ('warm' as const)
                : ('good' as const)
              : ('bad' as const),
        }))}
      />
      <Say>
        <b>
          {now.noise
            ? 'You were woken at 3 am for something that was over before you’d found your glasses.'
            : now.missed
              ? 'The slow leak went on for 25 hours, and ate a quarter of the budget. Nobody was told.'
              : now.after > 90
                ? 'You caught everything. But the phone keeps ringing long after it’s fixed.'
                : 'Nobody was woken for nothing, nothing was missed, and it goes quiet once it’s fixed.'}
        </b>
      </Say>
    </>
  )
}

// ——— The price of perfect
export function PerfectSim({ set: _ }: { set: Sims['perfect'] }) {
  const [pick, choose] = useState([5, 5, 5]),
    [who, look] = useState(1),
    money = (n: number) =>
      n >= 1e6
        ? '$' + (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + ' million'
        : '$' + n0(n < 1e4 ? Math.round(n / 100) * 100 : Math.round(n / 1000) * 1000),
    shop = m.shops[who],
    n = pick[who],
    sum = m.shops.reduce((t, s, i) => t + m.sumOf(pick[i], s.hour), 0),
    top = Math.max(m.priceOf(n), m.lossOf(n, shop.hour))
  return (
    <>
      <Goal now={{ sum }} />
      <Pick
        label="Who are you?"
        options={m.shops.map((s, i) => [i, s.name] as const)}
        value={who}
        set={look}
      />
      <Slide
        label="Your target"
        value={n}
        set={(v) => choose(pick.map((p, i) => (i === who ? v : p)))}
        min={1}
        max={5}
        show={['90%', '99%', '99.9%', '99.99%', '99.999%'][n - 1]}
      />
      <Bars
        label="A year"
        rows={[
          { name: 'Building it', part: m.priceOf(n) / top, say: money(m.priceOf(n)), hue: 'cool' },
          {
            name: 'Lost while down',
            part: m.lossOf(n, shop.hour) / top,
            say: money(m.lossOf(n, shop.hour)),
            hue: 'bad',
          },
        ]}
      />
      <Grid
        label="All three"
        head={['', 'An hour down costs', 'Target', 'Per year']}
        rows={m.shops.map((s, i) => ({
          key: s.key,
          cells: [
            s.name,
            '$' + n0(s.hour),
            ['90%', '99%', '99.9%', '99.99%', '99.999%'][pick[i] - 1],
            money(m.sumOf(pick[i], s.hour)),
          ],
          hue: i === who ? ('warm' as const) : ('dim' as const),
        }))}
      />
      <Stats items={[['All three together', money(sum)]]} />
      <Say>
        <b>
          {m.priceOf(n) > 8 * m.lossOf(n, shop.hour)
            ? 'You’re paying a lot for minutes that hardly cost anything. Take one nine away.'
            : m.lossOf(n, shop.hour) > 8 * m.priceOf(n)
              ? 'Being down costs far more than preventing it. One more nine pays off.'
              : 'Another nine would cost more than it saves. This is good enough.'}
        </b>
      </Say>
    </>
  )
}

// ——— A promise with a price
export function PromisesSim({ set: _ }: { set: Sims['promises'] }) {
  const [offer, promise] = useState(4),
    [refund, give] = useState(10),
    now = m.contract(offer, refund)
  return (
    <>
      <Goal now={{ year: now.year, broken: now.count }} />
      <Pick
        label="You promise the theaters, each month"
        options={m.offers.map((o, i) => [i, o.up + '%'] as const)}
        value={offer}
        set={promise}
      />
      <Pick
        label="If you break it, they get back"
        options={[10, 25, 100].map((r) => [r, r + '% of the month'] as const)}
        value={refund}
        set={give}
      />
      <Stage h={128} label={`The promise was broken in ${now.count} of 12 months.`}>
        <path
          d={`M12 ${28 + (100 - m.offers[offer].up) * 78}H388`}
          stroke="#3f7de8"
          strokeWidth={2.4}
          strokeDasharray="6 5"
        />
        {m.real.map((r, i) => {
          const y = 28 + (100 - r) * 78
          return (
            <g key={i}>
              <path
                d={`M${29 + i * 31} 22V${y}`}
                stroke={now.broken[i] ? '#ff8f77' : '#7fe3ae'}
                strokeWidth={14}
              />
              <circle
                cx={29 + i * 31}
                cy={y}
                r={7}
                fill={now.broken[i] ? '#e5484d' : '#1f9d63'}
                stroke="#15171b"
                strokeWidth={1.6}
              />
              <text className="rg-ink soft" x={29 + i * 31} y={124}>
                {'JFMAMJJASOND'[i]}
              </text>
            </g>
          )
        })}
        <text className="rg-ink soft start" x={12} y={14}>
          100%. The longer the bar, the longer you were down.
        </text>
      </Stage>
      <Stats
        items={[
          ['Broken months', String(now.count)],
          ['Monthly fee', '$' + n0(now.fee)],
          ['Paid back', '$' + n0(now.back)],
          ['A year', now.signed ? '$' + n0(now.year) : 'no contract'],
        ]}
      />
      <Say>
        <b>
          {!now.signed
            ? refund < 25
              ? 'Ten percent back? “That’s not a promise,” the theaters say, and don’t sign.'
              : 'Three days down in a year would be fine by your contract. Nobody signs that.'
            : now.count > 3
              ? `You’ll have to apologize in ${now.count} of 12 months. They’ll remember that longer than the money.`
              : now.count === 2
                ? 'A promise that’s worth something, and that you can nearly always keep.'
                : 'Safe. But they’d pay more for a stronger promise.'}
        </b>
      </Say>
    </>
  )
}

// ——— A target for the ticket shop
export function AgreeSim({ set: _ }: { set: Sims['agree'] }) {
  const [pick, set] = useState([2, 2, 2, 2]),
    now = m.plan(pick)
  return (
    <>
      <Goal now={{ lost: now.lost, weeks: now.weeks }} />
      {m.journeys.map((j, i) => (
        <Pick
          key={j.key}
          label={j.name}
          options={m.aims.map((a, k) => [k, `${a}% · ${plural(j.weeks[k], 'week')}`] as const)}
          value={pick[i]}
          set={(v) => set(pick.map((p, n) => (n === i ? v : p)))}
        />
      ))}
      <Bars
        label="What failures still cost in a year"
        rows={now.list.map((j) => ({
          name: j.name.replace(/ (for theaters|at the door)/, ''),
          part: Math.min(1, j.lost / 100000),
          say: '$' + short(j.lost),
          hue: j.lost > 40000 ? ('bad' as const) : ('good' as const),
        }))}
      />
      <Stats
        items={[
          ['Lost in a year', '$' + n0(now.lost)],
          ['Weeks of work', `${now.weeks} of 20`],
        ]}
      />
      <Say>
        <b>
          {now.weeks > 20
            ? pick[1] === 2
              ? 'Four nines for buying? The payment partner only reaches 99.95 percent, and you’re waiting for them.'
              : `That’s ${now.weeks} weeks of work, and you have 20.`
            : now.lost <= 55000
              ? 'The strictest target is the one at the theater door. A line of 800 people can’t come back later.'
              : 'Where does a failure hurt the most? Put your weeks there.'}
        </b>
      </Say>
    </>
  )
}
