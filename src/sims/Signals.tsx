import { useState } from 'react'
import {
  Camera,
  House,
  Laptop,
  Microwave,
  MousePointerClick,
  Printer,
  Router,
  Server,
  Smartphone,
  Store,
  Tablet,
  Tv,
  UserRound,
} from 'lucide-react'
import { Do, Goal, Hit, Options, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle, useClock } from './kit' // prettier-ignore
import { Browser, money, Trouble } from './Nets'
import {
  best,
  biggest,
  choppy,
  devices,
  flat,
  haul,
  helpers,
  labels,
  loads,
  moment,
  orbit,
  pack,
  pairs,
  peers,
  pings,
  room,
  share,
  speed,
  spell,
  verdict,
  visit,
  walls,
  ways,
  type Band,
  type Cure,
  type Deal,
  type Helper,
  type Load,
  type Mess,
  type Pair,
  type Way,
} from './signals'
import type { Sims } from './model'

export function ClickSim({ set }: { set: Sims['click'] }) {
  const [broken, breakUp] = useState<Helper[]>(set.broken ?? []),
    [again, repeat] = useState(false),
    [at, go] = useState(-1)
  const trip = visit(broken, again),
    end = trip.stops.length,
    done = at >= end
  const [on, turn] = useClock(() => {
    go(at + 1)
    if (at + 1 >= end) return false
  }, 720)
  const spots = [
    [44, 148],
    [128, 148],
    [186, 46],
    [348, 148],
    [300, 46],
  ]
  const faces = [Laptop, Router, Server, Store, Camera],
    names = ['You', 'Router', 'Names', 'Shop', 'Pictures'],
    needs: (Helper | undefined)[] = [undefined, 'wifi', 'names', 'shop', 'photos']
  const now = trip.stops[Math.min(at, end - 1)]
  const change = (list: Helper[]) => {
    breakUp(list)
    go(-1)
    turn(false)
  }
  const spent = trip.stops.slice(0, at + 1).reduce((s, x) => s + x.ms, 0)
  return (
    <>
      <Goal
        now={{
          words: +(done && trip.words),
          pictures: done ? +trip.pictures : -1,
          ms: done && trip.words ? trip.ms : 9999,
          broken: broken.length,
        }}
      />
      <div className="nt-two">
        <Stage h={196} label="Your laptop, the router and three servers, joined by lines">
          <path className="nt-line" d="M44 148H348M128 148L186 46M128 148L300 46" />
          {spots.map(([x, y], i) => {
            const Face = faces[i],
              off = needs[i] && broken.includes(needs[i]!)
            const lit = at >= 0 && at < end && now.to === i
            return (
              <g key={i} transform={`translate(${x} ${y})`} className={off ? 'nt-off' : undefined}>
                <circle className={lit ? 'nt-node lit' : 'nt-node'} r="25" />
                <Face x="-13" y="-13" width="26" height="26" color="#15171b" strokeWidth={2} />
                <text y="42" textAnchor="middle" children={names[i]} />
                {off && <path className="nt-x" d="M-16-16L16 16M16-16L-16 16" />}
              </g>
            )
          })}
          {at >= 0 && at < end && (
            <circle
              key={at}
              className={now.ok ? 'nt-ball' : 'nt-ball bad'}
              r="8"
              style={{
                transform: `translate(${spots[now.to][0] - 17}px, ${spots[now.to][1] - 26}px)`,
              }}
            />
          )}
        </Stage>
        <Browser
          address="shop.example"
          busy={on}
          lock={!done ? undefined : trip.error && broken.includes('lock') ? 'broken' : 'shut'}
        >
          {!done ? (
            <p className="nt-blank">{at < 0 ? 'Nothing here yet' : 'Loading…'}</p>
          ) : trip.error ? (
            <Trouble>{trip.error}</Trouble>
          ) : (
            <div className="nt-shop">
              <b>Lamps for every room</b>
              <div>
                {range(6).map((i) => (
                  <i key={i} className={trip.pictures ? 'p' + i : 'none'} />
                ))}
              </div>
              {again && <small>Pictures and address were still here from before.</small>}
            </div>
          )}
        </Browser>
      </div>
      <Say>
        {at < 0 ? (
          <>Click the link and follow the message. Pull a plug first if you’d like to see it fail.</>
        ) : at < end ? (
          <>
            <b>{now.name}.</b> {now.say}
          </>
        ) : trip.error ? (
          <>The browser gives up and tells you in its own words. Everything after this step never ran.</>
        ) : (
          <>
            Open after <b>{trip.ms} ms</b>, with {plural(end, 'step')} on the way.
          </>
        )}
      </Say>
      <div className="nt-steps" role="img" aria-label={`${spent} milliseconds so far`}>
        {trip.stops.map((s, i) => (
          <span
            key={s.name}
            className={(i <= at ? 'on' : '') + (i <= at && !s.ok ? ' bad' : '')}
            style={{ flexGrow: Math.max(14, s.ms) }}
          >
            <b>{s.name}</b>
            {s.ms} ms
          </span>
        ))}
      </div>
      <Row>
        <Do
          main
          off={on}
          run={() => {
            go(0)
            turn(true)
          }}
        >
          <MousePointerClick />
          Click the link
        </Do>
        <Toggle
          on={again}
          set={(v) => {
            repeat(v)
            go(-1)
            turn(false)
          }}
        >
          You’ve been here before
        </Toggle>
      </Row>
      <p className="nt-head">Pull a plug</p>
      <Row>
        {(Object.keys(helpers) as Helper[]).map((h) => (
          <Toggle
            key={h}
            on={broken.includes(h)}
            set={(v) => change(v ? [...broken, h] : broken.filter((b) => b !== h))}
          >
            {helpers[h]}
          </Toggle>
        ))}
      </Row>
    </>
  )
}

