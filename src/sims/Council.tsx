import { useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Crowd, flip, Grid, Mono, Picks } from './Rig'
import { Timeline } from './Lift'
import { place, World } from './Nets'
import { n0, size } from './Plans.tsx'
import { between, sites } from './plans'
import * as m from './council'
import type { Sims } from './model'
import './night.css'

const some: m.Seats = { Andes: 0, Cape: 0, Hilo: 0, Palma: 1, Alice: 0 }
export function CouncilmapSim({ set: _ }: { set: Sims['councilmap'] }) {
  const [seats, put] = useState<m.Seats>(some),
    c = m.council(seats),
    even = c.n % 2 === 0
  return (
    <>
      <Goal now={{ dark: c.dark, ms: c.ms, seats: c.n, spare: c.spare }} />
      <World label="The five mountains, and the seats of the council" live>
        {c.n > 0 &&
          sites
            .filter((s) => s !== c.lead && seats[s])
            .map((s) => {
              const [a, b] = [place(c.lead), place(s)],
                near = between(c.lead, s) <= c.ms
              return (
                <line
                  key={s}
                  className="nw-link"
                  data-far={!near || undefined}
                  x1={a[0]}
                  y1={a[1]}
                  x2={b[0]}
                  y2={b[1]}
                />
              )
            })}
        {sites.map((s) => {
          const [x, y] = place(s)
          return (
            <g key={s} className="nw-seat" data-lead={(c.n > 0 && s === c.lead) || undefined}>
              <circle cx={x} cy={y} r={seats[s] ? 15 : 7} />
              {seats[s] > 0 && (
                <text x={x} y={y + 5}>
                  {seats[s]}
                </text>
              )}
              <text x={x} y={y + 31}>
                {s}
              </text>
            </g>
          )
        })}
      </World>
      <div className="nw-chairs">
        {sites.map((s) => (
          <Row key={s}>
            <Do
              label={`One seat less in ${s}`}
              off={!seats[s]}
              run={() => put({ ...seats, [s]: seats[s] - 1 })}
            >
              −
            </Do>
            <b>{s}</b>
            <Do
              label={`One more seat in ${s}`}
              off={seats[s] > 2 || c.n > 8}
              run={() => put({ ...seats, [s]: seats[s] + 1 })}
            >
              +
            </Do>
          </Row>
        ))}
      </div>
      <Stats
        items={[
          ['Seats', c.n],
          ['Needed for a decision', c.n ? c.need : '–'],
          ['One decision takes', c.n ? n0(c.ms) + ' ms' : '–'],
          ['Mountains that may go dark', c.dark],
        ]}
      />
      <Say>
        {!c.n
          ? 'Nobody sits here, so nobody decides.'
          : even
            ? `${c.n} seats survive no more than ${c.n - 1} do, and each decision needs one more vote. An odd number is cheaper.`
            : c.dark === 0
              ? c.n === 1
                ? 'One seat decides in no time. If it’s gone, nobody decides at all.'
                : 'Very quick, because most seats are in one place. And if exactly this place goes dark, it’s over.'
              : `The one in ${c.lead} leads, because the others are nearest from there.`}
      </Say>
    </>
  )
}

export function TruthtreeSim({ set: _ }: { set: Sims['truthtree'] }) {
  const [t, go] = useState(m.note),
    [check, turn] = useState(false)
  return (
    <>
      <Goal now={{ entries: t.value.length, refused: t.refused, lost: t.lost, check: +check }} />
      <Toggle on={check} set={(v) => (turn(v), go(m.note()))}>
        Only write if the version is still the same
      </Toggle>
      <Mono hue={t.lost ? 'bad' : 'cool'}>
        {`/night-watch
  /mirrors
    /palma      "belongs to Elin"
  /plan
    /tonight    [${t.value.join(', ')}]   version ${t.version}`}
      </Mono>
      <div className="nw-readers two">
        {Object.entries(t.seen).map(([who, s]) => (
          <section key={who} role="group" aria-label={who}>
            <b>{who}</b>
            <small>
              has version {s.version}: {s.value.join(', ') || 'empty'}
            </small>
            <Row>
              <Do run={() => go(m.reads(t, who))}>Read</Do>
              <Do main off={t.value.length > 7} run={() => go(m.writes(t, who, check))}>
                Add a star
              </Do>
            </Row>
          </section>
        ))}
      </div>
      <Stats
        items={[
          ['On the plan', t.value.length],
          ['Refused', t.refused],
          ['Silently lost', t.lost],
        ]}
      />
      <Say>{t.said}</Say>
      <Reset run={() => go(m.note())} />
    </>
  )
}

