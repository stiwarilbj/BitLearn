import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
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
  Transport,
  useClock,
} from './kit'
import { Cable, Cross, Device, n0, type Point } from './Gear'
import { Bars, flip, Key, Mono, Picks, Plot } from './Rig'
import type { Sims } from './model'
import * as m from './sharing'

// ——— Any server will do
export function BasketSim({ set: _ }: { set: Sims['basket'] }) {
  const [shop, set] = useState(m.openShop('server'))
  const at = (i: number): Point => [80 + i * 120, 150],
    seen = m.seen(shop),
    killed = shop.dead.filter(Boolean).length,
    names = ['A', 'B', 'C']
  return (
    <>
      <Goal
        now={{
          seen: seen.length,
          put: shop.put,
          lost: shop.put - seen.length,
          killed,
          used: shop.used.filter(Boolean).length,
        }}
      />
      <Pick
        label="Where does the basket live?"
        options={[
          ['server', 'In the server’s memory'],
          ['store', 'In a shared store'],
          ['cookie', 'With the shopper'],
        ]}
        value={shop.keep}
        set={(k) => set(m.openShop(k))}
      />
      <Stage
        h={272}
        live
        label="A shopper, three servers, and where the basket is kept. Tap a server to break it."
      >
        {range(3).map((i) => (
          <Cable
            key={i}
            a={[200, 38]}
            b={at(i)}
            tone={shop.dead[i] ? 'bad' : shop.last === i ? 'hot' : 'idle'}
          />
        ))}
        {shop.keep === 'store' &&
          range(3).map((i) => (
            <Cable key={i} a={at(i)} b={[200, 236]} tone={shop.last === i ? 'good' : 'idle'} />
          ))}
        <Device at={[200, 38]} kind="person" tone="plain" r={22} />
        {shop.keep === 'cookie' &&
          shop.shared.map((_, k) => (
            <rect
              key={k}
              className="rg-shape warm"
              x={228 + (k % 8) * 13}
              y={30}
              width={11}
              height={14}
              rx={3}
              strokeWidth={1.4}
            />
          ))}
        {range(3).map((i) => (
          <Hit
            key={i}
            label={`Server ${names[i]}${shop.dead[i] ? ', broken' : ''}`}
            on={shop.dead[i]}
            run={() => set(m.breakOne(shop, i))}
          >
            <Device
              at={at(i)}
              kind="server"
              tone={shop.dead[i] ? 'bad' : shop.last === i ? 'lit' : 'plain'}
              name={'Server ' + names[i]}
              r={22}
            />
            {shop.dead[i] && <Cross at={at(i)} r={10} />}
            {shop.keep === 'server' &&
              shop.baskets[i].map((_, k) => (
                <rect
                  key={k}
                  className="rg-shape warm"
                  x={at(i)[0] - 32 + (k % 5) * 13}
                  y={204 + Math.floor(k / 5) * 17}
                  width={11}
                  height={14}
                  rx={3}
                  strokeWidth={1.4}
                />
              ))}
          </Hit>
        ))}
        {shop.keep === 'store' && (
          <>
            <Device at={[200, 236]} kind="database" tone="good" r={20} />
            {shop.shared.map((_, k) => (
              <rect
                key={k}
                className="rg-shape warm"
                x={228 + (k % 8) * 13}
                y={229}
                width={11}
                height={14}
                rx={3}
                strokeWidth={1.4}
              />
            ))}
          </>
        )}
      </Stage>
      <Row>
        <Do main run={() => set(m.click(shop))} off={shop.dead.every(Boolean)}>
          <ShoppingBag />
          Add {m.goods[shop.put % m.goods.length].toLowerCase()}
        </Do>
        <Reset run={() => set(m.openShop(shop.keep))} off={!shop.put && !killed} />
      </Row>
      <Mono hue={seen.length < shop.put ? 'bad' : shop.put ? 'good' : undefined}>
        {shop.put
          ? `Your basket, says server ${names[shop.last]}: ${seen.join(', ') || 'empty'}`
          : 'Your basket is empty.'}
      </Mono>
      <Say>
        {seen.length < shop.put ? (
          <>
            <b>
              You put in {plural(shop.put, 'thing')}, and server {names[shop.last]} shows {seen.length}.
            </b>{' '}
            The rest is in the memory of the others{killed ? ', or gone for good' : ''}.
          </>
        ) : shop.put ? (
          <>
            <b>All {shop.put} are there.</b>{' '}
            {shop.keep === 'server'
              ? 'So far, only one server was asked.'
              : 'It doesn’t matter which server answers.'}
          </>
        ) : (
          'Each click goes to the next server.'
        )}
      </Say>
    </>
  )
}

