import { useMemo, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Minus,
  Pause,
  PenLine,
  Play,
  Plus,
  Send,
  Wifi,
  WifiOff,
} from 'lucide-react'
import type { Sims } from './model'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  Transport,
  paint,
  plural,
  range,
  useClock,
} from './kit'
import {
  clocks,
  command,
  compare,
  letter,
  owners,
  ringKeys,
  serve,
  share,
  spotsOf,
  storm,
  tick,
  toggle,
  trip,
  world,
  type Event,
  type World,
} from './cluster'

export function Raft({ set }: { set: Sims['raft'] }) {
  const begin = (n: number, seed: number) => {
    let w = world(n, seed)
    if (set.ready) for (let i = 0; i < 60; i++) w = tick(w)
    return w
  }
  const [n, count] = useState(set.nodes ?? 5),
    [seed, reseed] = useState(4),
    [w, go] = useState<World>(() => begin(set.nodes ?? 5, 4)),
    [value, next] = useState(1)
  const [on, turn] = useClock(() => go(tick), 160)
  const at = (i: number) => {
    const a = (i / w.servers.length) * 2 * Math.PI - Math.PI / 2
    return [142 + 100 * Math.cos(a), 132 + 96 * Math.sin(a)]
  }
  const up = w.servers.filter((s) => s.up),
    lead = up.filter((s) => s.role === 'leader'),
    boss = lead.sort((a, b) => b.term - a.term)[0]
  const split = w.side.some((s) => s)
  const again = (size: number, s: number) => {
    turn(false)
    count(size)
    reseed(s)
    next(1)
    go(begin(size, s))
  }
  return (
    <>
      <Goal
        now={{
          leader: +!!boss,
          leaders: lead.length,
          term: Math.max(...w.servers.map((s) => s.term)),
          saved: Math.max(...w.servers.map((s) => s.saved)),
          down: w.servers.length - up.length,
          behind: boss ? up.filter((s) => s.saved < boss.saved).length : 0,
        }}
      />
      <Stage h={266} live label="Servers in a circle. Choose one to switch it off or on.">
        {split && <path d="M142 6V258" className="cuts-line" />}
        {w.mail.map((m, k) => {
          const a = at(m.from),
            b = at(m.to),
            f = Math.min(1, (w.time - m.at) / trip)
          return (
            <circle
              key={k}
              cx={a[0] + (b[0] - a[0]) * f}
              cy={a[1] + (b[1] - a[1]) * f}
              r={m.kind === 'log' && m.add.length ? 7 : 5}
              className="sim-dot still"
              fill={m.kind === 'log' ? '#7fe5b4' : m.kind === 'ask' ? '#cbb5ff' : '#fff'}
              opacity={w.side[m.from] === w.side[m.to] ? 1 : 0.3}
            />
          )
        })}
        {w.servers.map((s, i) => {
          const [x, y] = at(i),
            round = 2 * Math.PI * 27
          return (
            <Hit
              key={i}
              at={`translate(${x} ${y})`}
              label={`Server ${letter(i)}, ${s.up ? s.role : 'off'}. Switch it ${s.up ? 'off' : 'on'}`}
              run={() => go((o) => toggle(o, i))}
            >
              <circle
                r={22}
                className="sim-dot"
                fill={
                  !s.up
                    ? '#b9bdc7'
                    : { leader: '#ffcf4a', candidate: '#cbb5ff', follower: '#fff' }[s.role]
                }
              />
              {s.up && s.role !== 'leader' && (
                <circle
                  r={27}
                  fill="none"
                  stroke="#2f80ed"
                  strokeWidth={4}
                  strokeDasharray={`${(Math.min(26, s.wait) / 26) * round} ${round}`}
                  transform="rotate(-90)"
                />
              )}
              <text y={s.up ? 0 : 5} textAnchor="middle" className="on">
                {letter(i)}
              </text>
              <text y={13} textAnchor="middle" className="on small">
                {s.up ? 'T' + s.term : ''}
              </text>
            </Hit>
          )
        })}
        {w.servers.map((s, i) => (
          <g
            key={i}
            transform={`translate(284 ${16 + (i * 236) / w.servers.length})`}
            opacity={s.up ? 1 : 0.4}
          >
            <text y={12}>{letter(i)}</text>
            {!s.log.length && (
              <text x={18} y={12} className="small dim">
                empty
              </text>
            )}
            {s.log.slice(-5).map((e, k) => {
              const real = Math.max(0, s.log.length - 5) + k
              return (
                <g key={real} transform={`translate(${16 + k * 20} 0)`}>
                  <rect
                    width={18}
                    height={17}
                    rx={3}
                    className="sim-dot still"
                    fill={real < s.saved ? '#7fe5b4' : '#fff'}
                  />
                  <text x={9} y={13} textAnchor="middle" className="on small">
                    {e.value}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
      </Stage>
      <Say>{w.said}</Say>
      <Transport
        on={on}
        turn={turn}
        step={() => go(tick)}
        play="Run"
        reset={() => again(n, seed)}
        fresh={!w.time}
      />
      <Row>
        <Do
          run={() => {
            go((o) => command(o, value))
            if (boss) next(value + 1)
          }}
        >
          <Send />
          Send command {value}
        </Do>
        <Do
          run={() =>
            go((o) => ({
              ...o,
              side: split ? o.side.map(() => 0) : o.servers.map((_, i) => +(at(i)[0] < 141)),
              said: split
                ? 'The cable is back, and both sides can talk again.'
                : 'The network is cut in two. Messages don’t cross the line.',
            }))
          }
        >
          {split ? <Wifi /> : <WifiOff />}
          {split ? 'Repair the network' : 'Cut the network'}
        </Do>
        <Count label="Servers" min={3} max={7} value={n} set={(v) => again(v, seed + 1)} />
      </Row>
      <p className="sim-note">
        Tap a server to crash it or bring it back. The blue ring is its patience, T is its term, and
        green commands are safe.
      </p>
    </>
  )
}

const many = ringKeys(240)
export function Ring({ set }: { set: Sims['ring'] }) {
  const first = range(set.servers ?? 3)
  const [servers, change] = useState(first),
    [copies, spread] = useState(set.copies ?? 1),
    [plain, simple] = useState(set.plain ?? false),
    [before, was] = useState<number[]>()
  const now = owners(many, servers, copies, plain),
    moved = before ? now.filter((o, i) => o !== before[i]).length : 0
  const load = servers.map((s) => now.filter((o) => o === s).length)
  const spots = servers.flatMap((s) => spotsOf(s, copies))
  const place = (t: number, r: number) => {
    const a = t * 2 * Math.PI - Math.PI / 2
    return [200 + r * Math.cos(a), 142 + r * Math.sin(a)]
  }
  const swap = (next: number[]) => {
    was(now)
    change(next)
  }
  const spare = range(9).find((i) => !servers.includes(i))
  return (
    <>
      <Goal
        now={{
          servers: servers.length,
          copies,
          moved: before ? Math.round((100 * moved) / many.length) : NaN,
          most: Math.round((100 * Math.max(...load)) / many.length),
        }}
      />
      <Stage h={286} live label="A ring of servers and keys. Choose a server to take it away.">
        {!plain && <circle cx={200} cy={142} r={104} className="sim-axis" />}
        {many.slice(0, 120).map((k, i) => {
          const [x, y] = plain
            ? [28 + (i % 24) * 15, 172 + Math.floor(i / 24) * 20]
            : place(k, before && before[i] !== now[i] ? 82 : 90)
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={plain ? 5.5 : 4}
              fill={paint(now[i])}
              stroke={before && before[i] !== now[i] ? '#e4572e' : '#15171b'}
              strokeWidth={before && before[i] !== now[i] ? 2.6 : 1}
            />
          )
        })}
        {!plain &&
          spots.map((p, i) => {
            const [x, y] = place(p.at, 116)
            return (
              <Hit
                key={i}
                at={`translate(${x} ${y})`}
                off={servers.length < 2}
                label={'Take away server ' + letter(p.server)}
                run={() => swap(servers.filter((s) => s !== p.server))}
              >
                <circle
                  r={copies > 16 ? 4.5 : copies > 6 ? 8 : 14}
                  className={copies > 6 ? 'sim-dot still' : 'sim-dot'}
                  fill={paint(p.server)}
                />
                {copies <= 6 && (
                  <text y={5} textAnchor="middle" className="on">
                    {letter(p.server)}
                  </text>
                )}
              </Hit>
            )
          })}
        {(plain ? servers : []).map((s, i) => (
          <Hit
            key={s}
            at={`translate(${200 + (i - (servers.length - 1) / 2) * 42} 90)`}
            off={servers.length < 2}
            label={'Take away server ' + letter(s)}
            run={() => swap(servers.filter((x) => x !== s))}
          >
            <circle r={17} className="sim-dot" fill={paint(s)} />
            <text y={5} textAnchor="middle" className="on">
              {letter(s)}
            </text>
          </Hit>
        ))}
        {!plain && (
          <text x={200} y={147} textAnchor="middle">
            clockwise ↻
          </text>
        )}
      </Stage>
      <div className="ring-load" aria-label="Share of the keys on each server">
        {servers.map((s, i) => (
          <div key={s} style={{ flexGrow: load[i] || 0.01, background: paint(s) }}>
            {load[i] / many.length > 0.07 ? Math.round((100 * load[i]) / many.length) + '%' : ''}
          </div>
        ))}
      </div>
      <Say>
        {before ? (
          <>
            <b>{Math.round((100 * moved) / many.length)}%</b> of the keys had to move. They have a red
            edge.
          </>
        ) : plain ? (
          'Each key goes to the server with the number “hash modulo servers”.'
        ) : (
          'Every key belongs to the next server clockwise.'
        )}
      </Say>
      <Row>
        <Do main off={spare === undefined || servers.length > 7} run={() => swap([...servers, spare!])}>
          <Plus />
          Add a server
        </Do>
        <Do off={servers.length < 2} run={() => swap(servers.slice(0, -1))}>
          <Minus />
          Take one away
        </Do>
        <Reset
          run={() => {
            change(first)
            was(undefined)
          }}
          off={!before}
        />
      </Row>
      <Pick
        label="How a key finds its server"
        options={[
          ['ring', 'Next on the ring'],
          ['plain', 'Hash modulo servers'],
        ]}
        value={plain ? 'plain' : 'ring'}
        set={(v) => {
          simple(v === 'plain')
          was(undefined)
        }}
      />
      {!plain && (
        <Slide
          label="Places per server"
          min={1}
          max={60}
          value={copies}
          set={(c) => {
            spread(c)
            was(undefined)
          }}
        />
      )}
      {!plain && <p className="sim-note">Tap a server on the ring to take it away.</p>}
    </>
  )
}

export function Quorum({ set }: { set: Sims['quorum'] }) {
  const [n, a] = useState(set.n ?? 3),
    [w, b] = useState(set.w ?? 2),
    [r, c] = useState(set.r ?? 2),
    [data, store] = useState<number[]>(() => Array(set.n ?? 3).fill(1)),
    [up, power] = useState<boolean[]>(() => Array(set.n ?? 3).fill(true)),
    [touched, touch] = useState<{ kind: 'write' | 'read'; who: number[] }>(),
    [tally, add] = useState({ writes: 0, reads: 0, old: 0, failed: 0 }),
    [said, say] = useState('All copies hold version 1.')
  const fresh = (size: number) => {
    a(size)
    b(Math.min(w, size))
    c(Math.min(r, size))
    store(Array(size).fill(1))
    power(Array(size).fill(true))
    touch(undefined)
    add({ writes: 0, reads: 0, old: 0, failed: 0 })
    say('All copies hold version 1.')
  }
  // New rules start with a clean slate, and with copies that agree.
  const restart = () => {
    store(Array(n).fill(1))
    touch(undefined)
    add({ writes: 0, reads: 0, old: 0, failed: 0 })
    say('New rules. All copies hold version 1 again.')
  }
  const latest = Math.max(...data, tally.writes + 1),
    alive = range(n).filter((i) => up[i])
  const write = () => {
    if (alive.length < w) {
      add({ ...tally, failed: tally.failed + 1 })
      touch(undefined)
      return say(
        `Only ${plural(alive.length, 'copy', 'copies')} can answer, and a write needs ${w}. It fails.`,
      )
    }
    const who = alive.slice(0, w)
    store(data.map((v, i) => (who.includes(i) ? latest + 1 : v)))
    touch({ kind: 'write', who })
    add({ ...tally, writes: tally.writes + 1 })
    say(`Version ${latest + 1} is on ${plural(w, 'copy', 'copies')}, so the write is done.`)
  }
  // The read asks the copies from the other end, which is the unluckiest choice.
  const ask = () => {
    if (alive.length < r) {
      add({ ...tally, failed: tally.failed + 1 })
      touch(undefined)
      return say(
        `Only ${plural(alive.length, 'copy', 'copies')} can answer, and a read needs ${r}. It fails.`,
      )
    }
    const who = alive.slice(-r),
      got = Math.max(...who.map((i) => data[i]))
    touch({ kind: 'read', who })
    add({ ...tally, reads: tally.reads + 1, old: tally.old + +(got < latest) })
    say(
      got < latest
        ? `The read gets version ${got}, although version ${latest} was already saved.`
        : `The read gets version ${got}, the newest one.`,
    )
  }
  return (
    <>
      <Goal now={{ n, w, r, ...tally, down: n - alive.length }} />
      <Stage h={150} live label="Copies of the same data. Choose one to switch it off or on.">
        {range(n).map((i) => {
          const x = 200 + (i - (n - 1) / 2) * (360 / Math.max(5, n)),
            hit = touched?.who.includes(i)
          return (
            <Hit
              key={i}
              at={`translate(${x} 76)`}
              label={`Copy ${i + 1} has version ${data[i]}. Switch it ${up[i] ? 'off' : 'on'}`}
              run={() => power(up.map((u, k) => (k === i ? !u : u)))}
            >
              {hit && (
                <text y={touched!.kind === 'write' ? -42 : 58} textAnchor="middle">
                  {touched!.kind === 'write' ? 'write ↓' : '↓ read'}
                </text>
              )}
              <path
                d="M-24-24V24C-24 34 24 34 24 24V-24"
                className="sim-dot"
                fill={
                  !up[i] ? '#b9bdc7' : hit ? (touched!.kind === 'write' ? '#7fe5b4' : '#9fc3ff') : '#fff'
                }
              />
              <ellipse cy={-24} rx={24} ry={8} className="sim-dot" fill={up[i] ? '#fff' : '#b9bdc7'} />
              <text y={12} textAnchor="middle" className="on">
                {up[i] ? 'v' + data[i] : 'off'}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Say>{said}</Say>
      <Row>
        <Do main run={write}>
          <PenLine />
          Write
        </Do>
        <Do run={ask}>
          <BookOpen />
          Read
        </Do>
        <Do
          off={data.every((v) => v === latest) || alive.length < n}
          run={() => {
            store(data.map(() => latest))
            touch(undefined)
            say('In the background, the copies have told each other the news.')
          }}
        >
          <Wifi />
          Let them catch up
        </Do>
      </Row>
      <Slide label="Copies" min={1} max={7} value={n} set={fresh} />
      <Slide label="A write waits for" min={1} max={n} value={w} set={(v) => (b(v), restart())} />
      <Slide label="A read asks" min={1} max={n} value={r} set={(v) => (c(v), restart())} />
      <Stats
        items={[
          ['Overlap', w + r > n ? plural(w + r - n, 'copy', 'copies') : 'none'],
          ['Old reads', `${tally.old} of ${tally.reads}`],
          ['Failed', tally.failed],
        ]}
      />
      <p className="sim-note">
        Tap a copy to switch it off. Reads start from the other end, so you always see the unlucky case.
      </p>
    </>
  )
}

// "A" is an event on A, and "A>B" is a message.
const story = (s?: string) => {
  const out: Event[] = []
  s?.split(' ').forEach((p) => {
    const [from, to] = p.split('>').map((x) => 'ABC'.indexOf(x))
    if (to === undefined) return out.push({ who: from })
    out.push({ who: from, to })
    out.push({ who: to, from: out.length - 1 })
  })
  return out
}
export function Clocks({ set }: { set: Sims['clocks'] }) {
  const [list, put] = useState<Event[]>(() => story(set.start)),
    [kind, show] = useState(set.kind ?? 'lamport'),
    [from, a] = useState(0),
    [to, b] = useState(1),
    [picked, pick] = useState<number[]>([])
  const seen = clocks(list)
  const step = Math.min(40, 340 / Math.max(6, list.length)),
    X = (i: number) => 48 + i * step,
    Y = (who: number) => 36 + who * 66
  const [p, q] = picked
  const link = p === undefined || q === undefined ? '' : compare(seen[p].vector, seen[q].vector)
  const names = (i: number) => String.fromCharCode(97 + i)
  let together = 0
  seen.forEach((x, i) =>
    seen.slice(i + 1).forEach((y) => (together += +(compare(x.vector, y.vector) === 'together'))),
  )
  const full = list.length > 12
  return (
    <>
      <Goal
        now={{
          events: list.length,
          sends: list.filter((e) => e.to !== undefined).length,
          together,
          top: Math.max(0, ...seen.map((s) => s.lamport)),
        }}
      />
      <Stage
        h={206}
        live
        label="Three servers with their events in order. Choose two events to compare them."
      >
        {range(3).map((i) => (
          <g key={i}>
            <path d={`M30 ${Y(i)}H396`} className="sim-axis" />
            <text x={6} y={Y(i) + 5}>
              {'ABC'[i]}
            </text>
          </g>
        ))}
        {list.map(
          (e, i) =>
            e.from !== undefined && (
              <path
                key={i}
                d={`M${X(e.from)} ${Y(list[e.from].who)}L${X(i)} ${Y(e.who)}`}
                stroke="#e4572e"
                strokeWidth={2.5}
              />
            ),
        )}
        {list.map((e, i) => (
          <Hit
            key={i}
            at={`translate(${X(i)} ${Y(e.who)})`}
            label={`Event ${names(i)} on ${'ABC'[e.who]}`}
            on={picked.includes(i)}
            run={() =>
              pick(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked.slice(-1), i])
            }
          >
            <circle r={12} className="sim-dot" fill={picked.includes(i) ? '#ffcf4a' : '#fff'} />
            <text y={4.5} textAnchor="middle" className="on">
              {names(i)}
            </text>
            <text y={27} textAnchor="middle" className="small halo">
              {kind === 'lamport' ? seen[i].lamport : seen[i].vector.join(' ')}
            </text>
          </Hit>
        ))}
        {!list.length && (
          <text x={212} y={92} textAnchor="middle">
            Nothing has happened yet
          </text>
        )}
      </Stage>
      <Say>
        {link ? (
          <>
            {link === 'together' ? (
              <>
                <b>{names(p)}</b> and <b>{names(q)}</b> can’t have known of each other.{' '}
                {kind === 'lamport' && 'Their numbers don’t show it, though.'}
              </>
            ) : (
              <>
                <b>{names(link === 'before' ? p : q)}</b> can have led to{' '}
                <b>{names(link === 'before' ? q : p)}</b>, so its{' '}
                {kind === 'lamport' ? 'number is smaller' : 'three numbers are all smaller or equal'}.
              </>
            )}
          </>
        ) : (
          'Add events, then tap two of them to compare.'
        )}
      </Say>
      <Row>
        {range(3).map((i) => (
          <Do key={i} off={full} run={() => put([...list, { who: i }])}>
            <Plus />
            Event on {'ABC'[i]}
          </Do>
        ))}
      </Row>
      <Row>
        <button className="sim-key" onClick={() => (a((from + 1) % 3), b((from + 2) % 3))}>
          {'ABC'[from]}
        </button>
        <ArrowRight aria-label="to" />
        <button className="sim-key" onClick={() => b(3 - from - to)}>
          {'ABC'[to]}
        </button>
        <Do
          main
          off={list.length > 11}
          run={() => put([...list, { who: from, to }, { who: to, from: list.length }])}
        >
          <Send />
          Send a message
        </Do>
      </Row>
      <Pick
        label="Clock"
        options={[
          ['lamport', 'One number'],
          ['vector', 'One number per server'],
        ]}
        value={kind}
        set={show}
      />
      <Row>
        <Reset off={!list.length} run={() => (put([]), pick([]))} name="Clear" />
      </Row>
    </>
  )
}

export function Queue({ set }: { set: Sims['queue'] }) {
  const [rate, a] = useState(set.rate ?? 8),
    [time, b] = useState(set.time ?? 100),
    [servers, c] = useState(set.servers ?? 1),
    [room, d] = useState(set.room ?? 60),
    [vary, e] = useState(set.vary ?? true),
    [now, move] = useState(7000)
  const span = 20000
  const run = useMemo(
    () => serve({ rate, time, servers, room, vary, span }),
    [rate, time, servers, room, vary],
  )
  const [on, turn] = useClock(() => {
    if (now >= span) return false
    move((t) => Math.min(span, t + 40))
  }, 40)
  const waits = run.jobs.map((j) => j.start - j.at),
    mean = waits.reduce((s, x) => s + x, 0) / Math.max(1, waits.length),
    slow = share(waits, 0.95),
    load = (rate * time) / 1000 / servers
  const line = range(121).map((i) => {
    const t = (i * span) / 120
    return run.jobs.filter((j) => j.at <= t && j.start > t).length
  })
  const top = Math.max(5, ...line)
  const waiting = run.jobs.filter((j) => j.at <= now && j.start > now),
    busy = run.jobs.filter((j) => j.start <= now && j.end > now)
  const all = run.jobs.length + run.lost.length
  return (
    <>
      <Goal
        now={{
          busy: Math.round(load * 100),
          wait: mean,
          slow,
          dropped: Math.round((100 * run.lost.length) / Math.max(1, all)),
          line: Math.max(...line),
          servers,
          served: run.jobs.filter((j) => j.end <= span).length,
        }}
      />
      <Stage
        h={210}
        label={`${waiting.length} requests waiting and ${busy.length} of ${servers} workers busy`}
      >
        {waiting.slice(0, 26).map((j, i) => (
          <circle
            key={j.at}
            cx={286 - (i % 13) * 21}
            cy={i < 13 ? 34 : 60}
            r={8.5}
            className="sim-dot still"
            fill={now - j.at > 1000 ? '#ffa593' : '#ffcf4a'}
          />
        ))}
        {waiting.length > 26 && (
          <text x={12} y={86}>
            and {waiting.length - 26} more
          </text>
        )}
        {range(servers).map((i) => {
          const j = busy.find((x) => x.who === i)
          const h = Math.min(30, 84 / servers)
          return (
            <g key={i} transform={`translate(316 ${8 + i * h})`}>
              <rect width={76} height={h - 4} rx={5} className="sim-dot" fill="#fff" />
              {j && (
                <rect
                  width={Math.max(3, (76 * (now - j.start)) / (j.end - j.start))}
                  height={h - 4}
                  rx={5}
                  fill="#7fe5b4"
                  stroke="#15171b"
                />
              )}
            </g>
          )
        })}
        <path d="M14 108V196H392" className="sim-axis" />
        <polyline
          points={line.map((v, i) => `${14 + i * 3.15},${196 - (v / top) * 82}`).join(' ')}
          className="sim-line"
        />
        <path d={`M${14 + (now / span) * 378} 106V196`} className="sim-axis dash" />
        <text x={20} y={116} className="small">
          {top} waiting
        </text>
        <text x={392} y={208} textAnchor="end" className="small">
          20 seconds
        </text>
      </Stage>
      <Slide
        label="Move through time"
        max={span}
        step={20}
        value={now}
        set={move}
        show={(now / 1000).toFixed(1) + ' s'}
      />
      <Row>
        <Do
          main
          run={() => {
            if (now >= span) move(0)
            turn(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Watch it live'}
        </Do>
      </Row>
      <Stats
        items={[
          ['Load', Math.round(load * 100) + '%'],
          ['Average wait', Math.round(mean).toLocaleString('en-US') + ' ms'],
          ['5% wait longer than', Math.round(slow).toLocaleString('en-US') + ' ms'],
          ['Turned away', Math.round((100 * run.lost.length) / Math.max(1, all)) + '%'],
        ]}
      />
      <Slide label="Requests per second" min={1} max={40} value={rate} set={a} />
      <Slide
        label="Time for one request"
        min={20}
        max={300}
        step={10}
        value={time}
        set={b}
        show={time + ' ms'}
      />
      <Slide label="Workers" min={1} max={6} value={servers} set={c} />
      <Options
        set={set}
        items={[
          ['room', <Slide label="Room in the line" max={60} value={room} set={d} />],
          [
            'vary',
            <Row>
              <Toggle on={vary} set={e}>
                Arrivals and work vary
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

const kinds = {
  plain: 'One total',
  counter: 'A count per phone',
  last: 'Newest note wins',
  set: 'Tagged list',
} as const
type Item = { name: string; tag: string }
type Phone = { total: number; counts: number[]; note: string; at: number; items: Item[]; gone: string[] }
const phone = (): Phone => ({
  total: 5,
  counts: [5, 0],
  note: 'Meet at 6',
  at: 0,
  items: [
    { name: 'milk', tag: 'a0' },
    { name: 'bread', tag: 'a1' },
  ],
  gone: [],
})
const notes = ['Meet at 7', 'Meet at 8', 'Bring cake', 'Meet at the park']
const goods = ['milk', 'bread', 'eggs', 'tea']
export function Merge({ set }: { set: Sims['merge'] }) {
  const [kind, choose] = useState(set.kind ?? 'plain'),
    [two, put] = useState([phone(), phone()]),
    [time, pass] = useState(1),
    [log, note] = useState({ changes: 0, since: [0, 0], lost: 0, merges: 0 }),
    [said, say] = useState('Both phones are offline and still show the same thing.')
  const wipe = () => {
    put([phone(), phone()])
    pass(1)
    note({ changes: 0, since: [0, 0], lost: 0, merges: 0 })
    say('Both phones are offline and still show the same thing.')
  }
  const change = (i: number, f: (p: Phone) => Partial<Phone>) => {
    put(two.map((p, k) => (k === i ? { ...p, ...f(p) } : p)))
    pass(time + 1)
    note({ ...log, changes: log.changes + 1, since: log.since.map((n, k) => n + +(k === i)) })
    say(`${['The left', 'The right'][i]} phone has changed something. The other one doesn’t know.`)
  }
  const both = log.since[0] > 0 && log.since[1] > 0
  const meet = () => {
    const [a, b] = two,
      late = a.at >= b.at ? a : b,
      gone = [...new Set([...a.gone, ...b.gone])]
    const items = [...a.items, ...b.items.filter((x) => !a.items.some((y) => y.tag === x.tag))].filter(
      (x) => !gone.includes(x.tag),
    )
    const one: Phone = {
      total: late.total,
      counts: a.counts.map((n, i) => Math.max(n, b.counts[i])),
      note: late.note,
      at: late.at,
      items,
      gone,
    }
    const lost = both && (kind === 'plain' || kind === 'last') ? log.since[a.at >= b.at ? 1 : 0] : 0
    put([one, one])
    note({ ...log, since: [0, 0], lost: log.lost + lost, merges: log.merges + 1 })
    say(
      !both
        ? 'Only one phone had news, so the other simply takes it over.'
        : lost
          ? `The newer version replaces the older one, and ${plural(lost, 'change')} ${lost === 1 ? 'is' : 'are'} lost.`
          : 'Both phones agree, and nothing was lost.',
    )
  }
  const seen = (p: Phone) =>
    kind === 'plain'
      ? p.total
      : kind === 'counter'
        ? p.counts[0] + p.counts[1]
        : kind === 'last'
          ? p.note
          : [...new Set(p.items.map((x) => x.name))].sort().join()
  const same = seen(two[0]) === seen(two[1])
  return (
    <>
      <Goal now={{ same: +same, lost: log.lost, changes: log.changes, merges: log.merges }} />
      <div className="merge-phones">
        {two.map((p, i) => (
          <section key={i} aria-label={['Left phone', 'Right phone'][i]}>
            <small>{same && !log.since.some(Boolean) ? 'up to date' : 'offline'}</small>
            {(kind === 'plain' || kind === 'counter') && (
              <>
                <strong>{seen(p)}</strong>
                <span>
                  {kind === 'counter' ? `left ${p.counts[0]} + right ${p.counts[1]}` : 'laps together'}
                </span>
                <Do
                  label={`Add a lap on the ${['left', 'right'][i]} phone`}
                  run={() =>
                    change(i, (x) => ({
                      total: x.total + 1,
                      at: time,
                      counts: x.counts.map((n, k) => n + +(k === i)),
                    }))
                  }
                >
                  <Plus />
                  one lap
                </Do>
              </>
            )}
            {kind === 'last' && (
              <>
                <strong className="note">{p.note}</strong>
                <span>{p.at ? 'written at minute ' + p.at : 'the first version'}</span>
                <Do
                  label={`Write a new note on the ${['left', 'right'][i]} phone`}
                  run={() => change(i, () => ({ note: notes[(time - 1) % notes.length], at: time }))}
                >
                  <PenLine />
                  new note
                </Do>
              </>
            )}
            {kind === 'set' && (
              <div className="merge-list">
                {goods.map((g) => {
                  const mine = p.items.filter((x) => x.name === g)
                  return (
                    <button
                      key={g}
                      className="sim-key"
                      aria-pressed={!!mine.length}
                      onClick={() =>
                        change(i, (x) =>
                          mine.length
                            ? {
                                items: x.items.filter((y) => y.name !== g),
                                gone: [...x.gone, ...mine.map((y) => y.tag)],
                                at: time,
                              }
                            : { items: [...x.items, { name: g, tag: 'ab'[i] + (time + 1) }], at: time },
                        )
                      }
                    >
                      {g}
                      <small>{mine.map((x) => x.tag).join(' ') || 'add'}</small>
                    </button>
                  )
                })}
              </div>
            )}
          </section>
        ))}
      </div>
      <Say>{said}</Say>
      <Row>
        <Do main off={!log.since.some(Boolean)} run={meet}>
          <Wifi />
          Let them meet
        </Do>
        <Reset run={wipe} off={!log.changes} />
      </Row>
      <Pick
        label="What a phone stores"
        options={Object.entries(kinds) as [keyof typeof kinds, string][]}
        value={kind}
        set={(k) => {
          choose(k)
          wipe()
        }}
      />
      <Stats
        items={[
          ['Changes', log.changes],
          ['Lost', log.lost],
          ['Meetings', log.merges],
        ]}
      />
    </>
  )
}

export function Storm({ set }: { set: Sims['storm'] }) {
  const [clients, a] = useState(set.clients ?? 1000),
    [able, b] = useState(set.able ?? 100),
    [wait, c] = useState(set.wait ?? 'fixed'),
    [shown, show] = useState(0)
  const out = useMemo(() => storm({ clients, able, wait, breaker: false }), [clients, able, wait])
  const span = Math.max(20, Math.min(120, out.slots.length)),
    top = Math.max(able * 1.4, ...out.slots.slice(0, 120).map((x) => x ?? 0))
  const [on, turn] = useClock(() => {
    if (shown >= span) return false
    show(shown + 1)
  }, 90)
  const reset = () => {
    show(0)
    turn(false)
  }
  const until = shown || span
  return (
    <>
      <Goal
        now={{
          peak: out.peak,
          calls: out.calls,
          finished: out.finished === Infinity ? 999 : out.finished,
        }}
      />
      <Stage h={210} label={`Calls in every second. The server can answer ${able}.`}>
        <path d="M34 8V184H394" className="sim-axis" />
        {out.slots.slice(0, until).map((n, i) => {
          const w = 358 / span,
            h = (n / top) * 170,
            fine = (Math.min(n, able) / top) * 170
          return n ? (
            <g key={i}>
              <rect x={35 + i * w} y={184 - h} width={Math.max(1, w - 1)} height={h} fill="#ffa593" />
              <rect
                x={35 + i * w}
                y={184 - fine}
                width={Math.max(1, w - 1)}
                height={fine}
                fill="#2fae7a"
              />
            </g>
          ) : null
        })}
        <path d={`M34 ${184 - (able / top) * 170}H394`} className="cuts-line" />
        <text x={34} y={200} className="small">
          dashed: the {able} it can answer
        </text>
        <text x={392} y={200} textAnchor="end" className="small">
          {span} seconds
        </text>
      </Stage>
      <Say>
        {out.finished === Infinity
          ? `After four minutes, ${plural(out.left, 'client')} still ${out.left === 1 ? 'has' : 'have'} no answer.`
          : `Everyone has an answer after ${plural(out.finished, 'second')}.`}
      </Say>
      <Stats
        items={[
          ['Calls in total', out.calls.toLocaleString('en-US')],
          ['Highest wave after the first', out.peak.toLocaleString('en-US')],
        ]}
      />
      <Pick
        label="After a failure, wait"
        options={[
          ['fixed', '2 seconds'],
          ['double', '2, 4, 8 … seconds'],
          ['spread', 'A random time up to that'],
        ]}
        value={wait}
        set={(v) => {
          c(v)
          reset()
        }}
      />
      <Slide
        label="Clients"
        min={100}
        max={2000}
        step={100}
        value={clients}
        set={(v) => (a(v), reset())}
      />
      <Slide
        label="Answers per second"
        min={20}
        max={300}
        step={10}
        value={able}
        set={(v) => (b(v), reset())}
      />
      <Row>
        <Do
          main
          run={() => {
            if (on) return turn(false)
            show(1)
            turn(true)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Watch it happen'}
        </Do>
      </Row>
    </>
  )
}
