import { useState } from 'react'
import { Do, Goal, paint, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Grid } from './Rig'
import { place, World } from './Nets'
import { n0 } from './Plans.tsx'
import { sites, type Site } from './plans'
import * as m from './ranges'
import type { Sims } from './model'
import './night.css'

const where = sites.map((s) => [s, s] as const satisfies readonly [Site, string])

export function KingdomsSim({ set: _ }: { set: Sims['kingdoms'] }) {
  const [cuts, cut] = useState<number[]>([]),
    [moved, move] = useState<Record<number, number>>({}),
    k = m.kingdoms(cuts, moved)
  return (
    <>
      <Goal now={{ largest: k.largest, worst: k.worst, ranges: k.list.length }} />
      <div className="nw-keys" role="group" aria-label="The catalog, from A to V">
        {m.blocks.map(([name, , writes], i) => {
          const at = k.list.findIndex((r) => i >= r.from && i < r.to)
          return (
            <span key={name}>
              {i > 0 && (
                <button
                  className="cut"
                  aria-label={`Cut before ${name}`}
                  aria-pressed={cuts.includes(i)}
                  onClick={() => cut(cuts.includes(i) ? cuts.filter((c) => c !== i) : [...cuts, i])}
                />
              )}
              <b style={{ background: paint(k.list[at].server) }}>
                <i style={{ height: 6 + writes * 2.4 }} />
                {name}
              </b>
            </span>
          )
        })}
      </div>
      <div className="nw-realms">
        {k.list.map((r) => (
          <button
            key={r.from}
            style={{ background: paint(r.server) }}
            onClick={() => move({ ...moved, [r.from]: (r.server + 1) % 5 })}
            aria-label={`Move the range from ${m.blocks[r.from][0]} to the next server`}
          >
            <b>
              {m.blocks[r.from][0]} to {m.blocks[r.to - 1][0]}
            </b>
            <small>
              {r.mb} MB · server {r.server + 1}
            </small>
          </button>
        ))}
      </div>
      <Bars
        label="Writes on each server"
        rows={k.load.map((n, i) => ({
          name: `Server ${i + 1}`,
          part: n / 100,
          say: `${n0(n)}%`,
          hue: n > 35 ? 'bad' : 'good',
        }))}
      />
      <Say>
        {k.largest > 512
          ? 'Tap a gap to cut there. The dark bars show where most of the writing happens.'
          : k.worst > 35
            ? 'All small enough. But one server still has most of the work. Where are the tallest bars?'
            : 'Nothing’s too large, and nobody’s overloaded. Each piece now has its own leader and its own copies.'}
      </Say>
    </>
  )
}

