import { useState } from 'react'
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
import { Bars, Crowd, flip, Log, Picks, Plot, short } from './Rig'
import type { Sims } from './model'
import * as m from './stores'

// ——— Ask once, not a hundred times
export function TripsSim({ set: _ }: { set: Sims['trips'] }) {
  const [rows, show] = useState(50),
    [way, move] = useState(1),
    [ask, choose] = useState<m.Ask>('each')
  const now = m.trips(rows, way, ask),
    lines = Math.min(now.count, 60),
    gap = 340 / Math.max(lines, 12)
  return (
    <>
      <Goal now={{ rows, way, ms: now.ms }} />
      <Pick
        label="How does the page ask?"
        options={[
          ['each', 'For each show, one question'],
          ['list', 'All shows, then all prices'],
          ['join', 'Everything in one question'],
        ]}
        value={ask}
        set={choose}
      />
      <Slide label="Shows on the page" value={rows} set={show} min={5} max={200} step={5} />
      <Slide label="One trip takes" value={way} set={move} min={1} max={30} show={way + ' ms'} />
      <Stage
        h={132}
        label={`${now.count} trips between the page and the database, ${n0(now.ms)} milliseconds in all.`}
      >
        <path className="rg-axis" d="M20 24H392M20 104H392" />
        <text className="rg-ink soft start" x={20} y={16}>
          the page
        </text>
        <text className="rg-ink soft start" x={20} y={124}>
          the database
        </text>
        {range(lines).map((i) => (
          <path
            key={i}
            d={`M${30 + i * gap} 26l${gap * 0.42} 76l${gap * 0.42} -76`}
            fill="none"
            stroke={now.count > 5 ? '#e4572e' : '#1fa86c'}
            strokeWidth={Math.max(1, Math.min(4, gap / 4))}
            strokeLinejoin="round"
          />
        ))}
      </Stage>
      <Stats
        items={[
          ['Trips', n0(now.count)],
          ['On the road', n0(now.travel) + ' ms'],
          ['Real work', now.work.toFixed(1) + ' ms'],
        ]}
      />
      <Say>
        <b>The page needs {n0(now.ms)} ms for its data.</b>{' '}
        {now.count > 5
          ? `Each question is quick. There are just ${n0(now.count)} of them, one after the other.`
          : 'The way hardly matters anymore, because you only go once or twice.'}
      </Say>
    </>
  )
}

// ——— Copies for the readers
export function ReplicasSim({ set: _ }: { set: Sims['replicas'] }) {
  const [reads, come] = useState(6000),
    [copies, make] = useState(0),
    [lag, slow] = useState(1),
    [from, choose] = useState<m.From>('any')
  const now = m.readers(reads, copies, lag, from),
    top = Math.max(now.main, now.copy)
  return (
    <>
      <Goal now={{ reads, top, missing: now.missing, copies }} />
      <Slide
        label="Reads per second"
        value={reads}
        set={come}
        min={1000}
        max={16000}
        step={500}
        show={n0(reads)}
      />
      <Count label="Copies" value={copies} set={make} min={0} max={6} />
      <Slide
        label="The copies are behind by"
        value={lag}
        set={slow}
        min={0.1}
        max={5}
        step={0.1}
        show={lag.toFixed(1) + ' s'}
      />
      <Pick
        label="Where do people read?"
        options={[
          ['any', 'From the copies'],
          ['own', 'Copies, but right after writing from the main one'],
          ['main', 'From the main one'],
        ]}
        value={from}
        set={choose}
      />
      <Bars
        label="How busy the machines are"
        rows={[
          {
            name: 'Main one',
            part: now.main / 200,
            say: n0(now.main) + '%',
            hue: now.main > 100 ? 'bad' : 'cool',
            limit: 0.5,
          },
          {
            name: copies ? 'Each copy' : 'No copies',
            part: now.copy / 200,
            say: copies ? n0(now.copy) + '%' : '',
            hue: now.copy > 100 ? 'bad' : 'good',
            limit: 0.5,
          },
        ]}
      />
      <Crowd
        label={`${now.missing} of 100 people don’t find the comment they’ve just written`}
        groups={[
          ['bad', now.missing, '“Where’s my comment?”'],
          ['good', 100 - now.missing, 'see their own comment'],
        ]}
      />
      <Say>
        <b>{top > 100 ? 'It’s too much for the machines.' : 'The machines can take it.'}</b>{' '}
        {now.missing
          ? `But ${now.missing} of 100 people write a comment, look at the page, and it isn’t there. So they write it again.`
          : copies && from === 'own'
            ? 'And everybody sees what they’ve written.'
            : ''}
      </Say>
    </>
  )
}