export function LeaselineSim({ set: _ }: { set: Sims['leaseline'] }) {
  const [ttl, long] = useState(30),
    [beat, often] = useState(10),
    s = m.lease({ ttl, beat }),
    dies = 21
  const last = Math.floor(dies / beat) * beat,
    free = last + ttl
  return (
    <>
      <Goal now={{ gap: s.gap, wrong: s.wrong, messages: s.messages }} />
      <Slide
        label="The lock runs out after"
        value={ttl}
        set={(v) => (long(v), often(Math.min(beat, v)))}
        min={2}
        max={60}
        show={`${ttl} s`}
      />
      <Slide label="It’s extended every" value={beat} set={often} min={1} max={ttl} show={`${beat} s`} />
      <Timeline
        label="Two programs and a lock that runs out"
        span={100}
        unit="s"
        rows={[
          { name: 'Program A', bars: [{ from: 0, to: dies, name: 'works', tone: 'good' }] },
          { name: 'The lock', bars: [{ from: 0, to: free, name: 'belongs to A', tone: 'warm' }] },
          { name: 'Program B', bars: [{ from: free, to: 100, name: 'takes over', tone: 'cool' }] },
        ]}
        limit={dies}
      />
      <Stats
        items={[
          ['Nobody works for up to', `${s.gap} s`],
          ['Taken away by mistake', s.wrong < 0.05 ? 'never' : `${s.wrong.toFixed(1)}× a night`],
          ['Messages for 600 locks', n0(s.messages) + '/s'],
        ]}
      />
      <Say>
        {s.wrong > 2
          ? 'A short break in the network is enough, and a healthy program loses its lock.'
          : s.gap > 20
            ? 'A dies after 21 seconds, and the lock still belongs to a dead program for quite a while.'
            : s.messages > 250
              ? 'That works, but the council spends its night saying “yes, still yours”.'
              : 'Three or four chances to extend it before it runs out. That’s what most people choose.'}
      </Say>
    </>
  )
}

export function SleepyguardSim({ set: _ }: { set: Sims['sleepyguard'] }) {
  const [ttl, long] = useState(12),
    [at, when] = useState(5),
    [nap, rest] = useState(0),
    [number, turn] = useState(false),
    g = m.guard({ ttl, at, nap, number }),
    span = 40
  return (
    <>
      <Goal now={{ wrong: g.wrong, refused: g.refused, nap, late: +g.late, ttl }} />
      <Slide label="The lock runs out after" value={ttl} set={long} min={8} max={20} show={`${ttl} s`} />
      <Slide label="A falls asleep at" value={at} set={when} min={1} max={6} show={`${at} s`} />
      <Slide label="and sleeps for" value={nap} set={rest} min={0} max={30} show={`${nap} s`} />
      <Toggle on={number} set={turn}>
        The mirror compares the numbers of the locks
      </Toggle>
      <Timeline
        label="Two programs and one mirror"
        span={span}
        unit="s"
        rows={[
          {
            name: 'A, lock 33',
            bars: [
              { from: 0, to: g.asleep ? at : g.command, name: 'works', tone: 'good' },
              ...(g.asleep ? [{ from: at, to: g.wakes, name: 'asleep', tone: 'dim' }] : []),
              ...(g.asleep && !g.stops
                ? [{ from: g.wakes, to: g.command + 0.6, name: '', tone: g.late ? 'bad' : 'good' }]
                : []),
            ],
          },
          {
            name: 'B, lock 34',
            bars: g.second ? [{ from: g.b, to: span, name: 'works', tone: 'cool' }] : [],
          },
          {
            name: 'Mirror',
            bars: [
              ...(g.stops
                ? []
                : [
                    {
                      from: g.command,
                      to: g.late && g.command > g.other ? g.command + 3 : g.second ? g.other : span,
                      name: g.refused ? 'no' : 'A',
                      tone: g.wrong ? 'bad' : g.refused ? 'dim' : 'good',
                    },
                  ]),
              ...(g.second
                ? g.late && g.command > g.other
                  ? [
                      { from: g.other, to: g.command, name: 'B', tone: 'cool' },
                      {
                        from: g.command + 3,
                        to: span,
                        name: g.wrong ? '?' : 'B',
                        tone: g.wrong ? 'bad' : 'cool',
                      },
                    ]
                  : [{ from: g.other, to: span, name: 'B', tone: 'cool' }]
                : []),
            ].sort((a, b) => a.from - b.from),
          },
        ]}
        limit={ttl}
      />
      <Say>
        {g.wrong
          ? 'A had checked the lock, then slept. When it woke up, it did what it had been about to do, and turned the mirror away from B.'
          : g.refused
            ? 'The command comes with number 33, and the mirror has already seen 34. So it shakes its head.'
            : g.stops
              ? 'A slept before it checked. It sees that the lock is gone, and stops. That’s the harmless case.'
              : 'All is well. A checks at second 4 and gives the command at second 6.'}
      </Say>
    </>
  )
}