export function LeaderhomeSim({ set: _ }: { set: Sims['leaderhome'] }) {
  const [lead, choose] = useState<Site>('Hilo'),
    [follow, go] = useState(false),
    [e, often] = useState(3),
    [hour, at] = useState(2),
    every = [1, 2, 4, 8, 12][e],
    r = m.leaders({ lead, follow, every }),
    now = r.day[hour],
    awake = m.awake(hour),
    top = Math.max(...r.day.map((d) => d.ms), 260)
  return (
    <>
      <Goal now={{ mean: r.mean, moves: r.moves, follow: +follow }} />
      {!follow && (
        <Pick<Site> label="The leader lives in" options={[...where]} value={lead} set={choose} />
      )}
      <Toggle on={follow} set={go}>
        The leader moves to wherever it’s night
      </Toggle>
      {follow && (
        <Slide
          label="Think about it every"
          value={e}
          set={often}
          min={0}
          max={4}
          show={plural(every, 'hour')}
        />
      )}
      <Slide
        label="Time of day"
        value={hour}
        set={at}
        min={0}
        max={23}
        show={`${String(hour).padStart(2, '0')}:00 UTC`}
      />
      <World label={`The leader is in ${now.lead}`} live>
        {awake
          .filter((s) => s !== now.lead)
          .map((s) => {
            const [a, b] = [place(s), place(now.lead)]
            return <line key={s} className="nw-link" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
          })}
        {sites.map((s) => {
          const [x, y] = place(s)
          return (
            <g
              key={s}
              className="nw-seat"
              data-lead={s === now.lead || undefined}
              data-day={!awake.includes(s) || undefined}
            >
              <circle cx={x} cy={y} r={s === now.lead ? 15 : 9} />
              <text x={x} y={y + 30}>
                {awake.includes(s) ? `${s} ${n0(m.writeFrom(s, now.lead))} ms` : s}
              </text>
            </g>
          )
        })}
      </World>
      <div className="nw-minutes nw-hours" role="img" aria-label="How long a write takes at each hour">
        {r.day.map((d, i) => (
          <i key={i} data-now={i === hour || undefined}>
            <b style={{ height: `${(d.ms / top) * 100}%`, background: paint(sites.indexOf(d.lead)) }} />
            {i % 6 === 0 && <small>{String(i).padStart(2, '0')}:00</small>}
          </i>
        ))}
      </div>
      <Stats
        items={[
          ['A write takes, on average', `${n0(r.mean)} ms`],
          ['Moves per day', r.moves],
        ]}
      />
      <Say>
        {follow
          ? r.moves > 4
            ? 'Quick, but the leader’s always packing. Each move costs a short pause.'
            : 'Where it’s night, somebody writes. The leader goes there, and most of the time it’s close.'
          : 'One place for the whole day. For some mountains it’s good, for others it’s the other end of the world.'}
      </Say>
    </>
  )
}

export function HonestclockSim({ set: _ }: { set: Sims['honestclock'] }) {
  const [unsure, admit] = useState(1),
    [drift, off] = useState(8),
    [wait, hold] = useState(false),
    r = m.honest({ unsure, drift, wait }),
    from = 90,
    span = 60,
    x = (t: number) => 14 + ((t - from) / span) * 392
  const clock = (y: number, c: number, stamp: number, name: string) => (
    <g>
      <rect
        x={x(c - unsure)}
        y={y - 11}
        width={Math.max(4, x(c + unsure) - x(c - unsure))}
        height={22}
        rx={6}
        className="site"
      />
      <path d={`M${x(c)} ${y - 11}v22`} className="hand" />
      <circle cx={x(stamp)} cy={y} r={6} />
      <text x={14} y={y - 20} className="left">
        {name}: stamp {stamp.toFixed(0)}
      </text>
    </g>
  )
  return (
    <>
      <Goal now={{ drift, right: +r.right, wait: r.waited, honest: +r.honest }} />
      <Slide
        label="The clocks are apart by"
        value={drift}
        set={off}
        min={0}
        max={16}
        show={`${drift} ms`}
      />
      <Slide
        label="Each one admits"
        value={unsure}
        set={admit}
        min={1}
        max={12}
        show={`± ${unsure} ms`}
      />
      <Toggle on={wait} set={hold}>
        Wait until the stamp is certainly in the past
      </Toggle>
      <svg
        className="nw-river"
        viewBox="0 0 420 176"
        role="img"
        aria-label="Two writes, one after the other"
      >
        <path d="M14 46H406M14 116H406" className="flow thin" />
        {r.waited > 0 && (
          <rect
            x={x(r.first.real)}
            y={60}
            width={x(r.first.real + r.waited) - x(r.first.real)}
            height={12}
            rx={4}
            className="pause"
          />
        )}
        {clock(46, r.first.clock, r.first.stamp, 'First, in Palma')}
        {clock(116, r.second.clock, r.second.stamp, 'Then, in Hilo')}
        <path
          d={`M${x(r.done)} 52L${x(r.second.real)} 104`}
          className="tie"
          data-how={r.right ? 'right' : 'wrong'}
        />
        {[90, 110, 130, 150].map((t) => (
          <text key={t} className="tick" x={x(t) + (t === 90 ? 8 : t === 150 ? -12 : 0)} y={158}>
            {t}
          </text>
        ))}
        <text className="tick" x={210} y={173}>
          the true time, in ms
        </text>
      </svg>
      <Stats
        items={[
          ['Stamps in the right order', r.right ? 'yes' : 'no'],
          ['Waited for certainty', `${r.waited} ms`],
        ]}
      />
      <Say>
        {!r.honest
          ? 'The clocks are further off than they admit. Then all promises are void, with or without waiting.'
          : r.right
            ? wait
              ? 'When the first write is reported as done, its stamp is in the past, on every clock in the world.'
              : 'It worked out. But only because the clocks happen to be close enough.'
            : 'The second write came later, and it has the smaller stamp. Whoever sorts by stamps gets history the wrong way around.'}
      </Say>
    </>
  )
}

