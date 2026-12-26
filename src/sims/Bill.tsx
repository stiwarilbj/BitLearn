import { useState } from 'react'
import { Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, flip, Key, Picks } from './Rig'
import { Times } from './Frame'
import { clock, dollars, Receipt } from './Yard'
import type { Sims } from './model'
import * as m from './bill'

const names: Record<m.Part, string> = { service: 'service', team: 'team', city: 'city' }
// ——— A receipt with many lines
export function ThebillSim({ set: _ }: { set: Sims['thebill'] }) {
  const [by, sort] = useState<m.Part>('service'),
    [f, zoom] = useState<m.Filter>({}),
    now = m.groups(by, f),
    most = Math.max(...now.rows.flatMap((r) => [r.before, r.after])),
    kept = Object.entries(f).filter(([, v]) => v) as [m.Part, string][],
    free = (Object.keys(names) as m.Part[]).filter((k) => !f[k]),
    grown = now.after - now.before
  const enter = (name: string) => {
    const next = { ...f, [by]: name }
    zoom(next)
    const left = free.filter((k) => k !== by)
    if (left.length) sort(left[0])
  }
  return (
    <>
      <Goal now={{ lines: now.count, grown }} />
      <div className="bl-trail">
        <span>{kept.length ? 'You’re looking at' : `All ${m.lines.length} lines of the bill`}</span>
        {kept.map(([k, v]) => (
          <button
            key={k}
            aria-label={'Leave out: ' + v}
            onClick={() => (zoom({ ...f, [k]: undefined }), sort(k))}
          >
            {v} <b aria-hidden>×</b>
          </button>
        ))}
      </div>
      {free.length > 0 && (
        <Pick
          label="Sort them by"
          options={free.map((k) => [k, names[k]] as const)}
          value={by}
          set={sort}
        />
      )}
      <div className="bl-groups" role="group" aria-label="Last month and this month, group by group">
        {now.rows.map((r) => (
          <button key={r.name} disabled={!free.includes(by)} onClick={() => enter(r.name)}>
            <span>
              <b>{r.name}</b>
              <em>
                {dollars(r.before)} → {dollars(r.after)}
              </em>
            </span>
            <i>
              <u style={{ width: (100 * r.before) / most + '%' }} />
              <s
                style={{ width: (100 * r.after) / most + '%' }}
                className={r.after > r.before * 1.3 ? 'bad' : ''}
              />
            </i>
          </button>
        ))}
      </div>
      <Key
        items={[
          ['Last month', 'cool'],
          ['This month', 'warm'],
          ['At least a third more', 'bad'],
        ]}
      />
      <Row>
        <Reset
          run={() => {
            zoom({})
            sort('service')
          }}
          off={!kept.length}
        />
      </Row>
      <Stats
        items={[
          ['Lines', now.count],
          ['This month', dollars(now.after)],
          ['More than last month', dollars(grown)],
        ]}
      />
      <Say>
        {now.count === 1 && grown > 1000 ? (
          <b>
            There it is. One line out of 48 explains almost everything: the cover program has begun to
            write diaries.
          </b>
        ) : now.count === 1 ? (
          <b>One line, but the wrong one. It has grown by {dollars(grown)} only.</b>
        ) : by === 'service' && !kept.length ? (
          <b>
            The machines are the biggest part. But they’ve hardly grown. Don’t follow the size, follow
            the change.
          </b>
        ) : grown > 1700 ? (
          <b>The jump is still in here. Go one step further.</b>
        ) : (
          <b>In this corner, almost nothing has changed. One step back.</b>
        )}
      </Say>
    </>
  )
}

