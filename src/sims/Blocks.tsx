import { useState } from 'react'
import { ArrowUp, CalendarPlus, FastForward, Minus, Plus, Radar, Send } from 'lucide-react'
import {
  Do,
  Goal,
  Hit,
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
import { Cable, Cross, Device, Memory, n0, Parcel, Under, type Point } from './Gear'
import type { Sims } from './model'
import * as b from './blocks'

const fine = (a: string) => /^(\d{1,3}\.){3}\d{1,3}$/.test(a) && a.split('.').every((x) => +x < 256)

// ——— A stencil for addresses
export function MaskSim({ set }: { set: Sims['mask'] }) {
  const [front, slide] = useState(set.front ?? 24),
    [names, type] = useState<string[]>([b.homes.ana, b.homes.ben])
  const good = names.every(fine),
    [one, two] = names.map((n, i) => b.stencil(fine(n) ? n : Object.values(b.homes)[i], front)),
    same = good && one.first === two.first
  return (
    <>
      <Goal now={{ same: +same, front }} />
      <div className="nw-stencil">
        {[one, two].map((s, k) => (
          <div key={k}>
            <label>
              {k ? 'Ben' : 'Ana'}{' '}
              <input
                aria-label={k ? 'Ben’s address' : 'Ana’s address'}
                value={names[k]}
                maxLength={15}
                onChange={(e) => type(names.map((n, i) => (i === k ? e.target.value : n)))}
              />
            </label>
            <p>
              {[...s.bits].map((bit, i) => (
                <i
                  key={i}
                  className={
                    (i < front ? 'net' : '') +
                    (i % 8 === 7 ? ' gap' : '') +
                    (bit !== (k ? one : two).bits[i] ? ' odd' : '')
                  }
                >
                  {bit}
                </i>
              ))}
            </p>
          </div>
        ))}
      </div>
      <Say>
        {!good ? (
          <>That isn’t an address yet. It needs four numbers from 0 to 255 with dots in between.</>
        ) : same ? (
          <>
            <b>The same network.</b> The first {front} bits are equal, so the two can talk directly.
          </>
        ) : (
          <>
            <b>Two different networks.</b> A yellow bit differs, so everything between them goes through
            a router.
          </>
        )}
      </Say>
      <Slide
        label="Bits for the network"
        value={front}
        min={8}
        max={30}
        set={slide}
        show={'/' + front}
      />
      <Stats
        items={[
          ['Mask', <code key="m">{b.maskOf(front)}</code>],
          ['Ana’s network', <code key="f">{one.first}</code>],
          ['to', <code key="l">{one.last}</code>],
          ['Devices', n0(one.usable)],
        ]}
      />
    </>
  )
}

// ——— Blocks of every size
export function AllotSim({ set: _ }: { set: Sims['allot'] }) {
  const [list, put] = useState(b.teams)
  const { placed, good } = b.layout(list),
    waste = placed.reduce((n, p) => n + (p.fits && p.roomy ? p.size - 2 - p.people : 0), 0)
  const color = (name: string) => paint(b.teams.findIndex((t) => t.name === name))
  const step = (i: number, by: number) =>
    put(list.map((t, k) => (k === i ? { ...t, front: Math.max(24, Math.min(30, t.front + by)) } : t)))
  return (
    <>
      <Goal now={{ good, waste }} />
      <Stage h={96} label={`256 addresses in a row. ${good} of 4 teams have enough room.`}>
        <rect className="nw-strip" x="8" y="22" width="384" height="42" rx="5" />
        {placed
          .filter((p) => p.fits)
          .map((p) => (
            <g key={p.name}>
              <rect
                x={8 + p.start * 1.5}
                y="22"
                width={p.size * 1.5}
                height="42"
                rx="5"
                style={{ fill: color(p.name), stroke: '#15171b', strokeWidth: 2 }}
              />
              {p.size >= 32 && (
                <text className="nw-ink dark" x={8 + (p.start + p.size / 2) * 1.5} y="48">
                  {p.name}
                </text>
              )}
            </g>
          ))}
        {[0, 64, 128, 192, 256].map((n) => (
          <g key={n}>
            <path className="nw-grid" d={`M${8 + n * 1.5} 66V74`} />
            <text className="nw-ink soft" x={Math.max(14, Math.min(382, 8 + n * 1.5))} y="90">
              {n}
            </text>
          </g>
        ))}
      </Stage>
      <div className="nw-allot">
        {placed.map((p, i) => (
          <div key={p.name} className={p.fits && p.roomy ? 'ok' : 'no'}>
            <i style={{ background: color(p.name) }} />
            <b>
              {p.name} <small>{p.people} devices</small>
            </b>
            <span>
              <button
                aria-label={`${p.name}: smaller block`}
                disabled={p.front >= 30}
                onClick={() => step(i, 1)}
              >
                <Minus />
              </button>
              <code>/{p.front}</code>
              <button
                aria-label={`${p.name}: larger block`}
                disabled={p.front <= 24}
                onClick={() => step(i, -1)}
              >
                <Plus />
              </button>
            </span>
            <em>
              {!p.fits
                ? 'no place left'
                : !p.roomy
                  ? `only ${p.size - 2} fit`
                  : `10.0.0.${p.start} to .${p.start + p.size - 1}`}
            </em>
            <button
              aria-label={`${p.name}: place earlier`}
              disabled={!i}
              onClick={() =>
                put(list.map((t, k) => (k === i - 1 ? list[i] : k === i ? list[i - 1] : t)))
              }
            >
              <ArrowUp />
            </button>
          </div>
        ))}
      </div>
      <Say>
        {good === 4 ? (
          <>
            <b>Everybody fits.</b> {plural(waste, 'address', 'addresses')} in the blocks stay free for
            new devices.
          </>
        ) : (
          <>
            <b>{good} of 4 teams have enough room.</b> A block can only start at a multiple of its size,
            so a bad order leaves gaps.
          </>
        )}
      </Say>
      <Row>
        <Reset run={() => put(b.teams)} off={list === b.teams} />
      </Row>
    </>
  )
}

// ——— Next door or out?
const spots = {
  ana: [52, 60] as Point,
  hub: [160, 60] as Point,
  router: [262, 60] as Point,
  printer: [160, 164] as Point,
  server: [350, 164] as Point,
  world: [350, 40] as Point,
}
export function GatewaySim({ set }: { set: Sims['gateway'] }) {
  const [front, slide] = useState(set.front ?? 16),
    [door, open] = useState<b.Door>(set.door ?? '10.0.1.1'),
    [to, aim] = useState<b.Target>('server')
  const all = Object.fromEntries(
    (Object.keys(b.targets) as b.Target[]).map((t) => [t, b.route(front, door, t)]),
  )
  const now = all[to],
    t = b.targets[to]
  const out = now.why === 'near' ? 'printer' : now.ok ? to : null
  return (
    <>
      <Goal now={{ printer: +all.printer.ok, server: +all.server.ok, world: +all.world.ok }} />
      <Stage
        h={218}
        live
        label={`Ana sends something to ${t.name}. It ${now.ok ? 'arrives' : 'gets lost'}.`}
      >
        <rect className="nw-zone" x="6" y="14" width="208" height="198" rx="14" />
        <text className="nw-ink soft left" x="16" y="205">
          10.0.0.0/24
        </text>
        <Cable a={spots.ana} b={spots.hub} tone="hot" />
        <Cable a={spots.hub} b={spots.router} tone={now.ok && now.why !== 'near' ? 'hot' : 'plain'} />
        <Cable a={spots.hub} b={spots.printer} tone={out === 'printer' ? 'hot' : 'plain'} />
        <Cable a={spots.router} b={spots.server} tone={out === 'server' ? 'hot' : 'plain'} />
        <Cable a={spots.router} b={spots.world} tone={out === 'world' ? 'hot' : 'plain'} />
        <Device at={spots.ana} kind="laptop" name="Ana" under="10.0.0.5" tone="lit" />
        <Device at={spots.hub} kind="switch" r={16} />
        <Device at={spots.router} kind="router" name="Router" under="10.0.0.1" />
        {(Object.keys(b.targets) as b.Target[]).map((k) => (
          <Hit key={k} label={`Send to ${b.targets[k].name}`} on={to === k} run={() => aim(k)}>
            <Device
              at={spots[k]}
              kind={b.targets[k].kind}
              name={b.targets[k].name}
              under={b.targets[k].at}
              tone={to === k ? (now.ok ? 'good' : 'bad') : 'plain'}
            />
          </Hit>
        ))}
        {!now.ok && <Cross at={[212, 60]} />}
      </Stage>
      <Say>
        <b>
          {t.at} looks {now.near ? 'next door' : 'far away'} to Ana’s laptop.
        </b>{' '}
        {
          {
            near: 'It is, so the two talk directly.',
            detour: 'It’s really next door, but the detour through the router works, too.',
            router: 'The packet goes to the router, and that knows the way.',
            void: 'So it shouts “Who has this address?” into its own network. Nobody there does.',
            nowhere: 'But no router is set. The laptop doesn’t even try.',
            lost: 'But the router it’s told to use isn’t in this room. Nobody answers there.',
            beyond: 'The router itself looks far away as well, so there’s no way to reach it.',
          }[now.why]
        }
      </Say>
      <Slide label="Ana’s network" value={front} min={8} max={30} set={slide} show={'/' + front} />
      <Pick
        label="Ana’s way out"
        options={b.doors.map((d) => [d, d === 'none' ? 'None' : d] as const)}
        value={door}
        set={open}
      />
      <Pick
        label="Send something to"
        options={(Object.keys(b.targets) as b.Target[]).map((k) => [k, b.targets[k].name] as const)}
        value={to}
        set={aim}
      />
      <Stats
        items={(Object.keys(b.targets) as b.Target[]).map((k) => [
          b.targets[k].name,
          all[k].ok ? 'reached' : 'lost',
        ])}
      />
    </>
  )
}

// ——— One line for many networks
export function SummarySim({ set }: { set: Sims['summary'] }) {
  const [front, slide] = useState(set.front ?? 24),
    [extra, add] = useState(false),
    [net, aim] = useState(3)
  const c = b.cover(0, front, extra),
    many = 2 ** (24 - front)
  const table: { key: string; to: string; way: string; hit: boolean }[] = [
    ...c.nets
      .filter((n) => n.missed)
      .map((n) => ({ key: 'n' + n.i, to: `10.4.${n.i}.0/24`, way: 'north', hit: net === n.i })),
    ...(extra ? [{ key: 'x', to: `10.4.${b.moved}.0/24`, way: 'south', hit: net === b.moved }] : []),
    {
      key: 's',
      to: `10.4.${c.from}.0/${front}`,
      way: 'north',
      hit: net >= c.from && net < c.from + many && !(extra && net === b.moved),
    },
    { key: 'd', to: 'everything else', way: 'south', hit: false },
  ]
  const hit = table.find((r) => r.hit) ?? table[table.length - 1],
    n = c.nets[net]
  return (
    <>
      <Goal now={{ wrong: c.wrong, missed: c.missed, lines: c.lines }} />
      <div className="nw-nets" role="group" aria-label="Sixteen networks">
        {c.nets.map((x) => (
          <button
            key={x.i}
            aria-pressed={x.i === net}
            aria-label={`10.4.${x.i}: ${x.ours ? 'north' : 'south'}${x.sent ? ', in the block' : ''}`}
            className={
              (x.ours ? 'north' : 'south') + (x.sent ? ' sent' : '') + (x.wrong ? ' wrong' : '')
            }
            onClick={() => aim(x.i)}
          >
            {x.i}
          </button>
        ))}
      </div>
      <Under>
        Yellow networks are in the north, blue ones in the south. A thick frame means: the short block
        sends them north.
      </Under>
      <Say>
        {c.wrong ? (
          <>
            <b>{plural(c.wrong, 'network')} would be sent the wrong way.</b> The block is larger than
            what the north really has.
          </>
        ) : c.missed ? (
          <>
            <b>It’s right, but it takes {c.lines} lines.</b> Every network outside the block needs its
            own.
          </>
        ) : (
          <>
            <b>{plural(c.lines, 'line')} for seven networks.</b> The exception is more exact, so it wins
            over the block.
          </>
        )}
      </Say>
      <Slide label="Size of the block" value={front} min={20} max={24} set={slide} show={'/' + front} />
      <Row>
        <Toggle on={extra} set={add}>
          Add a line for network {b.moved}
        </Toggle>
      </Row>
      <Memory
        title={`Lines in the router, with a packet for 10.4.${net}.9`}
        head={['Destination', 'Send it']}
        rows={table.map((r) => ({
          key: r.key,
          cells: [<code key="c">{r.to}</code>, r.way],
          tone: r === hit ? ((n.ours ? 'north' : 'south') === r.way ? 'hot' : 'bad') : undefined,
        }))}
      />
    </>
  )
}

// ——— Too big for the tunnel
export function MtuSim({ set }: { set: Sims['mtu'] }) {
  const [size, cut] = useState(set.size ?? 1500),
    [mute, block] = useState(set.mute ?? false),
    [sent, send] = useState(false)
  const j = b.journey(size, mute),
    at = (i: number): Point => [44 + i * 104, 74],
    reach = j.stuck < 0 ? 3 : j.stuck
  return (
    <>
      <Goal now={{ mute: +mute, done: +(sent && j.done), packets: j.packets }} />
      <Stage h={150} label={`Four stations. Packets of ${size} bytes ${j.done ? 'pass' : 'get stuck'}.`}>
        {b.hops.slice(1).map((h, i) => (
          <Cable
            key={i}
            a={at(i)}
            b={at(i + 1)}
            wide={h.limit < 1500 ? 9 : 17}
            tone={sent && i < reach ? 'hot' : 'plain'}
          />
        ))}
        {b.hops.map((h, i) => (
          <Device
            key={i}
            at={at(i)}
            kind={['laptop', 'router', 'router', 'office'][i]}
            name={h.name}
            under={i ? n0(h.limit) + ' max' : undefined}
            tone={
              sent && !j.done && i === j.stuck ? 'bad' : sent && j.done && i === 3 ? 'good' : 'plain'
            }
          />
        ))}
        <Parcel
          a={at(0)}
          b={at(sent ? reach : 0)}
          part={sent ? 0.86 : 0}
          text={n0(size)}
          tone={sent ? (j.done ? 'good' : 'bad') : 0}
        />
        {sent && !!j.told && (
          <g className="nw-word">
            <rect x="74" y="6" width="200" height="25" rx="9" />
            <text x="174" y="23">
              “At most {n0(j.told)}, please!”
            </text>
          </g>
        )}
      </Stage>
      <Say>
        {!sent ? (
          <>A file of 60 kB is ready. Each packet will be {n0(size)} bytes long.</>
        ) : j.done ? (
          <>
            <b>The file arrives in {j.packets} packets.</b> {j.extra.toFixed(1)}% of the bytes were only
            envelopes.
          </>
        ) : j.told ? (
          <>
            <b>The tunnel refuses the packets and says why.</b> Now the laptop knows the limit.
          </>
        ) : (
          <>
            <b>Silence.</b> The connection opens, small packets pass, and then nothing more happens. The
            message about the limit was thrown away.
          </>
        )}
      </Say>
      <Slide
        label="Largest packet"
        value={size}
        min={500}
        max={1500}
        step={20}
        set={(n) => {
          cut(n)
          send(false)
        }}
        show={n0(size) + ' B'}
      />
      <Row>
        <Do main run={() => send(true)} off={sent}>
          <Send /> Send the file
        </Do>
        <Toggle
          on={mute}
          set={(on) => {
            block(on)
            send(false)
          }}
        >
          A firewall drops all error messages
        </Toggle>
      </Row>
    </>
  )
}

// ——— A message that dies on purpose
export function ProbeSim({ set: _ }: { set: Sims['probe'] }) {
  const [life, give] = useState(1),
    [seen, note] = useState<number[]>([]),
    [last, show] = useState<number | null>(null)
  const p = last === null ? null : b.probe(last),
    x = (i: number) => 24 + i * 50.5,
    found = [...new Set(seen.map((l) => b.probe(l).at))].sort((c, d) => c - d)
  const send = (n: number) => {
    show(n)
    note([...seen, n])
  }
  return (
    <>
      <Goal now={{ found: found.length, end: +found.includes(b.way.length - 1) }} />
      <Stage
        h={104}
        label={p ? `The packet died at station ${p.at + 1}.` : 'Seven stations in a row, still unknown.'}
      >
        <Cable a={[x(0), 40]} b={[x(7), 40]} />
        {p && <Cable a={[x(0), 40]} b={[x(p.at + 1), 40]} tone="hot" />}
        <Device at={[x(0), 40]} kind="laptop" r={16} name="You" tone="lit" />
        {b.way.map((h, i) => (
          <g key={i}>
            <Device
              at={[x(i + 1), 40]}
              kind={i === 6 ? 'server' : 'router'}
              r={16}
              tone={p?.at === i ? (p.answer ? 'good' : 'bad') : found.includes(i) ? 'plain' : 'idle'}
            />
            <text className="nw-ink" x={x(i + 1)} y="76">
              {i + 1}
            </text>
          </g>
        ))}
      </Stage>
      <Say>
        {!p ? (
          <>Each station takes one life from a packet. Whoever takes the last one sends a note back.</>
        ) : p.end ? (
          <>
            <b>It reached the server after {p.ms} ms.</b> It didn’t need all of its lives.
          </>
        ) : p.answer ? (
          <>
            <b>
              “{p.hop.name}” reports the death after {p.ms} ms.
            </b>{' '}
            So this station is on the way.
          </>
        ) : (
          <>
            <b>No note came back.</b> This station keeps quiet, but the packets behind it still get
            through.
          </>
        )}
      </Say>
      <Slide label="Lives of the packet" value={life} min={1} max={8} set={give} />
      <Row>
        <Do main run={() => send(life)}>
          <Radar /> Send it
        </Do>
        <Do
          run={() => {
            const next = life >= 7 ? 1 : life + (seen.includes(life) ? 1 : 0)
            give(next)
            send(next)
          }}
        >
          <FastForward /> One life more
        </Do>
        <Reset
          run={() => {
            note([])
            show(null)
            give(1)
          }}
          off={!seen.length}
        />
      </Row>
      <Memory
        title="What you’ve found out"
        head={['Station', 'Name', 'Back after']}
        empty="Send a packet first"
        rows={found.map((i) => ({
          key: String(i),
          cells: [
            i + 1,
            b.way[i].silent ? '*' : b.way[i].name,
            b.way[i].silent ? '*' : b.probe(i + 1).ms + ' ms',
          ],
          tone: p?.at === i ? 'hot' : b.way[i].silent ? 'dim' : undefined,
        }))}
      />
      {found.length > 5 && (
        <Under>
          Station 3 looks slow, but the ones behind it are faster. It’s only slow at writing notes. The
          real jump is at station 5.
        </Under>
      )}
    </>
  )
}

// ——— More addresses than sand
type Visit = { place: b.Place; day: number; tail: string }
export function SlaacSim({ set: _ }: { set: Sims['slaac'] }) {
  const [maker, use] = useState<b.Maker>('card'),
    [place, go] = useState<b.Place>('home'),
    [day, wake] = useState(1),
    [log, note] = useState<Visit[]>([])
  const half = b.tail(maker, place, day),
    who = [...new Set(log.map((v) => v.tail))]
  return (
    <>
      <Goal
        now={{ visits: log.length, people: who.length, places: new Set(log.map((v) => v.place)).size }}
      />
      <div className="nw-six">
        <span>
          <code>{b.places[place][1]}</code>
          <small>from the router, one for each network</small>
        </span>
        <span>
          <code>{half}</code>
          <small>{maker === 'card' ? 'built from the network card' : 'made up by your device'}</small>
        </span>
      </div>
      <Pick
        label={`Day ${day}. Where are you?`}
        options={(Object.keys(b.places) as b.Place[]).map((p) => [p, b.places[p][0]] as const)}
        value={place}
        set={go}
      />
      <Pick
        label="The second half"
        options={[
          ['card', 'From the card'],
          ['fixed', 'Random for each place'],
          ['daily', 'New every day'],
        ]}
        value={maker}
        set={(m) => {
          use(m)
          note([])
        }}
      />
      <Row>
        <Do main run={() => note([...log, { place, day, tail: half }].slice(-8))}>
          <Send /> Open a website
        </Do>
        <Do run={() => wake(day + 1)}>
          <CalendarPlus /> Next day
        </Do>
      </Row>
      <Memory
        title="What the website notes"
        head={['Day', 'Address', 'Visitor']}
        empty="Nobody has been here yet"
        rows={log.map((v, i) => ({
          key: String(i),
          cells: [
            v.day,
            <code key="a">
              …{b.places[v.place][1].split(':').slice(2).join(':')}:{v.tail}
            </code>,
            <span key="w" className="nw-who" style={{ background: paint(who.indexOf(v.tail)) }}>
              {String.fromCharCode(65 + who.indexOf(v.tail))}
            </span>,
          ],
        }))}
      />
      <Say>
        {!log.length ? (
          <>The website can’t see your name. It only sees the address.</>
        ) : who.length === 1 && log.length > 1 ? (
          <>
            <b>The website recognizes you.</b> The second half was the same all {log.length} times.
          </>
        ) : (
          <>
            {plural(log.length, 'visit')}, and by the address alone, the website counts{' '}
            <b>{plural(who.length, 'visitor')}.</b>
          </>
        )}
      </Say>
    </>
  )
}

// ——— Two companies, one plan
export function MergerSim({ set: _ }: { set: Sims['merger'] }) {
  const [list, put] = useState(b.south),
    [at, pick] = useState(0)
  const p = b.plan(list),
    ours = b.blocksFor(b.north.map((s) => s.cell))
  return (
    <>
      <Goal now={{ clash: p.clash, lines: p.lines.length }} />
      <div className="nw-land" role="group" aria-label="Sixteen blocks of addresses">
        {range(16).map((c) => {
          const n = b.north.find((s) => s.cell === c),
            s = list.filter((x) => x.cell === c)
          return (
            <button
              key={c}
              className={
                n && s.length ? 'clash' : s.length > 1 ? 'clash' : n ? 'north' : s.length ? 'south' : ''
              }
              aria-label={`10.${c}: ${[n?.name, ...s.map((x) => x.name)].filter(Boolean).join(' and ') || 'free'}`}
              onClick={() => put(list.map((x, i) => (i === at ? { ...x, cell: c } : x)))}
            >
              <small>10.{c}</small>
              {n && <span>{n.name}</span>}
              {s.map((x) => (
                <b key={x.name}>{x.name}</b>
              ))}
            </button>
          )
        })}
      </div>
      <Pick
        label="Move which office of the second company?"
        options={list.map((s, i) => [i, s.name] as const)}
        value={at}
        set={pick}
      />
      <Say>
        {p.clash ? (
          <>
            <b>{plural(p.clash, 'office')} can’t be reached.</b> The same addresses exist twice, and a
            router can’t tell which one you mean.
          </>
        ) : p.lines.length > 1 ? (
          <>
            <b>No more clashes.</b> The routers need {p.lines.length} lines for the second company,
            though. Side by side, one would do.
          </>
        ) : (
          <>
            <b>No clashes, and one line for the whole company.</b> The next office already has its place,
            too.
          </>
        )}
      </Say>
      <Stats
        items={[
          ['First company', `${ours.length} lines`],
          ['Second company', <code key="l">{p.clash ? '?' : p.lines.map(b.cidr).join(', ')}</code>],
          ['Offices to renumber', p.moved],
        ]}
      />
      <Row>
        <Reset run={() => put(b.south)} off={list === b.south} />
      </Row>
    </>
  )
}