const servers = Object.keys(m.offsets) as m.Server[]
export function HybridSim({ set: _ }: { set: Sims['hybrid'] }) {
  const [who, add] = useState<m.Server[]>(['Palma', 'Andes']),
    [on, mix] = useState(false),
    list = m.stamped(who, on),
    back = list.filter((x) => x.back).length
  return (
    <>
      <Goal
        now={{
          notes: who.length,
          back,
          writers: new Set(who).size,
          ahead: Math.max(...list.map((n) => n.time - n.real)),
        }}
      />
      <Toggle on={on} set={mix}>
        Never behind what you’ve just read
      </Toggle>
      <Row>
        {servers.map((s) => (
          <Do key={s} off={who.length >= 8} run={() => add([...who, s])}>
            {s} answers
          </Do>
        ))}
        <Reset run={() => add([])} />
      </Row>
      <Grid
        label="The notes and their stamps"
        head={['Who', 'True time', 'Own clock', 'Stamp', 'After the last one?']}
        rows={list.map((x, i) => ({
          key: String(i),
          hue: x.back ? 'bad' : undefined,
          cells: [
            x.who,
            x.real,
            x.clock,
            on ? `${x.time} . ${x.count}` : x.time,
            i ? (x.back ? 'no!' : 'yes') : '–',
          ],
        }))}
      />
      <Say>
        {back
          ? `${plural(back, 'answer')} ${back === 1 ? 'has' : 'have'} a smaller stamp than the note that came before. The Andes are 40 ms ahead, and Hilo is 30 ms behind.`
          : on && who.length > 3
            ? 'The time stays close to the true one, and where that isn’t enough, a counter helps.'
            : 'Everyone answers the note right before. Let all three take turns.'}
      </Say>
    </>
  )
}

const ago = (s: number) =>
  s === 0
    ? 'right now'
    : s < 60
      ? `${plural(s, 'second')} ago`
      : s < 3600
        ? `${plural(s / 60, 'minute')} ago`
        : `${plural(s / 3600, 'hour')} ago`
export function PastreadSim({ set: _ }: { set: Sims['pastread'] }) {
  const [from, go] = useState<Site>('Hilo'),
    [a, back] = useState(0),
    [k, hold] = useState(0),
    keep = m.keeps[k],
    age = m.ages[a],
    r = m.past({ from, age, keep })
  return (
    <>
      <Goal now={{ ms: r.ms, age, keep, space: r.space, home: +(from === 'Palma') }} />
      <Pick<Site> label="You are in" options={[...where]} value={from} set={go} />
      <Slide label="Show me Mira, as of" value={a} set={back} min={0} max={6} show={ago(age)} />
      <Slide
        label="Keep old versions for"
        value={k}
        set={hold}
        min={0}
        max={4}
        show={keep < 48 ? plural(keep, 'hour') : plural(keep / 24, 'day')}
      />
      <div className="nw-past" role="img" aria-label="The versions of Mira’s brightness">
        {m.story.map(([t, v]) => (
          <p
            key={t}
            data-hot={r.seen?.[0] === t || undefined}
            data-off={(t > keep * 3600 && r.seen?.[0] !== t) || undefined}
          >
            <b>{v}</b>
            <small>
              {t < 60 ? `${t} s ago` : t < 86400 ? `${n0(t / 3600)} h ago` : `${n0(t / 86400)} days ago`}
            </small>
          </p>
        ))}
      </div>
      <Stats
        items={[
          ['Answer from', r.old || from === 'Palma' ? `the copy in ${from}` : 'the leader in Palma'],
          ['It takes', `${n0(r.ms)} ms`],
          ['Space for old versions', `+${r.space}%`],
        ]}
      />
      <Say>
        {r.gone
          ? 'Nobody kept a version from that time. The past has been tidied up.'
          : r.old
            ? 'Up to three seconds ago, nothing can change anymore. So the copy next door may answer.'
            : from === 'Palma'
              ? 'You’re sitting next to the leader. Not everyone’s that lucky.'
              : 'The copy next door can’t be sure whether something new is just being written. So it asks the leader.'}
      </Say>
    </>
  )
}

