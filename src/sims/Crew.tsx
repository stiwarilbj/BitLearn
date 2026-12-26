import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Clapperboard,
  Globe,
  Hand,
  Hourglass,
  Lock,
  LockOpen,
  RefreshCw,
  RotateCcw,
  Server,
  TriangleAlert,
  X,
} from 'lucide-react'
import {
  Count,
  Do,
  Goal,
  Hit,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Stage,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Key } from './Rig'
import { Shell, useDesk } from './Desk'
import type { Sims } from './model'
import { yard } from './dock'
import * as m from './crew'
import './harbor.css'

// ——— Notes on a board
export function NoteboardSim({ set: _ }: { set: Sims['noteboard'] }) {
  const [w, put] = useState(m.wall()),
    next = m.step(w)
  const go = () => {
    if (!next) return false
    put(next)
  }
  const [on, turn] = useClock(go, 900)
  const up = m.running(w),
    left = m.waiting(w)
  return (
    <>
      <Goal now={{ running: up, waiting: left }} />
      <div className="hb-staff" role="group" aria-label="Who is at work. Tap to send somebody home.">
        {(Object.keys(m.staff) as m.Role[]).map((r) => {
          const here = !w.off.includes(r)
          return (
            <button
              key={r}
              aria-pressed={here}
              className={w.last?.who === r ? 'is-busy' : ''}
              onClick={() =>
                put({ ...w, off: here ? [...w.off, r] : w.off.filter((x) => x !== r), last: undefined })
              }
            >
              <b>{m.staff[r].name}</b>
              <small>{here ? m.staff[r].job : 'gone home'}</small>
            </button>
          )
        })}
      </div>
      <Say>
        {w.last ? (
          <>
            <b>{m.staff[w.last.who].name}:</b> {w.last.say}
          </>
        ) : next ? (
          <>Something on the board has changed. Press Step and see who notices it.</>
        ) : left ? (
          <b>
            {plural(left, 'note')} without a machine, and nobody looks after it. What’s running keeps
            running all the same.
          </b>
        ) : (
          <>Everybody has looked, and nobody finds anything to do.</>
        )}
      </Say>
      <div className="hb-cork" role="group" aria-label="The board. It’s called the API server.">
        <p className="is-wish">
          <small>Deployment</small>
          <b>web × {w.want}</b>
        </p>
        <p className={w.told === undefined ? 'is-gap' : 'is-set'}>
          <small>ReplicaSet</small>
          <b>{w.told === undefined ? 'nobody wrote it yet' : `${w.told} pods`}</b>
        </p>
        {w.pods.map((p) => (
          <button
            key={p.id}
            className={p.going ? 'is-going' : p.runs ? 'is-up' : ''}
            aria-label={`Pod ${p.id}, ${p.going ? 'crossed out' : p.on === undefined ? 'no machine yet' : 'on ' + m.rooms[p.on]}. Cross it out`}
            disabled={p.going}
            onClick={() => put(m.cross(w, p.id))}
          >
            <small>Pod {p.id}</small>
            <b>{p.on === undefined ? 'where?' : m.rooms[p.on]}</b>
          </button>
        ))}
      </div>
      <div className="hb-rooms">
        {m.rooms.map((r, i) => {
          const here = w.pods.filter((p) => p.on === i && p.runs)
          return (
            <section key={r} aria-label={`Machine ${r}, ${plural(here.length, 'box', 'boxes')}`}>
              <h4>
                <Server aria-hidden />
                {r}
              </h4>
              <div>
                {here.map((p) => (
                  <i key={p.id} className={p.going ? 'is-going' : ''}>
                    {p.id}
                  </i>
                ))}
                {!here.length && <em>empty</em>}
              </div>
            </section>
          )
        })}
      </div>
      <Count
        label="Pods you wish for"
        value={w.want}
        set={(want) => put({ ...w, want, last: undefined })}
        max={6}
      />
      <Transport
        on={on && !!next}
        turn={turn}
        step={go}
        reset={() => {
          turn(false)
          put(m.wall())
        }}
        done={!next}
        fresh={!w.count && !w.off.length && w.want === 3}
      />
    </>
  )
}

