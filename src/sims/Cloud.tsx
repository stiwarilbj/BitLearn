import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Flame, Send, Shuffle } from 'lucide-react'
import {
  Count,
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
import { Cable, Cross, Device, n0, Under, type Point } from './Gear'
import type { Sims } from './model'
import { reseed } from './goal'
import * as c from './cloud'

const poly = (points: (readonly [number, number])[]) =>
  'M' + points.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L')

// ——— Many small switches
export function FabricSim({ set: _ }: { set: Sims['fabric'] }) {
  const [shape, build] = useState<c.Shape>('fabric'),
    [leaves, add] = useState(4),
    [spines, raise] = useState(2),
    [dead, smash] = useState<number[]>([])
  const tops = shape === 'tree' ? 2 : spines,
    broken = dead.filter((d) => d < tops).length,
    now = c.fabric(shape, leaves, spines, broken),
    worst = c.fabric(shape, leaves, spines, 1)
  const top = (i: number): Point => [200 + (i - (tops - 1) / 2) * (tops > 4 ? 60 : 78), 40],
    leaf = (i: number): Point => [200 + (i - (leaves - 1) / 2) * 47, 142],
    first = range(tops).find((t) => !dead.includes(t))
  return (
    <>
      <Goal
        now={{
          servers: now.servers,
          ratio: worst.ratio === Infinity ? 99 : worst.ratio,
          cost: now.cost,
        }}
      />
      <Pick
        label="What stands at the top?"
        options={[
          ['tree', 'Two giants, one as a spare'],
          ['fabric', 'Several ordinary switches'],
        ]}
        value={shape}
        set={(v) => {
          build(v)
          smash([])
        }}
      />
      <Stage h={204} label={`${leaves} switches below and ${tops} above. ${broken} of them are broken.`}>
        {range(leaves).flatMap((l) =>
          range(tops).map((t) => {
            const spare = shape === 'tree' && t !== first
            return (
              <Cable
                key={l + '-' + t}
                a={leaf(l)}
                b={top(t)}
                wide={shape === 'tree' ? 5 : 2.4}
                tone={
                  dead.includes(t)
                    ? 'bad'
                    : spare
                      ? 'idle'
                      : l === 0 || l === leaves - 1
                        ? 'hot'
                        : 'plain'
                }
              />
            )
          }),
        )}
        {range(tops).map((t) => (
          <Hit
            key={t}
            label={`Upper switch ${t + 1}${dead.includes(t) ? ', broken' : ''}`}
            on={dead.includes(t)}
            run={() => smash(dead.includes(t) ? dead.filter((d) => d !== t) : [...dead, t])}
          >
            <Device
              at={top(t)}
              kind="switch"
              r={shape === 'tree' ? 26 : 17}
              tone={dead.includes(t) ? 'bad' : 'plain'}
            />
            {dead.includes(t) && <Cross at={top(t)} r={9} />}
          </Hit>
        ))}
        {range(leaves).map((l) => (
          <g key={l}>
            <Device
              at={leaf(l)}
              kind="switch"
              r={14}
              tone={l === 0 || l === leaves - 1 ? 'hot' : 'plain'}
            />
            {range(8).map((k) => (
              <rect
                key={k}
                className="nw-rack"
                x={leaf(l)[0] - 18 + (k % 4) * 9.4}
                y={164 + Math.floor(k / 4) * 9}
                width="7.4"
                height="6.6"
                rx="1.6"
              />
            ))}
          </g>
        ))}
        <text className="nw-ink soft" x="200" y="198">
          {n0(now.servers)} servers, {c.perLeaf} per switch
        </text>
      </Stage>
      <Say>
        {now.up === 0 ? (
          <>
            <b>Nothing gets through between the racks.</b> Each switch below is an island now.
          </>
        ) : (
          <>
            <b>
              {broken ? 'It’s still running. ' : ''}If all talk at once, each server gets{' '}
              {now.each.toFixed(now.each < 10 ? 1 : 0)} of its 25 Gbit/s.
            </b>{' '}
            {shape === 'tree'
              ? 'The second giant only stands there. It costs as much as the first.'
              : `Between any two racks, there are ${plural(now.alive, 'way')}, and all of them are used.`}
          </>
        )}
      </Say>
      <Stats
        items={[
          ['For each bit that fits, they want', now.ratio === Infinity ? '∞' : now.ratio.toFixed(1)],
          ['With one broken', worst.ratio === Infinity ? 'nothing works' : worst.ratio.toFixed(1)],
          ['Price', '$' + n0(now.cost * 1000)],
        ]}
      />
      <Row>
        <Count label="Switches below" value={leaves} min={2} max={8} set={add} />
        {shape === 'fabric' && (
          <Count label="Switches above" value={spines} min={1} max={6} set={raise} />
        )}
      </Row>
      <Under>Tap a switch at the top to break it, and once more to repair it.</Under>
    </>
  )
}

// ——— A network on top of a network
export function OverlaySim({ set: _ }: { set: Sims['overlay'] }) {
  const [guests, move] = useState(c.start),
    [table, note] = useState(c.start.map((g) => g.host)),
    [from, pick] = useState(0),
    [wrap, pack] = useState(true),
    [sent, send] = useState(false),
    [moved, count] = useState(0)
  const me = guests[from],
    r = c.deliver(guests, table, from, wrap),
    to = guests[r.to],
    host = (i: number) => 14 + i * 128,
    spot = (i: number): Point => {
      const here = guests.map((g, k) => ({ g, k })).filter(({ g }) => g.host === guests[i].host)
      return [host(guests[i].host) + 32 + here.findIndex(({ k }) => k === i) * 27, 74]
    }
  const relocate = (h: number) => {
    move(guests.map((g, i) => (i === r.to ? { ...g, host: h } : g)))
    count(moved + 1)
    send(false)
  }
  return (
    <>
      <Goal
        now={{ arrived: +(sent && r.ok), moved, wrapped: +wrap, fresh: +(table[r.to] === to.host) }}
      />
      <Stage
        h={172}
        label={`${me.name} sends to ${to.name} in the same company. ${sent ? (r.ok ? 'It arrives.' : 'It doesn’t arrive.') : ''}`}
      >
        <path className="nw-bus" d="M46 148H354" />
        {c.hosts.map((h, i) => (
          <g key={h}>
            <path className="nw-bus" d={`M${host(i) + 58} 104V148`} />
            <rect className="nw-host" x={host(i)} y="22" width="116" height="82" rx="10" />
            <text className="nw-ink soft" x={host(i) + 58} y="42">
              {h}
            </text>
          </g>
        ))}
        {sent && (
          <>
            <path
              className={'nw-trip' + (r.ok ? '' : ' bad')}
              d={
                r.host === me.host
                  ? `M${spot(from)[0]} 88Q${spot(from)[0] + 26} 106 ${spot(from)[0] + 50} 88`
                  : `M${spot(from)[0]} 88V148H${host(r.host) + 58}V${r.ok ? 108 : 112}`
              }
            />
            {!r.ok && (
              <Cross
                at={[
                  r.host === me.host ? spot(from)[0] + 56 : host(r.host) + 58,
                  r.host === me.host ? 86 : 112,
                ]}
                r={9}
              />
            )}
          </>
        )}
        {guests.map((g, i) => (
          <Hit
            key={i}
            label={`${c.tenants[g.tenant]}, ${g.name}, ${g.ip}`}
            on={i === from}
            run={() => {
              pick(i)
              send(false)
            }}
          >
            <circle
              className={'nw-guest' + (i === from ? ' on' : i === r.to ? ' to' : '')}
              cx={spot(i)[0]}
              cy={spot(i)[1]}
              r="12.5"
              style={{ fill: paint(g.tenant) }}
            />
            <text className="nw-ink" x={spot(i)[0]} y={spot(i)[1] + 5}>
              {g.ip.slice(-1)}
            </text>
          </Hit>
        ))}
        <text className="nw-ink soft" x="200" y="166">
          The real network
        </text>
      </Stage>
      <div className="nw-nest" role="img" aria-label="The packet, with its wrapping">
        {wrap ? (
          <p className="out">
            <span>
              {c.hosts[me.host]} → {c.hosts[table[r.to]]}
            </span>
            <u>Network {c.vni[me.tenant]}</u>
            <b style={{ background: paint(me.tenant) }}>
              {me.ip} → {to.ip}
            </b>
          </p>
        ) : (
          <p>
            <b style={{ background: paint(me.tenant) }}>
              {me.ip} → {to.ip}
            </b>
          </p>
        )}
      </div>
      <Say>
        {!sent ? (
          <>
            <b>
              The {c.tenants[me.tenant]}’s machine {me.ip} writes to {to.ip}.
            </b>{' '}
            There are two machines with this address, one for each company.
          </>
        ) : r.ok ? (
          <>
            <b>Arrived.</b>{' '}
            {wrap
              ? r.host === me.host
                ? 'Both live on the same host, so the packet never leaves it.'
                : 'The real network only sees the outside. The two companies never notice each other.'
              : 'But only because both happen to live on the same host.'}
          </>
        ) : r.why === 'moved' ? (
          <>
            <b>The packet goes to the old host, and nobody’s home.</b> The list still says{' '}
            {c.hosts[table[r.to]]}.
          </>
        ) : (
          <>
            <b>The real network has never heard of {to.ip}.</b> And if it had, which of the two would it
            be?
          </>
        )}
      </Say>
      <Row>
        <Do main run={() => send(true)} off={sent}>
          <Send /> Send
        </Do>
        <Do run={() => (note(guests.map((g) => g.host)), send(false))} off={table[r.to] === to.host}>
          Update the list
        </Do>
        <Toggle on={wrap} set={(v) => (pack(v), send(false))}>
          Wrap packets
        </Toggle>
      </Row>
      <Pick
        label="The receiver lives on"
        options={[
          [0, 'the left host'],
          [1, 'the middle host'],
          [2, 'the right host'],
        ]}
        value={to.host}
        set={relocate}
      />
      <Under>Yellow is the Bakery, and blue is the Garage. Tap a machine to make it the sender.</Under>
    </>
  )
}

// ——— A private line through public land
export function VpnSim({ set: _ }: { set: Sims['vpn'] }) {
  const [list, write] = useState([false, false, false, true]),
    [door, keep] = useState(false)
  const r = c.tunnel(list, door),
    y = [30, 76, 122, 168]
  const words = {
    tunnel: 'through the tunnel',
    direct: 'directly',
    nowhere: 'nowhere',
    loop: 'in circles',
  }
  return (
    <>
      <Goal now={{ offices: r.offices, printer: +r.printer, video: +r.video }} />
      <Stage h={200} label={c.targets.map((t, i) => `${t.name}: ${words[r.ways[i]]}`).join('. ')}>
        <path className={'nw-tube' + (r.swallowed ? ' bad' : '')} d="M74 98C120 40 170 40 232 53" />
        <Device at={[48, 98]} kind="laptop" name="You" tone="lit" />
        {c.targets.map((t, i) => {
          const way = r.ways[i],
            end: Point = [262, y[i]]
          return (
            <g key={t.name}>
              {way === 'tunnel' && (
                <path className="nw-trip" d={`M74 98C120 40 170 40 232 53L${end[0] - 16} ${end[1]}`} />
              )}
              {way === 'direct' && (
                <path
                  className="nw-trip good"
                  d={`M70 100C130 130 180 ${end[1]} ${end[0] - 18} ${end[1]}`}
                />
              )}
              {(way === 'nowhere' || way === 'loop') && <Cross at={[end[0] - 26, end[1]]} r={7} />}
              <Device
                at={end}
                kind={['server', 'camera', 'printer', 'cloud'][i]}
                r={15}
                tone={way === 'nowhere' || way === 'loop' ? 'idle' : 'plain'}
              />
              <text className="nw-ink left" x="284" y={end[1] - 1}>
                {t.name}
              </text>
              <text className="nw-ink soft left" x="284" y={end[1] + 13}>
                {t.ip}
              </text>
            </g>
          )
        })}
        <text className="nw-ink soft" x="146" y="34">
          tunnel
        </text>
        {r.swallowed && <path className="nw-loop" d="M112 62c-26 -34 40 -44 34 -8c-3 18 -30 18 -34 4" />}
      </Stage>
      <Say>
        {r.swallowed ? (
          <>
            <b>Nothing works anymore.</b> “Everything” includes the tunnel’s own packets. They look for
            the tunnel in order to get to the tunnel.
          </>
        ) : r.offices < 2 ? (
          <>
            <b>
              {r.offices ? 'The office works, but not everything.' : 'The offices can’t be reached.'}
            </b>{' '}
            What isn’t in the list goes out onto the open Internet, and nobody there knows 10.20.0.5.
          </>
        ) : !r.printer ? (
          <>
            <b>The printer next to you is gone.</b> Your packets for it now travel to the office, where
            nobody has heard of it.
          </>
        ) : !r.video ? (
          <>
            <b>It works, but your video call takes the long way: {r.delay} ms instead of 25.</b> It goes
            to the office and back out again.
          </>
        ) : (
          <>
            <b>Only what belongs to the office goes through the tunnel.</b> The rest stays as fast as
            before.
          </>
        )}
      </Say>
      <div className="nw-list" role="group" aria-label="What goes into the tunnel">
        <span>Goes into the tunnel:</span>
        {c.ranges.map((g, i) => (
          <Toggle key={g} on={list[i]} set={(v) => write(list.map((l, k) => (k === i ? v : l)))}>
            {g === '0.0.0.0/0' ? 'everything (0.0.0.0/0)' : g}
          </Toggle>
        ))}
      </div>
      <Row>
        <Toggle on={door} set={keep}>
          The way to the tunnel’s entrance stays outside
        </Toggle>
      </Row>
    </>
  )
}

// ——— Your own corner of the cloud
const wayNames = [
  ['none', 'stays inside'],
  ['nat', 'NAT'],
  ['internet', 'Internet'],
] as const
export function VpcSim({ set: _ }: { set: Sims['vpc'] }) {
  const [ways, lead] = useState<c.Way[]>(['none', 'none', 'internet']),
    [front, open] = useState(false)
  const r = c.corner(ways, front ? 'internet' : 'none'),
    y = [44, 98, 152]
  const checks = [
    [r.visitors, 'Customers reach the web server'],
    [r.updates, 'The app gets its updates, but nobody can call it'],
    [r.hidden, 'No stranger can reach the app or the database'],
    [r.quiet, 'The database can’t talk to the outside at all'],
  ] as const
  return (
    <>
      <Goal now={{ passed: checks.filter(([ok]) => ok).length }} />
      <Stage h={196} label={checks.map(([ok, t]) => `${t}: ${ok ? 'yes' : 'no'}`).join('. ')}>
        <rect className="nw-host" x="116" y="10" width="276" height="176" rx="14" />
        <Device at={[40, 98]} kind="net" name="Internet" r={22} />
        {y.map((h, i) => (
          <g key={i}>
            <rect
              className={'nw-sub' + (ways[i] === 'internet' ? ' open' : '')}
              x="246"
              y={h - 23}
              width="136"
              height="46"
              rx="9"
            />
            <Device
              at={[270, h]}
              kind={i === 2 ? 'database' : 'server'}
              r={14}
              tone={r.open[i] && i ? 'bad' : 'plain'}
            />
            <text className="nw-ink left" x="292" y={h - 1}>
              {c.tiers[i]}
            </text>
            <text className="nw-ink soft left" x="292" y={h + 14}>
              10.0.{i + 1}.0/24
            </text>
            {ways[i] === 'internet' && (
              <path
                className={'nw-trip both' + (i ? ' bad' : ' good')}
                d={`M64 ${98 + (i - 1) * 9}C130 ${h} 180 ${h} 244 ${h}`}
              />
            )}
            {ways[i] === 'nat' && (
              <path
                className={'nw-trip' + (r.nat ? '' : ' bad')}
                d={`M244 ${h}C210 ${h} 205 98 180 98`}
              />
            )}
          </g>
        ))}
        <Device at={[162, 98]} kind="router" r={15} name="NAT" tone={r.nat ? 'good' : 'idle'} />
        {front && <path className="nw-trip good" d="M145 98H66" />}
      </Stage>
      <ul className="nw-checks">
        {checks.map(([ok, t]) => (
          <li key={t} className={ok ? 'ok' : undefined}>
            <i aria-hidden>{ok ? '✓' : '✕'}</i>
            {t}
          </li>
        ))}
      </ul>
      {c.tiers.map((t, i) => (
        <Pick
          key={t}
          label={`${t}: where does everything else go?`}
          options={wayNames}
          value={ways[i]}
          set={(w) => lead(ways.map((x, k) => (k === i ? w : x)))}
        />
      ))}
      <Row>
        <Toggle on={front} set={open}>
          The NAT stands in a subnet with a way to the Internet
        </Toggle>
      </Row>
    </>
  )
}

// ——— Rules are read from the top
export function RulebookSim({ set: _ }: { set: Sims['rulebook'] }) {
  const [order, sort] = useState([0, 1, 2, 3, 4]),
    [memory, learn] = useState(false),
    [at, look] = useState(0)
  const j = c.judge(order, memory),
    probe = c.probes[at],
    mine = j.results[at]
  const swap = (i: number, by: number) => {
    const next = [...order]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    sort(next)
  }
  return (
    <>
      <Goal now={{ right: j.right }} />
      <ol className="nw-rules">
        {order.map((r, i) => {
          const rule = c.rules[r],
            seen = mine.by === -1 ? false : i <= mine.by
          return (
            <li key={rule.id} className={i === mine.by ? 'hit' : seen ? 'seen' : undefined}>
              <b className={rule.act ? 'yes' : 'no'}>{rule.act ? 'let in' : 'drop'}</b>
              <span>{rule.text}</span>
              <small>{j.used[i] ? plural(j.used[i], 'time') : 'never used'}</small>
              <Do label={`Move up: ${rule.text}`} run={() => swap(i, -1)} off={i === 0}>
                <ArrowUp />
              </Do>
              <Do label={`Move down: ${rule.text}`} run={() => swap(i, 1)} off={i === 4}>
                <ArrowDown />
              </Do>
            </li>
          )
        })}
      </ol>
      <div className="nw-probes" role="group" aria-label="Packets to try">
        {c.probes.map((p, i) => {
          const ok = j.results[i].pass === p.want
          return (
            <button
              key={p.name}
              aria-pressed={i === at}
              className={ok ? 'ok' : 'bad'}
              onClick={() => look(i)}
            >
              <i aria-hidden>{ok ? '✓' : '✕'}</i>
              <span>
                {p.name}
                <small>
                  {p.from} → {p.to}:{p.port}
                </small>
              </span>
            </button>
          )
        })}
      </div>
      <Say>
        <b>
          {probe.name}: {mine.pass ? 'let in' : 'dropped'}
          {mine.by === -1
            ? ', because it answers something that was allowed'
            : ` by rule ${mine.by + 1}`}
          .
        </b>{' '}
        {mine.pass === probe.want
          ? 'That’s what we want.'
          : probe.want
            ? probe.reply
              ? 'No rule mentions the way back.'
              : 'The rule that would allow it comes too late.'
            : 'Another rule let it in first.'}
      </Say>
      <Row>
        <Toggle on={memory} set={learn}>
          Remember who was let in, and allow the answers
        </Toggle>
      </Row>
    </>
  )
}

// ——— Match, then act
const talks = [10, 20, 40, 80, 200, 500]
export function MatchSim({ set: _ }: { set: Sims['match'] }) {
  const [detail, choose] = useState<c.Detail>('talk'),
    [size, grow] = useState(4),
    [block, forbid] = useState(false),
    [seed, roll] = useState(1)
  const n = talks[size],
    r = useMemo(() => c.table(detail, n, block, seed), [detail, n, block, seed])
  const rows =
    detail === 'talk'
      ? [
          ['laptop 7, port 51022 → server A, port 443', 'upper line'],
          ['laptop 3, port 49811 → server B, port 443', 'upper line'],
          ['camera 2, port 40100 → server A, port 554', 'lower line'],
        ]
      : detail === 'place'
        ? [
            ['anything → server A', 'upper line'],
            ['anything → server B', 'upper line'],
            ['anything → server C', 'lower line'],
          ]
        : [
            ['video', 'upper line'],
            ['backup', 'lower line'],
            ['anything else', 'upper line'],
          ]
  return (
    <>
      <Goal now={{ asked: r.asked, video: +r.video, blocked: +r.blocked, talks: n }} />
      <Pick
        label="How detailed are the lines in the table?"
        options={[
          ['talk', 'One line per conversation'],
          ['place', 'One line per destination'],
          ['kind', 'Written in advance, per kind'],
        ]}
        value={detail}
        set={choose}
      />
      <div className="nw-flow">
        <div className="nw-mind">
          <b>The controller</b>
          <span>knows the whole network</span>
        </div>
        <div className={'nw-query' + (r.asked > 5 ? ' hot' : '')}>
          {r.asked < 0.05
            ? 'no questions'
            : `${r.asked < 1 ? r.asked.toFixed(1) : Math.round(r.asked)}% of the packets need to ask`}
        </div>
        <table>
          <thead>
            <tr>
              <th>If it’s …</th>
              <th>then …</th>
            </tr>
          </thead>
          <tbody>
            {block && (
              <tr className="loud">
                <td>from laptop 1</td>
                <td>drop it</td>
              </tr>
            )}
            {rows.map(([a, b]) => (
              <tr key={a}>
                <td>{a}</td>
                <td>{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="nw-slots" role="img" aria-label={`${r.lines} of ${c.room} lines in use`}>
          {range(c.room).map((i) => (
            <i key={i} className={i < r.lines ? 'full' : undefined} />
          ))}
        </p>
        <Under>
          {r.lines} of {c.room} lines in use. {r.out ? `${n0(r.out)} were thrown out to make room.` : ''}
        </Under>
      </div>
      <Say>
        {detail === 'talk' ? (
          r.out ? (
            <>
              <b>The table is too small for {n} conversations.</b> Lines get thrown out, come back, and
              the controller is asked all the time.
            </>
          ) : (
            <>
              <b>With few conversations, this is lovely.</b> The controller sees each one and decides for
              itself.
            </>
          )
        ) : detail === 'place' ? (
          <>
            <b>Few lines, hardly any questions.</b> But a video and a backup to the same server look
            alike, so they share one line.
          </>
        ) : (
          <>
            <b>Three lines, and nobody has to ask.</b> The controller wrote them before the first packet
            came.
          </>
        )}
      </Say>
      <Slide label="Conversations" value={size} min={0} max={5} set={grow} show={String(n)} />
      <Row>
        <Toggle on={block} set={forbid}>
          Shut out the loud laptop 1
        </Toggle>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Other traffic
        </Do>
      </Row>
    </>
  )
}

// ——— Everybody answers at once
const chips = [64, 128, 256, 512, 1024, 2048]
export function IncastSim({ set: _ }: { set: Sims['incast'] }) {
  const [order, call] = useState<c.Order>('all'),
    [servers, ask] = useState(40),
    [chip, buy] = useState(2),
    [quick, hurry] = useState(false)
  const buffer = chips[chip],
    r = c.incast(order, servers, buffer, quick),
    top = Math.max(buffer * 1.15, 100),
    x = (i: number) => 44 + (i / 100) * 340,
    y = (kb: number) => 172 - (kb / top) * 140
  return (
    <>
      <Goal now={{ time: r.time, servers, buffer }} />
      <Pick
        label="When may they answer?"
        options={[
          ['all', 'All at once'],
          ['groups', 'In groups of eight'],
          ['spread', 'Each after a small random pause'],
        ]}
        value={order}
        set={call}
      />
      <div
        className="nw-crowd"
        role="img"
        aria-label={`${r.late.filter(Boolean).length} of ${servers} answers were damaged`}
      >
        {r.late.map((l, i) => (
          <i key={i} className={l ? 'bad' : undefined} />
        ))}
      </div>
      <Stage h={204} label={`The buffer of ${buffer} KB, over two milliseconds.`}>
        <path
          className="nw-area"
          d={
            poly([
              [x(0), 172],
              ...r.path.slice(0, 101).map((v, i) => [x(i), y(v)] as const),
              [x(100), 172],
            ]) + 'Z'
          }
        />
        <path className="nw-curve" d={poly(r.path.slice(0, 101).map((v, i) => [x(i), y(v)] as const))} />
        <path className="nw-rule bad" d={`M44 ${y(buffer)}H384`} />
        <text className="nw-ink soft right" x="384" y={y(buffer) - 6}>
          the switch has room for {n0(buffer)} KB
        </text>
        <path className="nw-grid" d="M44 28V172H384" />
        <text className="nw-ink soft" x="214" y="194">
          the first two milliseconds →
        </text>
      </Stage>
      <Say>
        {r.lost ? (
          <>
            <b>
              {r.late.filter(Boolean).length} of {servers} answers lose a piece. Everybody’s done after{' '}
              {Math.round(r.time)} ms.
            </b>{' '}
            Nearly all of that is waiting for a timer. The line itself is idle.
          </>
        ) : (
          <>
            <b>Nothing gets lost, and everybody’s done after {r.time.toFixed(1)} ms.</b>{' '}
            {order === 'all'
              ? ''
              : 'It takes a moment longer to ask, and it’s a hundred times faster in the end.'}
          </>
        )}
      </Say>
      <Slide label="Servers that answer" value={servers} min={4} max={60} set={ask} />
      <Slide
        label="Room in the switch"
        value={chip}
        min={0}
        max={5}
        set={buy}
        show={n0(buffer) + ' KB'}
      />
      <Row>
        <Toggle on={quick} set={hurry}>
          Try again after 5 ms instead of 200
        </Toggle>
      </Row>
    </>
  )
}

// ——— The shop moves to the cloud
export function LiftSim({ set: _ }: { set: Sims['lift'] }) {
  const [plan, draw] = useState<c.Move>({ web: 3, two: false, twin: false, front: false, ssh: true }),
    [fire, light] = useState(false)
  const r = c.lift(plan),
    change = (p: Partial<c.Move>) => draw({ ...plan, ...p })
  const checks = [
    [r.tests.evening, 'A busy evening', 'It takes three web servers.'],
    [r.tests.fire, 'Building A burns', 'Three web servers and the data are left.'],
    [r.tests.scan, 'Strangers look around', 'All they find is the front door.'],
    [r.tests.office, 'The team works on it', 'Through a tunnel, not through an open port.'],
  ] as const
  const box = (b: number) => 96 + b * 154
  return (
    <>
      <Goal now={{ passed: r.passed, cost: r.cost }} />
      <Stage
        h={210}
        label={`${plan.web} web servers in ${plan.two ? 'two buildings' : 'one building'}, ${r.passed} of 4 tests passed, $${n0(r.cost)} per month`}
      >
        <Device at={[36, 58]} kind="phone" name="Customers" />
        <Device at={[36, 158]} kind="laptop" name="Team" />
        {[0, 1].map((b) => {
          const off = b === 1 && !plan.two,
            burning = fire && b === 0
          return (
            <g key={b} className={burning ? 'nw-burn' : undefined}>
              <rect
                className={'nw-host' + (off ? ' off' : '')}
                x={box(b)}
                y="10"
                width="142"
                height="186"
                rx="13"
              />
              <text className="nw-ink soft" x={box(b) + 71} y="30">
                Building {b ? 'B' : 'A'}
              </text>
              {range(r.here[b]).map((i) => (
                <g key={i}>
                  <Device
                    at={[box(b) + 28 + (i % 3) * 43, 68 + Math.floor(i / 3) * 34]}
                    kind="server"
                    r={13}
                    tone={burning ? 'idle' : 'good'}
                  />
                </g>
              ))}
              {(b === 0 || plan.twin) && !(off && !plan.twin) && (
                <Device
                  at={[box(b) + 71, 158]}
                  kind="database"
                  r={17}
                  tone={burning ? 'idle' : b ? 'lit' : 'hot'}
                  name={b ? 'Twin' : 'Data'}
                />
              )}
            </g>
          )
        })}
        {plan.front ? (
          <>
            <path className="nw-trip good" d="M58 58H92" />
            <rect className="nw-door" x="88" y="44" width="12" height="28" rx="3" />
          </>
        ) : (
          range(3).map((i) => (
            <path key={i} className="nw-trip" d={`M58 58L${box(0) + 14 + i * 43} ${68}`} />
          ))
        )}
        {plan.ssh ? (
          <path className="nw-trip bad" d="M58 158C100 158 100 100 110 84" />
        ) : (
          <path className="nw-tube thin" d="M58 158H98" />
        )}
        {plan.twin && <path className="nw-trip both" d={`M${box(0) + 92} 158H${box(1) + 50}`} />}
      </Stage>
      <ul className="nw-checks">
        {checks.map(([ok, t, why]) => (
          <li key={t} className={ok ? 'ok' : undefined}>
            <i aria-hidden>{ok ? '✓' : '✕'}</i>
            <span>
              <b>{t}.</b> {why}
            </span>
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Passed', r.passed + ' of 4'],
          ['Per month', '$' + n0(r.cost)],
        ]}
      />
      <Slide label="Web servers" value={plan.web} min={1} max={8} set={(web) => change({ web })} />
      <Row>
        <Toggle on={plan.two} set={(two) => change({ two })}>
          Spread over two buildings
        </Toggle>
        <Toggle on={plan.twin} set={(twin) => change({ twin })}>
          A twin for the database
        </Toggle>
        <Toggle on={plan.front} set={(front) => change({ front })}>
          One front door for all
        </Toggle>
        <Toggle on={plan.ssh} set={(ssh) => change({ ssh })}>
          Port 22 open to the world
        </Toggle>
      </Row>
      <Row>
        <Do run={() => light(!fire)}>
          <Flame /> {fire ? 'Put out the fire' : 'Set building A on fire'}
        </Do>
        <Reset
          run={() => (draw({ web: 3, two: false, twin: false, front: false, ssh: true }), light(false))}
        />
      </Row>
    </>
  )
}