// ——— Cut it into pieces
export function ShardsSim({ set: _ }: { set: Sims['shards'] }) {
  const [key, choose] = useState<m.Cut>('day'),
    [hint, tell] = useState(false)
  const now = m.cut(key, hint)
  return (
    <>
      <Goal now={{ top: now.top, mean: now.mean }} />
      <Pick
        label="Cut the orders"
        options={m.keys.map((k) => [k.key, k.name] as const)}
        value={key}
        set={choose}
      />
      <Row>
        <Toggle on={hint} set={tell}>
          Write the machine’s number into each order number
        </Toggle>
      </Row>
      <Stage h={148} label={`Work on six machines: ${now.load.map((l) => l / 2 + '%').join(', ')}`}>
        {now.load.map((l, i) => {
          const h = Math.max(3, l * 0.64)
          return (
            <g key={i}>
              <rect
                className="rg-shape"
                fill={paint(i)}
                style={{ fill: l > 60 ? '#ffa593' : paint(i) }}
                x={22 + i * 62}
                y={120 - h}
                width={46}
                height={h}
                rx={6}
              />
              <text className="rg-ink" x={45 + i * 62} y={114 - h}>
                {n0(l / 2)}%
              </text>
              <text className="rg-ink soft" x={45 + i * 62} y={139}>
                {i + 1}
              </text>
            </g>
          )
        })}
        <path className="rg-axis" d="M12 120H390" />
      </Stage>
      <Bars
        label="How many machines each question has to ask"
        rows={m.questions.map((q, i) => ({
          name: `${q.name} (${q.share}%)`,
          part: now.asks[i] / 6,
          say: now.asks[i] === 1 ? '1 machine' : 'all 6',
          hue: now.asks[i] === 1 ? ('good' as const) : ('bad' as const),
        }))}
      />
      <Say>
        <b>{m.keys.find((k) => k.key === key)!.say}</b>{' '}
        {key === 'day'
          ? 'All of today’s work lands on machine 6. The others are archives.'
          : key === 'country'
            ? 'One country is as big as all the others together.'
            : key === 'customer'
              ? hint
                ? 'And an order number tells you where to look.'
                : 'Only if you know nothing but the order number, you have to ask everyone.'
              : 'Perfectly even. But for “My orders”, you have to ask all six, every time.'}
      </Say>
    </>
  )
}

// ——— Moving with the lights on
export function RelocateSim({ set: _ }: { set: Sims['relocate'] }) {
  const [h, set] = useState(m.house()),
    harm = h.lost + h.errors + h.wrong,
    has = (k: m.Chore) => h.done.includes(k)
  const home = (
    x: number,
    name: string,
    rows: number,
    on: boolean,
    reading: boolean,
    writing: boolean,
  ) => (
    <g opacity={on ? 1 : 0.35}>
      <path
        className={'rg-shape ' + (on ? (reading ? 'good' : 'cool') : 'dim')}
        d={`M${x} 60l65 -36l65 36v62h-130z`}
        strokeLinejoin="round"
      />
      <text className="rg-ink dark" x={x + 65} y={80}>
        {on ? n0(rows) : 'gone'}
      </text>
      <text className="rg-ink dark" x={x + 65} y={99} style={{ fontSize: 11, fontWeight: 500 }}>
        {[reading && 'read', writing && 'written'].filter(Boolean).join(', ') || 'quiet'}
      </text>
      <text className="rg-ink soft" x={x + 65} y={142}>
        {name}
      </text>
    </g>
  )
  return (
    <>
      <Goal now={{ done: h.done.length, harm }} />
      <Stage h={152} label={`The old table has ${h.old} rows, the new one ${h.fresh}.`}>
        {home(40, 'Old table', h.old, !has('drop'), !has('read'), !has('stop'))}
        {home(230, 'New table', h.fresh, true, has('read'), has('both'))}
      </Stage>
      <Row>
        {m.chores.map((c) => (
          <Do key={c.key} run={() => set(m.chore(h, c.key))} off={has(c.key)}>
            {c.name}
          </Do>
        ))}
        <Reset run={() => set(m.house())} off={!h.done.length} />
      </Row>
      <Log
        label="What happened"
        items={h.log.map(([say, hue], i) => ({ at: `Hour ${i + 1}`, say, hue: hue || undefined }))}
      />
      <Say>
        {harm ? (
          <>
            <b>
              {[
                h.wrong && plural(h.wrong, 'order') + ' couldn’t be found',
                h.errors && plural(h.errors, 'error'),
                h.lost && plural(h.lost, 'row') + ' lost for good',
              ]
                .filter(Boolean)
                .join(', ')}
              .
            </b>{' '}
            Start over with another order.
          </>
        ) : h.done.length === 6 ? (
          <b>You’ve moved, and nobody noticed. That’s the best compliment there is.</b>
        ) : (
          'Every hour, 20 new orders come in. Choose what to do next.'
        )}
      </Say>
    </>
  )
}