export function ShareSim({ set }: { set: Sims['share'] }) {
  const [homes, build] = useState(set.homes ?? 10),
    [busy, use] = useState(set.busy ?? 10),
    [mode, plan] = useState(set.mode ?? 'own'),
    [tick, next] = useState(1)
  const [on, turn] = useClock(() => next(tick + 1), 600)
  const now = moment(homes, busy / 100, tick),
    want = now.filter(Boolean).length
  const own = mode === 'own',
    served = own ? now.slice(0, room).filter(Boolean).length : Math.min(room, want)
  const trouble = own ? 100 : share(homes, busy / 100)
  let first = 0
  return (
    <>
      <Goal now={{ homes, busy, shared: +!own, trouble: own && homes <= room ? 0 : trouble }} />
      <Pick
        label="The line"
        options={[
          ['own', 'A reserved part for each'],
          ['shared', 'Everyone sends packets'],
        ]}
        value={mode}
        set={plan}
      />
      <Stage
        h={250}
        label={`${homes} homes on one line. ${want} are busy right now, ${served} get through.`}
      >
        {range(homes).map((i) => {
          const [x, y] = [25 + (i % 12) * 32, 22 + Math.floor(i / 12) * 33]
          if (now[i]) first++
          const cut = own ? i >= room : now[i] && first > room
          return (
            <g key={i} transform={`translate(${x} ${y})`} className={cut ? 'nt-home cut' : 'nt-home'}>
              <circle r="14" fill={now[i] ? (cut ? '#ffa593' : '#ffcf4a') : 'transparent'} />
              <House x="-9" y="-9" width="18" height="18" />
            </g>
          )
        })}
        <g transform="translate(0 200)">
          {range(room).map((i) => (
            <rect
              key={i}
              className="nt-slot"
              x={24 + i * 35.4}
              width="32"
              height="24"
              rx="5"
              fill={
                own
                  ? now[i]
                    ? '#ffcf4a'
                    : i < homes
                      ? '#d9dfe8'
                      : 'transparent'
                  : i < want
                    ? '#ffcf4a'
                    : 'transparent'
              }
            />
          ))}
          <text x="200" y="42" textAnchor="middle">
            {own ? 'ten reserved parts' : 'one line with room for ten'}
          </text>
        </g>
      </Stage>
      <Say>
        {own ? (
          homes > room ? (
            <>
              <b>{plural(homes - room, 'home')} can’t join at all.</b> Right now, {room - served} of the
              ten parts lie idle.
            </>
          ) : (
            <>
              {want} of {homes} are busy. The other {homes - want} parts of the line are paid for and
              empty.
            </>
          )
        ) : want > room ? (
          <>
            <b>{want} want to send at once.</b> {want - room} have to wait a moment in the queue.
          </>
        ) : (
          <>
            {want} of {homes} are busy, and the line has room for ten.
          </>
        )}
      </Say>
      <Slide label="Homes" value={homes} min={5} max={60} set={build} />
      <Slide
        label="How often each one is busy"
        value={busy}
        min={5}
        max={40}
        step={5}
        show={busy + '%'}
        set={use}
      />
      <Row>
        <Do main run={() => next(tick + 1)} off={on}>
          Next moment
        </Do>
        <Do run={() => turn(!on)}>{on ? 'Pause' : 'Let time run'}</Do>
      </Row>
      <Stats
        items={[
          ['Homes served', own ? Math.min(homes, room) : homes],
          [
            'Moments with a queue',
            own
              ? 'none'
              : trouble < 0.01
                ? 'fewer than 1 in 10,000'
                : trouble < 1
                  ? '1 in ' + Math.round(100 / trouble).toLocaleString('en-US')
                  : Math.round(trouble) + '%',
          ],
        ]}
      />
    </>
  )
}

