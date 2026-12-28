import { useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { flip, Grid, Picks, Plot } from './Rig'
import { n0 } from './Plans.tsx'
import * as m from './offline'
import type { Sims } from './model'
import './night.css'

export function SnowedinSim({ set: _ }: { set: Sims['snowedin'] }) {
  const [kept, put] = useState<m.Kept[]>([]),
    [days, room] = useState(0),
    a = m.alone({ kept, days })
  return (
    <>
      <Goal now={{ works: a.count, days, tb: a.tb }} />
      <Picks<m.Kept>
        label="What’s already on the mountain when the snow comes?"
        items={[
          { key: 'stars', name: 'A copy of the catalog', say: '4 TB' },
          { key: 'keys', name: 'Logins that also work here', say: 'Small' },
          { key: 'rules', name: 'The plan for the next month', say: 'Small' },
          { key: 'numbers', name: 'A block of free numbers', say: 'Tiny' },
          { key: 'outbox', name: 'A list of what’s still to be sent', say: 'Tiny' },
          { key: 'videos', name: 'All the pictures of last week', say: '20 TB' },
        ]}
        on={kept}
        flip={(k) => put(flip(kept, k))}
      />
      <Slide
        label="Free disks for"
        value={days}
        set={room}
        min={0}
        max={20}
        show={plural(days, 'night')}
      />
      <ul className="nw-fits">
        {m.duties.map((d, i) => (
          <li key={d.say} data-ok={a.works[i]}>
            <b>{a.works[i] ? '✓' : '✕'}</b> {d.say}
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Works without a line', `${a.count} of 6`],
          ['Until', days ? `night ${days}` : 'right away: disks full'],
          ['Disks on the mountain', `${a.tb} TB`],
        ]}
      />
      <Say>
        {a.count < 3
          ? 'Without a line, a mountain is a very expensive hut. Everything it needs is in Palma.'
          : a.count < 6
            ? 'Better. For each cross, ask yourself: what did it want to ask Palma?'
            : days < 11
              ? 'Everything works. But the snow stays for eleven days, and the disks are full earlier.'
              : 'Pilar notices the snow only because it’s so quiet.'}
      </Say>
    </>
  )
}

const minutes = (n: number) => `10:${String(n).padStart(2, '0')}`
export function WhatmissedSim({ set: _ }: { set: Sims['whatmissed'] }) {
  const [ask, put] = useState<m.Ask>('all'),
    [fast, skew] = useState(5),
    [stones, keep] = useState(false),
    s = m.missed({ ask, fast, stones })
  return (
    <>
      <Goal now={{ sent: s.sent, lost: s.lost.length, ghosts: s.ghosts.length, fast }} />
      <Pick<m.Ask>
        label="Pilar’s tablet was offline since 10:00. It asks for"
        options={[
          ['all', 'everything'],
          ['clock', 'all changes since 10:00 on my clock'],
          ['number', 'all changes after number 40'],
        ]}
        value={ask}
        set={put}
      />
      <Slide
        label="The tablet’s clock is fast by"
        value={fast}
        set={skew}
        min={0}
        max={20}
        step={5}
        show={`${fast} min`}
      />
      <Toggle on={stones} set={keep}>
        Palma also remembers what has been deleted
      </Toggle>
      <Grid
        label="What changed in Palma"
        head={['No.', 'At', 'Change', 'On the tablet now']}
        rows={m.changes.map((c) => ({
          key: String(c.no),
          hue: s.lost.includes(c) || s.ghosts.includes(c) ? 'bad' : 'good',
          cells: [
            String(c.no),
            minutes(c.at),
            c.how === 'new' ? `${c.star}: new value` : `${c.star}: deleted`,
            s.lost.includes(c)
              ? 'old value!'
              : s.ghosts.includes(c)
                ? 'still there!'
                : c.how === 'gone'
                  ? 'gone'
                  : 'new value',
          ],
        }))}
      />
      <Stats
        items={[
          ['Rows sent', n0(s.sent)],
          ['Missed', s.lost.length],
          ['Deleted, but still there', s.ghosts.length],
        ]}
      />
      <Say>
        {ask === 'all'
          ? 'Always right, and 40,000 rows each time, although only six have changed.'
          : s.lost.length
            ? 'The tablet thought it was already later. So it never asked about the first few changes, and it never will.'
            : s.ghosts.length
              ? 'New values arrive. But nobody tells the tablet what’s gone, because what’s gone isn’t in the table anymore.'
              : 'Six short lines, and the tablet knows as much as Palma does.'}
      </Say>
    </>
  )
}

export function SatwindowSim({ set: _ }: { set: Sims['satwindow'] }) {
  const [order, put] = useState<m.Load[]>([]),
    [resume, go] = useState(false),
    s = m.sent({ order, resume }),
    hue = (k: string) => m.freight.findIndex((f) => f.key === k)
  return (
    <>
      <Goal now={{ worth: s.worth, first: s.first, wasted: s.wasted, sent: s.done.length }} />
      <Picks<m.Load>
        label="Tap in the order in which it should be sent"
        items={m.freight.map((f) => ({
          key: f.key,
          name: `${order.includes(f.key) ? order.indexOf(f.key) + 1 + '. ' : ''}${f.name}`,
          say: `${f.gb < 1 ? n0(f.gb * 1000) + ' MB' : f.gb + ' GB'} · ${f.say}`,
        }))}
        on={order}
        flip={(k) => put(order.includes(k) ? order.filter((x) => x !== k) : [...order, k])}
      />
      <Toggle on={resume} set={go}>
        Send in small pieces, and go on where the line broke
      </Toggle>
      <div className="nw-window" role="img" aria-label="Three hours of satellite, broken twice">
        {s.parts.map((p, i) => (
          <i
            key={i}
            data-hue={hue(p.key)}
            data-bad={!p.ok || undefined}
            style={{ left: `${p.from / 1.8}%`, width: `calc(${(p.to - p.from) / 1.8}% - 2px)` }}
          >
            {p.to - p.from > 9 ? order.indexOf(p.key) + 1 : ''}
          </i>
        ))}
        {[50, 110].map((b) => (
          <u key={b} style={{ left: `${b / 1.8}%` }} />
        ))}
      </div>
      <p className="nw-ends">
        <span>02:00</span>
        <span>the line breaks twice</span>
        <span>05:00</span>
      </p>
      <Stats
        items={[
          ['Arrived', `${s.done.length} of 6`],
          ['The flashes are out after', s.first < 900 ? `${n0(s.first)} min` : 'not today'],
          ['Sent for nothing', `${n0(s.wasted)} min`],
        ]}
      />
      <Say>
        {!order.length
          ? 'Two megabits a second for three hours make 2.7 GB. What goes first?'
          : s.wasted
            ? 'When the line broke, this parcel had to begin again. The red parts were for nothing.'
            : s.worth >= 16
              ? 'The most important things in the smallest parcels, and after a break, it simply goes on.'
              : 'Think of the people at the other end: what do they need tonight, and what can wait for the snowplow?'}
      </Say>
    </>
  )
}

export function SnownotesSim({ set: _ }: { set: Sims['snownotes'] }) {
  const [p, pen] = useState<number[]>([0]),
    [e, key] = useState<number[]>([2]),
    [how, put] = useState<m.Merge>('last'),
    r = m.merged({ how, p, e }),
    side = (who: string, on: number[], set: (n: number[]) => void, words: string[]) => (
      <div role="group" aria-label={who}>
        <b>{who}</b>
        {m.fields.map((f, i) => (
          <button key={f} aria-pressed={on.includes(i)} onClick={() => set(flip(on, i))}>
            <small>{f}</small>
            {on.includes(i) ? words[i] : m.before[i]}
          </button>
        ))}
      </div>
    )
  return (
    <>
      <Goal now={{ edits: r.edits, lost: r.lost, asked: r.asked }} />
      <div className="nw-notes">
        {side('Pilar, no line, 01:10', p, pen, m.pilar)}
        {side('Elin in Palma, 01:40', e, key, m.elin)}
        <div data-how="sum">
          <b>After the snow</b>
          {r.rows.map((x, i) => (
            <span key={i} data-how={x.lost ? 'bad' : x.ask ? 'ask' : undefined}>
              <small>{m.fields[i]}</small>
              {x.say}
            </span>
          ))}
        </div>
      </div>
      <Pick<m.Merge>
        label="Both changed the same row. What counts?"
        options={[
          ['last', 'the later row, as a whole'],
          ['field', 'the later one, field by field'],
          ['both', 'field by field, and keep both if in doubt'],
        ]}
        value={how}
        set={put}
      />
      <Stats
        items={[
          ['Changes', r.edits],
          ['Lost without a word', r.lost],
          ['Questions for people', r.asked],
        ]}
      />
      <Say>
        {r.lost
          ? how === 'last'
            ? 'Elin’s row was later, so all of Pilar’s work is gone, even in fields that Elin never touched.'
            : 'Most of it fits together. But in one field, both wrote something, and one of them has vanished.'
          : r.asked
            ? 'Nothing’s lost. In one place, somebody has to look at it, and that takes ten seconds.'
            : 'Both changes fit side by side. Tap the fields to let the two of them change more.'}
      </Say>
    </>
  )
}

const start = 'Mira is bright'
export function TypingtogetherSim({ set: _ }: { set: Sims['typingtogether'] }) {
  const [a, setA] = useState(() => m.sheet(start)),
    [b, setB] = useState(() => m.sheet(start)),
    [plain, setPlain] = useState<[string, string]>([start, start]),
    [out, queue] = useState<[m.Move[], m.Move[]]>([[], []]),
    [line, plug] = useState(false),
    [names, use] = useState(false),
    left = names ? m.text(a) : plain[0],
    right = names ? m.text(b) : plain[1],
    waiting = out[0].length + out[1].length,
    [both, note] = useState(0),
    fresh = () => {
      setA(m.sheet(start))
      setB(m.sheet(start))
      setPlain([start, start])
      queue([[], []])
      plug(false)
      note(0)
    },
    type = (who: 0 | 1, next: string) => {
      const mine = who ? b : a,
        // In the simple way, the letters only have places. For that, a fresh sheet is enough.
        from = names ? mine : m.sheet(plain[who]),
        t = m.typed(from, next, who ? 'b' : 'a')
      if (names) (who ? setB : setA)(t.sheet)
      else setPlain(who ? [plain[0], next] : [next, plain[1]])
      if (line) {
        if (names) (who ? setA : setB)((s) => t.moves.reduce(m.put, s))
        else setPlain(who ? [m.blind(plain[0], t.moves), next] : [next, m.blind(plain[1], t.moves)])
      } else queue(who ? [out[0], [...out[1], ...t.moves]] : [[...out[0], ...t.moves], out[1]])
    },
    connect = () => {
      if (names) {
        setA(out[1].reduce(m.put, a))
        setB(out[0].reduce(m.put, b))
      } else setPlain([m.blind(plain[0], out[1]), m.blind(plain[1], out[0])])
      note(out[0].length && out[1].length ? both + 1 : both)
      queue([[], []])
      plug(true)
    }
  return (
    <>
      <Goal now={{ same: +(line && left === right), both, names: +names }} />
      <Pick<'place' | 'name'>
        label="What does a change say?"
        options={[
          ['place', '“an X at the fifth place”'],
          ['name', '“an X behind letter 4a”'],
        ]}
        value={names ? 'name' : 'place'}
        set={(k) => {
          use(k === 'name')
          fresh()
        }}
      />
      <div className="nw-type">
        <label>
          <span>Pilar’s tablet</span>
          <input
            value={left}
            spellCheck={false}
            maxLength={34}
            aria-label="Pilar’s tablet"
            onChange={(e) => type(0, e.target.value)}
          />
        </label>
        <i data-on={line}>{line ? 'connected' : `cut, ${waiting} waiting`}</i>
        <label>
          <span>Elin’s computer</span>
          <input
            value={right}
            spellCheck={false}
            maxLength={34}
            aria-label="Elin’s computer"
            onChange={(e) => type(1, e.target.value)}
          />
        </label>
      </div>
      {names && (
        <p className="nw-letters" role="img" aria-label="The letters on Pilar’s tablet with their names">
          {a.letters.map((l) => (
            <span key={l.id} data-gone={l.gone || undefined} data-by={l.id.slice(-1)}>
              {l.ch === ' ' ? '␣' : l.ch}
              <small>{l.id}</small>
            </span>
          ))}
        </p>
      )}
      <Row>
        <Do main off={line} run={connect}>
          Connect
        </Do>
        <Do off={!line} run={() => plug(false)}>
          Cut the line
        </Do>
        <Reset run={fresh} />
      </Row>
      <Say>
        {!line
          ? waiting
            ? 'Each one sees only their own changes. Type something on the other side as well, and then connect.'
            : 'Type into both boxes, wherever you like. For example, a word at the beginning on one side, and one at the end on the other.'
          : left !== right
            ? 'Two different texts! “The fifth place” was somewhere else by then, because the other one had already added letters.'
            : both
              ? 'The same text on both sides, and nobody’s letters are lost.'
              : 'Connected, and every letter goes straight across. That’s the easy case.'}
      </Say>
    </>
  )
}

const blocks = [1000, 5000, 10_000, 30_000, 100_000]
export function NumberblocksSim({ set: _ }: { set: Sims['numberblocks'] }) {
  const [way, put] = useState<m.Way>('ask'),
    [b, size] = useState(1),
    [days, snow] = useState(11),
    n = m.numbers({ way, block: blocks[b], days })
  return (
    <>
      <Goal now={{ days, stops: n.stops, twice: n.twice, digits: n.digits, unused: n.unused }} />
      <Pick<m.Way>
        label="A new entry needs a number. The Andes"
        options={[
          ['ask', 'ask Palma'],
          ['own', 'count on by themselves'],
          ['block', 'brought a block along'],
          ['dice', 'roll the dice'],
          ['name', 'use time and mountain'],
        ]}
        value={way}
        set={put}
      />
      <Slide label="Days without a line" value={days} set={snow} min={0} max={20} />
      {way === 'block' && (
        <Slide label="Numbers in a block" value={b} set={size} min={0} max={4} show={n0(blocks[b])} />
      )}
      <p className="nw-id">
        <small>The next entry is called</small>
        <b>
          {way === 'ask'
            ? days
              ? '?'
              : '40,000,120,001'
            : way === 'own'
              ? '40,000,120,001'
              : way === 'block'
                ? '40,000,200,001'
                : way === 'dice'
                  ? '9f1c6a2e-04b7-4e1d-8a3c-52d0f6e7b913'
                  : '1,783,204,551,206,300,161'}
        </b>
      </p>
      <Stats
        items={[
          ['Needed', n0(n.need)],
          ['Work stops on', n.stops ? `night ${n.stops}` : 'never'],
          ['Given twice', n0(n.twice)],
          ['Characters', n.digits],
        ]}
      />
      <Say>
        {n.twice
          ? 'Palma counted on as well. Now thousands of numbers belong to two different stars.'
          : n.stops
            ? way === 'ask'
              ? 'Without a line, there’s nobody to ask. So no new entries.'
              : 'The block is used up, and the snow’s still there.'
            : way === 'block'
              ? `Short numbers, none of them twice. ${n0(n.unused)} are left over, and nobody minds.`
              : way === 'dice'
                ? 'Works everywhere and forever. But it’s long, and it says nothing about when the entry was made.'
                : 'Time first, then the mountain, then a counter. Unique, and sorted by time as well.'}
      </Say>
    </>
  )
}

export function CheckhomeSim({ set: _ }: { set: Sims['checkhome'] }) {
  const [on, put] = useState<m.Check[]>([]),
    g = m.gate(on)
  return (
    <>
      <Goal now={{ slipped: g.slipped, lost: g.lost, checks: on.length }} />
      <Picks<m.Check>
        label="A tablet comes back after a month. At home, check"
        items={[
          {
            key: 'who',
            name: 'Is this person still allowed to do that?',
            say: 'With today’s rules, not the ones on the tablet',
          },
          { key: 'seen', name: 'Has this one been here before?', say: 'By its key' },
          { key: 'sane', name: 'Is the value possible?', say: 'A star of 9,100 isn’t' },
          { key: 'age', name: 'Is it younger than a week?', say: 'Otherwise, it’s thrown away' },
        ]}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Grid
        label="What the tablet brings along"
        head={['From the tablet', 'At home']}
        rows={g.rows.map((r) => ({
          key: r.say,
          hue: (r.bad === null) === r.in ? 'good' : 'bad',
          cells: [r.say, r.in ? 'taken over' : 'refused'],
        }))}
      />
      <Stats
        items={[
          ['Bad ones that got in', g.slipped],
          ['Good ones thrown away', g.lost],
        ]}
      />
      <Say>
        {on.includes('age')
          ? 'Very safe. And three weeks of Pilar’s work are in the trash.'
          : g.slipped === 3
            ? 'Without checks, everything gets in, including the wish of somebody who left in March.'
            : g.slipped
              ? 'Some are caught. Look at the red rows: which question would have stopped them?'
              : 'All the good ones are in, and none of the bad ones. The tablet didn’t have to know the new rules.'}
      </Say>
    </>
  )
}

const disks = [20, 30, 40, 50, 60]
export function ElevendaysSim({ set: _ }: { set: Sims['elevendays'] }) {
  const [first, put] = useState<m.First>('old'),
    [d, buy] = useState(1),
    [share, give] = useState(100),
    s = m.snowed({ first, disk: disks[d], share })
  return (
    <>
      <Goal now={{ full: s.full, catalog: s.catalog, alert: s.alert, back: s.back }} />
      <Slide label="Disks on the mountain" value={d} set={buy} min={0} max={4} show={`${disks[d]} TB`} />
      <Pick<m.First>
        label="The line is back. What goes first?"
        options={[
          ['old', 'the oldest picture'],
          ['new', 'the newest picture'],
          ['small', 'flashes and entries, then pictures'],
        ]}
        value={first}
        set={put}
      />
      <Slide
        label="The backlog may use"
        value={share}
        set={give}
        min={50}
        max={100}
        step={10}
        show={`${share}% of the line`}
      />
      <Plot
        label="Pictures that still have to be sent, over 24 days"
        rows={[{ name: 'waiting', at: s.line, hue: s.full ? 'bad' : 'good', fill: true }]}
        top={62}
        unit=" TB"
        from="the snow begins"
        to="day 24"
        marks={[{ x: 11 / 24, say: 'line is back' }]}
      />
      <Stats
        items={[
          ['Nights without pictures', s.full],
          [
            'Catalog complete after',
            s.catalog < 1 ? '30 min' : plural(Math.round(s.catalog / 24), 'day'),
          ],
          ['A new flash is out after', s.alert > 60 ? `${n0(s.alert / 60)} min` : `${s.alert} s`],
          ['Everything’s home after', plural(s.back, 'day')],
        ]}
      />
      <Say>
        {s.full
          ? 'The disks were full before the snow was gone. These nights can’t be brought back.'
          : s.alert > 60
            ? 'The backlog fills up the line, and tonight’s flashes are stuck in the traffic.'
            : s.catalog > 1
              ? 'Tonight works. But the catalog has to wait until 44 TB of pictures are through.'
              : 'Half an hour after the line came back, the catalog is complete. The heavy pictures follow at their own pace.'}
      </Say>
    </>
  )
}
