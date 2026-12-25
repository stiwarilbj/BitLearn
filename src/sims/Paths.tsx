import { useState, type ReactNode } from 'react'
import { MessagesSquare, MapPlus, Route, Scissors, Shuffle, StepForward } from 'lucide-react'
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
import { Cable, Cross, Device, Memory, n0, Under, type Point, type Tone } from './Gear'
import type { Sims } from './model'
import { reseed } from './goal'
import * as p from './paths'

const lands: Point[] = [
  [46, 108],
  [140, 46],
  [140, 170],
  [262, 46],
  [262, 170],
  [354, 108],
]
// Six towns with their roads. Roads and towns can be tapped.
function Country(o: {
  label: string
  road?: (i: number) => { tone?: Tone; wide?: number; say?: string }
  town?: (i: number) => { tone?: Tone; under?: string }
  tapRoad?: (i: number) => void
  roadName?: (i: number) => string
  tapTown?: (i: number) => void
  on?: number
  children?: ReactNode
}) {
  return (
    <Stage h={218} live={!!(o.tapRoad || o.tapTown)} label={o.label}>
      {p.roads.map(([a, b], i) => {
        const cable = <Cable a={lands[a]} b={lands[b]} {...o.road?.(i)} />
        return o.tapRoad ? (
          <Hit
            key={i}
            label={o.roadName?.(i) ?? `Road ${p.towns[a]} to ${p.towns[b]}`}
            run={() => o.tapRoad!(i)}
          >
            {cable}
            <path className="nw-catch" d={`M${lands[a]}L${lands[b]}`} />
          </Hit>
        ) : (
          <g key={i}>{cable}</g>
        )
      })}
      {p.towns.map((t, i) => {
        const town = <Device at={lands[i]} kind="router" r={18} name={t} {...o.town?.(i)} />
        return o.tapTown ? (
          <Hit key={t} label={t} on={o.on === i} run={() => o.tapTown!(i)}>
            {town}
          </Hit>
        ) : (
          <g key={t}>{town}</g>
        )
      })}
      {o.children}
    </Stage>
  )
}