// ——— One name in front of changing addresses
type Street = { way: m.Way; seen: string[]; last?: ReturnType<typeof m.call>; n: number }
export function OnenameSim({ set: _ }: { set: Sims['onename'] }) {
  const open = () => {
    const y = yard(m.street)
    m.lead(y, { pick: 'app: hives', port: 80 })
    return y
  }
  const [y, begin] = useState(open),
    [s, put] = useState<Street>({ way: { pick: 'app: hives', port: 80 }, seen: [], n: 0 })
  const pods = y.crew.pods('default').filter((p) => !p.dying),
    svc = y.crew.get('Service', 'default', 'web')!,
    behind = y.crew.matches(svc).filter((p) => !p.dying),
    address = String((svc.y.spec as { clusterIP: string }).clusterIP)
  const change = (way: m.Way) => {
    m.lead(y, way)
    put({ ...s, way, last: undefined, n: s.n + 1 })
  }
  const visit = () => {
    const last = m.call(y, s.way)
    put({
      ...s,
      last,
      seen: last.ip && !s.seen.includes(last.ip) ? [...s.seen, last.ip] : s.seen,
      n: s.n + 1,
    })
  }
  const tap = (name: string, ready: boolean) => {
    y.shell.run(`kubectl exec ${name} -- ${ready ? 'touch' : 'rm'} /tmp/busy`, false)
    y.shell.wait(3000)
    put({ ...s, last: undefined, n: s.n + 1 })
  }
  const swap = () => {
    y.shell.run('kubectl delete pod --all', false)
    y.shell.wait(8000)
    put({ ...s, last: undefined, n: s.n + 1 })
  }
  const Y = (i: number) => 40 + i * 62
  return (
    <>
      <Goal now={{ seen: s.seen.length, ok: +!!s.last?.ok }} />
      <Pick
        label="The Service looks for the label"
        options={m.picks.map((p) => [p, p] as const)}
        value={s.way.pick}
        set={(pick) => change({ ...s.way, pick })}
      />
      <Pick
        label="It knocks on the port (targetPort)"
        options={m.ports.map((p) => [p, String(p)] as const)}
        value={s.way.port}
        set={(port) => change({ ...s.way, port })}
      />
      <Stage
        w={400}
        h={206}
        label={`A Service called web with a fixed address, and ${pods.length} pods with changing ones. Tap a pod to make it busy.`}
        live
      >
        {pods.map((p, i) => {
          const inn = behind.includes(p),
            hit = s.last && s.last.legs.length > 2 && s.last.legs[2].to.startsWith(p.ip + ',')
          return (
            <g key={p.name}>
              {inn && (
                <path
                  d={`M196 103C230 103 226 ${Y(i)} 262 ${Y(i)}`}
                  className={'hb-lead' + (p.ready ? '' : ' is-off') + (hit ? ' is-hot' : '')}
                />
              )}
              <Hit
                label={`Pod with the address ${p.ip}, ${p.ready ? 'ready' : 'busy'}`}
                run={() => tap(p.name, p.ready)}
                on={!p.ready}
              >
                <rect
                  x="262"
                  y={Y(i) - 25}
                  width="132"
                  height="50"
                  rx="9"
                  fill={p.ready ? '#7fe5b4' : '#d9dbe2'}
                  stroke="#15171b"
                  strokeWidth={hit ? 4 : 2}
                />
                <text x="328" y={Y(i) - 4} textAnchor="middle" className="on">
                  {p.ip}
                </text>
                <text x="328" y={Y(i) + 15} textAnchor="middle" className="on">
                  {p.ready ? 'app: web' : 'busy'}
                </text>
              </Hit>
            </g>
          )
        })}
        <path d="M66 103H92" className={'hb-lead' + (s.last ? ' is-hot' : '')} />
        <circle cx="36" cy="103" r="29" fill="#9fc3ff" stroke="#15171b" strokeWidth="2" />
        <text x="36" y="108" textAnchor="middle" className="on">
          you
        </text>
        <rect
          x="92"
          y="72"
          width="104"
          height="62"
          rx="10"
          fill="#ffcf4a"
          stroke="#15171b"
          strokeWidth="2.5"
        />
        <text x="144" y="98" textAnchor="middle" className="on">
          web
        </text>
        <text x="144" y="119" textAnchor="middle" className="on">
          {address}
        </text>
      </Stage>
      <Row>
        <Do main run={visit}>
          <Globe />
          Open the page
        </Do>
        <Do run={swap}>
          <RefreshCw />
          Replace all pods
        </Do>
        <Reset
          run={() => {
            begin(open())
            put({ way: { pick: 'app: hives', port: 80 }, seen: [], n: 0 })
          }}
          off={!s.n}
        />
      </Row>
      {s.last && (
        <ol className="hb-hops" aria-label="What happens when you open the page">
          {s.last.legs.map((h, i) => (
            <li key={i} className={h.ok ? '' : 'bad'}>
              {h.ok ? <Check aria-label="works" /> : <X aria-label="fails" />}
              <span>
                {h.from} <ArrowRight aria-label="calls" /> <code>{h.to}</code>
                <small>{h.say}</small>
              </span>
            </li>
          ))}
        </ol>
      )}
      <Say>
        {s.seen.length >= 6 ? (
          <b>{s.seen.length} different addresses have answered so far. You only ever used one name.</b>
        ) : s.seen.length ? (
          <>
            {plural(s.seen.length, 'address', 'addresses')} answered so far. The Service passes calls
            around, and it skips pods that are busy.
          </>
        ) : (
          <>The Service is there, and three pods are running. Still, the page doesn’t load.</>
        )}
      </Say>
    </>
  )
}