export function HaulSim({ set }: { set: Sims['haul'] }) {
  const [load, pickLoad] = useState<Load>(set.load ?? 'message'),
    [trips, ask] = useState(set.trips ?? 1)
  const rows = (Object.keys(ways) as Way[]).map((w) => ({ w, ...haul(w, load, trips) })),
    win = rows.reduce((a, b) => (b.last < a.last ? b : a))
  // Ten milliseconds to three months on a scale where every step is ten times as long
  const x = (s: number) => 8 + ((Math.log10(Math.max(0.01, s)) + 2) / 9) * 380
  const marks = [
    [0.01, '10 ms'],
    [1, '1 s'],
    [60, '1 min'],
    [3600, '1 hour'],
    [86400, '1 day'],
    [2592000, 'month'],
  ] as const
  return (
    <>
      <Goal
        now={{
          van: +(win.w === 'van'),
          trips,
          ratio: rows[2].last / rows[0].last,
          fiber: +(win.w === 'fiber'),
        }}
      />
      <Pick
        label="What you send"
        options={(Object.keys(loads) as Load[]).map((l) => [l, loads[l][0]] as const)}
        value={load}
        set={pickLoad}
      />
      <Stage h={236} label={`${ways[win.w][0]} is first, after ${spell(win.last)}.`}>
        {marks.map(([s, name]) => (
          <g key={name}>
            <path className="hc-grid" d={`M${x(s)} 4V208`} />
            <text className="small hc-soft" x={Math.max(20, x(s))} y="226" textAnchor="middle">
              {name}
            </text>
          </g>
        ))}
        {rows.map((r, i) => (
          <g key={r.w} transform={`translate(0 ${10 + i * 50})`}>
            <text x="8" y="12" className="halo">
              {ways[r.w][0]}
              <tspan className="hc-soft"> {spell(r.last)}</tspan>
            </text>
            <rect
              className="nt-track"
              x="8"
              y="18"
              width={Math.max(3, x(r.first) - 8)}
              height="16"
              rx="4"
            />
            <rect
              className="nt-load"
              x={x(r.first)}
              y="18"
              width={Math.max(5, x(r.last) - x(r.first))}
              height="16"
              rx="4"
              fill={r === win ? '#7fe5b4' : '#9fc3ff'}
            />
          </g>
        ))}
      </Stage>
      <p className="nt-key">
        <span>
          <i style={{ background: 'var(--soft)', opacity: 0.4 }} /> waiting for the first piece
        </span>
        <span>
          <i style={{ background: '#9fc3ff' }} /> the data arrives
        </span>
      </p>
      <Say>
        {win.w === 'van' ? (
          <> <b>The van wins.</b> It’s the slowest way to say
            hello and the widest way to move a mountain.
          </>
        ) : (
          <>
            <b>{ways[win.w][0]}</b> is done after {spell(win.last)}. Each mark on the scale is far more
            than the one before it.
          </>
        )}
      </Say>
      <Slide label="Questions asked one after the other" value={trips} min={1} max={40} set={ask} />
    </>
  )
}