// ——— A line at the counter
export function CounterSim({ set: _ }: { set: Sims['counter'] }) {
  const [n, set] = useState(400),
    now = m.counter(n),
    curve = range(100).map((i) => m.counter(1 + i * 4).total)
  return (
    <>
      <Goal now={{ total: now.total, n }} />
      <Slide label="Open connections" value={n} set={set} min={2} max={400} step={2} />
      <Stage h={104} label={`${n} at the counter, ${now.line} in line. The database has 8 cores.`}>
        {range(8).map((i) => (
          <rect
            key={i}
            className="rg-shape violet"
            x={304 + (i % 4) * 23}
            y={26 + Math.floor(i / 4) * 24}
            width={19}
            height={19}
            rx={5}
            strokeWidth={1.6}
          />
        ))}
        {range(Math.min(200, Math.ceil(n / 2))).map((i) => (
          <circle
            key={i}
            className="rg-shape warm"
            cx={290 - Math.floor(i / 12) * 7.4}
            cy={10 + (i % 12) * 7.4}
            r={2.9}
            strokeWidth={0.9}
          />
        ))}
        {range(Math.ceil(now.line / 2)).map((i) => {
          const from = 290 - Math.ceil(Math.min(200, n / 2) / 12) * 7.4 - 12
          return (
            <circle
              key={i}
              className="rg-shape dim"
              cx={from - Math.floor(i / 12) * 7.4}
              cy={10 + (i % 12) * 7.4}
              r={2.9}
              strokeWidth={0.9}
            />
          )
        })}
      </Stage>
      <Plot
        label={`Time until an answer for 1 to 400 connections. It is shortest near ${1 + curve.indexOf(Math.min(...curve)) * 4}.`}
        rows={[{ name: 'Until the answer is there', hue: 'cool', at: curve }]}
        top={1100}
        now={(n - 1) / 399}
        unit="Milliseconds, waiting included"
        from="1 connection"
        to="400"
        h={160}
      />
      <Stats
        items={[
          ['In line', n0(now.line)],
          ['At the counter', n0(now.atDesk) + ' ms'],
          ['In all', n0(now.total) + ' ms'],
          ['Done per second', n0(now.done)],
        ]}
      />
      <Say>
        <b>
          {n > 60
            ? 'Eight cores, and everybody talks at once.'
            : n < 8
              ? 'Some cores have nothing to do.'
              : 'A short line, and quick service.'}
        </b>{' '}
        {n > 60
          ? 'They switch from one to the other all the time, and wait for each other’s locks.'
          : n < 8
            ? 'Let in a few more.'
            : 'Most people wait in front, and it still goes faster for all of them.'}
      </Say>
    </>
  )
}

// ——— Do the work before they ask
export function FeedSim({ set: _ }: { set: Sims['feed'] }) {
  const [looks, look] = useState(600),
    [changes, sell] = useState(100),
    [when, choose] = useState<m.When>('look'),
    [every, wait] = useState(5)
  const now = m.work(looks, changes, when, every),
    all = (['look', 'change', 'clock'] as const).map((w) => m.work(looks, changes, w, every).cost),
    most = Math.max(...all)
  return (
    <>
      <Goal now={{ cost: now.cost / 1000, old: now.old, looks, changes }} />
      <Slide
        label="Looks per hour"
        value={looks}
        set={look}
        min={10}
        max={20000}
        step={10}
        show={n0(looks)}
      />
      <Slide
        label="Sales per hour"
        value={changes}
        set={sell}
        min={10}
        max={20000}
        step={10}
        show={n0(changes)}
      />
      <Pick
        label="When do you add it all up?"
        options={[
          ['look', 'When somebody looks'],
          ['change', 'With every sale'],
          ['clock', 'Every few minutes'],
        ]}
        value={when}
        set={choose}
      />
      <Slide
        label="Every"
        value={every}
        set={wait}
        min={1}
        max={60}
        show={plural(every, 'minute')}
        off={when !== 'clock'}
      />
      <Bars
        label="Work for the database"
        rows={(['When somebody looks', 'With every sale', 'Every few minutes'] as const).map(
          (name, i) => ({
            name,
            part: all[i] / most,
            say: (all[i] / 1000).toFixed(all[i] < 10000 ? 1 : 0) + ' s per hour',
            hue: i === ['look', 'change', 'clock'].indexOf(when) ? ('warm' as const) : ('dim' as const),
          }),
        )}
      />
      <Say>
        <b>
          The boss waits {now.wait < 1 ? 'less than a millisecond' : now.wait + ' ms'}, and the numbers
          are {now.old ? `up to ${plural(now.old, 'minute')} old` : 'always fresh'}.
        </b>{' '}
        {looks > changes * 3
          ? 'More looks than sales. It pays to do the work early.'
          : changes > looks * 25
            ? 'A flood of sales, and hardly anybody looks. So why add up every time?'
            : ''}
      </Say>
    </>
  )
}

