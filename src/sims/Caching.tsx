import { useState } from 'react'
import { StepForward } from 'lucide-react'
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
  Transport,
  useClock,
} from './kit'
import { n0 } from './Gear'
import { Bars, flip, Log, Picks, Plot } from './Rig'
import type { Sims } from './model'
import * as m from './caching'

// ——— The second time is free
export function HitrateSim({ set: _ }: { set: Sims['hitrate'] }) {
  const [places, build] = useState(10),
    [taste, choose] = useState(1)
  const now = m.hits(places, taste),
    top = m.want(taste, 0)
  return (
    <>
      <Goal now={{ trips: now.trips, places }} />
      <Pick
        label="What do people ask for?"
        options={m.tastes.map((t, i) => [i, t.name] as const)}
        value={taste}
        set={choose}
      />
      <Slide
        label="Places on the shelf"
        value={places}
        set={build}
        min={0}
        max={1000}
        step={10}
        show={places + ' of 1,000'}
      />
      <Stage
        h={132}
        label={`${places} of 1,000 products are on the shelf, the most popular ones first.`}
      >
        {range(76).map((i) => {
          const k = Math.floor((i / 75) ** 2 * 999),
            h = 6 + (taste === 2 ? 40 : Math.sqrt(m.want(taste, k) / top) * 92)
          return (
            <rect
              key={i}
              className={'rg-shape ' + (k < places ? 'good' : 'dim')}
              strokeWidth={0.9}
              x={10 + i * 5}
              y={108 - h}
              width={4.2}
              height={h}
              rx={1.4}
            />
          )
        })}
        <path className="rg-axis" d="M8 109H394" />
        <text className="rg-ink soft start" x={8} y={126}>
          asked for often
        </text>
        <text className="rg-ink soft" x={352} y={126}>
          hardly ever
        </text>
      </Stage>
      <Bars
        label="What happens to 1,000 requests per second"
        rows={[
          { name: 'From the shelf', part: now.hit / 100, say: now.hit.toFixed(1) + '%', hue: 'good' },
          {
            name: 'From the database',
            part: now.trips / m.asked,
            say: n0(now.trips) + ' per second',
            hue: 'bad',
          },
        ]}
      />
      <Say>
        <b>An answer takes {now.ms.toFixed(now.ms < 10 ? 1 : 0)} ms on average.</b>{' '}
        {taste === 2
          ? 'If everybody wants something else, a shelf hardly helps, unless it holds everything.'
          : places
            ? `One in ${n0(m.asked / Math.max(1, now.trips))} requests still goes to the database.`
            : 'Without a shelf, everything goes to the database.'}
      </Say>
    </>
  )
}

