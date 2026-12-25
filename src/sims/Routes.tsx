import { useState } from 'react'
import {
  Anchor,
  BadgeCheck,
  Gamepad2,
  Laptop,
  Merge,
  RadioTower,
  Router,
  Scissors,
  Smartphone,
  UserRound,
  UserRoundX,
} from 'lucide-react'
import {
  Do,
  Goal,
  Hit,
  Options,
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
  useClock,
} from './kit'
import { curve, place, World } from './Nets'
import {
  cafe,
  clock,
  deliver,
  eyes,
  gameDoor,
  groups,
  halve,
  home,
  isAddress,
  join,
  kindOf,
  lookup,
  moved,
  nameOf,
  nets,
  outside,
  reached,
  rumor,
  seat,
  shelf,
  sizeOf,
  spares,
  spots,
  table,
  terms,
  ties,
  toAddress,
  toNumber,
  usable,
  wants,
  within,
  world,
  write,
  type Block,
  type Fake,
  type Group,
  type Note,
  type Path,
  type Reply,
  type Thing,
} from './routes'
import type { Sims } from './model'
import type { City } from '../read/world'

const known = [
  ['192.168.0.1', 'A home router'],
  ['10.0.0.7', 'An office PC'],
  ['127.0.0.1', 'This computer'],
  ['203.0.113.5', 'A public one'],
]
export function OctetsSim({ set }: { set: Sims['octets'] }) {
  const first = toNumber(set.start ?? '26.0.0.7')
  const [ip, turn] = useState(first),
    [flips, count] = useState(0)
  const { kind, say } = kindOf(ip)
  const bits = ip.toString(2).padStart(32, '0'),
    parts = toAddress(ip).split('.')
  return (
    <>
      <Goal now={{ flips, own: +(kind === 'private'), last: ip & 255, number: ip }} />
      <div className="nt-octets">
        {parts.map((n, k) => (
          <figure key={k}>
            <figcaption>{n}</figcaption>
            <div>
              {range(8).map((i) => {
                const at = k * 8 + i,
                  up = bits[at] === '1',
                  worth = 128 >> i
                return (
                  <button
                    key={i}
                    aria-pressed={up}
                    aria-label={`Part ${k + 1}, switch worth ${worth}`}
                    onClick={() => {
                      turn((ip ^ (1 << (31 - at))) >>> 0)
                      count(flips + 1)
                    }}
                  >
                    <b>{bits[at]}</b>
                    <small>{worth}</small>
                  </button>
                )
              })}
            </div>
            <p>
              {range(8)
                .filter((i) => bits[k * 8 + i] === '1')
                .map((i) => 128 >> i)
                .join(' + ') || '0'}
            </p>
          </figure>
        ))}
      </div>
      <Say>
        <b>{toAddress(ip)}</b> is the number {ip.toLocaleString('en-US')}. {say}
      </Say>
      <Pick
        label="Look at"
        options={known.map(([a, name]) => [a, name] as const)}
        value={toAddress(ip)}
        set={(a) => {
          turn(toNumber(a))
          count(9)
        }}
      />
      <Row>
        <Reset
          run={() => {
            turn(first)
            count(0)
          }}
          off={ip === first && !flips}
        />
      </Row>
    </>
  )
}