export function OrbitSim({ set }: { set: Sims['orbit'] }) {
  const [pair, choose] = useState<Pair>(set.pair ?? 'atlantic'),
    [v, lift] = useState(set.height ?? 100)
  const height = v === 100 ? 35786 : Math.round((300 * 119.3 ** (v / 100)) / 10) * 10
  const o = orbit(pair, height),
    [a, b] = pairs[pair]
  const wide = Math.min(38, (o.km / 6371) * 25),
    [cx, cy, r] = [200, 400, 250]
  const on = (deg: number, rr: number): [number, number] => [
    cx + rr * Math.sin((deg * Math.PI) / 180),
    cy - rr * Math.cos((deg * Math.PI) / 180),
  ]
  const up = r + 26 + 104 * (v / 100),
    n = o.hops
  const sats = range(n).map((i) => on(n === 1 ? 0 : -wide + ((i + 0.5) * 2 * wide) / n, up))
  const [A, B] = [on(-wide, r), on(wide, r)],
    gap = Math.abs(o.sky - o.cable)
  const most = Math.max(o.cable, o.sky)
  return (
    <>
      <Goal now={{ height, sky: o.sky, cable: o.cable, gap }} />
      <Pick
        label="Between"
        options={(Object.keys(pairs) as Pair[]).map(
          (p) => [p, `${pairs[p][0]} and ${pairs[p][1]}`] as const,
        )}
        value={pair}
        set={choose}
      />
      <Stage
        h={248}
        label={`A satellite ${height.toLocaleString('en-US')} kilometers up. ${Math.round(o.sky)} milliseconds against ${Math.round(o.cable)} through the cable.`}
      >
        <path className="nt-earth" d="M6 246V245A250 250 0 0 1 394 245V246Z" />
        <path className="nt-cable" d={`M${A}A${r - 2} ${r - 2} 0 0 1 ${B}`} />
        <path className="nt-beam" d={'M' + [A, ...sats, B].map((p) => p.join(' ')).join('L')} />
        {sats.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect className="nt-wing" x="-19" y="-5" width="38" height="10" />
            <rect className="nt-sat" x="-7" y="-8" width="14" height="16" rx="3" />
          </g>
        ))}
        {[A, B].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle className="sim-dot" r="7" fill="#ffcf4a" />
            <text y="24" textAnchor="middle" className="nt-white">
              {[a, b][i]}
            </text>
          </g>
        ))}
        <text x="200" y="236" textAnchor="middle" className="nt-white">
          {Math.round(o.km).toLocaleString('en-US')} km apart
        </text>
      </Stage>
      <div className="nt-bars">
        {(
          [
            ['Cable', o.cable, '#ffcf4a'],
            [n > 1 ? `${n} satellites` : 'Satellite', o.sky, '#9fc3ff'],
          ] as const
        ).map(([name, ms, fill]) => (
          <p key={fill}>
            <span>{name}</span>
            <i style={{ width: (72 * ms) / most + '%', background: fill }} />
            <b>{Math.round(ms)} ms</b>
          </p>
        ))}
      </div>
      <Say>
        {gap <= 4 ? (
          <>At this height, both take about the same time. Any higher, and the cable is quicker.</>
        ) : o.sky < o.cable ? (
          <>The sky wins. Light is a third slower in glass, and a cable has to go around the land.</>
        ) : height > 30000 ? (
          <>
            From up here, one satellite sees a third of the Earth and seems to stand still. Half a second
            is the price.
          </>
        ) : (
          <>The way up and down is now longer than the detour of the cable.</>
        )}
      </Say>
      <Slide
        label="Height of the satellite"
        value={v}
        max={100}
        show={height.toLocaleString('en-US') + ' km'}
        set={lift}
      />
    </>
  )
}

