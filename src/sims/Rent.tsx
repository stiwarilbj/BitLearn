import { useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, flip, Grid, Key, Log, Picks, Plot, type Hue } from './Rig'
import { Times } from './Frame'
import { clock, dollars, Hours, Houses, Racks, Receipt, Units } from './Yard'
import type { Sims } from './model'
import * as m from './rent'

// ——— Somebody else’s computer
export function RentbuySim({ set: _ }: { set: Sims['rentbuy'] }) {
  const [day, pick] = useState<m.Day>('evening'),
    [own, buy] = useState(14),
    now = m.rentbuy(day, own)
  return (
    <>
      <Goal now={{ cost: now.cost, own, evening: +(day === 'evening') }} />
      <Pick
        label="Whose day is it?"
        options={(Object.keys(m.days) as m.Day[]).map((d) => [d, m.days[d].name] as const)}
        value={day}
        set={pick}
      />
      <Slide label="Machines you buy" value={own} set={buy} max={16} />
      <Hours
        label={`Machines over 24 hours: ${now.idle} machine hours stand idle, ${now.rented} are rented.`}
        most={16}
        cols={now.hours.map((h) => [
          { hue: 'good', n: h.busy },
          { hue: 'dim', n: h.idle },
          { hue: 'warm', n: h.rented },
        ])}
      />
      <Key
        items={[
          ['Yours, busy', 'good'],
          ['Yours, bored', 'dim'],
          ['Rented for the hour', 'warm'],
        ]}
      />
      <Stats
        items={[
          ['Cost of the day', dollars(now.cost)],
          ['Hours of boredom', now.idle],
          ['Your last machine works', plural(now.last, 'hour')],
        ]}
      />
      <Say>
        {!own ? (
          <b>Everything is rented. Nothing is ever bored, and every hour has its price.</b>
        ) : now.last < 12 ? (
          <>
            <b>
              Machine number {own} is needed for only {plural(now.last, 'hour')} a day.
            </b>{' '}
            Renting it for that time would cost {dollars(now.last * m.rentHour)}, and owning it costs{' '}
            {dollars(m.ownDay)}.
          </>
        ) : (
          <b>
            Even your last machine works for {plural(now.last, 'hour')} a day. It’s cheaper than renting
            it.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Neighbors you never meet
const tints: Hue[] = ['good', 'cool', 'warm', 'violet', 'bad']
export function HostsSim({ set: _ }: { set: Sims['hosts'] }) {
  const empty = m.guests.map(() => -1),
    [home, move] = useState<number[]>(empty),
    [held, hold] = useState(0),
    list = m.hosts(home),
    placed = home.filter((h) => h >= 0).length,
    next = (h: number[], from: number) => {
      const waiting = h.flatMap((x, i) => (x < 0 ? [i] : []))
      return waiting.find((i) => i > from) ?? waiting[0] ?? from
    }
  const put = (host: number) => {
    const h = home.map((x, i) => (i === held ? host : x))
    move(h)
    if (host >= 0) hold(next(h, held))
  }
  return (
    <>
      <Goal now={{ placed }} />
      <Units
        label="Machines that somebody has ordered"
        items={m.guests.map((g, i) => ({
          key: g.name,
          say: g.name + (i === held ? ' ✋' : ''),
          sub: `${g.cores} · ${g.gb} GB`,
          hue: i === held ? 'warm' : home[i] < 0 ? 'cool' : 'dim',
          label: `Take ${g.name}, ${g.cores} cores and ${g.gb} GB${home[i] < 0 ? '' : ', now in host ' + (home[i] + 1)}`,
          run: () => hold(i),
        }))}
        wide={86}
      />
      <Row>
        {list.map((_h, i) => (
          <Do key={i} main run={() => put(i)} off={home[held] === i || !m.fits(home, held, i)}>
            {m.guests[held].name} into host {i + 1}
          </Do>
        ))}
        <Do run={() => put(-1)} off={home[held] < 0}>
          Take {m.guests[held].name} out
        </Do>
      </Row>
      <Racks
        label="Three hosts with 16 cores and 64 GB each"
        list={list.map((h, i) => ({
          name: 'Host ' + (i + 1),
          rows: [
            {
              say: `Cores: ${h.free.cores} of 16 free`,
              parts: h.list.map((g) => ({
                part: m.guests[g].cores / m.room.cores,
                hue: tints[g % 5],
                say: m.guests[g].name,
              })),
            },
            {
              say: `Memory: ${h.free.gb} of 64 GB free`,
              parts: h.list.map((g) => ({
                part: m.guests[g].gb / m.room.gb,
                hue: tints[g % 5],
                say: m.guests[g].name,
              })),
            },
          ],
        }))}
      />
      <Row>
        <Do
          run={() => {
            const h = m.firstFit(m.guests.map((_g, i) => i))
            move(h)
            hold(next(h, -1))
          }}
        >
          Always take the first free host
        </Do>
        <Reset
          run={() => {
            move(empty)
            hold(0)
          }}
          off={!placed}
        />
      </Row>
      <Say>
        {placed === m.guests.length ? (
          <b>All ten live in three hosts, and none of them knows about the others.</b>
        ) : list.every((_h, i) => !m.fits(home, held, i)) ? (
          <>
            <b>No host has room for {m.guests[held].name}.</b> There are still cores or memory left, only
            never enough of both in one place.
          </>
        ) : (
          <>Still waiting: {m.guests.length - placed}. Look for guests that need what’s left over.</>
        )}
      </Say>
    </>
  )
}

// ——— Choosing from the menu
export function SizesSim({ set: _ }: { set: Sims['sizes'] }) {
  const [list, order] = useState<m.Order[]>(m.jobs.map(() => ({ family: 0, size: 3 }))),
    [job, look] = useState(0),
    now = m.wholeMenu(list),
    here = now.all[job],
    change = (o: Partial<m.Order>) => order(list.map((x, i) => (i === job ? { ...x, ...o } : x)))
  return (
    <>
      <Goal now={{ month: now.month, tight: now.tight }} />
      <Pick
        label="For which program?"
        options={m.jobs.map((j, i) => [i, j.name] as const)}
        value={job}
        set={look}
      />
      <Pick
        label="Kind of machine"
        options={m.families.map((f, i) => [i, f.name] as const)}
        value={list[job].family}
        set={(family) => change({ family })}
      />
      <Pick
        label="Size"
        options={m.sizes.map((s, i) => [i, s + ' cores'] as const)}
        value={list[job].size}
        set={(size) => change({ size })}
      />
      <Bars
        label={`How full the machine for “${m.jobs[job].name}” is`}
        rows={[
          {
            name: 'Cores',
            part: here.cpu,
            say: `${m.jobs[job].cores} of ${here.cores}`,
            hue: here.cpu > 0.8 ? 'bad' : here.cpu < 0.4 ? 'dim' : 'good',
            limit: 0.8,
          },
          {
            name: 'Memory',
            part: here.memory,
            say: `${m.jobs[job].gb} of ${here.gb} GB`,
            hue: here.memory > 0.8 ? 'bad' : here.memory < 0.4 ? 'dim' : 'good',
            limit: 0.8,
          },
        ]}
      />
      <Receipt
        title="Three machines, one month"
        rows={m.jobs.map((j, i) => ({
          name: `${j.name}: ${m.families[list[i].family].name}, ${now.all[i].cores} cores`,
          sum: dollars(now.all[i].month),
          hue: now.all[i].tight ? 'bad' : undefined,
        }))}
        total={['Total', dollars(now.month)]}
      />
      <Say>
        {here.broken ? (
          <b>“{m.jobs[job].name}” doesn’t fit in there at all.</b>
        ) : here.tight ? (
          <b>That’s tight. There’s no air left for a busy minute.</b>
        ) : here.cpu < 0.4 && here.memory < 0.4 ? (
          <b>Both bars are short. You’re paying for a machine that’s too big.</b>
        ) : here.cpu < 0.4 ? (
          <b>
            The memory is well used, and the cores are bored. Is there a kind with more memory for each
            core?
          </b>
        ) : here.memory < 0.4 ? (
          <b>The cores are busy, and the memory is empty. Is there a kind with less of it?</b>
        ) : (
          <b>That fits well. Both bars are long, and there’s still some air.</b>
        )}
      </Say>
    </>
  )
}

// ——— Saving up for later
export function CreditsSim({ set: _ }: { set: Sims['credits'] }) {
  const [size, take] = useState(1),
    [start, begin] = useState(2),
    [work, more] = useState(180),
    now = m.credits(size, start, work)
  return (
    <>
      <Goal now={{ small: +(size === 1), work, slowed: now.slowed, done: +now.done }} />
      <Pick
        label="Machine"
        options={m.small.map((s, i) => [i, `${s.name}, $${s.month} a month`] as const)}
        value={size}
        set={take}
      />
      <Slide
        label="Pictures to shrink, in minutes of a full core"
        value={work}
        set={more}
        min={60}
        max={300}
        step={30}
        show={clock(work)}
      />
      <Slide label="Start at" value={start} set={begin} max={21} show={start + ':00'} />
      <Hours
        label={`How busy the core is over 24 hours. ${now.slowed ? 'It is slowed down for ' + plural(now.slowed, 'hour') + '.' : 'It is never slowed down.'}`}
        most={1}
        cols={now.used.map((u, h) => [
          { hue: now.wanted[h] - u > 0.01 ? 'bad' : 'good', n: u },
          { hue: 'dim', n: now.wanted[h] - u },
        ])}
      />
      <Key
        items={[
          ['Work done', 'good'],
          ['Slowed down', 'bad'],
          ['Wanted, not allowed', 'dim'],
        ]}
      />
      {size < 2 && (
        <Plot
          label={`Saved minutes over the day, between 0 and ${now.most}`}
          rows={[{ name: 'Saved minutes', at: now.line, hue: 'cool', fill: true }]}
          top={now.most}
          unit="minutes in the piggy bank"
          from="0:00"
          to="24:00"
          h={130}
        />
      )}
      <Stats
        items={[
          ['Finished', now.done ? `${now.end}:00` : 'not today'],
          ['Hours at a crawl', now.slowed],
        ]}
      />
      <Say>
        {size === 2 ? (
          <b>A full core is never slowed down. You pay for all 24 hours of it.</b>
        ) : now.slowed ? (
          <>
            <b>The piggy bank is empty.</b> From then on, the machine only gets{' '}
            {Math.round(m.small[size].base * 100)}% of the core.
          </>
        ) : (
          <b>
            It had saved enough. The work runs at full speed on a machine for ${m.small[size].month}.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Ready to serve
export function BakedSim({ set: _ }: { set: Sims['baked'] }) {
  const [inside, put] = useState<readonly m.Chore[]>([]),
    [every, again] = useState(30),
    now = m.bake(inside, every)
  return (
    <>
      <Goal now={{ ready: now.ready, leaked: now.leaked, stale: now.stale, builds: now.builds }} />
      <Picks
        label="What goes into the image?"
        items={m.chores.map((c) => ({ key: c.key, name: c.name, cost: c.time + ' s' }))}
        on={inside}
        flip={(k) => put(flip(inside, k))}
      />
      <Slide
        label="Build a new image every"
        value={every}
        set={again}
        min={1}
        max={60}
        show={plural(every, 'day')}
      />
      <Times
        label={`A new machine is ready after ${now.ready} seconds`}
        end={Math.max(300, now.ready)}
        rows={now.spans.map((s, i) => ({
          name: s.name,
          spans: [{ from: s.from, to: s.to, look: i ? ('warm' as const) : ('cool' as const) }],
        }))}
        unit="s"
        marks={[{ at: now.ready, say: 's until it’s ready' }]}
      />
      <Stats
        items={[
          ['Ready after', now.ready + ' s'],
          ['People in line by then', now.waiting.toLocaleString('en-US')],
          ['Oldest updates', inside.length ? plural(now.stale, 'day') : 'always fresh'],
        ]}
      />
      <Say>
        {now.leaked ? (
          <b>The password is in the image now. Whoever may start or copy it can read the password.</b>
        ) : now.stale > 14 ? (
          <b>
            Fast, but the updates in there can be {now.stale} days old. Every new machine starts with old
            holes.
          </b>
        ) : now.ready > 120 ? (
          <b>Each new machine does the same chores from the beginning, while people wait.</b>
        ) : (
          <b>Dressed before it wakes up. What changes often or is secret still comes at the start.</b>
        )}
      </Say>
    </>
  )
}

// ——— What’s left in the morning?
export function SurviveSim({ set: _ }: { set: Sims['survive'] }) {
  const [where, put] = useState<m.Place[]>(['own', 'own', 'own']),
    [keep, hold] = useState(false),
    [blow, hit] = useState<m.Blow | ''>(''),
    now = m.morning(where, blow, keep)
  return (
    <>
      <Goal now={{ gone: +(blow === 'delete'), lost: now.lost, stuck: now.stuck, month: now.month }} />
      {m.things.map((t, i) => (
        <Pick
          key={t.name}
          label={`${t.name}, ${t.gb} GB`}
          options={m.shelves3.map((s) => [s.key, s.name] as const)}
          value={where[i]}
          set={(p) => {
            put(where.map((x, j) => (j === i ? p : x)))
            hit('')
          }}
        />
      ))}
      <Toggle on={keep} set={hold}>
        Keep the network disk when the machine is deleted
      </Toggle>
      <Row>
        {(Object.keys(m.blows) as m.Blow[]).map((b) => (
          <Do key={b} main={b === blow} run={() => hit(b)}>
            {m.blows[b]}
          </Do>
        ))}
      </Row>
      <Grid
        label="What’s left"
        head={['', 'Where', 'Afterward']}
        rows={now.rows.map((r) => ({
          key: r.name,
          hue: r.gone ? (r.dear ? 'bad' : 'warm') : r.stuck ? 'warm' : 'good',
          cells: [
            r.name,
            m.shelves3.find((s) => s.key === r.place)!.name,
            r.stuck ? 'Can’t run there' : r.gone ? 'Gone' : blow ? 'Still there' : 'There',
          ],
        }))}
      />
      <Stats
        items={[
          ['Lost for good', now.lost],
          ['A month of storage', dollars(now.month)],
        ]}
      />
      <Say>
        {now.stuck ? (
          <b>
            A database changes a few letters in the middle of a file, thousands of times a day. File
            storage only swaps whole files.
          </b>
        ) : !blow ? (
          'Everything’s in its place. Now let something happen.'
        ) : blow === 'restart' && !now.lost ? (
          <b>A restart is harmless. The machine stays where it is, and so does its disk.</b>
        ) : now.lost ? (
          <b>That’s gone, and nobody asked twice.</b>
        ) : now.again ? (
          <b>The preview pictures are gone. They can be made again from the photos.</b>
        ) : (
          <b>All there. The machine was only a guest in this house.</b>
        )}
      </Say>
    </>
  )
}

// ——— Who does the dishes?
const by = { landlord: 'The landlord', you: 'You, in time', nobody: 'Nobody' } as const
const looks = { landlord: 'cool', you: 'good', nobody: 'bad' } as const
export function WhoseSim({ set: _ }: { set: Sims['whose'] }) {
  const [level, go] = useState(1),
    [done, tick] = useState<readonly number[]>([]),
    now = m.whose(level, done)
  return (
    <>
      <Goal now={{ hit: now.hit, duties: now.duties, own: now.own }} />
      <Pick label="You rent" options={m.levels.map((l, i) => [i, l] as const)} value={level} set={go} />
      <Units
        label="Who takes care of what. Press a duty to do it."
        wide={150}
        items={m.layers.map((l, i) => ({
          key: l.name,
          say: l.name,
          sub: !now.mine[i] ? 'The landlord' : done.includes(i) ? 'You, every week' : 'Yours, not done',
          hue: !now.mine[i] ? 'cool' : done.includes(i) ? 'good' : 'warm',
          run: now.mine[i] ? () => tick(flip(done, i)) : undefined,
          label: `${l.name}: ${done.includes(i) ? 'you take care of it' : 'nobody does it yet'}`,
        }))}
      />
      <Log
        label="A year with seven surprises"
        items={now.list.map((e) => ({
          at: e.month,
          say: (
            <>
              {e.say}. <b>{by[e.by]}</b>
            </>
          ),
          hue: looks[e.by],
        }))}
      />
      <Stats
        items={[
          ['Your duties', now.duties],
          ['Surprises that hit you', now.hit],
          ['Your own program', now.own ? 'possible' : 'no'],
        ]}
      />
      <Say>
        {now.hit ? (
          <b>
            {plural(now.hit, 'surprise')} hit you. The landlord did their part and couldn’t know that
            yours was open.
          </b>
        ) : level === 4 ? (
          <b>
            Hardly any duties, and no room for a program of your own. Two stay with you all the same.
          </b>
        ) : (
          <b>A quiet year. {plural(now.duties, 'duty', 'duties')} were yours, and you did them.</b>
        )}
      </Say>
    </>
  )
}

// ——— Out of the closet
const moves: [m.Step, string][] = [
  ['short', 'Shorten the memory of the address'],
  ['copy', 'Copy all new orders'],
  ['close', 'Close the shop'],
  ['sign', 'Turn the sign'],
  ['open', 'Open the shop'],
  ['off', 'Switch off the closet'],
]
export function MoveinSim({ set: _ }: { set: Sims['movein'] }) {
  const [h, go] = useState(m.closet()),
    now = m.moveOut(h),
    behind = h.old - h.moved
  return (
    <>
      <Goal now={{ moved: now.moved, lost: h.moved ? now.lost : 1, away: now.away, off: +h.off }} />
      <Houses
        label="The closet and the cloud"
        list={[
          {
            name: 'The closet',
            dark: h.off,
            inside: (
              <>
                <p>
                  <b>{h.old.toLocaleString('en-US')}</b> orders
                </p>
                <p>
                  {h.signed ? 'Nobody comes here anymore' : h.closed ? 'Closed' : '2 new ones a minute'}
                </p>
              </>
            ),
          },
          {
            name: 'The cloud',
            hue: h.signed && !h.closed ? 'good' : 'cool',
            inside: (
              <>
                <p>
                  <b>{(h.moved + h.fresh).toLocaleString('en-US')}</b> orders
                </p>
                <p>
                  {h.signed
                    ? h.closed
                      ? 'Closed'
                      : '2 new ones a minute'
                    : behind
                      ? `${behind.toLocaleString('en-US')} missing`
                      : 'Up to date'}
                </p>
              </>
            ),
          },
        ]}
      />
      <Row>
        {moves.map(([k, name]) => (
          <Do
            key={k}
            run={() => go(m.act(h, k))}
            off={
              h.off ||
              (k === 'short' && h.ttl === 1) ||
              (k === 'close' && h.closed) ||
              (k === 'open' && !h.closed) ||
              (k === 'sign' && h.signed)
            }
          >
            {name}
          </Do>
        ))}
        <Reset run={() => go(m.closet())} off={!h.log.length} />
      </Row>
      <Log
        label="What you’ve done"
        items={h.log.slice(-6).map((l) => ({ at: clock(l.at), say: l.say, hue: l.tone }))}
      />
      <Stats
        items={[
          ['Orders only in the closet', behind.toLocaleString('en-US')],
          ['Closed for', clock(h.away)],
          ['Time so far', clock(h.at)],
        ]}
      />
      <Say>
        {h.off && !h.signed ? (
          <b>The closet is dark, and the sign still points to it. Nobody can order anything.</b>
        ) : h.off && behind ? (
          <b>{plural(behind, 'order')} went to the closet after the last copy. They’re gone now.</b>
        ) : h.off ? (
          <b>Everything has moved, and the vacuum cleaner has its closet back.</b>
        ) : h.signed && behind && !h.closed ? (
          <b>{plural(behind, 'order')} came in at the old place after the last copy.</b>
        ) : h.ttl > 1 && !h.signed ? (
          <>
            The old address is remembered for an hour. Turn the sign now, and people keep going to the
            closet.
          </>
        ) : (
          <>While the shop is open, new orders come in behind your back.</>
        )}
      </Say>
    </>
  )
}