// ——— What stays, what goes?
export function EvictSim({ set: _ }: { set: Sims['evict'] }) {
  const [rule, choose] = useState<m.Rule>('first'),
    [robot, let_] = useState(false),
    [s, put] = useState(m.empty())
  const list = robot ? m.withRobot : m.normal,
    done = s.t >= list.length,
    step = () => put((x) => (x.t < list.length ? m.serve(x, rule, list[x.t]) : x))
  const [on, turn] = useClock(() => {
    if (done) return false
    step()
  }, 330)
  const fresh = () => {
    turn(false)
    put(m.empty())
  }
  const color = (c: string) => (/\d/.test(c) ? '#c9ced8' : paint(c.charCodeAt(0) - 65))
  return (
    <>
      <Goal now={{ hits: s.hits, robot: +robot, steps: s.t }} />
      <Pick
        label="Who has to leave when it’s full?"
        options={[
          ['first', 'Who came first'],
          ['unused', 'Who was idle longest'],
          ['rare', 'Who’s asked for least'],
          ['trial', 'New ones before regulars'],
        ]}
        value={rule}
        set={(r) => {
          choose(r)
          fresh()
        }}
      />
      <Row>
        <Toggle
          on={robot}
          set={(r) => {
            let_(r)
            fresh()
          }}
        >
          A search robot looks at everything once
        </Toggle>
      </Row>
      <Stage
        h={170}
        label={`The shelf holds ${s.slots.map((x) => x.item).join(', ') || 'nothing'}. ${s.hits} of ${s.t} requests were found on it.`}
      >
        {list.slice(s.t, s.t + 11).map((c, i) => (
          <g key={s.t + i}>
            <circle
              cx={38 + i * 33}
              cy={32}
              r={13 - Math.min(4, i * 0.4)}
              fill={color(c)}
              stroke="#15171b"
              strokeWidth={i ? 1.4 : 2.8}
            />
            <text className="rg-ink dark" x={38 + i * 33} y={36.5}>
              {c}
            </text>
          </g>
        ))}
        {range(m.places).map((i) => {
          const x = s.slots[i],
            fresh = !!x && x.used === s.t
          return (
            <g key={i}>
              <rect
                x={60 + i * 72}
                y={74}
                width={62}
                height={54}
                rx={11}
                fill={x ? color(x.item) : 'none'}
                stroke={x ? '#15171b' : 'var(--dim)'}
                strokeWidth={fresh ? 3.4 : 1.8}
                strokeDasharray={x ? undefined : '5 5'}
              />
              {x && (
                <>
                  <text className="rg-ink dark" x={91 + i * 72} y={100}>
                    {x.item}
                  </text>
                  <text
                    className="rg-ink dark"
                    x={91 + i * 72}
                    y={118}
                    style={{ fontSize: 11, fontWeight: 500 }}
                  >
                    {rule === 'first'
                      ? `came at ${x.came}`
                      : rule === 'unused'
                        ? `used at ${x.used}`
                        : rule === 'rare'
                          ? `${x.times} ×`
                          : x.earned
                            ? 'regular'
                            : 'new'}
                  </text>
                </>
              )}
            </g>
          )
        })}
        <text className="rg-ink soft" x={200} y={156}>
          {s.last === 'hit'
            ? 'Found on the shelf'
            : s.last === 'miss'
              ? `Not there. Fetched it${s.out ? `, and ${s.out} had to go` : ''}`
              : 'The next one is on the left'}
        </text>
      </Stage>
      <Transport on={on} turn={turn} step={step} reset={fresh} done={done} fresh={!s.t} />
      <Say>
        <b>
          {s.hits} of {s.t} found on the shelf.
        </b>{' '}
        {robot && done
          ? rule === 'trial' || rule === 'rare'
            ? 'The robot came and went, and the regulars kept their places.'
            : 'The robot has swept the shelf clean, with things that nobody will ever ask for again.'
          : done
            ? 'Try another rule with the same visitors.'
            : ''}
      </Say>
    </>
  )
}

// ——— Old news
export function OldnewsSim({ set: _ }: { set: Sims['oldnews'] }) {
  const [keep, hold] = useState(20),
    [tell, call] = useState(false)
  const now = m.news(keep, tell),
    x = (t: number) => 14 + (t / 60) * 372,
    spans = (list: number[]) => {
      const out: [number, number, number][] = []
      list.forEach((v, t) =>
        out.length && out.at(-1)![2] === v ? (out.at(-1)![1] = t + 1) : out.push([t, t + 1, v]),
      )
      return out
    }
  return (
    <>
      <Goal now={{ old: now.old, asks: now.asks, worst: now.worst }} />
      <Slide
        label="Keep the copy for"
        value={keep}
        set={hold}
        min={1}
        max={60}
        show={plural(keep, 'minute')}
      />
      <Row>
        <Toggle on={tell} set={call}>
          The database tells the cache about changes
        </Toggle>
      </Row>
      <Stage
        h={150}
        label={`Within an hour, the price changes ${m.changes.length} times. For ${now.old} minutes, visitors see an old one.`}
      >
        {(
          [
            ['The real price', now.truth, 26],
            ['What visitors see', now.shown, 84],
          ] as const
        ).map(([name, list, y]) => (
          <g key={name}>
            <text className="rg-ink soft start" x={14} y={y - 7}>
              {name}
            </text>
            {spans(list).map(([a, b, v]) => (
              <rect
                key={a}
                x={x(a)}
                y={y}
                width={Math.min(x(60), x(b)) - x(a)}
                height={24}
                fill={paint(v)}
                stroke="#15171b"
                strokeWidth={1.4}
                rx={3}
              />
            ))}
          </g>
        ))}
        {now.shown.map(
          (s, t) =>
            s !== now.truth[t] &&
            t < 60 && (
              <rect
                key={t}
                className="rg-shape bad"
                stroke="none"
                x={x(t)}
                y={112}
                width={372 / 60}
                height={9}
              />
            ),
        )}
        <text className="rg-ink soft start" x={14} y={142}>
          red: shows an old price
        </text>
        <text className="rg-ink soft" x={366} y={142}>
          1 hour
        </text>
      </Stage>
      <Stats
        items={[
          ['Old price shown', plural(now.old, 'minute')],
          ['Longest stretch', plural(now.worst, 'minute')],
          ['Questions to the database', String(now.asks)],
        ]}
      />
      <Say>
        <b>
          {now.old
            ? `For ${plural(now.old, 'minute')} of this hour, the page is wrong.`
            : 'The page is always right.'}
        </b>{' '}
        {tell
          ? 'The call makes it quick. The limit is still there, in case a call gets lost.'
          : keep < 4
            ? 'But now the database is asked nearly all the time.'
            : 'A shorter limit is fresher and costs more questions.'}
      </Say>
    </>
  )
}