export function WatchersSim({ set: _ }: { set: Sims['watchers'] }) {
  const [way, how] = useState<m.Listen>('ask'),
    [every, often] = useState(10),
    [k, many] = useState(3),
    n = [10, 100, 500, 1000, 5000][k],
    s = m.listens(way, every, n)
  const bar = (what: number, from: number, to: number) => ({
    from,
    to,
    name: String(what),
    tone: ['dim', 'cool', 'good', 'warm', 'violet', 'bad'][what],
  })
  const real = [0, ...m.changes, 60].slice(0, -1).map((from, i) => bar(i, from, [...m.changes, 60][i]))
  return (
    <>
      <Goal now={{ load: s.load, wrong: s.wrong, missed: s.missed, n }} />
      <Pick<m.Listen>
        label="How does a program find out?"
        options={[
          ['ask', 'it asks again and again'],
          ['tell', 'it gets told'],
          ['line', 'it gets told, and asks what it missed'],
        ]}
        value={way}
        set={how}
      />
      <Slide label="Programs" value={k} set={many} min={0} max={4} show={n0(n)} />
      <Slide
        label="It asks every"
        value={every}
        set={often}
        min={1}
        max={30}
        show={`${every} s`}
        off={way !== 'ask'}
      />
      <Timeline
        label="The setting, and what one program believes"
        span={60}
        unit="s"
        rows={[
          { name: 'Setting', bars: real },
          { name: 'Believed', bars: s.bars.map((b) => bar(b.what, b.from, b.to)) },
          { name: 'Network', bars: [{ from: m.broken[0], to: m.broken[1], name: 'gone', tone: 'dim' }] },
        ]}
      />
      <Stats
        items={[
          ['Questions and notes', n0(s.load) + '/s'],
          ['Wrong for', s.wrong.toFixed(s.wrong < 9.5 ? 1 : 0) + ' of 60 s'],
          ['Changes never seen', s.missed],
        ]}
      />
      <Say>
        {way === 'ask'
          ? 'Most answers are “nothing new”. And between two questions, the program believes something old.'
          : way === 'tell'
            ? 'Quick and quiet. But one note got lost while the network was gone, and nobody will ever repeat it.'
            : 'After the break, it says: “The last one I saw was number 3.” And gets the rest.'}
      </Say>
    </>
  )
}

export function WaitlineSim({ set: _ }: { set: Sims['waitline'] }) {
  const [way, how] = useState<'all' | 'next'>('all'),
    [left, go] = useState(100),
    [woken, count] = useState(0),
    [sum, add] = useState(0),
    [turns, more] = useState(0)
  const leave = () => {
    const w = way === 'all' ? left - 1 : 1
    go(left - 1)
    count(w)
    add(sum + (way === 'all' ? w * 3 : 2))
    more(turns + 1)
  }
  const restart = () => (go(100), count(0), add(0), more(0))
  return (
    <>
      <Goal now={{ messages: sum, turns, left }} />
      <Pick<'all' | 'next'>
        label="What does a waiting program watch?"
        options={[
          ['all', 'the one that leads'],
          ['next', 'the one in front of it'],
        ]}
        value={way}
        set={(v) => (how(v), restart())}
      />
      <Crowd
        label={`${left} programs in line, ${woken} of them awake`}
        groups={[
          ['good', 1, 'leads'],
          ['warm', way === 'all' ? Math.max(0, woken - 1) : 0, 'woken for nothing'],
          ['dim', left - 1 - (way === 'all' ? Math.max(0, woken - 1) : 0), 'asleep'],
        ]}
      />
      <Row>
        <Do main off={left < 2} run={leave}>
          The leader goes home
        </Do>
        <Do off={left < 3} run={() => (go(left - 1), count(0), add(sum + 2))}>
          Somebody in the middle gives up
        </Do>
        <Reset run={restart} />
      </Row>
      <Stats
        items={[
          ['In line', left],
          ['New leaders', turns],
          ['Messages', n0(sum)],
        ]}
      />
      <Say>
        {!turns
          ? 'A hundred programs want to lead. The first one does, and the others wait.'
          : way === 'all'
            ? `${plural(woken, 'program')} woke up, asked who’s first, and ${woken - 1} of them went back to sleep.`
            : 'One was woken, and it was the right one.'}
      </Say>
    </>
  )
}

