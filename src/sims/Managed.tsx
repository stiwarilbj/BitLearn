import { useState } from 'react'
import { Goal, Pick, plural, range, Row, Reset, Say, Slide, Stats, Toggle } from './kit'
import { Bars, flip, Key, Log, Picks } from './Rig'
import { Times } from './Frame'
import { dollars, Hours } from './Yard'
import type { Sims } from './model'
import * as m from './managed'

const span = (s: number) => (s < 120 ? s + ' s' : Math.round(s / 60) + ' min')
// ——— The understudy
export function FlipoverSim({ set: _ }: { set: Sims['flipover'] }) {
  const [s, change] = useState<m.Stage>({ second: 'none', auto: false, memory: 300, retry: false }),
    now = m.failover(s),
    set = (x: Partial<m.Stage>) => change({ ...s, ...x }),
    end = [120, 480, 1200, 2400, 4500].find((x) => x > now.back * 1.1) ?? 4500
  return (
    <>
      <Goal now={{ back: now.back, lost: now.lost }} />
      <Pick
        label="Who steps in when the main database falls?"
        options={[
          ['none', 'nobody'],
          ['standby', 'an understudy next door'],
          ['copy', 'a copy for readers'],
        ]}
        value={s.second}
        set={(second) => set({ second })}
      />
      {s.second !== 'none' && (
        <Toggle on={s.auto} set={(auto) => set({ auto })}>
          They switch over by themselves
        </Toggle>
      )}
      <Pick
        label="The shop remembers the address for"
        options={[
          [300, '5 minutes'],
          [60, '1 minute'],
          [5, '5 seconds'],
        ]}
        value={s.memory}
        set={(memory) => set({ memory })}
      />
      <Toggle on={s.retry} set={(retry) => set({ retry })}>
        The shop dials again if the line goes dead
      </Toggle>
      <Times
        label="Seconds after the main database went dark"
        end={end}
        unit="s"
        rows={[
          { name: 'Main', spans: [{ from: 0, to: end, look: 'bad' }] },
          {
            name:
              s.second === 'none' ? 'From the backup' : s.second === 'copy' ? 'The copy' : 'Understudy',
            spans: [
              { from: 0, to: now.ready, look: 'dim' },
              { from: now.ready, to: end, look: 'good' },
            ],
          },
          {
            name: 'The shop',
            spans: [
              { from: 0, to: now.ready, look: 'bad' },
              { from: now.ready, to: now.back, look: 'warm' },
              { from: now.back, to: end, look: 'good' },
            ],
          },
        ]}
      />
      <Key
        items={[
          ['Nobody answers', 'bad'],
          ['Somebody would, but the shop calls the old address', 'warm'],
          ['Works', 'good'],
        ]}
      />
      <Stats
        items={[
          ['The shop is back after', span(now.back)],
          ['Paid orders lost', now.lost],
        ]}
      />
      <Say>
        {s.second === 'none' ? (
          <b>
            Nobody’s there to step in. The last backup has to become a new database, and that takes an
            hour.
          </b>
        ) : s.second === 'copy' ? (
          <b>
            The copy is always a few seconds behind. {now.lost} orders were paid for, and it knows
            nothing about them.
          </b>
        ) : !s.auto ? (
          <b>
            The understudy knows every line. But first somebody has to wake up and send it onto the
            stage.
          </b>
        ) : now.back > 90 ? (
          <b>The understudy has been on stage for a while. The shop just hasn’t noticed yet.</b>
        ) : (
          <b>Less than a minute, and nothing’s missing. Most visitors think it was their wifi.</b>
        )}
      </Say>
    </>
  )
}