// ——— One image, two rooms
export function TwoplacesSim({ set: _ }: { set: Sims['twoplaces'] }) {
  const [how, way] = useState<m.How>('env'),
    [y, begin] = useState(() => m.flat('env')),
    [s, put] = useState({ test: 'kg' as m.Unit, live: 'kg' as m.Unit, mins: 0, again: 0 }),
    [open, unlock] = useState(false)
  const fresh = (h: m.How) => {
    way(h)
    begin(m.flat(h))
    put({ test: 'kg', live: 'kg', mins: 0, again: 0 })
  }
  const shown = m.screen(y, 'live') ?? 'nobody answers'
  return (
    <>
      <Goal now={{ lb: +shown.endsWith('lb'), restarts: s.again }} />
      <Pick
        label="The program gets the note"
        options={(Object.keys(m.ways) as m.How[]).map((h) => [h, m.ways[h].name] as const)}
        value={how}
        set={fresh}
      />
      <div className="hb-flat">
        {m.spots.map((spot) => (
          <section key={spot} aria-label={spot}>
            <h4>{spot === 'test' ? 'Test' : 'Live'}</h4>
            <div className="hb-slip">
              <small>ConfigMap settings</small>
              <span role="group" aria-label={`Unit for ${spot}`}>
                unit:
                {(['kg', 'lb'] as const).map((u) => (
                  <button
                    key={u}
                    aria-pressed={s[spot] === u}
                    onClick={() => {
                      m.pin(y, spot, u)
                      put({ ...s, [spot]: u, mins: 0 })
                    }}
                  >
                    {u}
                  </button>
                ))}
              </span>
            </div>
            <div className="hb-same">
              <code>bees/web:1</code>
            </div>
            <p>{m.screen(y, spot) ?? 'nobody answers'}</p>
          </section>
        ))}
      </div>
      <Row>
        <Do
          main
          run={() => {
            y.shell.wait(60000)
            put({ ...s, mins: s.mins + 1 })
          }}
        >
          <Hourglass />
          Wait a minute
        </Do>
        <Do
          run={() => {
            m.restart(y, 'live')
            put({ ...s, again: s.again + 1 })
          }}
        >
          <RotateCcw />
          Restart the live pod
        </Do>
        <Reset run={() => fresh(how)} off={!s.mins && !s.again && s.live === 'kg' && s.test === 'kg'} />
      </Row>
      <Stats
        items={[
          ['Minutes since the change', s.mins],
          ['Restarts', s.again],
        ]}
      />
      <Say>
        {s.live === 'kg' ? (
          <>Both rooms run the same image. What differs is the note on the wall. Change it for Live.</>
        ) : shown.endsWith('lb') ? (
          s.again ? (
            <>A new pod reads the note when it starts. That works in every case, but it’s a restart.</>
          ) : (
            <b>The file has been replaced while the program was running, and it noticed.</b>
          )
        ) : how === 'env' ? (
          <>
            The note says lb, but variables are handed over once, at the start. This program will never
            hear about it.
          </>
        ) : how === 'one' ? (
          <>The note says lb. A single file mounted with subPath stays as it was at the start.</>
        ) : (
          <>The note says lb. The kubelet looks after its files about once a minute, so give it time.</>
        )}
      </Say>
      <details className="sim-more hb-file">
        <summary>How the pod asks for it</summary>
        <pre>{m.taker(how)}</pre>
      </details>
      <div className="hb-secret">
        {open ? <LockOpen aria-hidden /> : <Lock aria-hidden />}
        <span>
          <small>Secret db</small>
          <code>password: {open ? 'honey' : 'aG9uZXk='}</code>
        </span>
        <Do run={() => unlock(!open)}>{open ? 'Encode it' : 'Decode it'}</Do>
      </div>
      {open && (
        <p className="hb-aside">
          No key was needed for that. Base64 is only another way of writing it down, not a lock.
        </p>
      )}
    </>
  )
}