export function WifiSim({ set }: { set: Sims['wifi'] }) {
  const [boxes, put] = useState(set.boxes ?? [[0, 7]]),
    [hand, take] = useState(0),
    [band, tune] = useState<Band>(set.band ?? 'low')
  const size = 32,
    tone = ['#f3b0a3', '#ffe39a', '#a9e5c4']
  const faces = [Laptop, Tv, Tablet, Smartphone, Printer]
  const rows = devices.map(([name, x, y]) => {
    const db = best(boxes, x, y, band)
    return { name, x, y, db, good: verdict(db), rate: speed(db, band) }
  })
  const good = rows.filter((r) => r.good > 0).length
  return (
    <>
      <Goal
        now={{
          good,
          boxes: boxes.length,
          fast: +(band === 'high'),
          slowest: Math.min(...rows.map((r) => r.rate)),
        }}
      />
      <Stage
        w={flat.w * size + 8}
        h={flat.h * size + 8}
        live
        columns={flat.w}
        label={`A flat seen from above. ${good} of 5 devices have a usable signal.`}
      >
        <g transform="translate(4 4)">
          {range(flat.w * flat.h).map((i) => {
            const [x, y] = [i % flat.w, Math.floor(i / flat.w)]
            return (
              <Hit
                key={i}
                cell={i}
                label={`Put it at column ${x + 1}, row ${y + 1}`}
                run={() => put(boxes.map((b, k) => (k === hand ? [x, y] : b)))}
              >
                <rect
                  x={x * size}
                  y={y * size}
                  width={size}
                  height={size}
                  fill={tone[verdict(best(boxes, x, y, band))]}
                />
              </Hit>
            )
          })}
          <g pointerEvents="none">
            {walls.map(([x1, y1, x2, y2, thick], i) => (
              <path
                key={i}
                className={thick > 1 ? 'nt-wall thick' : 'nt-wall'}
                d={`M${x1 * size} ${y1 * size}L${x2 * size} ${y2 * size}`}
              />
            ))}
            <rect className="nt-outer" width={flat.w * size} height={flat.h * size} />
            {rows.map((r, i) => {
              const Face = faces[i]
              return (
                <g key={r.name} transform={`translate(${(r.x + 0.5) * size} ${(r.y + 0.5) * size})`}>
                  <circle className="sim-dot" r="14" fill="#fff" />
                  <Face x="-9" y="-9" width="18" height="18" color="#15171b" />
                </g>
              )
            })}
            {boxes.map(([x, y], i) => (
              <g key={i} transform={`translate(${(x + 0.5) * size} ${(y + 0.5) * size})`}>
                <circle className="sim-dot" r="15" fill={i === hand ? '#15171b' : '#5d6675'} />
                <Router x="-10" y="-11" width="20" height="20" color="#ffcf4a" />
              </g>
            ))}
          </g>
        </g>
      </Stage>
      <Say>
        <b>{good} of 5</b> devices have a usable signal.{' '}
        {band === 'high'
          ? 'The fast band carries more and gets stuck in walls.'
          : 'The slow band passes through walls and carries less.'}
      </Say>
      <div className="nt-devices">
        {rows.map((r) => (
          <span key={r.name} style={{ background: tone[r.good] }}>
            <b>{r.name}</b>
            {r.good ? r.rate + ' Mbit/s' : 'hardly any'}
          </span>
        ))}
      </div>
      <Pick
        label="Band"
        options={[
          ['low', '2.4 GHz'],
          ['high', '5 GHz'],
        ]}
        value={band}
        set={tune}
      />
      <Row>
        <Toggle
          on={boxes.length > 1}
          set={(v) => {
            put(v ? [...boxes, [6, 6]] : boxes.slice(0, 1))
            take(v ? 1 : 0)
          }}
        >
          Second router
        </Toggle>
        {boxes.length > 1 &&
          boxes.map((_, i) => (
            <Do key={i} run={() => take(i)} off={hand === i}>
              Move router {i + 1}
            </Do>
          ))}
      </Row>
    </>
  )
}