// ——— It’s free to come in
export function EgressSim({ set: _ }: { set: Sims['egress'] }) {
  const [w, change] = useState<m.Way>({ views: 10, small: false, door: false, together: false }),
    now = m.traffic(w),
    set = (x: Partial<m.Way>) => change({ ...w, ...x })
  return (
    <>
      <Goal now={{ views: w.views, sum: now.sum }} />
      <Slide
        label="Pictures seen"
        value={w.views}
        set={(views) => set({ views })}
        min={1}
        max={40}
        show={w.views + ' TB'}
      />
      <Toggle on={w.small} set={(small) => set({ small })}>
        Send pictures that fit the screen, not the originals
      </Toggle>
      <Toggle on={w.door} set={(door) => set({ door })}>
        Let the front door hand them out
      </Toggle>
      <Toggle on={w.together} set={(together) => set({ together })}>
        Put the shop into the same house as the database
      </Toggle>
      <ul className="bl-ways" aria-label="Four ways that data takes in a month">
        {now.ways.map((x) => (
          <li key={x.name} className={x.sum > 300 ? 'bad' : x.sum > 50 ? 'warm' : 'good'}>
            <span>
              <b>{x.name}</b>
              <small>{x.say}</small>
            </span>
            <i aria-hidden>
              <u style={{ height: Math.max(3, Math.min(26, x.tb * 1.6)) }} />
            </i>
            <em>
              {x.tb.toLocaleString('en-US')} TB
              <b>{dollars(x.sum)}</b>
            </em>
          </li>
        ))}
      </ul>
      <Stats items={[['Traffic this month', dollars(now.sum)]]} />
      <Say>
        {now.sum <= 200 ? (
          <b>The same visitors, the same pictures. Only the detours are gone.</b>
        ) : !w.small ? (
          <b>
            Going out is the expensive direction. And phones get pictures that are four times too large
            for them.
          </b>
        ) : !w.together ? (
          <b>
            Eight terabytes walk back and forth between two houses. Nobody ever sees them, except on the
            bill.
          </b>
        ) : (
          <b>The last thing is the way out: a front door has better prices than the bucket.</b>
        )}
      </Say>
    </>
  )
}

// ——— Promise to stay
export function CommitSim({ set: _ }: { set: Sims['commit'] }) {
  const [level, vow] = useState(12),
    [order, line] = useState<'time' | 'size'>('time'),
    [less, shrink] = useState(false),
    plan = m.promise(level, less),
    this_ = m.promise(level, false).year,
    half = m.promise(level, true).year,
    need = order === 'size' ? [...plan.need].sort((a, b) => b - a) : plan.need,
    w = 340 / need.length
  return (
    <>
      <Goal now={{ year: this_, half, level }} />
      <Pick
        label="Show the 168 hours of a week"
        options={[
          ['time', 'one after another'],
          ['size', 'sorted by size'],
        ]}
        value={order}
        set={line}
      />
      <svg
        className="bl-hours"
        viewBox="0 0 360 170"
        role="img"
        aria-label={`Machines needed in each hour, and a promise of ${level}`}
      >
        {need.map((n, i) => (
          <g key={i}>
            <rect
              className="vow"
              x={10 + i * w}
              y={150 - Math.min(n, level) * 7}
              width={w + 0.2}
              height={Math.min(n, level) * 7}
            />
            {n > level && (
              <rect
                className="top"
                x={10 + i * w}
                y={150 - n * 7}
                width={w + 0.2}
                height={(n - level) * 7}
              />
            )}
            {n < level && (
              <rect
                className="idle"
                x={10 + i * w}
                y={150 - level * 7}
                width={w + 0.2}
                height={(level - n) * 7}
              />
            )}
          </g>
        ))}
        <line x1="6" x2="354" y1={150 - level * 7} y2={150 - level * 7} />
        <text x="10" y="166">
          {order === 'time' ? 'Monday' : 'the busiest hour'}
        </text>
        <text x="350" y="166" textAnchor="end">
          {order === 'time' ? 'Sunday' : 'the quietest'}
        </text>
      </svg>
      <Key
        items={[
          ['Promised and used: 6 cents', 'good'],
          ['Extra: 10 cents', 'cool'],
          ['Promised for nothing: 6 cents', 'bad'],
        ]}
      />
      <Slide label="Promise this many machines" value={level} set={vow} max={20} />
      <Toggle on={less} set={shrink}>
        Show next year, when only half of them are needed
      </Toggle>
      <Stats
        items={[
          ['In a normal year', dollars(this_)],
          ['If half is needed', dollars(half)],
          ['Without a promise', dollars(m.promise(0, false).year)],
        ]}
      />
      <Say>
        {level === 0 ? (
          <b>No promise, no discount. You can leave at any time, and that’s what you’re paying for.</b>
        ) : this_ > m.promise(0, false).year ? (
          <b>Too much promised. At night, you pay for machines that nobody needs.</b>
        ) : level === m.best || level === m.best + 1 ? (
          <b>The cheapest line, if everything stays as it is. If business drops, the promise doesn’t.</b>
        ) : level > 2 && level <= 4 ? (
          <b>Promise what’s running even at 4 am. That stays true in a bad year as well.</b>
        ) : level <= 2 ? (
          <b>Safe, but there’s more in it. Even in the quietest hour, four machines are running.</b>
        ) : (
          <b>Look at the red area and the blue area. Each step moves one against the other.</b>
        )}
      </Say>
    </>
  )
}