// ——— Who sits where
export function SeatingSim({ set: _ }: { set: Sims['seating'] }) {
  const [h, plan] = useState(m.house),
    [at, go] = useState(0),
    all = useMemo(() => m.seating(h), [h]),
    past = all.rows.slice(0, at),
    now = all.rows[at] as (typeof all.rows)[number] | undefined
  const tick = () => {
    if (at >= all.rows.length) return false
    go(at + 1)
  }
  const [on, turn] = useClock(tick, 800)
  const change = (next: m.House) => {
    plan(next)
    go(0)
    turn(false)
  }
  const seated = past.filter((r) => r.at !== undefined).length,
    stands = past.filter((r) => r.at === undefined)
  const spots = past.filter((r) => r.guest.app === 'web' && r.at !== undefined).map((r) => r.at),
    pairs = spots.length - new Set(spots).size
  const tint: Record<string, string> = {
    web: '#9fc3ff',
    api: '#ffcf4a',
    db: '#cbb5ff',
    video: '#ffa593',
    report: '#8fe3ee',
  }
  return (
    <>
      <Goal now={{ seated, pairs }} />
      <div className="hb-line" aria-label="Pods in the order in which they arrive" role="group">
        {all.rows.map((r, i) => (
          <span
            key={r.guest.name}
            className={i === at ? 'is-next' : i > at ? '' : r.at === undefined ? 'is-out' : 'is-in'}
            style={{ background: i >= at ? tint[r.guest.app] : undefined }}
          >
            {r.guest.name}
          </span>
        ))}
      </div>
      <Stage
        w={400}
        h={214}
        label={
          'Four machines with 2 CPUs each. ' +
          m.tables
            .map(
              (t, i) =>
                `${t.name}: ${
                  past
                    .filter((r) => r.at === i)
                    .map((r) => r.guest.name)
                    .join(', ') || 'empty'
                }`,
            )
            .join('. ')
        }
      >
        {m.tables.map((t, i) => {
          let y = 176
          const x = 6 + i * 99,
            r = now?.rounds[i],
            best = r?.points !== undefined && now!.at === i
          return (
            <g key={t.name} opacity={r?.no ? 0.6 : 1}>
              <rect
                x={x}
                y="56"
                width="92"
                height="122"
                rx="7"
                className={'hb-table' + (best ? ' is-best' : '')}
              />
              {[1, 2, 3].map((k) => (
                <path key={k} d={`M${x} ${176 - k * 29.5}h92`} className="hb-half" />
              ))}
              {past
                .filter((p) => p.at === i)
                .map((p) => {
                  const cpu = p.guest.name === 'report' ? h.report : p.guest.cpu,
                    tall = cpu * 59
                  y -= tall
                  return (
                    <g key={p.guest.name}>
                      <rect
                        x={x + 3}
                        y={y + 1}
                        width="86"
                        height={tall - 2}
                        rx="4"
                        fill={tint[p.guest.app]}
                        stroke="#15171b"
                        strokeWidth="1.5"
                      />
                      <text x={x + 46} y={y + tall / 2 + 4.5} textAnchor="middle" className="on">
                        {p.guest.name}
                      </text>
                    </g>
                  )
                })}
              <text x={x + 46} y="196" textAnchor="middle" className="hb-cap">
                {t.name.replace('worker-', '')}
              </text>
              <text x={x + 46} y="211" textAnchor="middle" className="hb-tiny">
                {r ? r.free.mem + ' GB free' : t.say}
              </text>
              {r && (
                <text
                  x={x + 46}
                  y="42"
                  textAnchor="middle"
                  className={best ? 'hb-score is-best' : 'hb-score'}
                >
                  {r.no ? '×' : r.points}
                </text>
              )}
            </g>
          )
        })}
        {now && (
          <text x="200" y="16" textAnchor="middle" className="hb-cap">
            {now.guest.name} asks for {now.guest.name === 'report' ? h.report : now.guest.cpu} CPU and{' '}
            {now.guest.mem} GB. Points per machine:
          </text>
        )}
      </Stage>
      <Say>
        {now ? (
          now.at === undefined ? (
            <b>
              {now.guest.name} fits nowhere:{' '}
              {[...new Set(now.rounds.map((r) => r.no))].filter(Boolean).join(', ')}. It stays Pending.
            </b>
          ) : (
            <>
              {now.rounds.some((r) => r.no) && (
                <>
                  Out in the first round:{' '}
                  {[...new Set(now.rounds.map((r) => r.no))].filter(Boolean).join(', ')}.{' '}
                </>
              )}
              Of the others, {m.tables[now.at].name} has the most points.
            </>
          )
        ) : stands.length ? (
          <>
            {plural(stands.length, 'pod')} without a seat, although most machines are bored. Only what’s
            asked for counts, not what’s used.
          </>
        ) : pairs ? (
          <>All of them have a seat, but two copies of web share a machine. If it dies, so do both.</>
        ) : (
          <b>Everybody has a seat, and no machine takes two copies of web with it.</b>
        )}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={tick}
        reset={() => change(m.house)}
        done={at >= all.rows.length}
        fresh={!at && h === m.house}
      />
      <Pick
        label="report asks for (it uses 0.3)"
        options={[
          [3, '3 CPUs'],
          [1, '1 CPU'],
          [0.5, '0.5 CPU'],
        ]}
        value={h.report}
        set={(report) => change({ ...h, report })}
      />
      <Row>
        <Toggle on={h.pass} set={(pass) => change({ ...h, pass })}>
          video may sit at the reserved machine
        </Toggle>
        <Toggle on={h.apart} set={(apart) => change({ ...h, apart })}>
          Spread web over the machines
        </Toggle>
      </Row>
    </>
  )
}