const readers = [
  ['none', 'Nobody'],
  ['box', 'Your router'],
  ['way', 'Every router'],
  ['you', 'Your computer'],
  ['app', 'The browser'],
] as const
const opens: Record<(typeof readers)[number][0], number[]> = {
  none: [],
  box: [3],
  way: [2],
  you: [1],
  app: [0, -1],
}
export function EnvelopeSim({ set }: { set: Sims['envelope'] }) {
  const [bytes, write] = useState(set.bytes ?? 1),
    [who, ask] = useState<(typeof readers)[number][0]>('none')
  const p = pack(bytes),
    lit = opens[who]
  const tones = ['#ffd0c4', '#bdf0d8', '#ffe39a', '#cfe0ff']
  // Labels are drawn as wide as their share of a full packet, but never too thin to see.
  const scale = 330 / 1518
  return (
    <>
      <Goal now={{ bytes, share: p.share, packets: p.sizes.length }} />
      <div
        className="nt-nest"
        role="img"
        aria-label="Four labels around the message, one inside the other"
      >
        {[3, 2, 1, 0].reduceRight<React.ReactNode>(
          (inside, k) => (
            <div style={{ background: tones[k] }} className={lit.includes(k) ? 'lit' : undefined}>
              <p>
                <b>{labels[k][0]}</b>
                <span>
                  {labels[k][1]}, {labels[k][2]} bytes
                </span>
              </p>
              {inside}
            </div>
          ),
          <div className={'core' + (lit.includes(-1) ? ' lit' : '')}>
            Your message, {p.sizes[0].toLocaleString('en-US')} {p.sizes[0] === 1 ? 'byte' : 'bytes'}
          </div>,
        )}
      </div>
      <Stage h={24 + p.sizes.length * 26} label={`${p.sizes.length} packets on the wire`}>
        {p.sizes.map((n, i) => {
          let x = 34
          return (
            <g key={i} transform={`translate(0 ${10 + i * 26})`}>
              <text className="small" x="6" y="14">
                {i + 1}
              </text>
              {[...[3, 2, 1, 0].map((k) => [labels[k][2], tones[k]] as const), [n, '#fff'] as const].map(
                ([w, fill], j) => {
                  const wide = Math.max(j < 4 ? 5 : 2, w * scale)
                  x += wide
                  return (
                    <rect
                      key={j}
                      className="nt-slot"
                      x={x - wide}
                      width={wide}
                      height="19"
                      fill={fill}
                    />
                  )
                },
              )}
            </g>
          )
        })}
      </Stage>
      <Say>
        {who === 'none' ? (
          <>
            {bytes === 1 ? 'One letter' : bytes.toLocaleString('en-US') + ' bytes'} from you,{' '}
            <b>{p.all.toLocaleString('en-US')} bytes</b> on the wire. {p.share < 6 ? 'About' : ''}{' '}
            {p.share.toFixed(p.share < 10 ? 1 : 0)}% of it are labels.
          </>
        ) : who === 'app' ? (
          <>The browser opens the lock and reads what’s inside. Nobody before it could.</>
        ) : who === 'you' ? (
          <>Your computer puts the packets in order and sends receipts. It can’t see what they say.</>
        ) : who === 'way' ? (
          <>Every router on the way reads the address, and nothing else. That’s all it needs.</>
        ) : (
          <>This outer label only counts until the next box. There, it’s replaced with a new one.</>
        )}
      </Say>
      <Slide
        label="Size of the message"
        value={bytes}
        min={1}
        max={biggest * 4}
        show={bytes.toLocaleString('en-US') + (bytes === 1 ? ' byte' : ' bytes')}
        set={write}
      />
      <Pick label="Who reads what?" options={readers} value={who} set={ask} />
    </>
  )
}