// ——— Signposts by hand
const corner: Point[] = [
  [52, 108],
  [150, 44],
  [150, 172],
  [264, 44],
  [350, 124],
]
export function SignpostsSim({ set: _ }: { set: Sims['signposts'] }) {
  const [side, face] = useState<'there' | 'back'>('there'),
    [there, turnThere] = useState(p.startThere),
    [back, turnBack] = useState(p.startBack),
    [cut, snip] = useState<number[]>([])
  const links = p.streets.filter((_, i) => !cut.includes(i)),
    out = p.follow(there, links, 0, 4),
    home = p.follow(back, links, 4, 0),
    now = side === 'there' ? out : home,
    signs = side === 'there' ? there : back,
    goal = side === 'there' ? 4 : 0
  const turn = (i: number) => {
    const ways: (number | null)[] = [...p.beside(p.streets, i), null],
      next = ways[(ways.indexOf(signs[i]) + 1) % ways.length]
    ;(side === 'there' ? turnThere : turnBack)(signs.map((s, k) => (k === i ? next : s)))
  }
  const used = (i: number) =>
    now.path.some((x, k) => {
      const y = now.path[k + 1],
        [a, b] = p.streets[i]
      return (x === a && y === b) || (x === b && y === a)
    })
  return (
    <>
      <Goal now={{ there: +(out.end === 'there'), back: +(home.end === 'there'), cut: cut.length }} />
      <Pick
        label="Which signs?"
        options={[
          ['there', 'To the library'],
          ['back', 'Back to Ana'],
        ]}
        value={side}
        set={face}
      />
      <Stage
        h={222}
        live
        label={`Five routers with one sign each. The packet ${now.end === 'there' ? 'arrives' : 'gets lost'}.`}
      >
        {p.streets.map(([a, b], i) => (
          <Hit
            key={i}
            label={`Street ${p.posts[a]} to ${p.posts[b]}${cut.includes(i) ? ', closed' : ''}`}
            run={() => snip(cut.includes(i) ? cut.filter((c) => c !== i) : [...cut, i])}
          >
            <Cable
              a={corner[a]}
              b={corner[b]}
              tone={cut.includes(i) ? 'bad' : used(i) ? (now.end === 'there' ? 'good' : 'hot') : 'plain'}
            />
            <path className="nw-catch" d={`M${corner[a]}L${corner[b]}`} />
          </Hit>
        ))}
        {corner.map((at, i) => {
          const to = signs[i],
            turned =
              to === null
                ? 0
                : (Math.atan2(corner[to][1] - at[1], corner[to][0] - at[0]) * 180) / Math.PI
          const router = (
            <Device
              at={at}
              kind={i === 0 ? 'laptop' : i === 4 ? 'server' : 'router'}
              name={i === 0 ? 'Ana, A' : i === 4 ? 'Library, E' : p.posts[i]}
              tone={i === goal ? 'lit' : 'plain'}
            />
          )
          return i === goal ? (
            <g key={i}>{router}</g>
          ) : (
            <Hit
              key={i}
              label={`Sign at ${p.posts[i]}: ${to === null ? 'blank' : 'to ' + p.posts[to]}`}
              run={() => turn(i)}
            >
              {router}
              {to === null ? (
                <text className="nw-ask" x={at[0] + 24} y={at[1] - 14}>
                  ?
                </text>
              ) : (
                <path
                  className="nw-sign"
                  d="M21 -5h15v-6l13 11l-13 11v-6h-15z"
                  transform={`translate(${at[0]} ${at[1]}) rotate(${turned})`}
                />
              )}
            </Hit>
          )
        })}
      </Stage>
      <Say>
        {now.end === 'there' ? (
          <>
            <b>It arrives: {now.path.map((i) => p.posts[i]).join(' → ')}.</b>{' '}
            {out.end === 'there' && home.end === 'there'
              ? 'The answer finds its way back, too.'
              : side === 'there'
                ? 'But nobody has checked the way back yet.'
                : 'But the way there is broken.'}
          </>
        ) : now.end === 'loop' ? (
          <>
            <b>It runs in a circle</b> until its lives are used up. Two signs point at each other.
          </>
        ) : now.end === 'blank' ? (
          <>
            <b>It ends at {p.posts[now.path[now.path.length - 1]]}.</b> There’s no sign, so the packet is
            thrown away.
          </>
        ) : (
          <>
            <b>The sign at {p.posts[now.path[now.path.length - 1]]} points into a closed street.</b> A
            sign doesn’t notice that.
          </>
        )}
      </Say>
      <Under>Tap a router to turn its sign. Tap a street to close or open it.</Under>
    </>
  )
}