// ——— Three evenings on film
const looks: Record<m.Face, string> = {
  none: 'transparent',
  starting: '#9fc3ff',
  ready: '#7fe5b4',
  late: '#ffcf4a',
  leaving: '#c9ccd6',
  broken: '#ff8f77',
}
export function FilmstripSim({ set: _ }: { set: Sims['filmstrip'] }) {
  const [evening, pick] = useState<m.Evening>('good'),
    [care, take] = useState<m.Care>({ copies: 1, ask: false, keep: false }),
    [reel, show] = useState<m.Film>(),
    [at, go] = useState(0),
    [calm, count] = useState<m.Evening[]>([])
  const [on, play] = useClock(() => {
    if (!reel || at >= reel.frames.length - 1) return false
    go(at + 1)
  }, 170)
  const change = (next: m.Care) => {
    take(next)
    show(undefined)
    play(false)
    count([])
  }
  const roll = () => {
    const f = m.film(evening, care)
    show(f)
    go(0)
    play(true)
    const fine = !f.lost && !f.stuck
    count(fine ? [...new Set([...calm, evening])] : calm.filter((x) => x !== evening))
  }
  const end = !!reel && at >= reel.frames.length - 1,
    seen = reel?.frames.slice(0, at + 1) ?? [],
    wide = 372 / 17
  return (
    <>
      <Goal now={{ nights: reel && !end ? 0 : calm.length, copies: care.copies }} />
      <Pick
        label="Tonight"
        options={(Object.keys(m.evenings) as m.Evening[]).map((e) => [e, m.evenings[e].name] as const)}
        value={evening}
        set={(e) => {
          pick(e)
          show(undefined)
          play(false)
        }}
      />
      <Count
        label="Copies of web"
        value={care.copies}
        set={(copies) => change({ ...care, copies })}
        max={3}
      />
      <Row>
        <Toggle on={care.ask} set={(ask) => change({ ...care, ask })}>
          Ask each pod whether it’s ready
        </Toggle>
        <Toggle on={care.keep} set={(keep) => change({ ...care, keep })}>
          Always keep at least one
        </Toggle>
      </Row>
      <Stage
        w={400}
        h={196}
        label={`A film with one picture every two seconds. ${seen.length} pictures so far, ${reel?.lost ?? 0} visitors lost.`}
      >
        {['north', 'south', 'west'].map((r, i) => (
          <g key={r}>
            <rect x="26" y={6 + i * 42} width="372" height="38" rx="5" className="hb-reel" />
            <text
              x="17"
              y={25 + i * 42}
              textAnchor="middle"
              className="hb-tiny"
              transform={`rotate(-90 17 ${25 + i * 42})`}
            >
              {r}
            </text>
          </g>
        ))}
        {seen.map((f, i) => (
          <g key={i} transform={`translate(${26 + i * wide} 0)`}>
            {range(3).map((n) => {
              const here = f.pods.filter((p) => p.node === n).slice(0, 3)
              return (
                <g key={n}>
                  {f.closed === n && (
                    <rect x="1" y={7 + n * 42} width={wide - 2} height="36" className="hb-closed" />
                  )}
                  {here.map((p, k) => (
                    <rect
                      key={p.id}
                      x="3.5"
                      y={9 + n * 42 + k * 11.5}
                      width={wide - 7}
                      height="9.5"
                      rx="2"
                      fill={looks[p.face]}
                      stroke="#15171b"
                      strokeWidth={p.v > 1 ? 2 : 0.8}
                    />
                  ))}
                </g>
              )
            })}
            {i > 0 && (
              <>
                <rect x="3" y={182 - f.ok * 1.1} width={wide - 6} height={f.ok * 1.1} fill="#2f9d6d" />
                <rect
                  x="3"
                  y={182 - (f.ok + f.failed) * 1.1}
                  width={wide - 6}
                  height={f.failed * 1.1}
                  fill="#d64545"
                />
              </>
            )}
          </g>
        ))}
        <text x="17" y="160" textAnchor="middle" className="hb-tiny" transform="rotate(-90 17 160)">
          visits
        </text>
        <path d="M26 182H398" className="hb-half" />
        <text x="26" y="194" className="hb-tiny">
          0 s
        </text>
        <text x="398" y="194" textAnchor="end" className="hb-tiny">
          34 s
        </text>
      </Stage>
      <Key
        items={[
          ['Answers', 'good'],
          ['Starting', 'cool'],
          ['Gets visitors too early', 'warm'],
          ['Leaving', 'dim'],
          ['Broken', 'bad'],
        ]}
      />
      <Row>
        <Do main run={roll} off={on}>
          <Clapperboard />
          Roll the film
        </Do>
        <Reset
          run={() => {
            change({ copies: 1, ask: false, keep: false })
            pick('good')
          }}
          off={!reel && care.copies === 1 && !care.ask && !care.keep}
        />
      </Row>
      <Stats
        items={[
          ['Visitors lost', end ? reel.lost : '–'],
          ['Quiet evenings', `${reel && !end ? '–' : calm.length} of 3`],
        ]}
      />
      <Say>
        {!reel ? (
          <>{m.evenings[evening].say} Twenty people a second want to see the page.</>
        ) : !end ? (
          <>Thin frame: the old version. Thick frame: the new one.</>
        ) : reel.stuck ? (
          <b>
            Nobody was lost, but the work never ends. The only copy may not leave, so the machine can’t
            be emptied.
          </b>
        ) : reel.lost ? (
          evening === 'bad' ? (
            <>
              {reel.lost} lost
              {care.ask ? '' : ', and it doesn’t stop. Nobody asked the new pods whether they work'}.
            </>
          ) : evening === 'empty' ? (
            <>
              {reel.lost} lost.{' '}
              {care.copies === 1
                ? 'With one copy, there’s a gap whenever it moves.'
                : 'The machines were emptied faster than new copies got ready.'}
            </>
          ) : (
            <>{reel.lost} lost. The new pod got visitors three seconds before it could answer.</>
          )
        ) : calm.length === 3 ? (
          <b>Three evenings, and nobody noticed a thing.</b>
        ) : evening === 'bad' ? (
          <b>The new version never got ready, so the old one simply stayed.</b>
        ) : (
          <b>Nobody noticed. Does it hold on the other evenings, too?</b>
        )}
      </Say>
    </>
  )
}