const tones: Record<Group, string> = {
  guests: '#9fc3ff',
  office: '#ffcf4a',
  tills: '#7fe5b4',
  cameras: '#ffa593',
}
export function SubnetsSim({ set }: { set: Sims['subnets'] }) {
  const [blocks, cut] = useState<Block[]>([{ at: 0, bits: 24 }]),
    [guests, invite] = useState(set.guests ?? 100),
    [pick, choose] = useState(0)
  const need = { guests, office: 50, tills: 20, cameras: 10 }
  const { taken, left, served } = seat(blocks, need)
  const at = Math.min(pick, blocks.length - 1),
    block = blocks[at],
    joined = join(blocks, at)
  const idle = [...taken].reduce((s, [i, g]) => s + usable(blocks[i].bits) - need[g], 0)
  return (
    <>
      <Goal now={{ served, blocks: blocks.length, guests, idle }} />
      <Stage h={150} label={`One street with 256 addresses, cut into ${blocks.length} parts`} live>
        {blocks.map((b, i) => {
          const x = 8 + (b.at / 256) * 384,
            w = (sizeOf(b.bits) / 256) * 384,
            g = taken.get(i)
          return (
            <Hit
              key={b.at}
              label={`Block ${b.at} to ${b.at + sizeOf(b.bits) - 1}${g ? ', ' + groups[g] : ', empty'}`}
              on={i === at}
              run={() => choose(i)}
            >
              <rect
                className={'nt-block' + (i === at ? ' lit' : '')}
                x={x + 1}
                y="30"
                width={w - 2}
                height="76"
                rx={Math.min(10, w / 4)}
                fill={g ? tones[g] : 'transparent'}
              />
              {w > 40 && (
                <>
                  <text x={x + w / 2} y="64" textAnchor="middle" className={g ? 'nt-ink' : ''}>
                    /{b.bits}
                  </text>
                  <text
                    x={x + w / 2}
                    y="84"
                    textAnchor="middle"
                    className={g ? 'small nt-ink' : 'small'}
                  >
                    {g ? groups[g] : 'empty'}
                  </text>
                </>
              )}
              <text x={x + 3} y={i % 2 && w < 60 ? 138 : 123} className="small">
                .{b.at}
              </text>
            </Hit>
          )
        })}
        <text x="8" y="19" className="small">
          192.168.1.0 to 192.168.1.255
        </text>
      </Stage>
      <Say>
        Block{' '}
        <b>
          192.168.1.{block.at}/{block.bits}
        </b>{' '}
        has {sizeOf(block.bits)} addresses, and {plural(usable(block.bits), 'machine')} can use them. The
        first and the last one are set aside.
      </Say>
      <Row>
        <Do main run={() => cut(halve(blocks, at))} off={block.bits >= 30}>
          <Scissors />
          Cut it in half
        </Do>
        <Do run={() => cut(joined)} off={joined === blocks}>
          <Merge />
          Join with its twin
        </Do>
        <Reset
          run={() => {
            cut([{ at: 0, bits: 24 }])
            choose(0)
          }}
          off={blocks.length === 1}
        />
      </Row>
      <div className="nt-devices">
        {(Object.keys(groups) as Group[]).map((g) => (
          <span key={g} style={{ background: left.includes(g) ? '#e9ebf0' : tones[g] }}>
            <b>{groups[g]}</b>
            {need[g]} {left.includes(g) ? 'have no block' : 'connected'}
          </span>
        ))}
      </div>
      <Slide label="Guests" value={guests} min={10} max={200} step={5} set={invite} />
    </>
  )
}