// ——— Everyone at once
export function StampedeSim({ set: _ }: { set: Sims['stampede'] }) {
  const [fans, come] = useState(400),
    [on, set] = useState<m.Guard[]>([])
  const now = m.stampede(fans, on)
  return (
    <>
      <Goal now={{ fans, peak: now.peak, wait: now.wait }} />
      <Slide label="Visitors per second" value={fans} set={come} min={10} max={1000} step={10} />
      <Picks label="What do you do about it?" items={m.guards} on={on} flip={(k) => set(flip(on, k))} />
      <Plot
        label={`Questions to the database over 40 seconds. The copy expires after 20, and the peak is ${n0(now.peak)}.`}
        rows={[
          {
            name: 'Questions at the same time',
            hue: now.peak > 50 ? 'bad' : 'good',
            at: now.trips,
            fill: true,
          },
        ]}
        top={Math.max(20, now.peak * 1.15)}
        limit={now.peak > 50 ? { at: 50, say: 'the database can take 50' } : undefined}
        marks={[{ x: 0.52, say: 'the copy expires' }]}
        from="0"
        to="40 seconds"
      />
      <Say>
        {now.peak > 50 ? (
          <>
            <b>{n0(now.peak)} people ask the database for the same thing.</b> One answer would have been
            enough for all of them.
          </>
        ) : now.wait ? (
          <>
            <b>One question. But everybody waits two seconds for it.</b> Can you spare them that?
          </>
        ) : (
          <>
            <b>{now.peak === 1 ? 'One question' : plural(now.peak, 'question')}, and nobody waits.</b>{' '}
            The visitors have no idea that anything has expired.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Who writes first?
export function WritersSim({ set: _ }: { set: Sims['writers'] }) {
  const [order, choose] = useState<m.Order>('baseFirst'),
    [s, set] = useState(m.scene())
  const all = m.orders(order),
    done = m.settled(s),
    bad = m.wrong(s),
    plan = m.steps[order]
  const box = (x: number, name: string, value: string, hue: string) => (
    <g>
      <rect className={'rg-shape ' + hue} x={x} y={14} width={120} height={56} rx={12} />
      <text className="rg-ink dark" x={x + 60} y={36}>
        {name}
      </text>
      <text className="rg-ink dark" x={x + 60} y={59} style={{ fontSize: 18 }}>
        {value}
      </text>
    </g>
  )
  return (
    <>
      <Goal now={{ bad: +bad, first: +(order === 'baseFirst'), done: +done, safe: +(all.bad === 0) }} />
      <Pick
        label="What does the boss do first?"
        options={[
          ['cacheFirst', 'Clear the cache'],
          ['baseFirst', 'Write to the database'],
          ['ticket', 'Database first, with tickets'],
        ]}
        value={order}
        set={(o) => {
          choose(o)
          set(m.scene())
        }}
      />
      <Stage
        h={84}
        label={`The database says ${s.base} dollars. The cache says ${s.cache === null ? 'nothing' : s.cache + ' dollars'}.`}
      >
        {box(60, 'Database', '$' + s.base, 'cool')}
        {box(
          220,
          'Cache',
          s.cache === null ? 'empty' : '$' + s.cache,
          s.cache === null ? 'dim' : bad ? 'bad' : 'good',
        )}
      </Stage>
      <Row>
        <Do
          run={() => set(m.act(s, order, 'reader'))}
          off={s.r >= 3}
          label={s.r < 3 ? 'Reader: ' + plan.reader[s.r] : 'Reader is done'}
        >
          <StepForward />
          Reader: {s.r < 3 ? plan.reader[s.r].toLowerCase() : 'done'}
        </Do>
        <Do
          run={() => set(m.act(s, order, 'writer'))}
          off={s.w >= 2}
          label={s.w < 2 ? 'Boss: ' + plan.writer[s.w] : 'Boss is done'}
        >
          <StepForward />
          Boss: {s.w < 2 ? plan.writer[s.w][0].toLowerCase() + plan.writer[s.w].slice(1) : 'done'}
        </Do>
        <Reset run={() => set(m.scene())} off={!s.log.length} />
      </Row>
      <Log
        label="What happened"
        items={s.log.map((x, i) => ({
          at: i + 1 + '.',
          say: x,
          hue: x.startsWith('Boss') ? ('warm' as const) : undefined,
        }))}
      />
      <Say>
        {bad ? (
          <>
            <b>
              The database says $8, and the cache says $9. It’ll stay that way until the copy expires.
            </b>
          </>
        ) : done ? (
          <>
            <b>This time, it went well.</b> Start over and mix the steps in another order.
          </>
        ) : (
          'Two programs run at the same time. You decide who takes the next step.'
        )}{' '}
        Of the {all.all} possible orders, {all.bad ? `${all.bad} go wrong` : 'none goes wrong'}.
      </Say>
    </>
  )
}

// ——— Layer upon layer
export function OnionSim({ set: _ }: { set: Sims['onion'] }) {
  const [seconds, set] = useState([300, 60, 30, 60]),
    [purge, clear] = useState(false)
  const now = m.onion(seconds, purge)
  return (
    <>
      <Goal now={{ oldest: now.oldest, base: now.base }} />
      {m.layers.map((l, i) => (
        <Slide
          key={l.name}
          label={l.name}
          value={seconds[i]}
          set={(n) => set(seconds.map((s, k) => (k === i ? n : s)))}
          max={300}
          step={10}
          show={seconds[i] ? seconds[i] + ' s' : 'off'}
        />
      ))}
      <Row>
        <Toggle on={purge} set={clear}>
          Clear the edge and the shared cache when a price changes
        </Toggle>
      </Row>
      <Bars
        label="How many requests get this far"
        rows={[
          ...m.layers.map((l, i) => ({
            name: l.name,
            part: now.reach[i] / 2000,
            say: n0(now.reach[i]) + ' per second',
            hue: 'cool' as const,
          })),
          {
            name: 'Database',
            part: now.base / 2000,
            say: n0(now.base) + ' per second',
            hue: now.base > 100 ? ('bad' as const) : ('good' as const),
          },
        ]}
      />
      <Say>
        <b>
          In the worst case, somebody sees a price that’s{' '}
          {now.oldest < 120 ? now.oldest + ' seconds' : (now.oldest / 60).toFixed(1) + ' minutes'} old.
        </b>{' '}
        {purge
          ? 'You can’t reach into people’s browsers, or into the memory of each server.'
          : 'The limits add up, because each layer may hand on a copy that was already old.'}
      </Say>
    </>
  )
}

// ——— The celebrity
export function CelebritySim({ set: _ }: { set: Sims['celebrity'] }) {
  const [fans, come] = useState(40),
    [copies, make] = useState(1),
    [near, keep] = useState(false)
  const now = m.fame(fans, copies, near)
  return (
    <>
      <Goal now={{ fans, top: now.top, writes: now.writes }} />
      <Slide
        label="Requests for the star"
        value={fans}
        set={come}
        max={80}
        step={5}
        show={fans + '% of all'}
      />
      <Count label="Copies of the star’s page" value={copies} set={make} max={12} />
      <Row>
        <Toggle on={near} set={keep}>
          All 30 web servers keep the star for 2 seconds
        </Toggle>
      </Row>
      <Stage
        h={172}
        label={`Load of the 12 cache servers. The fullest one gets ${n0(now.top)} requests per second and can take 1,000.`}
      >
        {now.load.map((l, i) => {
          const h = Math.min(132, (l / 3000) * 132)
          return (
            <g key={i}>
              <rect
                className={'rg-shape ' + (l > m.node ? 'bad' : i < copies && fans ? 'warm' : 'cool')}
                x={14 + i * 31.4}
                y={148 - h}
                width={25}
                height={h}
                rx={4}
                strokeWidth={1.6}
              />
              {i < copies && !!fans && (
                <text className="rg-ink" x={26.5 + i * 31.4} y={142 - h}>
                  ★
                </text>
              )}
            </g>
          )
        })}
        <path className="rg-axis" d="M8 148H394" />
        <path d="M8 104H394" stroke="var(--ink)" strokeDasharray="6 5" strokeWidth={1.6} />
        <text className="rg-ink soft start" x={8} y={166}>
          12 cache servers, each can take 1,000
        </text>
      </Stage>
      <Stats
        items={[
          ['Fullest server', n0(now.top) + ' per second'],
          ['Places to change after a post', String(now.writes)],
        ]}
      />
      <Say>
        {now.top > m.node ? (
          <>
            <b>Server 1 is drowning, and eleven others are bored.</b> More servers wouldn’t help, because
            the star’s page lives on only {copies === 1 ? 'one' : copies} of them.
          </>
        ) : near ? (
          <>
            <b>The fans don’t even get this far.</b> Each web server asks once every two seconds, and
            that’s it.
          </>
        ) : (
          <>
            <b>The fans are spread over {plural(copies, 'server')}.</b> But each new post has to be
            changed in {plural(copies, 'place')}.
          </>
        )}
      </Say>
    </>
  )
}

// ——— The cache is empty
export function ColdcacheSim({ set: _ }: { set: Sims['coldcache'] }) {
  const [start, open] = useState(100),
    [more, grow] = useState(0),
    [first, load] = useState(false),
    [t, move] = useState(0)
  const now = m.warm(start, more, first),
    row = now.rows[t]
  const [on, turn] = useClock(() => {
    if (t >= 30) return false
    move(t + 1)
  }, 130)
  const change =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v)
      move(0)
      turn(false)
    }
  return (
    <>
      <Goal now={{ full: now.full, peak: now.peak, ran: t }} />
      <Slide
        label="Let in at first"
        value={start}
        set={change(open)}
        min={2}
        max={100}
        step={2}
        show={start + '%'}
      />
      <Slide
        label="More every minute"
        value={more}
        set={change(grow)}
        max={20}
        show={'+' + more + '%'}
      />
      <Row>
        <Toggle on={first} set={change(load)}>
          Load the 500 most wanted answers first
        </Toggle>
      </Row>
      <Transport
        on={on}
        turn={turn}
        step={() => move(t + 1)}
        reset={() => (move(0), turn(false))}
        done={t >= 30}
        fresh={!t}
        play="Restart the cache"
      />
      <Plot
        label={`Minute ${t}: ${n0(row.let)}% are let in, and the database gets ${n0(row.trips)} questions per second. It can take 500.`}
        rows={[
          { name: 'Visitors let in', hue: 'dim', dash: true, at: now.rows.map((r) => r.let * 10) },
          { name: 'Found in the cache', hue: 'good', at: now.rows.map((r) => r.known * 10) },
          {
            name: 'Questions to the database',
            hue: 'bad',
            at: now.rows.map((r) => Math.min(1200, r.trips)),
          },
        ]}
        top={1200}
        limit={{ at: m.base, say: 'the database can take 500' }}
        now={t / 30}
        from="restart"
        to="30 minutes"
      />
      <Say>
        <b>
          Minute {t}: {n0(row.let)}% are inside, and {n0(row.known)}% of the answers come from the cache.
        </b>{' '}
        {row.over
          ? 'The database is choking. It hardly finishes any answer, so the cache hardly fills. That’s the trap.'
          : row.let >= 100
            ? 'Everybody’s back in, and it holds.'
            : 'The cache fills, and the database keeps breathing.'}
      </Say>
    </>
  )
}
