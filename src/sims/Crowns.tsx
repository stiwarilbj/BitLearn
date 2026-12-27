import { useMemo, useState } from 'react'
import { Crown as CrownIcon, Search, Undo2 } from 'lucide-react'
import {
  Do,
  Goal,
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
import { Bars, Plot } from './Rig'
import { Lines, Part, Side } from './Reef'
import { Beads, Facts, Movers, Scripts } from './Cast'
import { shade, Shifts, Theater } from '../read/Strings'
import type { Sims } from './model'
import * as m from './crowns'

const two = ['Ivo', 'Mara'],
  three = ['Ivo', 'Mara', 'Pim']
const keyColors = ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff', '#8fe3ee']

// ——— Whoever wears the crown may speak
export function CrownSim({ set: _ }: { set: Sims['crown'] }) {
  const [from, start] = useState(1),
    [to, stop] = useState(5),
    [late, wait] = useState(false)
  const list = m.duty(late),
    ok = m.covered(list, from - 1, to - 1),
    e = m.evening(list, from - 1, to - 1)
  return (
    <>
      <Goal now={{ safe: +ok, minutes: e.end }} />
      <Lines
        label="What everyone does for each guest. The yellow lines need the crown."
        numbers
        list={list.map((l, i) => ({
          say: l.code,
          hue: i >= from - 1 && i <= to - 1 ? 'warm' : undefined,
          note: `${l.minutes} min${l.touches ? ', uses the wall' : ''}`,
        }))}
      />
      <Slide
        label="Crown on before line"
        value={from}
        min={1}
        max={5}
        set={(n) => {
          start(n)
          if (to < n) stop(n)
        }}
        show={String(from - 1)}
      />
      <Slide
        label="Crown off after line"
        value={to}
        min={1}
        max={5}
        set={(n) => {
          stop(n)
          if (from > n) start(n)
        }}
        show={String(to - 1)}
      />
      <Row>
        <Toggle on={late} set={wait}>
          Hang up the coat after writing
        </Toggle>
      </Row>
      <Part name="Four guests arrive at the same moment">
        <Shifts label={`Everyone is done after ${e.end} minutes`} rows={e.rows} unit="min" end={40} />
      </Part>
      <Stats
        items={[
          ['The number is', ok ? 'always right' : 'sometimes wrong'],
          ['Crown per guest', plural(e.inside, 'minute')],
          ['All done after', plural(e.end, 'minute')],
        ]}
      />
      <Say>
        {!ok ? (
          <>
            <b>Somebody can get in between.</b> Reading and writing have to happen under the same crown,
            without taking it off.
          </>
        ) : e.inside === 2 ? (
          <b>
            The crown protects exactly what needs it, and nobody has to greet a guest with a crown on
            their head.
          </b>
        ) : (
          <>
            Right, but slow: the crown is worn for {e.inside} minutes per guest, and all the others wait.
            What in there has nothing to do with the wall?
          </>
        )}
      </Say>
    </>
  )
}

// ——— After you
const kinds = {
  both: 'Both are on stage at once.',
  stuck: 'Both wait for each other, forever.',
  alone: 'The other one stays at home, and the stage stays empty.',
}
export function CourtesySim({ set: _ }: { set: Sims['courtesy'] }) {
  const [manner, choose] = useState<m.Manner>('look'),
    [way, go] = useState<number[]>([]),
    [checked, check] = useState<m.Manner[]>([]),
    [film, load] = useState<number[]>([])
  const flaw = useMemo(() => m.flaw(manner), [manner]),
    n = way.reduce((s, i) => m.polite(manner, s, i), m.calm()),
    on = m.onStage(manner, n),
    list = m.manners[manner].moves,
    known = checked.includes(manner)
  const [playing, turn] = useClock(() => {
    if (way.length >= film.length) return false
    go(film.slice(0, way.length + 1))
  }, 650)
  const broken = checked.filter((k) => m.flaw(k)).length
  const shown = known && flaw && !playing && way.join() === flaw.way.join()
  return (
    <>
      <Goal now={{ broken, good: checked.length - broken }} />
      <Pick
        label="How do they agree?"
        options={(Object.keys(m.manners) as m.Manner[]).map((k) => [k, m.manners[k].name] as const)}
        value={manner}
        set={(k) => {
          turn(false)
          choose(k)
          go([])
        }}
      />
      <Theater
        label={on.length ? on.map((i) => two[i]).join(' and ') + ' on stage' : 'An empty stage'}
        roles={two.map((name, i) => ({
          who: i ? 'king' : 'fox',
          hand: name,
          gone: !on.includes(i),
          say: on.includes(i) ? 'My turn!' : undefined,
        }))}
      />
      <Facts
        list={[
          ...two.map((name, i) => ({
            name: name + '’s note',
            who: name,
            say: n.notes[i] ? 'up' : 'down',
          })),
          { name: 'The sign says', say: two[n.turn], hue: 'dim' as const },
        ]}
      />
      <Scripts
        list={two.map((name, i) => ({
          name,
          lines: list.map((l) => l.say),
          at: n.at[i],
          note: n.rounds[i] ? `played ${n.rounds[i]}×` : undefined,
          off: !m.may(manner, n, i) || playing,
        }))}
        go={(i) => go([...way, i])}
      />
      <Row>
        <Do
          main
          run={() => {
            if (!known) check([...checked, manner])
            if (flaw) {
              go([])
              load(flaw.way)
              turn(true)
            }
          }}
          off={playing}
        >
          <Search /> Search every order
        </Do>
        <Do run={() => go(way.slice(0, -1))} off={!way.length || playing}>
          <Undo2 /> Back
        </Do>
        <Reset run={() => go([])} off={!way.length || playing} />
      </Row>
      {!!way.length && <Beads names={two} way={way} />}
      <Say>
        {shown ? (
          <>
            <b>{kinds[flaw.kind]}</b> {plural(flaw.way.length, 'move')}{' '}
            {flaw.way.length === 1 ? 'is' : 'are'} enough to get there.
          </>
        ) : known && !flaw ? (
          <b>
            No order puts both on stage, none gets them stuck, and nobody needs the other one to show up.
            Three notes are enough.
          </b>
        ) : on.length === 2 ? (
          <b>Both are on stage at once. That’s exactly what the notes should prevent.</b>
        ) : (
          <>{m.manners[manner].idea} Try to break it yourself, or let a search do it.</>
        )}
      </Say>
    </>
  )
}

// ——— One move that nobody can split
const Sign = (p: { x: number; y: number; say: string }) => (
  <g>
    <rect
      x={p.x - 28}
      y={p.y}
      width={56}
      height={26}
      rx={6}
      fill={p.say === 'free' ? '#7fe5b4' : p.say === 'taken' ? '#ffa593' : '#e6eaf2'}
      stroke="#15171b"
      strokeWidth={2.4}
    />
    <text
      x={p.x}
      y={p.y + 18}
      textAnchor="middle"
      fontSize={13}
      fontWeight={700}
      style={{ fill: '#15171b' }}
    >
      {p.say}
    </text>
  </g>
)
export function SwaplockSim({ set: _ }: { set: Sims['swaplock'] }) {
  const [swap, change] = useState(false),
    [h, put] = useState(m.hook()),
    [broke, note] = useState(false),
    [tries, count] = useState(0)
  const move = (i: number) => {
    const next = h.inside.includes(i) ? m.leave(h, i) : m.reach(h, i, swap)
    put(next)
    if (swap && !h.inside.includes(i)) count(tries + 1)
    if (!swap && next.inside.length > 1) note(true)
  }
  return (
    <>
      <Goal now={{ broke: +broke, swap: +swap, tries, inside: h.inside.length }} />
      <Pick
        label="Getting in"
        options={[
          ['two', 'Look, then hang up'],
          ['one', 'Swap signs'],
        ]}
        value={swap ? 'one' : 'two'}
        set={(k) => {
          change(k === 'one')
          put(m.hook())
          count(0)
        }}
      />
      <Stage
        h={196}
        label={`The hook says ${h.hook}. Inside: ${h.inside.map((i) => three[i]).join(', ') || 'nobody'}.`}
      >
        <path d="M200 6V22" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
        <Sign x={200} y={22} say={h.hook} />
        <rect
          x={286}
          y={8}
          width={106}
          height={180}
          rx={10}
          fill="var(--shade)"
          stroke="var(--line)"
          strokeWidth={2.5}
        />
        <text x={339} y={28} textAnchor="middle" fontSize={13} fontWeight={700}>
          On stage
        </text>
        {three.map((name, i) => {
          const at = h.inside.indexOf(i),
            [x, y] = at < 0 ? [50 + i * 88, 112] : [339, 62 + at * 48]
          return (
            <g key={name}>
              {at < 0 && swap && <Sign x={x} y={y + 40} say={h.hands[i]} />}
              {at < 0 && !swap && h.seen[i] && <Sign x={x} y={y + 40} say={h.seen[i]!} />}
              <circle cx={x} cy={y} r={19} fill={shade(name)} stroke="#15171b" strokeWidth={2.6} />
              <text
                x={x}
                y={y + 5}
                textAnchor="middle"
                fontSize={12.5}
                fontWeight={700}
                style={{ fill: '#15171b' }}
              >
                {name}
              </text>
            </g>
          )
        })}
      </Stage>
      <Movers
        go={move}
        list={three.map((name, i) => ({
          name,
          next: h.inside.includes(i)
            ? 'Leave, hang up “free”'
            : swap
              ? 'Swap signs'
              : h.seen[i] === 'free'
                ? 'It was free. Hang up “taken”'
                : h.seen[i]
                  ? 'Look again'
                  : 'Look at the hook',
        }))}
      />
      <Say>
        {h.inside.length > 1 ? (
          <>
            <b>{h.inside.map((i) => three[i]).join(' and ')} are both on stage.</b> Everyone had seen
            “free” before anyone hung up “taken”.
          </>
        ) : swap ? (
          tries >= 5 ? (
            <>
              <b>There’s only one “free” sign in the whole house.</b> Whoever holds it is in, so there
              can’t be two. It doesn’t matter who swaps when.
            </>
          ) : (
            <>
              Everyone brings a “taken” sign and trades it for whatever hangs there. Did you get “free”?
            </>
          )
        ) : (
          <>Everyone looks first and then hangs up “taken”. Two moves, and you know what that means.</>
        )}
      </Say>
    </>
  )
}

// ——— Wait at the door or go to sleep?
const limits = [0, 1, 2, 5, 10, 20, 50, 100, 1000]
const micro = (n: number) =>
  n >= 1000 ? n / 1000 + ' ms' : (n < 1 ? n.toFixed(1) : Math.round(n)) + ' µs'
export function SpinsleepSim({ set: _ }: { set: Sims['spinsleep'] }) {
  const [at, set] = useState(8),
    [hold, wear] = useState(24)
  const limit = limits[at],
    h = m.holds[hold],
    ratio = m.worst(limit),
    log = (n: number) => Math.log10(Math.max(n, 0.1)) + 1,
    spins = Math.min(h, limit),
    sleeps = h > limit
  return (
    <>
      <Goal now={{ worst: ratio, limit }} />
      <Slide
        label="Keep looking for up to"
        value={at}
        max={8}
        set={set}
        show={limit === 0 ? 'not at all' : micro(limit)}
      />
      <Slide
        label="This time, the crown is taken for"
        value={hold}
        max={60}
        set={wear}
        show={micro(h)}
      />
      <Plot
        label="Work lost while waiting, depending on how long the crown is taken. Both scales grow by tens."
        h={170}
        bare
        top={5.4}
        rows={[
          { name: 'Your rule', at: m.holds.map((x) => log(m.lost(x, limit))), hue: 'warm' },
          {
            name: 'If you knew it before',
            at: m.holds.map((x) => log(m.best(x))),
            hue: 'good',
            dash: true,
          },
        ]}
        now={hold / 60}
        from="0.1 µs"
        to="1 ms"
      />
      <Bars
        label="Work lost this time"
        rows={[
          {
            name: 'Your rule',
            part: log(m.lost(h, limit)) / 5,
            say: micro(m.lost(h, limit)),
            hue: 'warm',
          },
          { name: 'If you’d known', part: log(m.best(h)) / 5, say: micro(m.best(h)), hue: 'good' },
        ]}
      />
      <Stats
        items={[
          ['Looking', micro(spins)],
          ['Then', sleeps ? 'asleep' : 'in'],
          [
            'At worst',
            ratio > 999 ? 'over 1,000×' : (+ratio.toFixed(1)).toLocaleString('en-US') + '× the best',
          ],
        ]}
      />
      <Say>
        {ratio <= 2.05 ? (
          <b>
            Look for as long as a nap costs, then go to sleep. You never lose more than twice what a
            fortune teller would.
          </b>
        ) : limit > 10 ? (
          <>
            Falling asleep and waking up cost 10 µs. If you keep looking for {micro(limit)}, you may burn
            that many times over.
          </>
        ) : (
          <>You give up too soon. Very often, the crown would have been free a moment later.</>
        )}
      </Say>
    </>
  )
}

// ——— One key or one for every drawer?
const cuts = [1, 2, 3, 4, 6, 12]
export function BiglockSim({ set: _ }: { set: Sims['biglock'] }) {
  const [cut, choose] = useState(0),
    [both, mix] = useState(20),
    [counts, often] = useState(0)
  const keys = cuts[cut],
    list = useMemo(() => m.wishes(48, both, counts), [both, counts]),
    all = useMemo(() => cuts.map((k) => m.cabinet(list, k)), [list]),
    now = all[cut],
    most = Math.max(...all.map((x) => x.end)),
    least = Math.min(...all.map((x) => x.end))
  return (
    <>
      <Goal now={{ keys, time: now.end, counts, spare: now.end - least }} />
      <Stage
        h={104}
        label={`Twelve drawers with ${plural(keys, 'key')}. Drawers with the same color share one.`}
      >
        {range(12).map((i) => (
          <g key={i}>
            <rect
              x={34 + (i % 6) * 56}
              y={6 + Math.floor(i / 6) * 47}
              width={52}
              height={42}
              rx={6}
              fill={keyColors[(i % keys) % 6]}
              opacity={keys === 12 && i % 12 > 5 ? 0.6 : 1}
              stroke="#15171b"
              strokeWidth={2.4}
            />
            <text
              x={60 + (i % 6) * 56}
              y={32 + Math.floor(i / 6) * 47}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              style={{ fill: '#15171b' }}
            >
              {'key ' + ((i % keys) + 1)}
            </text>
          </g>
        ))}
      </Stage>
      <Slide label="Keys for 12 drawers" value={cut} max={5} set={choose} show={String(keys)} />
      <Slide
        label="Jobs that need two drawers"
        value={both}
        max={60}
        step={10}
        set={mix}
        show={both + '%'}
      />
      <Slide
        label="Stocktakings that need all drawers"
        value={counts}
        max={6}
        set={often}
        show={`${counts} of 48`}
      />
      <Part name="Twelve people do 48 jobs. When are they done?">
        <Bars
          label="Minutes until all jobs are done"
          rows={cuts.map((k, i) => ({
            name: plural(k, 'key'),
            part: all[i].end / most,
            say: Math.round(all[i].end) + ' min',
            hue: i === cut ? 'warm' : 'dim',
          }))}
        />
      </Part>
      <Say>
        {keys === 1 ? (
          <>One key, and it’s always right. Eleven people stand in front of the cabinet and wait.</>
        ) : counts && keys < 12 && now.end - least < 0.01 ? (
          <b>
            The best place is somewhere in the middle. More keys let more people work, but whoever needs
            everything has to collect them all.
          </b>
        ) : counts && keys === 12 ? (
          <>
            For every stocktaking, somebody has to fetch twelve keys and bring everyone else to a halt.
          </>
        ) : (
          <>
            On average, a job waits {now.waited.toFixed(1)} minutes. Two people only get in each other’s
            way if they need the same color.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Many may look, one may paint
export function ReadwriteSim({ set: _ }: { set: Sims['readwrite'] }) {
  const [rule, choose] = useState<m.Rule>('one'),
    [every, come] = useState(2)
  const g = useMemo(() => m.gallery(m.guests(every, 4), rule), [every, rule])
  // Visits that overlap go into different rows.
  const rows = useMemo(() => {
    const free: number[] = [],
      list: {
        name: string
        bars: { from: number; to: number; kind?: 'wait' | 'hot'; say?: string }[]
      }[] = []
    for (const v of g.done.filter((v) => !v.paints && v.from < 46)) {
      let r = free.findIndex((t) => t <= v.from)
      if (r < 0) {
        r = free.length
        list.push({ name: 'Look', bars: [] })
      }
      free[r] = v.to
      list[r].bars.push({ from: v.from, to: Math.min(46, v.to) })
    }
    const paint = [...g.done, ...g.left.map((v) => ({ ...v, from: 60, to: 63 }))].filter(
      (v) => v.paints && v.comes < 46,
    )
    return [
      ...list.slice(0, 10),
      {
        name: 'Paint',
        bars: paint
          .flatMap((v) => [
            { from: v.comes, to: Math.min(46, v.from), kind: 'wait' as const },
            { from: Math.min(46, v.from), to: Math.min(46, v.to), kind: 'hot' as const },
          ])
          .filter((b) => b.to > b.from),
      },
    ]
  }, [g])
  return (
    <>
      <Goal now={{ painter: g.painter, together: g.together, line: +(rule === 'line') }} />
      <Pick
        label="Who may go in?"
        options={[
          ['one', 'One at a time'],
          ['readers', 'Lookers always'],
          ['line', 'Nobody passes a painter'],
        ]}
        value={rule}
        set={choose}
      />
      <Slide
        label="A looker comes every"
        value={every}
        min={1}
        max={6}
        step={0.5}
        set={come}
        show={every === 1 ? 'minute' : every + ' min'}
      />
      <Shifts
        small
        label={`At most ${g.together} look at once. A painter waits up to ${Math.round(g.painter)} minutes.`}
        rows={rows.map((r) => ({ ...r, tone: '#9fc3ff' }))}
        end={46}
        unit="min"
      />
      <Stats
        items={[
          ['Look at once', g.together],
          ['A looker waits', g.reader.toFixed(1) + ' min'],
          ['Longest wait of a painter', (g.painter >= 20 ? 'over 20' : Math.round(g.painter)) + ' min'],
        ]}
      />
      <Say>
        {rule === 'one' ? (
          <>
            Everyone waits for everyone, although ten people could look at the same poster without any
            harm.
          </>
        ) : rule === 'readers' ? (
          g.painter > 10 ? (
            <>
              <b>The painter never gets in.</b> Before the last looker leaves, the next one has arrived.
              Nobody means any harm.
            </>
          ) : (
            <>Lucky: there are gaps, and the painter slips in. Let more lookers come.</>
          )
        ) : (
          <>
            As soon as a painter stands in line, new lookers wait behind. Those inside may finish.
            Everybody gets their turn.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Put it together: the prop cabinet
export function StripesSim({ set: _ }: { set: Sims['stripes'] }) {
  const [key, put] = useState<number[]>(m.byRow),
    [brush, take] = useState(0)
  const l = m.load(key),
    busy = l.share.indexOf(l.busiest)
  return (
    <>
      <Goal now={{ busiest: l.busiest, speed: l.speed }} />
      <Row>
        <Do run={() => put(m.byRow)}>One key per row</Do>
        <Do run={() => put(m.byTurn)}>Deal them out like cards</Do>
      </Row>
      <Pick
        label="Hang this key on a drawer"
        options={range(4).map((k) => [k, `Key ${k + 1}`] as const)}
        value={brush}
        set={take}
      />
      <div
        className="ct-drawers"
        role="group"
        aria-label="Sixteen drawers. Tap one to give it the chosen key."
      >
        {m.drawers.map(([name, share], i) => (
          <button
            key={name}
            style={{ background: keyColors[key[i]] }}
            aria-label={`${name}, ${share} of 100 wishes, key ${key[i] + 1}`}
            onClick={() => put(key.map((k, j) => (j === i ? brush : k)))}
          >
            <b>{name}</b>
            <small>
              {share}% <CrownIcon aria-hidden /> {key[i] + 1}
            </small>
          </button>
        ))}
      </div>
      <Bars
        label="How often each key is needed"
        rows={l.share.map((s, k) => ({
          name: `Key ${k + 1}`,
          part: s / 100,
          say: s + '%',
          hue: k === busy && l.busiest > 28 ? 'bad' : s ? 'good' : 'dim',
        }))}
      />
      <Side>
        <Facts
          list={[
            { name: 'Busiest key', say: l.busiest + '%', hue: l.busiest > 28 ? 'bad' : 'good' },
            { name: 'Can work at once', say: 'about ' + l.speed.toFixed(1), hue: 'hot' },
          ]}
        />
      </Side>
      <Say>
        {l.busiest <= 28 ? (
          <b>
            All four keys are about equally busy. More isn’t possible: the crown alone is needed 24 times
            out of 100, and no key can split it.
          </b>
        ) : l.busiest > 50 ? (
          <>
            Four keys, and more than half of all people still wait for the same one. The favorites all
            lie in one row.
          </>
        ) : (
          <>Better. Key {busy + 1} is still in demand. Which of its drawers could move to a quiet key?</>
        )}
      </Say>
    </>
  )
}