export function TworealmsSim({ set: _ }: { set: Sims['tworealms'] }) {
  const [safe, use] = useState(false),
    [d, go] = useState(m.fresh),
    [seen, note] = useState({ kept: 0, undone: 0, mixed: 0 }),
    steps = m.steps(safe),
    over = d.step >= steps.length
  const read = () => {
    const n = m.look(d)
    go(n)
    if (!n.read || n.read.includes('wait')) return
    const both = new Set(n.read).size
    if (both > 1) note({ ...seen, mixed: seen.mixed + 1 })
    else if (d.dead)
      note(n.read[0] === 'new' ? { ...seen, kept: seen.kept + 1 } : { ...seen, undone: seen.undone + 1 })
  }
  return (
    <>
      <Goal now={{ ...seen, safe: +safe }} />
      <Toggle
        on={safe}
        set={(v) => {
          use(v)
          go(m.fresh())
          note({ kept: 0, undone: 0, mixed: 0 })
        }}
      >
        Drafts first, and one record that decides
      </Toggle>
      <div className="nw-deal">
        {['Andes: Mira is Pilar’s', 'Hilo: Vega is Kai’s'].map((name, i) => (
          <section key={name} data-how={d.cells[i]}>
            <small>{name.split(':')[0]}</small>
            <b>
              {d.cells[i] === 'new'
                ? 'swapped'
                : d.cells[i] === 'draft'
                  ? 'draft: swapped'
                  : name.split(': ')[1]}
            </b>
            {d.read && (
              <em>
                Elin sees:{' '}
                {d.read[i] === 'new' ? 'swapped' : d.read[i] === 'old' ? 'not swapped' : 'please wait'}
              </em>
            )}
          </section>
        ))}
        {safe && (
          <section data-how={d.record}>
            <small>Record</small>
            <b>{{ none: '–', open: 'open', done: 'done', off: 'called off' }[d.record]}</b>
          </section>
        )}
      </div>
      <Row>
        <Do main off={over || d.dead} run={() => go(m.onward(d, safe))}>
          {over ? 'All done' : steps[d.step]}
        </Do>
        <Do off={d.dead || !d.step || over} run={() => go({ ...d, dead: true, read: null })}>
          The program crashes
        </Do>
        <Do off={!d.step} run={read}>
          Elin reads both
        </Do>
        <Reset name="Start again" run={() => go(m.fresh())} />
      </Row>
      <Stats
        items={[
          ['Crash, and both swapped', seen.kept],
          ['Crash, and none swapped', seen.undone],
          ['Only one swapped', seen.mixed],
        ]}
      />
      <Say>
        {d.read
          ? d.read.includes('wait')
            ? 'There’s a draft, and its record is open. The program is still alive, so Elin waits for a moment.'
            : new Set(d.read).size > 1
              ? 'Half a swap. Mira and Vega now belong to the same person, or to nobody.'
              : d.dead
                ? d.read[0] === 'new'
                  ? 'The record says “done”. So the drafts count, even though nobody tidied up.'
                  : 'The record was never finished. So the drafts don’t count, and Elin throws them away.'
                : 'Elin sees both sides from the same moment.'
          : d.dead
            ? 'The program is gone. What does Elin see now?'
            : 'Pilar and Kai swap their stars. One row is in the Andes, the other one in Hilo.'}
      </Say>
    </>
  )
}