// ——— The cheap seats
export function SpotmarketSim({ set: _ }: { set: Sims['spotmarket'] }) {
  const [s, change] = useState<m.Seat>({ cheap: false, every: 0 }),
    now = m.night(s),
    set = (x: Partial<m.Seat>) => change({ ...s, ...x }),
    look = { work: 'good', save: 'violet', lost: 'bad', wait: 'dim' } as const,
    row = (name: string, kind: keyof typeof look) => ({
      name,
      spans: now.spans
        .filter((x) => x.kind === kind)
        .map((x) => ({ from: x.from / 60, to: Math.min(14, x.to / 60), look: look[kind] })),
    })
  return (
    <>
      <Goal now={{ ready: +now.ready, cost: now.cost, cheap: +s.cheap }} />
      <Pick
        label="Which seat for the night?"
        options={[
          ['firm', 'a firm one, $1.00 an hour'],
          ['cheap', 'a cheap one, $0.30 an hour'],
        ]}
        value={s.cheap ? 'cheap' : 'firm'}
        set={(v) => set({ cheap: v === 'cheap' })}
      />
      <Slide
        label="Save the work"
        value={m.saves.indexOf(s.every)}
        set={(i) => set({ every: m.saves[i] })}
        max={m.saves.length - 1}
        show={s.every ? 'every ' + clock(s.every) : 'never'}
      />
      <Times
        label="The night, from 6 pm to 8 am"
        end={14}
        unit="h"
        rows={[
          row('Working', 'work'),
          row('Saving', 'save'),
          row('Work that’s lost', 'lost'),
          row('New machine', 'wait'),
        ]}
      />
      <Stats
        items={[
          ['The posters are', now.ready ? 'done after ' + clock(now.end) : 'not done by 8 am'],
          ['Cost', '$' + now.cost.toFixed(2)],
          ['Asked to get up', plural(now.stops, 'time')],
          ['Work lost', clock(now.lost)],
        ]}
      />
      <Say>
        {!s.cheap ? (
          <b>
            Ten hours, ten dollars, nobody disturbs you. The same machine is also available for a third.
          </b>
        ) : !s.every ? (
          <b>
            Every few hours, somebody else needs the seat. Without a saved copy, it all starts from the
            beginning.
          </b>
        ) : !now.ready && s.every < 5 ? (
          <b>Saving takes a minute, too. If you save all the time, you don’t get to work.</b>
        ) : !now.ready ? (
          <b>Too rarely. With each interruption, too much is gone.</b>
        ) : (
          <b>It’s disturbed again and again, and gets finished anyway. For a third of the price.</b>
        )}
      </Say>
    </>
  )
}