export function LeaseSim({ set }: { set: Sims['lease'] }) {
  const [term, lend] = useState(terms.indexOf(set.minutes ?? 1440)),
    [visitors, invite] = useState(set.visitors ?? 150),
    [t, go] = useState(12 * 60 + 30)
  const size = 60,
    minutes = terms[term]
  const { guests, away, asked } = cafe(visitors, size, minutes)
  const cells = shelf(guests, size, t),
    count = (k: string) => cells.filter((c) => c === k).length
  const [on, turn] = useClock(() => {
    go(Math.min(1200, t + 10))
    if (t >= 1190) return false
  }, 130)
  const spell = minutes < 60 ? minutes + ' min' : minutes / 60 + ' h'
  return (
    <>
      <Goal now={{ away: away.length, visitors, asked, minutes }} />
      <Stage
        h={196}
        label={`${count('here')} addresses in use, ${count('gone')} held for people who left`}
      >
        {cells.map((c, i) => (
          <g key={i} transform={`translate(${26 + (i % 12) * 29.5} ${20 + Math.floor(i / 12) * 28})`}>
            <rect className={'nt-seat ' + c} x="-12" y="-11.5" width="25" height="23" rx="6" />
            {c === 'here' && <UserRound x="-8" y="-8.5" width="17" height="17" color="#15171b" />}
            {c === 'gone' && <path className="nt-tick" d="M.5-5V.5H4.5" />}
          </g>
        ))}
        {range(49).map((i) => {
          const n = away.filter((a) => Math.floor((a - 480) / 15) === i).length
          return (
            n > 0 && (
              <rect
                key={i}
                x={14 + i * 7.6}
                y={184 - Math.min(18, n * 4)}
                width="6"
                height={Math.min(18, n * 4)}
                fill="#e4572e"
              />
            )
          )
        })}
        <path className="sim-axis" d="M14 185H388" />
        <path className="nt-now" d={`M${14 + ((t - 480) / 15) * 7.6} 162V192`} />
      </Stage>
      <p className="nt-key">
        <span>
          <i style={{ background: '#ffcf4a' }} /> in use {count('here')}
        </span>
        <span>
          <i style={{ background: '#aeb6c6' }} /> held for somebody who left {count('gone')}
        </span>
        <span>
          <i style={{ background: '#e4572e' }} /> turned away
        </span>
      </p>
      <Slide label="Time of day" value={t} min={480} max={1200} step={5} set={go} show={clock(t)} />
      <Row>
        <Do
          main
          run={() => {
            if (!on && t >= 1190) go(480)
            turn(!on)
          }}
        >
          {on ? 'Pause' : 'Run the day'}
        </Do>
      </Row>
      <Options
        set={{ term: 1, ...set }}
        items={[
          [
            'term',
            <Slide
              key="t"
              label="An address is lent for"
              value={term}
              max={terms.length - 1}
              set={lend}
              show={spell}
            />,
          ],
          [
            'visitors',
            <Slide
              key="v"
              label="Visitors a day"
              value={visitors}
              min={50}
              max={300}
              step={10}
              set={invite}
            />,
          ],
        ]}
      />
      <Stats
        items={[
          ['Got no address today', away.length],
          ['Requests to the router', asked.toLocaleString('en-US')],
        ]}
      />
    </>
  )
}