// ——— Who gets the next one?
export function DealerSim({ set: _ }: { set: Sims['dealer'] }) {
  const [way, choose] = useState<m.Way>('dice'),
    [lame, hurt] = useState(false),
    [h, set] = useState(m.hall())
  const step = () => set((x) => m.deal(x, way, lame)),
    [on, turn] = useClock(() => {
      if (h.t >= 40) return false
      step()
    }, 160)
  const fresh = () => {
    turn(false)
    set(m.hall())
  }
  const now = h.lines.map((l) => l.length)
  return (
    <>
      <Goal now={{ worst: h.worst, steps: h.t, lame: +lame, asks: m.asks[way] }} />
      <Pick
        label="Who gets the next one?"
        options={[
          ['turns', 'Take turns'],
          ['dice', 'Roll a die'],
          ['least', 'Ask all, take the emptiest'],
          ['two', 'Ask two, take the emptier one'],
        ]}
        value={way}
        set={(w) => {
          choose(w)
          fresh()
        }}
      />
      <Row>
        <Toggle
          on={lame}
          set={(l) => {
            hurt(l)
            fresh()
          }}
        >
          Server 3 is three times slower
        </Toggle>
      </Row>
      <Stage h={196} label={`Jobs waiting at the eight servers: ${now.join(', ')}`}>
        {h.lines.map((l, i) => (
          <g key={i}>
            {l.slice(0, 15).map((size, k) => (
              <rect
                key={k}
                className={'rg-shape ' + (l.length > 7 ? 'bad' : size > 1 ? 'warm' : 'cool')}
                x={20 + i * 46}
                y={152 - k * 10}
                width={34}
                height={8}
                rx={3}
                strokeWidth={1.4}
              />
            ))}
            <rect
              className={'rg-shape ' + (lame && i === 2 ? 'dim' : 'violet')}
              x={16 + i * 46}
              y={164}
              width={42}
              height={24}
              rx={7}
            />
            <text className="rg-ink dark" x={37 + i * 46} y={181}>
              {i + 1}
            </text>
          </g>
        ))}
        <path
          className="rg-limit"
          d="M12 80H388"
          stroke="var(--ink)"
          strokeDasharray="6 5"
          strokeWidth={1.4}
        />
      </Stage>
      <Transport on={on} turn={turn} step={step} reset={fresh} done={h.t >= 40} fresh={!h.t} />
      <Stats
        items={[
          ['Longest line so far', plural(h.worst, 'job')],
          ['Done', n0(h.done)],
          ['Questions per job', String(m.asks[way])],
        ]}
      />
      <Say>
        {way === 'two' ? (
          <>
            <b>Two questions are nearly as good as eight.</b> You only have to avoid the worst choice,
            not find the best one.
          </>
        ) : way === 'least' ? (
          <>
            <b>Short lines, but you ask everyone for every job.</b> With a thousand servers, that’s a lot
            of talking.
          </>
        ) : way === 'turns' ? (
          <>
            <b>Fair, and blind.</b> Each gets the same number of jobs, even if one is slow or got the big
            ones.
          </>
        ) : (
          <>
            <b>Chance makes clumps.</b> Some servers get three at once, while others have nothing to do.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Same guest, same table
export function StickySim({ set: _ }: { set: Sims['sticky'] }) {
  const [rule, choose] = useState<m.Rule>('modulo'),
    [tables, set] = useState([0, 1, 2, 3]),
    [was, keep] = useState([0, 1, 2, 3])
  const n = m.moved(was, tables, rule),
    change = (next: number[]) => {
      keep(tables)
      set(next)
    }
  const counts = tables.map((t) => range(m.guests).filter((g) => m.seat(g, tables, rule) === t).length)
  return (
    <>
      <Goal now={{ moved: n, tables: tables.length, before: was.length }} />
      <Pick
        label="How do you find the table?"
        options={[
          ['modulo', 'Divide, take the rest'],
          ['highest', 'The highest bid wins'],
        ]}
        value={rule}
        set={(r) => {
          choose(r)
          set([0, 1, 2, 3])
          keep([0, 1, 2, 3])
        }}
      />
      <Stage h={196} label={`${m.guests} guests at ${tables.length} tables. ${n} of them had to move.`}>
        {range(m.guests).map((g) => {
          const t = m.seat(g, tables, rule),
            old = m.seat(g, was, rule),
            x = 24 + (g % 16) * 23.5,
            y = 24 + Math.floor(g / 16) * 34
          return (
            <g key={g}>
              <circle
                cx={x}
                cy={y}
                r={9.5}
                fill={paint(t)}
                stroke="#15171b"
                strokeWidth={old !== t ? 3.4 : 1.4}
              />
              {old !== t && (
                <path
                  d={`M${x - 4} ${y}h8m-3 -3l3 3l-3 3`}
                  stroke="#15171b"
                  strokeWidth={1.8}
                  fill="none"
                />
              )}
            </g>
          )
        })}
        {tables.map((t, i) => {
          const x = 200 + (i - (tables.length - 1) / 2) * 62
          return (
            <g key={t}>
              <rect
                fill={paint(t)}
                stroke="#15171b"
                strokeWidth={2.2}
                x={x - 24}
                y={126}
                width={48}
                height={32}
                rx={9}
              />
              <text className="rg-ink dark" x={x} y={147}>
                {String.fromCharCode(65 + t)}
              </text>
              <text className="rg-ink soft" x={x} y={176}>
                {counts[i]}
              </text>
            </g>
          )
        })}
      </Stage>
      <Row>
        <Do
          main
          run={() => change([...tables, range(8).find((t) => !tables.includes(t))!])}
          off={tables.length >= 6}
        >
          Add a server
        </Do>
        <Do run={() => change(tables.slice(0, -1))} off={tables.length <= 2}>
          Take the last one away
        </Do>
      </Row>
      <Say>
        <b>{n ? `${n} of ${m.guests} guests have to move.` : 'Everybody knows where to go.'}</b>{' '}
        {!n
          ? 'Add a server and see who has to stand up.'
          : rule === 'modulo'
            ? 'Dividing by another number changes almost every rest. All that the servers had remembered is worthless now.'
            : 'Only the ones whose table changed move. For everyone else, the highest bid is still the same.'}
      </Say>
    </>
  )
}

// ——— More staff by the hour
export function StaffingSim({ set: _ }: { set: Sims['staffing'] }) {
  const [goal, aim] = useState(90),
    [start, boot] = useState(45),
    [least, keep] = useState(2),
    [plan, know] = useState(false)
  const now = m.staff(goal, start, least, plan)
  return (
    <>
      <Goal now={{ late: now.late, hours: now.hours }} />
      <Plot
        label={`Demand over a day and the servers for it. For ${now.late} minutes, there aren’t enough.`}
        rows={[
          {
            name: 'What the servers can do',
            hue: 'violet',
            at: now.have.map((n) => n * m.does),
            fill: true,
          },
          { name: 'What people want', hue: 'bad', at: m.day },
        ]}
        zones={m.day.flatMap((d, i) =>
          d > now.have[i] * m.does ? [{ from: i / 97, to: (i + 1) / 97, hue: 'bad' as const }] : [],
        )}
        top={2400}
        unit="Requests per second"
        from="midnight"
        to="midnight"
      />
      <Slide
        label="Add servers above"
        value={goal}
        set={aim}
        min={40}
        max={95}
        step={5}
        show={goal + '% busy'}
      />
      <Pick
        label="A new server needs"
        options={[
          [15, '15 minutes'],
          [30, '30 minutes'],
          [45, '45 minutes'],
        ]}
        value={start}
        set={boot}
      />
      <Count label="Never fewer than" value={least} set={keep} max={10} />
      <Row>
        <Toggle on={plan} set={know}>
          Be ready before 8 pm, because there’s a show every evening
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Too few servers for', now.late + ' min'],
          ['Paid for', n0(now.hours) + ' server hours'],
          ['Always the maximum', n0(19 * 24) + ' hours'],
        ]}
      />
      <Say>
        <b>
          {now.late
            ? `For ${now.late} minutes, people wait or see an error.`
            : 'Nobody has to wait, all day long.'}
        </b>{' '}
        {now.late
          ? 'The rule only reacts once it’s busy, and then the new servers are still starting.'
          : now.hours < 260
            ? 'And you’re paying about half of what the maximum would cost.'
            : 'You’re carrying quite a bit of air around, though.'}
      </Say>
    </>
  )
}

// ——— The first one waits
export function ColdstartSim({ set: _ }: { set: Sims['coldstart'] }) {
  const [keep, hold] = useState(1),
    [warm, set] = useState(0),
    [boot, fat] = useState(900)
  const now = m.wake(keep, warm, boot),
    x = (t: number) => 12 + (t / 60) * 376,
    rows = now.all.length,
    gap = Math.min(18, 120 / rows)
  return (
    <>
      <Goal now={{ cold: now.count, minutes: now.minutes, waits: now.waits }} />
      <Stage
        h={196}
        label={`${m.visits.length} visits in an hour. ${now.count} of them had to wait for a start.`}
      >
        {m.visits.map((v, i) => (
          <circle
            key={i}
            className={'rg-shape ' + (now.cold[i] ? 'bad' : 'good')}
            cx={x(v)}
            cy={i % 2 ? 26 : 14}
            r={5.5}
            strokeWidth={1.5}
          />
        ))}
        {now.all.map((a, i) => (
          <g key={i}>
            <rect
              className={'rg-shape ' + (a.always ? 'violet' : 'cool')}
              x={x(a.at)}
              y={42 + i * gap}
              width={Math.max(3, x(Math.min(60, a.end)) - x(a.at))}
              height={gap * 0.7}
              rx={3}
              strokeWidth={1.4}
            />
            {!a.always && (
              <rect
                className="rg-shape bad"
                x={x(a.at) - 2}
                y={42 + i * gap}
                width={2 + boot / 220}
                height={gap * 0.7}
                rx={1.5}
                strokeWidth={1}
              />
            )}
          </g>
        ))}
        <path className="rg-axis" d="M10 170H390" />
        <text className="rg-ink soft start" x={12} y={188}>
          visits on top, programs in memory below
        </text>
        <text className="rg-ink soft" x={366} y={188}>
          1 hour
        </text>
      </Stage>
      <Slide
        label="Keep a sleeping program"
        value={keep}
        set={hold}
        min={0}
        max={20}
        show={plural(keep, 'minute')}
      />
      <Count label="Always awake" value={warm} set={set} min={0} max={3} />
      <Pick
        label="How big is the program?"
        options={[
          [250, 'Small, starts in 0.25 s'],
          [900, 'Normal, 0.9 s'],
          [3200, 'Loaded, 3.2 s'],
        ]}
        value={boot}
        set={fat}
      />
      <Key
        items={[
          ['had to wait', 'bad'],
          ['answered at once', 'good'],
          ['always awake', 'violet'],
        ]}
      />
      <Say>
        <b>
          {now.count} of {m.visits.length} visitors waited{' '}
          {(boot / 1000).toFixed(boot % 1000 ? (boot === 250 ? 2 : 1) : 0)} seconds for a start.
        </b>{' '}
        Programs were in memory for {n0(now.minutes)} minutes, and somebody pays for that.
      </Say>
    </>
  )
}

// ——— Do it later
export function BacklogSim({ set: _ }: { set: Sims['backlog'] }) {
  const [aside, put] = useState(false),
    [workers, hire] = useState(2)
  const now = m.later(aside, workers)
  return (
    <>
      <Goal now={{ answer: now.answer, empty: now.empty, workers, aside: +aside }} />
      <Pick
        label="When does the mail with the ticket go out?"
        options={[
          ['now', 'While the buyer waits'],
          ['later', 'From a list, a bit later'],
        ]}
        value={aside ? 'later' : 'now'}
        set={(v) => put(v === 'later')}
      />
      <Bars
        label="What the buyer waits for"
        rows={[
          { name: 'Save the order', part: 0.04, say: '80 ms', hue: 'good' },
          {
            name: 'Draw the ticket',
            part: aside ? 0 : 0.5,
            say: aside ? 'later' : '1,000 ms',
            hue: 'bad',
          },
          { name: 'Send the mail', part: aside ? 0 : 0.45, say: aside ? 'later' : '900 ms', hue: 'bad' },
        ]}
      />
      <Slide label="Workers at the list" value={workers} set={hire} min={1} max={12} off={!aside} />
      <Plot
        label={
          aside
            ? `The list grows to ${n0(now.most)} and is empty after ${now.empty} minutes.`
            : 'There is no list.'
        }
        rows={[{ name: 'Mails on the list', hue: 'warm', at: now.at, fill: true }]}
        top={3000}
        marks={[{ x: 5 / 30, say: 'the rush is over' }]}
        from="10:00"
        to="10:30"
      />
      <Say>
        {aside ? (
          <>
            <b>The buyer waits 80 ms.</b>{' '}
            {now.empty > 30
              ? `With ${plural(workers, 'worker')}, the list isn’t empty after half an hour. People will ask where their ticket is.`
              : `The last mail goes out ${now.empty} minutes after ten, and nobody minds.`}
          </>
        ) : (
          <>
            <b>The buyer waits two seconds and stares at a wheel.</b> If the mail server hangs, the whole
            order hangs with it.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Wait for the bus
export function BusSim({ set: _ }: { set: Sims['bus'] }) {
  const [seats, build] = useState(1),
    [wait, hold] = useState(20)
  const now = m.ride(seats, wait),
    show = Math.min(seats, 50),
    full = Math.min(show, now.load)
  return (
    <>
      <Goal now={{ trips: now.trips, wait: now.wait, load: now.load }} />
      <Slide label="Seats on the bus" value={seats} set={build} min={1} max={50} />
      <Slide
        label="It leaves after at most"
        value={wait}
        set={hold}
        min={2}
        max={200}
        step={2}
        show={wait + ' ms'}
      />
      <Stage h={128} label={`A bus with ${seats} seats. ${now.load} are taken when it leaves.`}>
        <rect className="rg-shape warm" x={30} y={18} width={338} height={82} rx={18} />
        {[90, 306].map((x) => (
          <circle key={x} className="rg-shape dim" cx={x} cy={102} r={15} />
        ))}
        {range(show).map((i) => (
          <circle
            key={i}
            className={'rg-shape ' + (i < full ? 'cool' : '')}
            cx={48 + (i % 17) * 18.8}
            cy={38 + Math.floor(i / 17) * 20}
            r={7}
            strokeWidth={1.6}
          />
        ))}
      </Stage>
      <Bars
        label="What it costs"
        rows={[
          {
            name: 'Trips to the database',
            part: now.trips / 400,
            say: n0(now.trips) + ' per second',
            hue: now.trips > 100 ? 'bad' : 'good',
          },
          {
            name: 'The first one waits',
            part: now.wait / 200,
            say: n0(now.wait) + ' ms',
            hue: now.wait > 50 ? 'bad' : 'good',
          },
          {
            name: 'The database is busy',
            part: Math.min(1, now.busy / 200),
            say: n0(now.busy) + '%',
            hue: now.busy > 100 ? 'bad' : 'good',
            limit: 0.5,
          },
        ]}
      />
      <Say>
        <b>{now.load === 1 ? 'Everybody drives alone.' : `${now.load} travel together.`}</b> 400
        passengers come every second.{' '}
        {now.busy > 100
          ? 'The road can’t take that many trips.'
          : now.wait > 50
            ? 'Few trips, but the first one on board has to wait quite a while.'
            : 'Few trips, and nobody notices the wait.'}
      </Say>
    </>
  )
}

// ——— The sale opens at ten
export function SaledaySim({ set: _ }: { set: Sims['saleday'] }) {
  const [on, set] = useState<m.Help[]>([]),
    [t, move] = useState(0)
  const now = m.saleday(on),
    row = now.rows[t]
  const [run, turn] = useClock(() => {
    if (t >= 20) return false
    move(t + 1)
  }, 220)
  return (
    <>
      <Goal now={{ lost: now.lost, end: now.end, cost: now.cost, ran: t }} />
      <Picks
        label="What do you prepare tonight?"
        items={m.helps.map((h) => ({ ...h, cost: '$' + h.cost }))}
        on={on}
        flip={(k) => {
          set(flip(on, k))
          move(0)
          turn(false)
        }}
      />
      <Transport
        on={run}
        turn={turn}
        step={() => move(t + 1)}
        reset={() => (move(0), turn(false))}
        done={t >= 20}
        fresh={!t}
        play="10:00, go!"
      />
      <Plot
        label={`Minute ${t}: ${n0(row.want)} people want something, and the servers can help ${n0(row.can)}.`}
        rows={[
          {
            name: 'People who click “Buy”',
            hue: 'bad',
            at: now.rows.map((r) => Math.min(3000, r.want)),
          },
          { name: 'People the servers can help', hue: 'violet', at: now.rows.map((r) => r.can) },
          {
            name: 'Tickets sold',
            hue: 'good',
            at: now.rows.map((r) => (r.sold / 5000) * 3000),
            dash: true,
          },
        ]}
        top={3000}
        now={t / 20}
        unit="People per minute"
        from="10:00"
        to="10:20"
      />
      <Say>
        <b>
          10:{String(t).padStart(2, '0')}. {n0(row.sold)} of 5,000 tickets are sold.
        </b>{' '}
        {row.sold >= 5000
          ? now.lost > 500
            ? `And ${n0(now.lost)} times, somebody saw an error.`
            : 'Hardly anybody saw an error.'
          : row.bad > 0.05
            ? `${n0(row.bad * 100)}% of the clicks end in an error right now.`
            : 'Everybody inside gets an answer.'}
      </Say>
    </>
  )
}