// ——— Off to the attic
export function AtticSim({ set: _ }: { set: Sims['attic'] }) {
  const [keep, set] = useState(60),
    [split, cut] = useState(false),
    now = m.attic(keep, split)
  return (
    <>
      <Goal now={{ cost: now.cost, quick: now.quick, search: now.search }} />
      <Stage
        h={128}
        label={`Five years of orders. The last ${keep} months are on fast disks and answer ${n0(now.quick)}% of all questions.`}
      >
        {m.looks.map((l, i) => {
          const h = 4 + Math.sqrt(l) * 84,
            x = 388 - (i + 1) * 6.2
          return (
            <rect
              key={i}
              className={'rg-shape ' + (i < keep ? 'warm' : 'cool')}
              strokeWidth={1}
              x={x}
              y={100 - h}
              width={5.2}
              height={h}
              rx={1.5}
            />
          )
        })}
        <path className="rg-axis" d="M10 101H392" />
        <text className="rg-ink soft start" x={12} y={119}>
          5 years ago
        </text>
        <text className="rg-ink soft" x={356} y={119}>
          this month
        </text>
        <text className="rg-ink soft" x={150} y={16}>
          how often people ask about it
        </text>
      </Stage>
      <Slide
        label="Keep on fast disks"
        value={keep}
        set={set}
        min={1}
        max={60}
        show={plural(keep, 'month')}
      />
      <Row>
        <Toggle on={split} set={cut}>
          A drawer for each month
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Cost', '$' + n0(now.cost) + ' a month'],
          ['Answered quickly', now.quick.toFixed(1) + '%'],
          ['One search', n0(now.search) + ' ms'],
          ['Nightly backup', now.backup.toFixed(1) + ' hours'],
        ]}
      />
      <Say>
        <b>
          {keep > 24
            ? 'You’re paying first-class prices for things that nobody looks at.'
            : now.quick < 90
              ? 'Too much has gone to the attic. People have to wait for ordinary questions.'
              : 'What people want is within reach, and the rest is cheap.'}
        </b>{' '}
        {split
          ? 'With drawers, a search only opens the right month. Moving one away takes a second.'
          : 'Without drawers, each search digs through the whole pile.'}
      </Say>
    </>
  )
}

// ——— Reviews for the whole world
export function ReviewsSim({ set: _ }: { set: Sims['reviews'] }) {
  const [era, live] = useState(0),
    [on, set] = useState<m.Tool[]>([])
  const now = m.grow(era, on),
    e = m.eras[era],
    fine = !now.missing.length
  const why: Record<string, string> = {
    index: 'Each page searches through all reviews.',
    cache: 'The same ten products are read over and over.',
    copies: 'One machine can’t answer that many readers.',
    attic: 'The backup takes longer than the night.',
    shards: 'It doesn’t fit on one machine anymore.',
  }
  return (
    <>
      <Goal now={{ era: era + 1, ok: +fine, extra: now.extra.length, days: now.days }} />
      <Pick
        label="How many reviews are there?"
        options={m.eras.map((x, i) => [i, x.name] as const)}
        value={era}
        set={live}
      />
      <Picks
        label="What have you built?"
        items={m.tools.map((t) => ({ ...t, cost: plural(t.work, 'day') }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Stats
        items={[
          ['Reviews', short(e.rows)],
          ['Reads per second', n0(e.reads)],
          ['Work so far', plural(now.days, 'day')],
        ]}
      />
      <Log
        label="How it’s going"
        items={[
          ...now.missing.map((k) => ({ say: why[k], hue: 'bad' as const })),
          ...now.extra.map((k) => ({
            say: `${m.tools.find((t) => t.key === k)!.name}: nobody needs that yet, and somebody has to look after it.`,
            hue: 'warm' as const,
          })),
          ...(fine ? [{ say: 'Pages open in a blink.', hue: 'good' as const }] : []),
        ]}
      />
      <Say>
        <b>
          {fine
            ? now.extra.length
              ? 'It works. But you’ve built more than you need.'
              : 'Just right for now.'
            : 'That’s not enough anymore.'}
        </b>
      </Say>
    </>
  )
}