const faces = { laptop: Laptop, phone: Smartphone, console: Gamepad2 }
const things = Object.keys(home) as Thing[]
type Trip = { who?: Thing; from: string; now: string; out: boolean; note: string; lost?: boolean }
export function NatSim({ set }: { set: Sims['nat'] }) {
  const [notes, write_] = useState<Note[]>([]),
    [trip, send] = useState<Trip>(),
    [open, unlock] = useState(false),
    [n, count] = useState(0),
    [seen, see] = useState({ guest: 0, lost: 0, back: 0, twins: 0 })
  const ask = (who: Thing) => {
    const next = write(notes, who, 50000),
      row = next.at(-1)!
    write_(next.slice(-5))
    count(n + 1)
    see({ ...seen, twins: +(new Set(next.map((x) => x.who)).size > 1) })
    send({
      who,
      out: true,
      from: `${home[who]}:${row.port}`,
      now: `${outside}:${row.door}`,
      note:
        row.port === row.door
          ? 'The router crosses out the private address, writes its own on the packet and makes a note.'
          : `Port ${row.port} is taken in the notebook, so the router picks ${row.door} and makes a note.`,
    })
  }
  const arrive = (door: number, stranger: boolean) => {
    const who = deliver(notes, door, open)
    count(n + 1)
    see({
      ...seen,
      guest: seen.guest + +(stranger && !!who),
      lost: seen.lost + +!who,
      back: seen.back + +(!stranger && !!who),
    })
    send({
      who,
      out: false,
      lost: !who,
      from: `${outside}:${door}`,
      now: who
        ? `${home[who]}:${stranger ? door : (notes.find((x) => x.door === door)?.port ?? door)}`
        : 'nobody',
      note: who
        ? stranger
          ? 'A fixed rule says that this door belongs to the console. The friend gets in.'
          : `The notebook says that door ${door} belongs to the ${who}. The answer goes there.`
        : `Nothing in the notebook about door ${door}. The router throws the packet away.`,
    })
  }
  const last = notes.at(-1),
    y = (w?: Thing) => (w ? 38 + things.indexOf(w) * 62 : 100)
  return (
    <>
      <Goal now={{ ...seen, rows: notes.length, open: +open }} />
      <Stage h={206} label="Three devices at home, the router, and the internet outside">
        <rect className="nt-home-box" x="6" y="6" width="196" height="194" rx="16" />
        {things.map((w) => {
          const Face = faces[w]
          return (
            <g key={w} transform={`translate(44 ${y(w)})`}>
              <path className="nt-line" d={`M20 0L${156 - 24} ${100 - y(w)}`} />
              <circle className={trip?.who === w ? 'nt-node lit' : 'nt-node'} r="21" />
              <Face x="-12" y="-12" width="24" height="24" color="#15171b" />
              <text className="small" y="34" textAnchor="middle" children={home[w]} />
            </g>
          )
        })}
        <path className="nt-line" d="M200 100H352" />
        <circle className="nt-node" cx="200" cy="100" r="26" />
        <Router x="185" y="85" width="30" height="30" color="#15171b" />
        <text className="small" x="248" y="142" textAnchor="middle" children={outside} />
        <circle className="nt-node" cx="352" cy="100" r="24" />
        <UserRound x="339" y="87" width="26" height="26" color="#15171b" />
        <text x="352" y="142" textAnchor="middle" children="Outside" />
        {trip && (
          <g key={n}>
            <path
              className={'nt-run' + (trip.lost ? ' lost' : '')}
              d={
                trip.out
                  ? `M66 ${y(trip.who)}L200 100H326`
                  : trip.lost
                    ? 'M326 100H232'
                    : `M326 100H200L66 ${y(trip.who)}`
              }
              pathLength="1"
            />
            {trip.lost && <path className="nt-x" d="M218 88l22 22m0-22l-22 22" />}
          </g>
        )}
      </Stage>
      {trip && (
        <div className="nt-stamp" key={n}>
          <span>
            <small>{trip.out ? 'From' : 'To'}</small>
            <s>{trip.from}</s>
            <b className={trip.lost ? 'bad' : undefined}>{trip.now}</b>
          </span>
          <p>{trip.note}</p>
        </div>
      )}
      <div className="nt-notebook">
        <b>The router’s notebook</b>
        {open && (
          <p>
            <span>console:{gameDoor}</span>
            <i>↔</i>
            <span>door {gameDoor}</span>
            <em>always</em>
          </p>
        )}
        {notes.map((x) => (
          <p key={x.door}>
            <span>
              {x.who}:{x.port}
            </span>
            <i>↔</i>
            <span>door {x.door}</span>
          </p>
        ))}
        {!notes.length && !open && <small>Nothing written down yet</small>}
      </div>
      <Row>
        {things.map((w) => {
          const Face = faces[w]
          return (
            <Do key={w} run={() => ask(w)} label={`The ${w} asks a shop`}>
              <Face /> Ask a shop
            </Do>
          )
        })}
      </Row>
      <Row>
        <Do main run={() => arrive(last!.door, false)} off={!last}>
          The shop answers
        </Do>
        <Do run={() => arrive(gameDoor, true)}>A friend knocks at {gameDoor}</Do>
        <Do run={() => write_([])} off={!notes.length}>
          Ten quiet minutes
        </Do>
      </Row>
      <Options
        set={{ open: 1 }}
        items={[
          [
            'open',
            <Toggle key="o" on={open} set={unlock}>
              Door {gameDoor} always goes to the console
            </Toggle>,
          ],
        ]}
      />
    </>
  )
}