// ——— Lights off at night
export function BoredSim({ set: _ }: { set: Sims['bored'] }) {
  const [l, change] = useState<m.Lights>({ from: 0, to: 24, weekend: true, bell: false }),
    now = m.lights(l),
    set = (x: Partial<m.Lights>) => change({ ...l, ...x })
  return (
    <>
      <Goal now={{ on: now.on, missing: now.missing }} />
      <Slide
        label="Lights on at"
        value={l.from}
        set={(from) => set({ from: Math.min(from, l.to) })}
        max={23}
        show={l.from + ':00'}
      />
      <Slide
        label="Lights off at"
        value={l.to}
        set={(to) => set({ to: Math.max(to, l.from) })}
        max={24}
        show={l.to + ':00'}
      />
      <Toggle on={l.weekend} set={(weekend) => set({ weekend })}>
        On weekends, too
      </Toggle>
      <Toggle on={l.bell} set={(bell) => set({ bell })}>
        A bell: whoever comes at another time can wake it up
      </Toggle>
      <div
        className="bl-week"
        role="img"
        aria-label={`On for ${now.on} of 168 hours, ${now.missing} hours missing`}
      >
        {m.week.map((d, i) => (
          <p key={d}>
            <span>{d}</span>
            {now.cells[i].map((c, h) => (
              <i key={h} className={c} />
            ))}
          </p>
        ))}
        <p aria-hidden>
          <span />
          {range(24).map((h) => (
            <small key={h}>{h % 6 ? '' : h}</small>
          ))}
        </p>
      </div>
      <Key
        items={[
          ['On, and somebody’s there', 'good'],
          ['On for nobody', 'warm'],
          ['Off, and somebody’s waiting', 'bad'],
          ['Off', 'dim'],
        ]}
      />
      <Stats
        items={[
          ['Hours on', `${now.on} of 168`],
          ['Cost in a month', dollars(Math.round((600 * now.on) / 168))],
          ['Hours for nobody', now.idle],
        ]}
      />
      <Say>
        {now.missing && now.on < 60 ? (
          <b>Nearly perfect. Only, on Thursday evening, Theo is sitting in front of a dark machine.</b>
        ) : now.missing ? (
          <b>
            {plural(now.missing, 'hour')} in which somebody wants to work and can’t. That costs more than
            the machine.
          </b>
        ) : now.on <= 60 ? (
          <b>Two thirds less, and nobody’s missing anything. The bell takes care of the exceptions.</b>
        ) : now.idle > 100 ? (
          <b>A week has 168 hours, and people are there for 52 of them.</b>
        ) : (
          <b>Better. There’s still a lot of yellow at the edges.</b>
        )}
      </Say>
    </>
  )
}