export function CouncilloadSim({ set: _ }: { set: Sims['councilload'] }) {
  const [on, put] = useState<m.Load[]>(m.loads.map((l) => l.key)),
    [seats, sit] = useState(3),
    b = m.burden(on, seats)
  return (
    <>
      <Goal now={{ things: on.length, ms: b.ms, mb: b.mb, seats, back: b.back }} />
      <Picks<m.Load>
        label="What’s kept by the council?"
        items={m.loads.map((l) => ({ key: l.key, name: l.name, say: l.say }))}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Slide label="Seats" value={seats} set={sit} min={3} max={9} step={2} />
      <Bars
        label="How the council is doing"
        rows={[
          {
            name: 'Writing',
            part: b.busy,
            say: b.busy > 1 ? 'too much' : `${n0(b.writes)}/s`,
            hue: b.busy > 0.8 ? 'bad' : b.busy > 0.5 ? 'warm' : 'good',
          },
          {
            name: 'One decision',
            part: b.ms / 40,
            say: b.ms > 50 ? 'seconds' : `${b.ms.toFixed(1)} ms`,
            hue: 'cool',
          },
          {
            name: 'Memory in each seat',
            part: b.mb / 8000,
            say: b.mb < 1000 ? `${b.mb} MB` : size(b.mb / 1e6),
            hue: b.mb > 2000 ? 'bad' : 'cool',
          },
          { name: 'Restart of a seat', part: b.back / 80, say: `${n0(b.back)} s`, hue: 'cool' },
        ]}
      />
      <Say>
        {b.busy > 1
          ? 'It can’t keep up. The locks run out because nobody extends them, and then everything stops that relies on them.'
          : b.mb > 2000
            ? 'Everything has to be in memory in every seat. After a restart, a seat needs a minute until it’s useful again.'
            : b.busy > 0.3
              ? 'It works, for tonight. One more eager program and it won’t.'
              : on.length < 3
                ? 'It’s bored now. There’s a bit more that really belongs here.'
                : 'Small, rarely changed, and needed by many. That’s what it’s for.'}
      </Say>
    </>
  )
}

export function PointingSim({ set: _ }: { set: Sims['pointing'] }) {
  const [ttl, long] = useState(5),
    [aim, how] = useState<m.Aim>('send'),
    [seats, sit] = useState(3),
    s = m.pointing({ ttl, aim, seats, dead: true })
  const row = (what: string, a: string, b: string, bad?: boolean) => ({
    key: what,
    cells: [what, a, b],
    hue: bad ? ('bad' as const) : undefined,
  })
  const taken = 22 > ttl
  return (
    <>
      <Goal now={{ wrong: s.wrong, idle: s.idle, swaps: s.swaps, seats }} />
      <Slide label="The lock runs out after" value={ttl} set={long} min={3} max={60} show={`${ttl} s`} />
      <Slide label="Seats in the council" value={seats} set={sit} min={1} max={5} step={2} />
      <Pick<m.Aim>
        label="Before a program turns the mirror, it"
        options={[
          ['send', 'just does it'],
          ['check', 'checks the lock'],
          ['number', 'checks, and sends its number along'],
        ]}
        value={aim}
        set={how}
      />
      <Grid
        label="What happened tonight"
        head={['When', 'What went wrong', 'And then']}
        rows={[
          row(
            '21:00',
            'Program A sleeps for 22 s',
            taken
              ? aim === 'number'
                ? 'B takes over. A’s old command is refused'
                : 'B takes over. A wakes up and turns the mirror back'
              : 'Nobody notices, the mirror stands still',
            taken && aim !== 'number',
          ),
          row(
            '23:00',
            'A can’t reach the council anymore',
            aim === 'send'
              ? 'B takes over, and A keeps on steering'
              : 'A sees that its lock has run out, and stops',
            aim === 'send',
          ),
          row(
            '00:20',
            'One seat of the council dies',
            s.works ? `${seats - 1} are left, and that’s enough` : 'Nobody can decide anything',
            !s.works,
          ),
          row(
            '01:00',
            'A crashes',
            s.works ? `B takes over after ${ttl} s` : 'Nobody takes over',
            !s.works,
          ),
        ]}
      />
      <Stats
        items={[
          ['Wrong turns of the mirror', s.wrong],
          ['Standstill', s.idle > 1000 ? 'the rest of the night' : `${s.idle} s`],
          ['Changes of program', s.swaps],
        ]}
      />
      <Say>
        {!s.works
          ? 'The only seat is gone. A council of one isn’t a council.'
          : s.wrong
            ? 'Two programs turned one mirror. That can break more than a picture.'
            : s.swaps > 5
              ? 'Safe. But the lock is so short that each hiccup in the network changes the program.'
              : s.idle > 60
                ? 'Safe, and a little sleepy. After each accident, the mirror stands still for a long time.'
                : 'One mirror, one program, and hardly a minute lost in the whole night.'}
      </Say>
    </>
  )
}