export function EyeballsSim({ set }: { set: Sims['eyeballs'] }) {
  const [six, slow6] = useState(30),
    [four, slow4] = useState(40),
    [lead, wait] = useState(250),
    [both, race] = useState(set.both ?? true),
    [broken, snap] = useState(set.broken ?? false),
    [t, go] = useState(-1)
  const r = eyes({ six, four, lead, both, broken })
  const end = Math.max(700, r.total * 1.08),
    fast = end > 2000 ? 700 : 25
  const [on, turn] = useClock(() => {
    const next = Math.min(t + fast, r.total)
    go(next)
    if (next >= r.total) return false
  }, 60)
  const fresh = () => {
    turn(false)
    go(-1)
  }
  const now = t < 0 ? r.total : t,
    x = (ms: number) => 72 + (Math.min(ms, end) / end) * 312
  const lanes = [
    { name: 'IPv6', at: 0, till: broken ? Infinity : six, tone: '#9fc3ff' },
    { name: 'IPv4', at: r.start, till: r.start + four, tone: '#ffcf4a' },
  ]
  return (
    <>
      <Goal now={{ total: r.total, broken: +broken, both: +both, six }} />
      <Stage
        h={150}
        label={`The page can start after ${Math.round(r.total)} milliseconds, over ${r.winner === 'six' ? 'IPv6' : 'IPv4'}`}
      >
        {lanes.map((l, i) => {
          const y = 34 + i * 48,
            started = l.at <= now && (i === 0 || r.used4),
            to = Math.min(now, l.till, r.total)
          return (
            <g key={l.name}>
              <text x="8" y={y + 15}>
                {l.name}
              </text>
              <rect className="nt-track" x="72" y={y} width="312" height="22" rx="7" />
              {started && (
                <rect
                  className="nt-load"
                  x={x(l.at)}
                  y={y}
                  width={Math.max(4, x(to) - x(l.at))}
                  height="22"
                  rx="7"
                  fill={i === 0 && broken ? '#ffa593' : l.tone}
                />
              )}
              {started && l.till <= now && (
                <circle className="nt-win" cx={x(l.till)} cy={y + 11} r="8" />
              )}
            </g>
          )
        })}
        <path className="sim-axis" d="M72 132H384" />
        {[0, 0.5, 1].map((k) => (
          <text key={k} className="small" x={72 + 312 * k} y="146" textAnchor="middle">
            {end > 2000 ? Math.round((end * k) / 1000) + ' s' : Math.round(end * k) + ' ms'}
          </text>
        ))}
      </Stage>
      <Say>
        {!broken && r.winner === 'six' ? (
          <>
            <b>IPv6 answers first</b>, after {six} ms. The older way{' '}
            {r.used4 ? 'loses' : 'isn’t even tried'}.
          </>
        ) : broken && !both ? (
          <>
            The way is broken, and <b>the browser waits 21 seconds</b> before it tries the other one.
          </>
        ) : (
          <>
            IPv6 is {broken ? 'silent' : 'slow'}, so IPv4 starts after {lead} ms and wins.{' '}
            <b>Open after {Math.round(r.total)} ms.</b>
          </>
        )}
      </Say>
      <Row>
        <Do
          main
          run={() => {
            go(0)
            turn(true)
          }}
          off={on}
        >
          Open the page
        </Do>
        <Toggle
          on={broken}
          set={(v) => {
            snap(v)
            fresh()
          }}
        >
          The IPv6 way is broken
        </Toggle>
        <Toggle
          on={both}
          set={(v) => {
            race(v)
            fresh()
          }}
        >
          Race both ways
        </Toggle>
      </Row>
      <Options
        set={{ ...set }}
        items={[
          [
            'lead',
            <Slide
              key="l"
              label="Head start for IPv6"
              value={lead}
              max={600}
              step={10}
              set={(v) => (wait(v), fresh())}
              show={lead + ' ms'}
            />,
          ],
          [
            'six',
            <Slide
              key="s"
              label="IPv6 needs"
              value={six}
              min={10}
              max={600}
              step={10}
              set={(v) => (slow6(v), fresh())}
              show={six + ' ms'}
              off={broken}
            />,
          ],
          [
            'four',
            <Slide
              key="f"
              label="IPv4 needs"
              value={four}
              min={10}
              max={600}
              step={10}
              set={(v) => (slow4(v), fresh())}
              show={four + ' ms'}
            />,
          ],
        ]}
      />
    </>
  )
}