export function SunnydaysSim({ set: _ }: { set: Sims['sunnydays'] }) {
  const [catalog, read] = useState<'palma' | 'near'>('palma'),
    [plan, book] = useState<'many' | 'near'>('near'),
    [trips, go] = useState(6),
    y = m.year({ catalog, plan, trips })
  return (
    <>
      <Goal now={{ sunny: y.sunny, wrong: y.wrong, trips, page: y.page }} />
      <Pick<'palma' | 'near'>
        label="Whoever looks something up in the catalog asks"
        options={[
          ['palma', 'the leader in Palma'],
          ['near', 'the nearest copy'],
        ]}
        value={catalog}
        set={read}
      />
      <Pick<'many' | 'near'>
        label="Whoever books a telescope asks"
        options={[
          ['many', 'a majority of the copies'],
          ['near', 'the nearest copy'],
        ]}
        value={plan}
        set={book}
      />
      <Slide label="Questions for one page" value={trips} set={go} min={1} max={10} />
      <Bars
        label="A year of waiting"
        rows={[
          {
            name: '361 sunny days',
            part: Math.min(1, y.sunny / 12000),
            say: `${n0(y.sunny)} h`,
            hue: y.sunny > 1000 ? 'bad' : 'good',
          },
          { name: '4 days with a cut line', part: y.late / 12000, say: `${n0(y.late)} h`, hue: 'warm' },
        ]}
      />
      <Stats
        items={[
          ['One page takes', `${n0(y.page)} ms`],
          ['Booked twice per year', y.wrong],
          ['Refused during a cut', y.failed ? `${n0(y.failed)} pages` : plural(y.refused, 'booking')],
        ]}
      />
      <Say>
        {y.wrong
          ? 'The nearest copy is quick, and sometimes a second behind. For bookings, that’s a second too much.'
          : y.sunny > 1000
            ? 'Everyone worries about the cut line. But most of the waiting happens on days when nothing’s wrong.'
            : 'Quick where it may be a second old, and careful where it can’t be. That’s two answers in one system.'}
      </Say>
    </>
  )
}

export function FivetablesSim({ set: _ }: { set: Sims['fivetables'] }) {
  const [way, choose] = useState<m.Way[]>(['palma', 'palma', 'palma', 'palma', 'palma']),
    fit = way.map((w, i) => m.suits(i, w)),
    fits = fit.filter((f) => f.all).length
  return (
    <>
      <Goal now={{ fits }} />
      <div className="nw-tables">
        {m.tables.map((t, i) => (
          <section key={t.name} data-ok={fit[i].all || undefined}>
            <Pick<m.Way>
              label={t.name}
              options={(Object.keys(m.ways) as m.Way[]).map(
                (w) => [w, m.ways[w].name] as [m.Way, string],
              )}
              value={way[i]}
              set={(w) => choose(way.map((x, k) => (k === i ? w : x)))}
            />
            <small>{t.say}</small>
            <p className="nw-fit">
              <span data-off={!fit[i].read || undefined}>read {m.ways[way[i]].read} ms</span>
              <span data-off={!fit[i].write || undefined}>write {m.ways[way[i]].write} ms</span>
              <span data-off={!fit[i].exact || undefined}>
                {m.ways[way[i]].exact ? 'exact' : 'roughly'}
              </span>
            </p>
          </section>
        ))}
      </div>
      <Say>
        {fits === 5
          ? `Five tables, ${['', '', 'two', 'three', 'four'][new Set(way).size]} different ways, one database. Nobody waits for something they don’t need.`
          : `${plural(fits, 'table')} of five ${fits === 1 ? 'has' : 'have'} what they need. Crossed out is what doesn’t fit.`}
      </Say>
    </>
  )
}