export function PeersSim({ set }: { set: Sims['peers'] }) {
  const [deal, change] = useState<Deal>({ exchange: false, shelf: false, ...set.deal })
  const p = peers(deal)
  const lane = { transit: '#e4572e', exchange: '#3f7de8', shelf: '#23a56f' }
  return (
    <>
      <Goal now={{ cost: p.cost, ms: p.ms, paid: p.paid }} />
      <Stage h={274} label={`Your network reaches five others. It costs ${money(p.cost)} a month.`}>
        {p.rows.map((r, i) => {
          const y = 34 + i * 52,
            via = { transit: 58, exchange: 138, shelf: 218 }[r.by]
          return (
            <path
              key={r.name}
              className="nt-way"
              style={{ stroke: lane[r.by], strokeWidth: 2 + r.gigs * 2 }}
              d={
                r.by === 'shelf'
                  ? `M66 138C120 138 120 ${via} 176 ${via}`
                  : `M66 138C120 138 120 ${via} 190 ${via}C260 ${via} 260 ${y} 322 ${y}`
              }
            />
          )
        })}
        <g transform="translate(50 138)">
          <circle className="nt-node" r="31" />
          <Router x="-14" y="-16" width="28" height="28" color="#15171b" />
          <text y="50" textAnchor="middle">
            you
          </text>
        </g>
        {(
          [
            [58, 'Big carrier', lane.transit, true],
            [138, 'Exchange', lane.exchange, deal.exchange],
            [218, 'Video shelf', lane.shelf, deal.shelf],
          ] as const
        ).map(([y, name, fill, on]) => (
          <g key={name} className={on ? undefined : 'nt-faint'}>
            <rect x="146" y={y - 17} width="96" height="34" rx="10" fill={fill} className="nt-box" />
            <text className="nt-white" x="194" y={y + 5} textAnchor="middle">
              {name}
            </text>
          </g>
        ))}
        {p.rows.map((r, i) => (
          <g key={r.name} transform={`translate(356 ${34 + i * 52})`}>
            <rect className="nt-card" x="-38" y="-20" width="78" height="40" rx="10" />
            <text className="on" y="-2" textAnchor="middle">
              {r.name}
            </text>
            <text className="small on" y="13" textAnchor="middle">
              {r.gigs} Gbit/s
            </text>
          </g>
        ))}
      </Stage>
      <Say>
        {deal.exchange ? (
          <>
            At the exchange, networks swap traffic directly and nobody bills anybody.{' '}
            {deal.shelf && 'Most films don’t even leave your building.'}
          </>
        ) : deal.shelf ? (
          <>The popular films lie in your own rack now. The rest still goes through the carrier.</>
        ) : (
          <>Everything goes through the big carrier, and it bills you for every gigabit.</>
        )}
      </Say>
      <Row>
        <Toggle on={deal.exchange} set={(exchange) => change({ ...deal, exchange })}>
          Join the exchange, $700
        </Toggle>
        <Toggle on={deal.shelf} set={(shelf) => change({ ...deal, shelf })}>
          Host a video shelf, $150
        </Toggle>
      </Row>
      <Stats
        items={[
          ['A month', money(p.cost)],
          ['Paid by the gigabit', p.paid.toFixed(1) + ' Gbit/s'],
          ['Average delay', p.ms.toFixed(0) + ' ms'],
        ]}
      />
    </>
  )
}