const stops = [
  ['10.4.7.200', 'Lab camera'],
  ['10.4.9.3', 'Forklift'],
  ['10.8.1.1', 'Main office'],
  ['198.51.100.7', 'A website'],
] as const
export function ForwardSim({ set }: { set: Sims['forward'] }) {
  const [text, type] = useState(set.to ?? '10.4.7.200'),
    [ip, aim] = useState(toNumber(text)),
    [bits, set_] = useState(24),
    [extra, add] = useState(false),
    [off, drop] = useState<string[]>([])
  const net = toAddress(((toNumber(moved) >>> (32 - bits)) << (32 - bits)) >>> 0)
  const rows: Path[] = [
    ...table.filter((r) => !off.includes(r.to)),
    ...(extra ? [{ net, bits, to: 'New building' }] : []),
  ]
  const { hits, best } = lookup(rows, ip),
    count = extra ? reached(rows, 'New building') : 0
  const show = [...table, ...(extra ? [{ net, bits, to: 'New building' }] : [])]
  const word = (n: number) => n.toString(2).padStart(32, '0')
  return (
    <>
      <Goal now={{ moved: count, extra: +extra, rows: rows.length }} />
      <div className="sim-field">
        <label>
          A packet for{' '}
          <input
            aria-label="Address of the packet"
            value={text}
            onChange={(e) => {
              type(e.target.value)
              if (isAddress(e.target.value)) aim(toNumber(e.target.value.trim()))
            }}
          />
        </label>
      </div>
      <Pick
        label="Or for"
        options={stops}
        value={text as (typeof stops)[number][0]}
        set={(a) => {
          type(a)
          aim(toNumber(a))
        }}
      />
      <div className="nt-routes">
        <p className="bits" aria-hidden>
          <span />
          <code>
            {[0, 8, 16, 24].map((k) => (
              <i key={k}>{word(ip).slice(k, k + 8)}</i>
            ))}
          </code>
          <span />
        </p>
        {show.map((r) => {
          const gone = off.includes(r.to),
            hit = !gone && hits.some((h) => h.to === r.to),
            win = hit && best?.to === r.to
          return (
            <p key={r.to} className={(win ? 'win' : hit ? 'hit' : gone ? 'gone' : '') + ' row'}>
              <span>
                {r.net}/{r.bits}
              </span>
              <code aria-hidden>
                {[0, 8, 16, 24].map((k) => (
                  <i key={k}>
                    {[...word(toNumber(r.net)).slice(k, k + 8)].map((b, i) => {
                      const at = k + i
                      return (
                        <u
                          key={i}
                          className={at >= r.bits ? 'any' : b === word(ip)[at] ? 'same' : 'other'}
                        >
                          {at >= r.bits ? '·' : b}
                        </u>
                      )
                    })}
                  </i>
                ))}
              </code>
              <button
                aria-pressed={!gone}
                aria-label={`${gone ? 'Bring back' : 'Delete'} the row for ${r.to}`}
                disabled={r.to === 'New building'}
                onClick={() => drop(gone ? off.filter((x) => x !== r.to) : [...off, r.to])}
              >
                {r.to}
              </button>
            </p>
          )
        })}
      </div>
      <Say>
        {best ? (
          <>
            {hits.length > 1 ? `${hits.length} rows fit. ` : 'Only one row fits. '}The longest match
            wins, so the packet goes to <b>{best.to}</b>.
          </>
        ) : (
          <>
            <b>No row fits.</b> The router drops the packet and sends back “no route to host”.
          </>
        )}
      </Say>
      <Row>
        <Toggle on={extra} set={add}>
          A row for the new building
        </Toggle>
      </Row>
      {extra && (
        <>
          <Slide
            label="Bits that must match"
            value={bits}
            min={17}
            max={32}
            set={set_}
            show={`/${bits}`}
          />
          <p className="nt-under">
            <b>{count.toLocaleString('en-US')}</b> {count === 1 ? 'address goes' : 'addresses go'} to the
            new building, starting at {net}.
          </p>
        </>
      )}
    </>
  )
}