// ——— Who ordered this?
export function WhoorderedSim({ set: _ }: { set: Sims['whoordered'] }) {
  const [w, change] = useState<m.Watch>({ kind: 'none', limit: 30, tag: false }),
    now = m.month(w),
    set = (x: Partial<m.Watch>) => change({ ...w, ...x }),
    top = Math.max(...now.days)
  return (
    <>
      <Goal now={{ damage: now.damage, alarms: now.alarms.length, watch: +(w.kind !== 'none') }} />
      <Pick
        label="Ring the bell"
        options={[
          ['none', 'never'],
          ['spent', `when ${dollars(m.budget)} is spent`],
          ['odd', 'when a day is unusual'],
        ]}
        value={w.kind}
        set={(kind) => set({ kind })}
      />
      {w.kind === 'odd' && (
        <Slide
          label="Unusual means this much above the average"
          value={w.limit}
          set={(limit) => set({ limit })}
          min={5}
          max={600}
          step={5}
          show={w.limit + '%'}
        />
      )}
      <Toggle on={w.tag} set={(tag) => set({ tag })}>
        Each machine carries the name of its owner
      </Toggle>
      <div
        className="bl-month"
        role="img"
        aria-label={`Cost for each of 30 days. Noticed on day ${now.noticed}, stopped on day ${now.stopped}.`}
      >
        {now.days.map((d, i) => (
          <p key={i}>
            <b
              className={i + 1 >= m.start && i + 1 <= now.stopped ? 'bad' : 'cool'}
              style={{ height: Math.max(4, (110 * d) / top) }}
            />
            <i>
              {now.alarms.includes(i + 1)
                ? '🔔'
                : i + 1 === now.noticed && w.kind !== 'none'
                  ? '🔔'
                  : ''}
            </i>
            <small>{(i + 1) % 5 || i > 27 ? '' : i + 1}</small>
          </p>
        ))}
      </div>
      <Key
        items={[
          ['A normal day', 'cool'],
          ['With thirty forgotten machines', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['Noticed', w.kind === 'none' ? 'with the bill' : 'on day ' + now.noticed],
          ['Stopped', 'on day ' + now.stopped],
          ['Wasted', dollars(now.damage)],
          ['False alarms', now.alarms.length],
        ]}
      />
      <Say>
        {w.kind === 'none' ? (
          <b>
            On day 9, somebody starts thirty big machines for a test and forgets them. The bill comes on
            day 30.
          </b>
        ) : w.kind === 'spent' ? (
          <b>
            The bell rings when the money’s gone. That’s a bit like a smoke alarm that waits for the
            roof.
          </b>
        ) : now.noticed > 20 ? (
          <b>With this limit, not even thirty extra machines are unusual.</b>
        ) : now.alarms.length ? (
          <b>
            Noticed at once. But the bell also rings for a slightly busier day, and soon nobody will
            listen.
          </b>
        ) : !w.tag ? (
          <b>Noticed on the first day. Then three more go by with the question “Whose are these?”</b>
        ) : (
          <b>One day, one message to the right person. That’s how small a mistake can stay.</b>
        )}
      </Say>
    </>
  )
}

// ——— Half the bill
export function HalveSim({ set: _ }: { set: Sims['halve'] }) {
  const [order, put] = useState<readonly m.Measure[]>([]),
    now = m.halved(order)
  return (
    <>
      <Goal now={{ sum: now.sum, days: now.days }} />
      <Picks
        label="Press them in the order in which you’d do them"
        items={m.measures.map((x) => ({
          key: x.key,
          name: (order.includes(x.key) ? order.indexOf(x.key) + 1 + '. ' : '') + x.name,
          say: x.say,
          cost: plural(x.days, 'day'),
        }))}
        on={order}
        flip={(k) => put(flip(order, k))}
      />
      <Receipt
        title="Owlbook, one month"
        rows={Object.entries(now.bill).map(([name, sum]) => ({ name, sum: dollars(sum) }))}
        total={['Total', dollars(now.sum)]}
      />
      <Bars
        label="Where you are"
        rows={[
          {
            name: 'The bill',
            part: now.sum / 6000,
            limit: 0.5,
            say: dollars(now.sum),
            hue: now.sum <= 3000 ? 'good' : 'warm',
          },
          {
            name: 'Working days',
            part: now.days / 25,
            limit: 0.4,
            say: String(now.days),
            hue: now.days <= 10 ? 'good' : 'bad',
          },
        ]}
      />
      <Row>
        <Do run={() => put(order.slice(0, -1))} off={!order.length}>
          Take back the last one
        </Do>
        <Reset run={() => put([])} off={!order.length} />
      </Row>
      <Say>
        {now.stuck ? (
          <b>
            First promised, then shrunk. Now smaller machines are running, and you’re still paying for
            the large ones, for a whole year.
          </b>
        ) : now.days > 10 ? (
          <b>The big idea takes 25 days. In that time, everything else would have been done twice.</b>
        ) : now.sum <= 3000 ? (
          <b>Less than half, in {plural(now.days, 'day')}. And no visitor will notice.</b>
        ) : order.length ? (
          <b>{dollars(6000 - now.sum)} less. The order isn’t a matter of taste, by the way.</b>
        ) : (
          'The bill says $6,000. Half would be nice, and you have ten days.'
        )}
      </Say>
    </>
  )
}