const cures: [keyof Cure, string][] = [
  ['cable', 'Plug in a cable'],
  ['polite', 'Let calls go first in the router'],
  ['near', 'Use a meeting server nearby'],
]
export function ChoppySim({ set }: { set: Sims['choppy'] }) {
  const [mess, trouble] = useState<Mess>({ oven: false, upload: false, evening: false, ...set.mess }),
    [cure, help] = useState<Cure>({ cable: false, polite: false, near: false }),
    [tick, next] = useState(1)
  const r = choppy(mess, cure)
  useClock(() => next(tick + 1), 900)
  const names = ['Your router', 'Your provider', 'The meeting']
  return (
    <>
      <Goal
        now={{
          quality: r.quality,
          upload: +mess.upload,
          oven: +mess.oven,
          evening: +mess.evening,
          cures: Object.values(cure).filter(Boolean).length,
        }}
      />
      <div className="nt-call">
        <div style={{ filter: `blur(${((100 - r.quality) / 16).toFixed(1)}px)` }}>
          <UserRound aria-hidden />
        </div>
        <p>
          <b>{r.quality}</b>
          <span>of 100 for picture and sound</span>
        </p>
      </div>
      <div className="nt-pings">
        {r.upto.map((u, i) => {
          const list = pings(u, tick * 3 + i)
          return (
            <div key={i}>
              <b>{names[i]}</b>
              <svg
                viewBox="0 0 200 60"
                role="img"
                aria-label={`${Math.round(u.ms)} milliseconds to ${names[i].toLowerCase()}`}
              >
                {list.map((v, k) =>
                  v === undefined ? (
                    <path key={k} className="lost" d={`M${k * 5 + 2.5} 2v6`} />
                  ) : (
                    <rect
                      key={k}
                      x={k * 5}
                      width="3.6"
                      y={60 - Math.min(56, 2 + v / 6)}
                      height={Math.min(56, 2 + v / 6)}
                      fill={v > 150 ? '#e4572e' : v > 80 ? '#ffb400' : '#3f9f74'}
                    />
                  ),
                )}
              </svg>
              <span>
                {Math.round(u.ms)} ms{u.loss >= 0.5 && <em>, {Math.round(u.loss)}% lost</em>}
              </span>
            </div>
          )
        })}
      </div>
      <Say>
        {r.quality > 89 ? (
          <>A calm call. All three rows are low and even.</>
        ) : (
          <>
            Look for the <b>first row that turns restless</b>. The trouble sits between it and the one
            above.
          </>
        )}
      </Say>
      <p className="nt-head">Make trouble</p>
      <Row>
        <Toggle on={mess.oven} set={(oven) => trouble({ ...mess, oven })}>
          <Microwave aria-hidden /> Microwave
        </Toggle>
        <Toggle on={mess.upload} set={(upload) => trouble({ ...mess, upload })}>
          Someone uploads videos
        </Toggle>
        <Toggle on={mess.evening} set={(evening) => trouble({ ...mess, evening })}>
          Eight in the evening
        </Toggle>
      </Row>
      <p className="nt-head">Repair it</p>
      <Row>
        {cures.map(([key, name]) => (
          <Toggle key={key} on={cure[key]} set={(v) => help({ ...cure, [key]: v })}>
            {name}
          </Toggle>
        ))}
      </Row>
      <Row>
        <Reset
          run={() => {
            trouble({ oven: false, upload: false, evening: false })
            help({ cable: false, polite: false, near: false })
          }}
        />
      </Row>
    </>
  )
}