// ——— Ask the neighbors
export function GossipSim({ set: _ }: { set: Sims['gossip'] }) {
  const [cut, snip] = useState<number[]>([]),
    [t, hear] = useState(p.blank),
    [rounds, count] = useState(0),
    [who, look] = useState(0)
  const links = p.roads.filter((_, i) => !cut.includes(i)),
    ok = p.right(t, links),
    was = p.known(t)
  return (
    <>
      <Goal now={{ right: +ok, cut: cut.length, rounds, known: was }} />
      <Country
        label="Six towns with their routers. Tap a road to close it."
        road={(i) => ({
          tone: cut.includes(i) ? 'bad' : 'plain',
          say: cut.includes(i) ? 'closed' : undefined,
        })}
        town={(i) => ({
          tone: i === who ? 'lit' : 'plain',
          under: t.far[who][i] < Infinity ? (i === who ? 'here' : plural(t.far[who][i], 'hop')) : '?',
        })}
        tapRoad={(i) => {
          snip(cut.includes(i) ? cut.filter((c) => c !== i) : [...cut, i])
          count(0)
        }}
        tapTown={look}
        on={who}
      />
      <Row>
        <Do
          main
          run={() => {
            hear(p.tell(t, links))
            count(rounds + 1)
          }}
        >
          <MessagesSquare /> Everybody tells their neighbors
        </Do>
        <Reset
          run={() => {
            hear(p.blank())
            snip([])
            count(0)
          }}
          off={!rounds && !cut.length && was === 6}
        />
      </Row>
      <Say>
        {ok ? (
          <>
            <b>All lists are right{rounds ? ` after ${plural(rounds, 'round')}` : ''}.</b> Nobody has
            seen the whole map, and still everybody knows the shortest way.
          </>
        ) : cut.length && !rounds ? (
          <>
            <b>A road is closed, and the lists are out of date.</b> The news has to travel first.
          </>
        ) : (
          <>
            {was} of 36 distances are known
            {rounds ? (
              <> after {plural(rounds, 'round')}</>
            ) : (
              <>. At first, everybody only knows itself</>
            )}
            .
          </>
        )}
      </Say>
      <div className="nw-matrix">
        <table>
          <caption>Hops from each town (row) to each other one</caption>
          <thead>
            <tr>
              <th />
              {p.towns.map((n) => (
                <th key={n}>{n}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.far.map((r, i) => (
              <tr key={i} className={i === who ? 'on' : undefined}>
                <th>{p.towns[i]}</th>
                {r.map((d, j) => (
                  <td key={j} style={d < Infinity ? { background: paint(d) } : undefined}>
                    {d < Infinity ? d : '·'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

// ——— Bad news travels slowly
export function InfinitySim({ set: _ }: { set: Sims['infinity'] }) {
  const [quiet, hush] = useState(false),
    [end, limit] = useState(16),
    [at, go] = useState(0)
  const rows = p.countUp(quiet, end),
    seen = rows.slice(0, at + 1),
    now = seen[seen.length - 1],
    gone = at === rows.length - 1,
    x = (i: number) => 34 + (i * 350) / Math.max(20, rows.length - 1),
    y = (d: number) => 190 - (d / end) * 112
  const names = ['A', 'B', 'C']
  const start = (f: () => void) => {
    f()
    go(0)
  }
  return (
    <>
      <Goal now={{ gone: +gone, rounds: at }} />
      <Stage
        h={222}
        label={`Three routers in a row. After ${at} rounds, they believe the library is ${now.join(', ')} hops away.`}
      >
        <Cable a={[60, 30]} b={[150, 30]} tone={at ? 'bad' : 'plain'} />
        <Cable a={[150, 30]} b={[240, 30]} />
        <Cable a={[240, 30]} b={[330, 30]} />
        <Device at={[60, 30]} kind="server" r={16} />
        {names.map((n, i) => (
          <g key={n}>
            <Device at={[150 + i * 90, 30]} kind="router" r={16} />
            <circle
              cx={168 + i * 90}
              cy="16"
              r="12"
              style={{ fill: paint(i + 1), stroke: '#15171b', strokeWidth: 2 }}
            />
            <text className="nw-ink dark" x={168 + i * 90} y="20.5">
              {now[i] >= end ? '∞' : now[i]}
            </text>
          </g>
        ))}
        {!!at && <Cross at={[105, 30]} r={8} />}
        <path className="nw-grid" d={`M34 ${y(end)}V190H390`} />
        <path className="nw-rule" d={`M34 ${y(end)}H390`} />
        <text className="nw-ink soft right" x="30" y={y(end) + 4}>
          {end}
        </text>
        <text className="nw-ink soft right" x="30" y="194">
          0
        </text>
        {names.map((n, i) => (
          <path
            key={n}
            style={{ fill: 'none', stroke: paint(i + 1), strokeWidth: 4.5, strokeLinejoin: 'round' }}
            d={'M' + seen.map((r, k) => `${x(k)} ${y(r[i]) - i * 2}`).join('L')}
          />
        ))}
        {names.map((n, i) => (
          <circle
            key={n}
            cx={x(at)}
            cy={y(now[i]) - i * 2}
            r="5"
            style={{ fill: paint(i + 1), stroke: '#15171b', strokeWidth: 1.6 }}
          />
        ))}
        <text className="nw-ink soft" x="212" y="214">
          rounds →
        </text>
      </Stage>
      <Say>
        {!at ? (
          <>A, B and C know that the library is 1, 2 and 3 hops away. Now cut its cable.</>
        ) : gone ? (
          <>
            <b>After {plural(at - 1, 'round')}, everybody knows that it’s gone.</b>{' '}
            {quiet ? 'B never sent A’s own news back to it.' : 'Only the limit ended the rumor.'}
          </>
        ) : (
          <>
            <b>A hears from B: “I know a way, {now[1]} hops.”</b> B doesn’t say that this way leads
            through A.
          </>
        )}
      </Say>
      <Row>
        <Do main run={() => go(at + 1)} off={gone}>
          {at ? <StepForward /> : <Scissors />} {at ? 'One round' : 'Cut the cable'}
        </Do>
        <Do run={() => go(rows.length - 1)} off={!at || gone}>
          To the end
        </Do>
        <Reset run={() => go(0)} off={!at} />
      </Row>
      <Row>
        <Toggle on={quiet} set={(on) => start(() => hush(on))}>
          Don’t tell me what you heard from me
        </Toggle>
      </Row>
      <Slide
        label="Counts as unreachable"
        value={end}
        min={8}
        max={64}
        step={4}
        set={(n) => start(() => limit(n))}
        show={end + ' hops'}
      />
    </>
  )
}

// ——— Everyone gets the map
export function FloodSim({ set: _ }: { set: Sims['flood'] }) {
  const [{ maps, sent }, pass] = useState({ maps: p.ownOnly(), sent: 0 }),
    [who, look] = useState(0),
    [steps, take] = useState(0)
  const full = maps.has.filter((h) => h.length === 6).length,
    { far, via, order } = p.dijkstra(p.roads, p.lengths, who),
    sure = order.slice(0, steps),
    ready = maps.has[who].length === 6
  const seesRoad = (t: number, i: number) => p.roads[i].some((x) => maps.has[t].includes(x)),
    inTree = (i: number) => {
      const [a, b] = p.roads[i]
      return (sure.includes(a) && via[a] === b) || (sure.includes(b) && via[b] === a)
    }
  return (
    <>
      <Goal now={{ maps: full, tree: +(steps === 6), sent }} />
      <Country
        label={`The map that ${p.towns[who]} has: ${maps.has[who].length} of 6 towns reported.`}
        road={(i) => ({
          tone: !seesRoad(who, i) ? 'idle' : steps && inTree(i) ? 'good' : 'plain',
          say: seesRoad(who, i) ? String(p.lengths[i]) : undefined,
        })}
        town={(i) => ({
          tone:
            i === who
              ? 'lit'
              : steps && sure.includes(i)
                ? 'good'
                : maps.has[who].includes(i)
                  ? 'plain'
                  : 'idle',
          under: steps && sure.includes(i) ? far[i] + ' km' : undefined,
        })}
        tapTown={(i) => {
          look(i)
          take(0)
        }}
        on={who}
      />
      <Say>
        {steps === 6 ? (
          <>
            <b>All the shortest ways from {p.towns[who]}.</b> The others work it out from the same map,
            so their signs fit together.
          </>
        ) : steps ? (
          <>
            <b>
              {p.towns[order[steps - 1]]} is certain, {far[order[steps - 1]]} km.
            </b>{' '}
            Of all places it can reach now, this was the nearest.
          </>
        ) : full === 6 ? (
          <>
            <b>Everybody has the same map.</b> It took {sent} messages. Now each one can calculate.
          </>
        ) : (
          <>
            This is {p.towns[who]}’s map. {maps.has[who].length} of 6 towns have reported their roads.
          </>
        )}
      </Say>
      <Row>
        <Do
          main
          run={() => {
            const r = p.spread(maps, p.roads)
            pass({ maps: r.maps, sent: sent + r.sent })
          }}
          off={full === 6}
        >
          <MapPlus /> Pass on what’s new
        </Do>
        <Do run={() => take(steps + 1)} off={!ready || steps === 6}>
          <Route /> Next nearest place
        </Do>
        <Reset
          run={() => {
            pass({ maps: p.ownOnly(), sent: 0 })
            take(0)
          }}
          off={!sent}
        />
      </Row>
      <div className="nw-minis" role="group" aria-label="The maps of all six towns">
        {p.towns.map((t, k) => (
          <button
            key={t}
            aria-pressed={k === who}
            aria-label={`Map of ${t}`}
            onClick={() => {
              look(k)
              take(0)
            }}
          >
            <svg viewBox="20 20 360 176" aria-hidden>
              {p.roads.map(([a, b], i) => (
                <path key={i} className={seesRoad(k, i) ? 'yes' : ''} d={`M${lands[a]}L${lands[b]}`} />
              ))}
              {lands.map(([x, y], i) => (
                <circle key={i} className={maps.has[k].includes(i) ? 'yes' : ''} cx={x} cy={y} r="20" />
              ))}
            </svg>
            <b>{t}</b>
          </button>
        ))}
      </div>
    </>
  )
}

// ——— What does a road cost?
export function WeightsSim({ set: _ }: { set: Sims['weights'] }) {
  const [cost, put] = useState(() => p.roads.map(() => 1))
  const { load, ways, peak } = p.traffic(cost),
    changed = cost.filter((c) => c !== 1).length
  return (
    <>
      <Goal now={{ peak, changed }} />
      <Country
        label={`Six towns. The busiest road carries ${peak}% of what it can.`}
        road={(i) => ({
          tone: load[i] > 100 ? 'bad' : load[i] > 80 ? 'lit' : load[i] ? 'good' : 'plain',
          wide: 3 + load[i] / 9,
          say: `${load[i]}%`,
        })}
        tapRoad={(i) => put(cost.map((c, k) => (k === i ? (c % 5) + 1 : c)))}
        roadName={(i) => `Road ${p.roads[i].map((x) => p.towns[x]).join(' to ')}, cost ${cost[i]}`}
      >
        {p.roads.map(([a, b], i) => {
          const w = i === 6 ? 0.3 : 0.7,
            x = lands[a][0] * w + lands[b][0] * (1 - w),
            y = lands[a][1] * w + lands[b][1] * (1 - w)
          return (
            <g key={i} className="nw-cost">
              <circle cx={x} cy={y} r="10" />
              <text x={x} y={y + 4.5}>
                {cost[i]}
              </text>
            </g>
          )
        })}
      </Country>
      <Say>
        {peak > 100 ? (
          <>
            <b>A road is overloaded.</b> It should carry {peak}% of what fits. The rest is thrown away.
          </>
        ) : (
          <>
            <b>Everything fits. The busiest road is at {peak}%.</b> You changed{' '}
            {plural(changed, 'number')} and laid no cable.
          </>
        )}
      </Say>
      <Memory
        title="Who drives where"
        head={['Trip', 'Load', 'Way']}
        rows={p.trips.map((t, i) => ({
          key: String(i),
          cells: [
            `${p.towns[t.from]} to ${p.towns[t.to]}`,
            t.load + '%',
            ways[i].map((x) => p.towns[x]).join(' → '),
          ],
        }))}
      />
      <Row>
        <Reset run={() => put(p.roads.map(() => 1))} off={!changed} />
      </Row>
      <Under>
        Tap a road to raise its cost, shown in the small circle. After 5, it starts at 1 again.
      </Under>
    </>
  )
}

// ——— Two roads are better
export function FlowsSim({ set: _ }: { set: Sims['flows'] }) {
  const [count, more] = useState(5),
    [open, lay] = useState(4),
    [giant, add] = useState(false),
    [mode, deal] = useState<p.Mode>('flow'),
    [seed, roll] = useState(3)
  const { calls, load, uneven, mixed } = p.divide(count, open, giant, mode, seed)
  return (
    <>
      <Goal now={{ uneven, mixed, roads: open, calls: count }} />
      <div className="nw-roads">
        {load.map((l, r) => (
          <div key={r}>
            <span>Road {r + 1}</span>
            <p>
              <u
                className={l > 150 / open ? 'full' : undefined}
                style={{ width: Math.min(100, l * (open / 2.6)) + '%' }}
              />
              {calls.map((c, i) =>
                (mode === 'packet' ? i % open === r : c.road === r) && i < 90 ? (
                  <i
                    key={i}
                    className={giant && i === 0 ? 'giant' : undefined}
                    style={{
                      background: paint(i),
                      left: 1.5 + ((i * 37) % 96) + '%',
                      top: 14 + ((i * 53) % 62) + '%',
                    }}
                  />
                ) : null,
              )}
            </p>
            <b>{Math.round(l)}%</b>
          </div>
        ))}
      </div>
      <Say>
        <b>The fullest road carries {uneven.toFixed(2)} times its fair share.</b>{' '}
        {mode === 'packet'
          ? `But ${mixed}% of the packets arrive in the wrong order, and TCP takes that for loss.`
          : giant
            ? 'One huge connection can’t be split, so its road stays full.'
            : count < 20
              ? 'With only a few connections, luck decides.'
              : 'With many small connections, luck evens out.'}
      </Say>
      <Slide label="Connections" value={count} min={2} max={400} set={more} />
      <Count label="Roads of equal length" value={open} max={6} set={lay} />
      <Pick
        label="What stays together?"
        options={[
          ['flow', 'Each connection'],
          ['packet', 'Nothing, packet by packet'],
        ]}
        value={mode}
        set={deal}
      />
      <Row>
        <Toggle on={giant} set={add}>
          One of them is huge
        </Toggle>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Deal again
        </Do>
      </Row>
    </>
  )
}

// ——— Who pays whom?
const seats: Point[] = [
  [338, 168],
  [62, 168],
  [62, 30],
  [338, 30],
]
const me: Point = [200, 104]
export function DealsSim({ set: _ }: { set: Sims['deals'] }) {
  const [told, tell] = useState(p.greedy)
  const t = p.trade(told)
  return (
    <>
      <Goal now={{ reach: t.reach, leak: t.leak, money: t.money }} />
      <Stage h={236} label={`Your network between four others. ${t.load} gigabits run through it.`}>
        {seats.map((s, i) => {
          const gb = t.flows.filter((f) => f.a === i || f.b === i).reduce((n, f) => n + f.gb, 0)
          return (
            <Cable
              key={i}
              a={me}
              b={s}
              wide={3 + gb / 9}
              tone={!gb ? 'idle' : t.leak && i ? 'bad' : 'good'}
              say={gb ? gb + ' Gbit/s' : undefined}
            />
          )
        })}
        <Device at={me} kind="router" name="You" r={23} tone={t.load > p.room ? 'bad' : 'lit'} />
        {seats.map((s, i) => (
          <Device
            key={i}
            at={s}
            kind={['shop', 'office', 'net', 'net'][i]}
            name={p.others[i]}
            under={['pays you $3', 'free', 'costs $2', 'costs $2'][i]}
          />
        ))}
      </Stage>
      <div className="nw-matrix wide">
        <table>
          <caption>What I heard from the one on the left, I pass on to …</caption>
          <thead>
            <tr>
              <th />
              {p.others.map((n) => (
                <th key={n}>{n}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {p.others.map((from, i) => (
              <tr key={from}>
                <th>{from}</th>
                {p.others.map((to, j) => (
                  <td key={to}>
                    {i !== j && (
                      <button
                        className={told[i][j] ? 'yes' : undefined}
                        aria-pressed={told[i][j]}
                        aria-label={`Tell ${to} about ${from}`}
                        onClick={() =>
                          tell(told.map((r, a) => r.map((v, b) => (a === i && b === j ? !v : v))))
                        }
                      >
                        {told[i][j] ? 'yes' : 'no'}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Say>
        {t.leak ? (
          <>
            <b>{t.leak} Gbit/s of strangers’ traffic run through you.</b>{' '}
            {t.load > p.room
              ? `Your cables carry ${p.room}. Your customer hardly gets through.`
              : 'Nobody pays you for that.'}
          </>
        ) : t.reach === 3 ? (
          <>
            <b>Your customer reaches everybody, and nobody else travels at your expense.</b> That’s how a
            healthy network looks.
          </>
        ) : (
          <>
            <b>Your customer reaches {t.reach} of 3 networks.</b> For more, each side has to hear about
            the other.
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Through your cables', `${t.load} of ${p.room} Gbit/s`],
          ['Earned per month', (t.money < 0 ? '−$' : '$') + n0(Math.abs(t.money) * 1000)],
        ]}
      />
      <Row>
        <Do run={() => tell(p.silence())}>Tell nobody anything</Do>
        <Do run={() => tell(p.greedy())}>Tell everybody everything</Do>
      </Row>
    </>
  )
}

// ——— The ring around the city
const ring = range(6).map((i): Point => {
  const a = -Math.PI / 2 + (i * Math.PI) / 3
  return [200 + 126 * Math.cos(a), 104 + 72 * Math.sin(a)]
})
const parts = ['Notice', 'Tell the others', 'Think', 'Turn the signs'] as const
export function RingroadSim({ set }: { set: Sims['ringroad'] }) {
  const [every, ask] = useState(set.every ?? 200),
    [misses, wait] = useState(3),
    [light, watch] = useState(false),
    [ready, plan] = useState(false),
    [kind, fail] = useState<p.Failure>('cut')
  const both = (['cut', 'frozen'] as const).map((k) =>
      p.outage({ every, misses, light, ready, kind: k }),
    ),
    now = both[kind === 'cut' ? 0 : 1],
    worst = Math.max(both[0].all, both[1].all),
    alarms = p.alarms(every, misses)
  const times = [now.seen, now.tell, now.think, now.switch]
  return (
    <>
      <Goal now={{ worst, alarms, cut: both[0].all }} />
      <Stage h={218} label="A ring of six stations. The cable next to the hospital has failed.">
        {ring.map((a, i) => (
          <Cable
            key={i}
            a={a}
            b={ring[(i + 1) % 6]}
            tone={i === 0 ? 'bad' : i === 5 ? 'plain' : 'good'}
            say={i === 0 ? (kind === 'cut' ? 'cut' : 'frozen') : undefined}
          />
        ))}
        <Cable a={ring[5]} b={ring[0]} tone="good" />
        {ring.map((at, i) => (
          <Device
            key={i}
            at={at}
            kind={i === 0 ? 'factory' : i === 1 ? 'phone' : 'router'}
            r={17}
            name={i === 0 ? 'Hospital' : i === 1 ? '911' : undefined}
            tone={i < 2 ? 'lit' : 'plain'}
          />
        ))}
      </Stage>
      <div className="nw-outage" role="img" aria-label={`${n0(now.all)} milliseconds of silence`}>
        <p>
          {times.map(
            (t, i) =>
              t > 0 && <i key={i} style={{ flexGrow: t, background: paint(i) }} title={parts[i]} />,
          )}
        </p>
        <ul>
          {times.map((t, i) => (
            <li key={i}>
              <i style={{ background: paint(i) }} />
              {parts[i]} <b>{n0(t)} ms</b>
            </li>
          ))}
        </ul>
      </div>
      <Say>
        <b>{n0(now.all)} ms of silence.</b>{' '}
        {now.all <= 100
          ? 'Nobody on the phone notices.'
          : now.all < 1000
            ? 'A word is missing on the phone.'
            : 'Callers think that the other side has hung up.'}{' '}
        {alarms
          ? `But the ring also switches ${alarms === 1 ? 'once' : `${alarms} times`} a week for nothing.`
          : 'It never switches for nothing.'}
      </Say>
      <Pick
        label="What happened?"
        options={[
          ['cut', 'The cable was cut'],
          ['frozen', 'A device froze, its light still on'],
        ]}
        value={kind}
        set={fail}
      />
      <Slide
        label="Say hello every"
        value={every}
        min={10}
        max={1000}
        step={10}
        set={ask}
        show={n0(every) + ' ms'}
      />
      <Slide label="Give up after" value={misses} min={2} max={5} set={wait} show={misses + ' missed'} />
      <Row>
        <Toggle on={light} set={watch}>
          Watch the light in the glass
        </Toggle>
        <Toggle on={ready} set={plan}>
          Work out the detour in advance
        </Toggle>
      </Row>
      <Under>
        Worst case of both failures: <b>{n0(worst)} ms</b>
      </Under>
    </>
  )
}