export function HijackSim({ set }: { set: Sims['hijack'] }) {
  const [fake, lie] = useState<Fake>(set.fake ?? 'none'),
    [reply, answer] = useState<Reply>(set.reply ?? 'whole'),
    [checks, check] = useState(set.checks ?? false),
    [round, go] = useState(set.fake && set.fake !== 'none' ? 6 : 0)
  const last = 6,
    { goes, wrong, lies } = rumor(fake, reply, checks, round),
    settled = round >= last
  const [on, turn] = useClock(() => {
    go(Math.min(last, round + 1))
    if (round + 1 >= last) return false
  }, 620)
  const start = () => {
    go(0)
    turn(true)
  }
  const sizes = { none: '', same: '/22', part: '/24', whole: '/22', halves: '/25 twice' }
  return (
    <>
      <Goal
        now={{
          wrong: settled ? wrong : 99,
          fake: ['none', 'same', 'part'].indexOf(fake),
          checks: +checks,
        }}
      />
      <Stage
        h={282}
        label={`Eleven networks. ${wrong} of them send the video traffic to the wrong place.`}
      >
        {ties.map(([a, b]) => (
          <path key={a + '-' + b} className="nt-line" d={`M${spots[a]}L${spots[b]}`} />
        ))}
        {spots.map(([x, y], i) => {
          const bad = goes[i] === 10
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle
                className="nt-net"
                r={i === 0 || i === 10 ? 22 : 15}
                fill={i === 10 ? '#e4572e' : i === 0 ? '#23a56f' : bad ? '#ffa593' : '#bdf0d8'}
              />
              {(i === 0 || i === 10) && (
                <RadioTower x="-11" y="-11" width="22" height="22" color="#fff" strokeWidth={2.2} />
              )}
              {i === 8 && checks && (
                <BadgeCheck x="8" y="-24" width="22" height="22" color="#15171b" fill="#ffcf4a" />
              )}
              {!settled && lies[i] === round && round > 0 && <circle className="nt-wave" r="15" />}
              <text className="halo small" y={i === 0 || i === 10 ? 38 : 30} textAnchor="middle">
                {nets[i]}
              </text>
            </g>
          )
        })}
      </Stage>
      <Say>
        {fake === 'none' ? (
          <>All networks have heard one rumor: “The video site is this way.” It’s true.</>
        ) : !settled ? (
          <>
            The news has traveled <b>{plural(round, 'step')}</b>, from neighbor to neighbor.
          </>
        ) : wrong ? (
          <>
            <b>{wrong} of 9 networks</b> now send the video’s visitors to the impostor
            {fake === 'part' && reply === 'whole' ? ', because the smaller block wins everywhere' : ''}.
          </>
        ) : (
          <>
            <b>Everybody is right again.</b>{' '}
            {checks ? 'Carrier C checked the claim and didn’t pass it on.' : 'The smallest blocks win.'}
          </>
        )}
      </Say>
      <Pick
        label={`The impostor claims ${sizes[fake]}`}
        options={[
          ['none', 'nothing'],
          ['same', 'the same block'],
          ['part', 'a smaller part'],
        ]}
        value={fake}
        set={(v) => {
          lie(v)
          start()
        }}
      />
      <Options
        set={{ reply: 1, ...set }}
        items={[
          [
            'reply',
            <Pick
              key="r"
              label={`The video site announces ${sizes[reply]}`}
              options={[
                ['whole', 'its whole block'],
                ['part', 'the same small part'],
                ['halves', 'two even smaller halves'],
              ]}
              value={reply}
              set={(v) => {
                answer(v)
                start()
              }}
            />,
          ],
          [
            'checks',
            <Toggle
              key="c"
              on={checks}
              set={(v) => {
                check(v)
                start()
              }}
            >
              Carrier C checks who owns a block
            </Toggle>,
          ],
        ]}
      />
      <Row>
        <Do run={start} off={on || fake === 'none'}>
          Watch it spread again
        </Do>
      </Row>
    </>
  )
}