// ——— The stove and the pantry
export function ApartSim({ set: _ }: { set: Sims['apart'] }) {
  const [k, change] = useState<m.Kitchen>({ apart: false, data: 2000, low: 1, high: 6 }),
    now = m.cook(k),
    set = (x: Partial<m.Kitchen>) => change({ ...k, ...x })
  return (
    <>
      <Goal now={{ waiting: now.waiting, cost: now.cost, data: k.data }} />
      <Pick
        label="Where’s the data?"
        options={[
          ['own', 'in each machine'],
          ['shared', 'in one shared pantry'],
        ]}
        value={k.apart ? 'shared' : 'own'}
        set={(v) => set({ apart: v === 'shared' })}
      />
      <Slide
        label="Data"
        value={k.data}
        set={(data) => set({ data })}
        min={100}
        max={4000}
        step={100}
        show={k.data.toLocaleString('en-US') + ' GB'}
      />
      <Slide
        label="At least this many stoves"
        value={k.low}
        set={(low) => set({ low, high: Math.max(low, k.high) })}
        min={1}
        max={10}
      />
      <Slide
        label="At most this many"
        value={k.high}
        set={(high) => set({ high, low: Math.min(high, k.low) })}
        min={1}
        max={10}
      />
      <Hours
        label="Stoves in each hour of the day: needed, idle and missing"
        most={10}
        cols={m.hungry.map((need, h) => [
          { hue: 'good' as const, n: Math.min(need, now.on[h]) },
          { hue: 'warm' as const, n: Math.max(0, now.on[h] - need) },
          { hue: 'bad' as const, n: Math.max(0, need - now.on[h]) },
        ])}
      />
      <Key
        items={[
          ['Cooking', 'good'],
          ['Burning for nothing', 'warm'],
          ['Missing, people wait', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['A new stove is ready after', now.delay ? plural(now.delay, 'hour') : 'a minute'],
          ['Copies to pay for', now.copies],
          ['Cost of the day', dollars(Math.round(now.cost))],
        ]}
      />
      <Say>
        {!now.waiting && k.apart ? (
          <b>
            The stoves come and go within minutes, because nobody has to carry the pantry along. It’s
            only paid for once.
          </b>
        ) : !now.waiting ? (
          <b>
            Nobody waits, because everything’s on all day. You’re paying for the evening at 4 am, too.
          </b>
        ) : !k.apart ? (
          <b>
            Before a new machine can help, it copies {k.data.toLocaleString('en-US')} GB. That takes{' '}
            {plural(now.delay, 'hour')}, and by then, the evening’s over.
          </b>
        ) : (
          <b>The pantry’s shared, but you don’t allow enough stoves for the evening.</b>
        )}
      </Say>
    </>
  )
}

// ——— Read less, pay less
export function ScannedSim({ set: _ }: { set: Sims['scanned'] }) {
  const [q, change] = useState<m.Query>({ shape: 'rows', split: false, all: true, march: true }),
    now = m.scan(q),
    set = (x: Partial<m.Query>) => change({ ...q, ...x })
  return (
    <>
      <Goal now={{ cost: now.cost }} />
      <Pick
        label="Put the data on the shelf"
        options={[
          ['rows', 'order by order'],
          ['columns', 'column by column'],
        ]}
        value={q.shape}
        set={(shape) => set({ shape })}
      />
      <Toggle on={q.split} set={(split) => set({ split })}>
        A separate folder for each month
      </Toggle>
      <Pick
        label="The question asks for"
        options={[
          ['all', 'everything (*)'],
          ['three', 'date, city and price'],
        ]}
        value={q.all ? 'all' : 'three'}
        set={(v) => set({ all: v === 'all' })}
      />
      <div
        className="mg-scan"
        role="img"
        aria-label={`${Math.round(now.share * 100)} percent of the data is read`}
      >
        <p>
          <span />
          {m.columns.map((c) => (
            <b key={c}>{c}</b>
          ))}
        </p>
        {range(m.months).map((mo) => (
          <p key={mo}>
            <span>{'JFMAMJJASOND'[mo]}</span>
            {m.columns.map((c, i) => (
              <i
                key={c}
                className={
                  (now.cells[i][mo] ? 'read' : '') + (mo === 2 && m.wanted.includes(c) ? ' want' : '')
                }
              />
            ))}
          </p>
        ))}
        <p>
          <span />
          {m.columns.map((c) => (
            <small key={c}>{m.widths[c]}%</small>
          ))}
        </p>
      </div>
      <Key
        items={[
          ['Read, and paid for', 'warm'],
          ['Really needed (with a dot)', 'good'],
          ['Skipped', 'dim'],
        ]}
      />
      <Stats
        items={[
          ['Read', now.tb < 1 ? Math.round(now.tb * 1000) + ' GB' : now.tb.toFixed(1) + ' TB'],
          ['One question costs', '$' + now.cost.toFixed(2)],
          ['Every hour for a year', dollars(Math.round(now.cost * 8760))],
        ]}
      />
      <Say>
        {now.cost < 0.5 ? (
          <b>
            The answer is the same. Only the machine no longer reads 5.9 terabytes that nobody asked
            about.
          </b>
        ) : q.shape === 'rows' && !q.all ? (
          <b>
            You only asked for three columns. But the shelf is sorted order by order, so each one has to
            be opened anyway.
          </b>
        ) : q.shape === 'columns' && q.all ? (
          <b>The shelf is right, but the star fetches everything from it again, photos included.</b>
        ) : !q.split ? (
          <b>The question is about March. Without folders, it has to look through the whole year.</b>
        ) : (
          <b>
            Only March. But all the texts and photos from March, although you want three small columns.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— A drawer with a good name
export function TablekeysSim({ set: _ }: { set: Sims['tablekeys'] }) {
  const [key, name] = useState<m.Key>('day'),
    [sort, order] = useState<m.Sort>('none'),
    [look, show] = useState<'eva' | 'today'>('eva'),
    now = m.drawers(key, sort),
    hot = (o: m.Order) => (look === 'eva' ? o.name === 'Eva' : o.day === 6)
  return (
    <>
      <Goal now={{ open: now.open, read: now.read, hottest: now.hottest }} />
      <Pick
        label="What decides which drawer an order goes into?"
        options={[
          ['day', 'the day'],
          ['city', 'the city'],
          ['name', 'the customer'],
          ['nr', 'the order number'],
        ]}
        value={key}
        set={name}
      />
      <Toggle on={sort === 'day'} set={(on) => order(on ? 'day' : 'none')}>
        Inside the drawer: sorted by customer and day
      </Toggle>
      <Pick
        label="Color in"
        options={[
          ['eva', 'Eva’s orders'],
          ['today', 'today’s orders (day 6)'],
        ]}
        value={look}
        set={show}
      />
      <div className="mg-drawers" role="group" aria-label="Four drawers with 48 orders">
        {now.all.map((list, d) => {
          const shown =
            sort === 'day'
              ? [...list].sort((a, b) => a.name.localeCompare(b.name) || a.day - b.day)
              : list
          return (
            <section key={d} aria-label={`Drawer ${d + 1}, ${list.length} orders`}>
              <h4>
                Drawer {d + 1}
                <small>{Math.round(now.loads[d] * 100)}% of today’s</small>
              </h4>
              <div>
                {shown.map((o) => (
                  <i key={o.nr} className={hot(o) ? look : ''}>
                    {o.name[0]}
                    {o.day}
                  </i>
                ))}
              </div>
            </section>
          )
        })}
      </div>
      <Stats
        items={[
          ['Eva’s last 3: drawers opened', now.open],
          ['Orders read for it', now.read],
          ['Busiest drawer today', now.hottest + '%'],
        ]}
      />
      <Say>
        {key === 'day' ? (
          <b>
            All of today’s orders land in the same drawer. Four people are waiting there, and three
            drawers are idle.
          </b>
        ) : key === 'city' ? (
          <b>Most customers live in Vienna. So one drawer is overflowing, and one stays empty.</b>
        ) : key === 'nr' ? (
          <b>Spread out beautifully. But for Eva’s orders, you have to look through all four drawers.</b>
        ) : sort === 'none' ? (
          <b>
            One drawer is enough for Eva. In there, all of Eva’s orders have to be read to find the last
            three.
          </b>
        ) : (
          <b>One drawer, three orders, done. It stays that fast with a million customers.</b>
        )}
      </Say>
    </>
  )
}

// ——— The limit nobody read
export function QuotaSim({ set: _ }: { set: Sims['quota'] }) {
  const [r, change] = useState<m.Rush>({ times: 1, asked: [], pool: false, before: 1 }),
    now = m.rush(r),
    set = (x: Partial<m.Rush>) => change({ ...r, ...x }),
    first = now.rows.filter((x) => x.over).sort((a, b) => a.max / a.need - b.max / b.need)[0]
  return (
    <>
      <Goal now={{ times: r.times, blocked: now.blocked, asked: r.asked.length, before: r.before }} />
      <Slide
        label="Visitors on sale day"
        value={r.times}
        set={(times) => set({ times })}
        min={1}
        max={10}
        show={r.times > 1 ? r.times + ' times' : 'as usual'}
      />
      <Bars
        label="What’s needed on sale day, and where the limit is"
        rows={now.rows.map((x) => {
          const most = Math.max(x.need, x.max) * 1.08
          return {
            name: x.name,
            part: x.need / most,
            limit: x.max / most,
            say: `${x.need.toLocaleString('en-US')} of ${x.max.toLocaleString('en-US')}`,
            hue: x.over
              ? ('bad' as const)
              : x.need > x.max * 0.8
                ? ('warm' as const)
                : ('good' as const),
          }
        })}
      />
      <Picks
        label="Ask for a higher limit"
        items={m.limits.map((l) => ({
          key: l.key,
          name: 'More: ' + l.name.toLowerCase(),
          say: l.say ? 'they always say no' : undefined,
          cost: plural(l.days, 'day'),
        }))}
        on={r.asked}
        flip={(k) => set({ asked: flip(r.asked, k) })}
      />
      <Slide
        label="Ask this long before the sale"
        value={r.before}
        set={(before) => set({ before })}
        max={14}
        show={plural(r.before, 'day')}
      />
      <Toggle on={r.pool} set={(pool) => set({ pool })}>
        Four boxes share one line to the database
      </Toggle>
      <Stats
        items={[
          ['Limits hit', now.blocked],
          ['Visitors turned away', now.turned + '%'],
        ]}
      />
      <Say>
        {r.times < 8 && !now.blocked ? (
          <b>On a normal day, nobody notices the limits. Turn up the visitors.</b>
        ) : first ? (
          <b>
            {first.name}: {first.need.toLocaleString('en-US')} needed,{' '}
            {first.max.toLocaleString('en-US')} allowed.{' '}
            {first.key === 'lines'
              ? 'This limit is fixed. You have to need less.'
              : r.asked.includes(first.key)
                ? `You’ve asked, but the answer takes ${plural(first.days, 'day')}.`
                : 'There’d be room for more. Nobody has asked.'}
          </b>
        ) : r.asked.length > 3 ? (
          <b>That works. Some of these requests weren’t necessary, though.</b>
        ) : (
          <b>
            Eight times as many visitors, and nobody’s turned away. The work was three emails and one
            good idea, a week before.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— When the control room goes dark
export function ControlSim({ set: _ }: { set: Sims['control'] }) {
  const [r, change] = useState<m.Room>({ houses: 2, each: 3, grow: true, detour: 'hand' }),
    now = m.dark(r),
    set = (x: Partial<m.Room>) => change({ ...r, ...x }),
    look = (p: number) => (p >= 1 ? 'good' : p >= 0.6 ? 'warm' : 'bad')
  return (
    <>
      <Goal now={{ lost: now.lost, total: now.total, ok: +now.ok }} />
      <Pick
        label="Houses"
        options={[
          [2, 'two'],
          [3, 'three'],
        ]}
        value={r.houses}
        set={(houses) => set({ houses })}
      />
      <Slide
        label="Machines in each house"
        value={r.each}
        set={(each) => set({ each })}
        min={2}
        max={6}
      />
      <Toggle on={r.grow} set={(grow) => set({ grow })}>
        If one’s missing, start a new one automatically
      </Toggle>
      <Pick
        label="If a house is dark, visitors are sent elsewhere"
        options={[
          ['hand', 'by changing the address'],
          ['ready', 'by a switch at the door'],
        ]}
        value={r.detour}
        set={(detour) => set({ detour })}
      />
      <Times
        label="Hours after noon"
        end={7}
        unit="h"
        rows={[
          {
            name: 'Control room',
            spans: [
              { from: 0, to: 2, look: 'good' },
              { from: 2, to: 5, look: 'bad' },
              { from: 5, to: 7, look: 'good' },
            ],
          },
          ...range(r.houses).map((h) => ({
            name: 'House ' + 'ABC'[h],
            spans: h
              ? [{ from: 0, to: 7, look: 'good' as const }]
              : [
                  { from: 0, to: 3, look: 'good' as const },
                  { from: 3, to: 7, look: 'bad' as const },
                ],
          })),
          {
            name: 'Visitors',
            spans: [
              { from: 0, to: 3, look: look(now.parts[0]) },
              { from: 3, to: 5, look: look(now.parts[1]), say: Math.round(now.parts[1] * 100) + '%' },
              { from: 5, to: 7, look: look(now.parts[2]) },
            ],
          },
        ]}
      />
      <Stats
        items={[
          ['Machines running', now.total],
          ['Left after 3 pm', `${now.left}, needed: ${m.busy}`],
          ['Visitors without an answer', now.lost + '%'],
        ]}
      />
      <Say>
        {now.ok && now.total <= 9 ? (
          <b>
            Nothing happens, and that’s the point. The machines that are needed were already running at
            noon.
          </b>
        ) : now.ok ? (
          <b>
            That holds. But with two houses, you’re paying for twice as much as you need. Three would be
            cheaper.
          </b>
        ) : now.left >= m.busy ? (
          <b>
            There are enough machines. But changing the address is something only the control room can
            do.
          </b>
        ) : r.grow ? (
          <b>
            “Start a new one automatically” sounds safe. But the control room does the starting, and it’s
            dark until 5 pm.
          </b>
        ) : (
          <b>After 3 pm, too few are left, and nobody can add any.</b>
        )}
      </Say>
    </>
  )
}

// ——— Ten years of orders
const none: m.Store = { new: ['main'], mid: ['main'], old: ['main'] }
export function OldordersSim({ set: _ }: { set: Sims['oldorders'] }) {
  const [s, put] = useState<m.Store>(none),
    now = m.decade(s)
  return (
    <>
      <Goal now={{ cost: now.cost, ok: now.ok }} />
      <div className="mg-homes">
        <table aria-label="Which years are kept where">
          <thead>
            <tr>
              <th />
              {m.homes.map((h) => (
                <th key={h.key}>{h.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.ages.map((a) => (
              <tr key={a.key}>
                <th>
                  {a.name}
                  <small>{a.gb} GB</small>
                </th>
                {m.homes.map((h) => {
                  const on = s[a.key].includes(h.key)
                  return (
                    <td key={h.key}>
                      <button
                        aria-label={`${a.name}: ${h.name}`}
                        aria-pressed={on}
                        className={on ? h.key : ''}
                        onClick={() => put({ ...s, [a.key]: flip(s[a.key], h.key) })}
                      >
                        {on ? dollars(+(a.gb * h.price).toFixed(a.gb * h.price < 10 ? 1 : 0)) : '+'}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Log
        label="Can everybody work with it?"
        items={now.asks.map((a) => ({
          say: (
            <>
              <b>{a.ok ? '✓' : '×'}</b> {a.say}
              {a.ok ? '' : `: ${a.why}`}
            </>
          ),
          hue: a.ok ? ('good' as const) : ('bad' as const),
        }))}
      />
      <Row>
        <Reset run={() => put(none)} />
      </Row>
      <Stats
        items={[
          ['A month', dollars(Math.round(now.cost))],
          ['Needs met', `${now.ok} of ${now.asks.length}`],
        ]}
      />
      <Say>
        {now.ok === 4 && now.cost <= 150 ? (
          <b>
            Each question goes to the place that was built for it. And the main database is only an
            eighth as large.
          </b>
        ) : now.ok === 4 ? (
          <b>
            Everybody’s happy, apart from whoever pays. What’s in the expensive place without being
            needed there?
          </b>
        ) : !s.old.length ? (
          <b>Seven years of bills are gone. The tax office won’t find that funny.</b>
        ) : now.cost >= 400 ? (
          <b>
            Everything’s in the main database. It’s expensive, and Ida’s chart takes 40 minutes and slows
            down the shop.
          </b>
        ) : (
          <b>Somebody still has to do without. You may also keep the same year in two places.</b>
        )}
      </Say>
    </>
  )
}