// ——— A desk with four broken things
export function CrewdeskSim({ set: _ }: { set: Sims['crewdesk'] }) {
  const desk = useDesk(m.clinic, m.open),
    [part, choose] = useState<m.Part>('web'),
    [texts, write] = useState(m.plans)
  const state = Object.fromEntries(m.parts.map((p) => [p, m.health(desk.lab, p)])) as Record<
      m.Part,
      ReturnType<typeof m.health>
    >,
    healthy = m.parts.filter((p) => state[p].ok).length
  const apply = () => {
    desk.lab.shell.put(`/home/ann/${part}.yaml`, { text: texts[part] + '\n', owner: 'ann' })
    desk.run(`kubectl apply -f ${part}.yaml`)
    desk.wait(15)
  }
  return (
    <>
      <Goal now={{ healthy }} />
      <div className="hb-beds" role="group" aria-label="The four parts of the site">
        {m.parts.map((p) => (
          <button
            key={p}
            aria-pressed={part === p}
            className={state[p].ok ? 'is-well' : 'is-ill'}
            onClick={() => choose(p)}
          >
            <b>
              {state[p].ok ? <Check aria-hidden /> : <TriangleAlert aria-hidden />}
              {p}
            </b>
            <small>
              {state[p].ready} {state[p].say}
            </small>
          </button>
        ))}
      </div>
      <Shell
        desk={desk}
        name="ann@laptop: ~"
        tip="Four things are broken, each in its own way. Look first, then repair the file below."
        lines={[
          'kubectl get pods',
          `kubectl describe pod -l app=${part} | tail -n 5`,
          `kubectl logs deployment/${part}`,
          `kubectl get pod -l app=${part} -o wide`,
          'kubectl get events | tail -n 4',
        ]}
      />
      <div className="hb-yaml">
        <label>
          <span>{part}.yaml</span>
          <textarea
            aria-label="File"
            value={texts[part]}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            rows={texts[part].split('\n').length}
            onChange={(e) => write({ ...texts, [part]: e.target.value })}
          />
        </label>
      </div>
      <Row>
        <Do main run={apply}>
          <Hand />
          Apply {part}.yaml
        </Do>
        <Reset
          run={() => {
            desk.clean()
            write(m.plans)
          }}
          off={!desk.count}
        />
      </Row>
      <Say>
        {healthy === 4 ? (
          <b>All four are well. You read four different clues, and none of them was a guess.</b>
        ) : state[part].ok ? (
          <>
            {part} is well again. {4 - healthy} to go.
          </>
        ) : (
          <>
            {part} says <b>{state[part].say}</b>.{' '}
            {
              {
                web: 'It never got its image. What does describe say about it?',
                api: 'It starts and gives up again. Its log knows why.',
                db: 'It has no machine yet. What does it ask for?',
                scale: 'It runs, but it doesn’t count as ready. Who’s asking, and at which door?',
              }[part]
            }
          </>
        )}
      </Say>
    </>
  )
}