const cities = [
  'Frankfurt', 'New York', 'São Paulo', 'Lagos', 'Cape Town', 'Nairobi', 'Mumbai', 'Singapore', 'Tokyo', 'Sydney',
] as City[] // prettier-ignore
export function CablesSim({ set }: { set: Sims['cables'] }) {
  const [cut, snip] = useState<string[]>(set.cut ?? []),
    [spare, lay] = useState(set.spare ?? 'none'),
    [who, look] = useState<City>('Lagos')
  const w = world(cut, spare)
  const lines = [...world([], spare).lines]
  const ping = w.far.get(who),
    name = (s: string) => (s === 'none' ? 'No spare' : nameOf(spares[s]))
  const way = new Set<string>()
  if (ping !== undefined)
    for (let at = who; at !== 'Frankfurt';) {
      const l = w.via.get(at)!
      way.add(nameOf(l))
      at = l.a === at ? l.b : l.a
    }
  const far = Math.max(...cities.map((c) => w.far.get(c) ?? 0))
  return (
    <>
      <Goal
        now={{
          cuts: cut.length,
          offline: w.offline.length,
          full: w.full.length,
          ping: ping ?? 9999,
          far,
        }}
      />
      <World label="A world map with cables. Tap a cable to cut it, or a city to see its ping." live>
        {lines.map((l) => {
          const id = nameOf(l),
            gone = cut.includes(id),
            busy = (w.load.get(id) ?? 0) / l.room,
            d = curve(place(l.a), place(l.b), l.land ? 0.05 : 0.2)
          return (
            <Hit
              key={id}
              label={`${gone ? 'Repair' : 'Cut'} ${id}`}
              on={gone}
              off={l.land}
              run={() => snip(gone ? cut.filter((x) => x !== id) : [...cut, id])}
            >
              <path className="nt-grip" d={d} />
              <path
                d={d}
                className={
                  'nt-sea' +
                  (l.land ? ' land' : '') +
                  (gone ? ' gone' : busy > 1 ? ' full' : '') +
                  (way.has(id) ? ' way' : '')
                }
              />
            </Hit>
          )
        })}
        {cities.map((c) => {
          const [x, y] = place(c),
            ms = w.far.get(c)
          return (
            <Hit
              key={c}
              label={c}
              on={c === who}
              run={() => look(c)}
              at={`translate(${x} ${y})`}
              off={c === 'Frankfurt'}
            >
              <circle
                className={'nt-city' + (c === who ? ' lit' : '')}
                r={c === 'Frankfurt' ? 11 : 9}
                fill={ms === undefined ? '#e4572e' : c === 'Frankfurt' ? '#fff' : '#ffcf4a'}
              />
              {(c === who || c === 'Frankfurt') && (
                <text
                  className="nt-place halo"
                  x={x > 500 ? -14 : 14}
                  y={c === 'Frankfurt' ? -12 : 26}
                  textAnchor={x > 500 ? 'end' : 'start'}
                >
                  {c}
                </text>
              )}
            </Hit>
          )
        })}
      </World>
      <Say>
        {ping === undefined ? (
          <>
            <b>{who} is cut off</b> from the data center in Frankfurt.
          </>
        ) : (
          <>
            {who} reaches the data center in Frankfurt in <b>{Math.round(ping)} ms</b>
            {w.full.length ? `. ${w.full.map(nameOf).join(' and ')} is too full.` : '.'}
          </>
        )}
      </Say>
      <Row>
        <Do
          run={() =>
            snip(
              cut.includes('Lisbon–Lagos')
                ? cut.filter((x) => x !== 'Lisbon–Lagos')
                : [...cut, 'Lisbon–Lagos'],
            )
          }
        >
          <Anchor />
          {cut.includes('Lisbon–Lagos') ? 'Repair Lisbon–Lagos' : 'Drop an anchor near Lagos'}
        </Do>
        <Reset
          run={() => (snip([]), lay('none'))}
          off={!cut.length && spare === 'none'}
          name="Repair all"
        />
      </Row>
      <Pick
        label="Lay one spare cable"
        options={Object.keys(spares).map((s) => [s, name(s)] as const)}
        value={spare}
        set={lay}
      />
      <Stats
        items={[
          ['Cities cut off', w.offline.length ? w.offline.join(', ') : 'none'],
          ['Cables that are too full', w.full.length],
        ]}
      />
    </>
  )
}
