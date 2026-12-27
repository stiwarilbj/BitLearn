import { useMemo, useState } from 'react'
import { css } from '../run/gpu/pictures'
import { Shifts } from '../read/Strings'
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
  Transport,
  useClock,
} from './kit'
import { Bars, Plot } from './Rig'
import * as m from './tables'
import type { Sims } from './model'
import './mosaic.css'

// Matrices, Everywhere
const count = (n: number) => Math.round(n).toLocaleString('en-US')
const percent = (n: number) => `${Math.round(n * 100)}%`
const BLUE = '#3f7de8',
  CORAL = '#ff7f5c'

export function TablefishSim({ set: _ }: { set: Sims['tablefish'] }) {
  const [t, put] = useState<m.Four>([1, 0, 0, 1]),
    [pick, look] = useState(170)
  const fish = useMemo(m.fish, []),
    s = fish[pick],
    [x, y] = m.moved(t, s.x, s.y),
    n = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1)).replace('-', '−'),
    names = ['across, from across', 'across, from down', 'down, from across', 'down, from down']
  return (
    <>
      <Goal now={{ off: m.apart(t, [-1, 0, 0, 1]) }} />
      <div className="mo-four">
        {t.map((v, i) => (
          <Slide
            key={i}
            label={`New ${names[i]}`}
            value={v}
            set={(w) => put(t.map((o, k) => (k === i ? w : o)) as m.Four)}
            min={-1.5}
            max={1.5}
            step={0.1}
            show={n(v)}
          />
        ))}
      </div>
      <Stage h={250} label="A fish made of 360 stones, moved by four numbers. Tap a stone">
        <line x1={200} x2={200} y1={0} y2={250} stroke="var(--line)" />
        <line x1={0} x2={400} y1={125} y2={125} stroke="var(--line)" />
        {fish.map((f, i) => {
          const [a, b] = m.moved(t, f.x, f.y)
          return (
            <rect
              key={i}
              x={200 + a * 10.5 - 4.7}
              y={125 + b * 10.5 - 4.7}
              width={9.4}
              height={9.4}
              rx={1.5}
              fill={css(f.c)}
              stroke={i === pick ? '#15171b' : 'none'}
              strokeWidth={3}
              onClick={() => look(i)}
            />
          )
        })}
      </Stage>
      <div className="mo-sum" role="status">
        <p>
          across: <b>{n(t[0])}</b> × {n(s.x)} + <b>{n(t[1])}</b> × {n(s.y)} = <em>{n(x)}</em>
        </p>
        <p>
          down: <b>{n(t[2])}</b> × {n(s.x)} + <b>{n(t[3])}</b> × {n(s.y)} = <em>{n(y)}</em>
        </p>
      </div>
      <Row>
        <Reset run={() => put([1, 0, 0, 1])} />
      </Row>
      <Say>
        The two lines are the sums for the stone with the black edge. All the others use the same four
        numbers. So it’s 360 times the same little job.
      </Say>
    </>
  )
}

const shelves = [12, 27, 48, 108]
const cuts = [1, 2, 3, 4, 6, 12]
export function TiledSim({ set: _ }: { set: Sims['tiled'] }) {
  const [cut, tile] = useState(0),
    [room, build] = useState(2)
  const b = cuts[cut],
    shelf = shelves[room],
    t = m.tiles(b, shelf),
    table = (x0: number, hue: string, name: string, hot: (r: number, c: number) => boolean) => (
      <g transform={`translate(${x0} 14)`}>
        {range(144).map((i) => {
          const r = Math.floor(i / 12),
            c = i % 12
          return (
            <rect
              key={i}
              x={c * 9.4 + Math.floor(c / b) * 1.4}
              y={r * 9.4 + Math.floor(r / b) * 1.4}
              width={8.4}
              height={8.4}
              rx={1}
              fill={hot(r, c) ? hue : 'color-mix(in srgb, var(--ink) 12%, transparent)'}
            />
          )
        })}
        <text x={60} y={146} textAnchor="middle" className="mo-tag">
          {name}
        </text>
      </g>
    )
  return (
    <>
      <Goal now={{ fetch: t.fetch, shelf }} />
      <Slide label="Side of a tile" value={cut} set={tile} max={5} show={`${b}`} />
      <Slide label="Room on the shelf" value={room} set={build} max={3} show={`${shelf} numbers`} />
      <Stage h={166} label={`Two tables cut into tiles of ${b} by ${b}`}>
        {table(2, BLUE, 'Left', (r, c) => r < b && c < b)}
        {table(140, '#2f9e5b', 'Right', (r, c) => r < b && c < b)}
        {table(278, CORAL, 'Result', (r, c) => r < b && c < b)}
      </Stage>
      <Bars
        label="Numbers"
        rows={[
          {
            name: 'Needed on the shelf',
            part: t.need / 432,
            limit: shelf / 432,
            say: count(t.need),
            hue: t.fits ? 'good' : 'bad',
          },
          { name: 'Fetched from the warehouse', part: t.fetch / 3600, say: count(t.fetch), hue: 'warm' },
          { name: 'Sums to do', part: t.sums / 3600, say: count(t.sums), hue: 'dim' },
        ]}
      />
      <Say>
        {!t.fits
          ? `Three tiles of ${b} by ${b} are ${t.need} numbers, and there’s only room for ${shelf}. So everything has to be fetched again and again.`
          : b === 1
            ? 'Without tiles, every single sum fetches its two numbers from the warehouse.'
            : `Each number is fetched once per pair of tiles and then used ${b} times on the shelf. The sums are the same as before.`}
      </Say>
    </>
  )
}

export function PulseSim({ set: _ }: { set: Sims['pulse'] }) {
  const [n, size] = useState(3),
    [t, go] = useState(0)
  const now = m.beat(n, t),
    done = t >= now.beats,
    tick = () => {
      go(Math.min(now.beats, t + 1))
      return t + 1 < now.beats
    },
    [on, play] = useClock(tick, 700),
    s = 52,
    x0 = 200 - (n * s) / 2 + 22,
    y0 = 56
  return (
    <>
      <Goal now={{ done: done ? 1 : 0, size: n }} />
      <Slide
        label="Machines per side"
        value={n}
        set={(v) => {
          play(false)
          size(v)
          go(0)
        }}
        min={2}
        max={4}
      />
      <Stage h={y0 + n * s + 12} label={`${n * n} small machines, ${now.busy} of them busy`}>
        {/* Numbers that are still waiting outside */}
        {range(n).flatMap((r) =>
          range(n).map((k) => {
            const at = t - 1 - r - k
            return at < 0 ? (
              <text
                key={`a${r}${k}`}
                x={x0 - 14 + at * 24 + 10}
                y={y0 + r * s + 31}
                textAnchor="middle"
                className="mo-wait"
                fill={BLUE}
                opacity={at < -4 ? 0 : 1}
              >
                {m.left[r][k]}
              </text>
            ) : null
          }),
        )}
        {range(n).flatMap((c) =>
          range(n).map((k) => {
            const at = t - 1 - c - k
            return at < 0 ? (
              <text
                key={`b${c}${k}`}
                x={x0 + c * s + 25}
                y={y0 + 8 + at * 17}
                textAnchor="middle"
                className="mo-wait"
                fill="#2f9e5b"
                opacity={at < -3 ? 0 : 1}
              >
                {m.above[k][c]}
              </text>
            ) : null
          }),
        )}
        {now.cells.map((row, r) =>
          row.map((cell, c) => (
            <g key={`${r}${c}`} transform={`translate(${x0 + c * s} ${y0 + r * s})`}>
              <rect
                width={s - 5}
                height={s - 5}
                rx={7}
                fill={cell.a !== undefined ? '#ffcf4a' : 'var(--bg)'}
                stroke="var(--ink)"
                strokeWidth={1.6}
              />
              <text
                x={23}
                y={31}
                textAnchor="middle"
                className={cell.a !== undefined ? 'mo-ink big' : 'mo-tag big'}
              >
                {cell.sum}
              </text>
              {cell.a !== undefined && (
                <text x={23} y={12} textAnchor="middle" className="mo-ink tiny">
                  {`${cell.a} × ${cell.b}`}
                </text>
              )}
            </g>
          )),
        )}
      </Stage>
      <Transport
        on={on}
        turn={play}
        step={tick}
        done={done}
        fresh={!t}
        reset={() => {
          play(false)
          go(0)
        }}
      />
      <Stats
        items={[
          ['Beat', `${t} of ${now.beats}`],
          ['Machines at work', `${now.busy} of ${n * n}`],
          ['Sums in all', n ** 3],
        ]}
      />
      <Say>
        {done
          ? `${n ** 3} sums in ${now.beats} beats, and each number was fetched only once. In a chain of tables, the next one would already be coming in behind it.`
          : t
            ? 'Each machine multiplies what comes in from the left and from above, adds it to its own total, and passes both numbers on.'
            : 'The blue numbers wait on the left, the green ones above. In every beat, all of them move by one.'}
      </Say>
    </>
  )
}

export function LayerlistsSim({ set: _ }: { set: Sims['layerlists'] }) {
  const [on, draw] = useState<boolean[]>(Array(25).fill(false)),
    [seen, note] = useState<m.Shape[]>([])
  const s = m.scores(on),
    clear = s.lead >= 3,
    all = clear && !seen.includes(s.first) ? [...seen, s.first] : seen,
    keys = Object.keys(m.shapes) as m.Shape[]
  return (
    <>
      <Goal now={{ shapes: all.length }} />
      <Stage
        w={400}
        h={150}
        label="A drawing with 5 by 5 fields, and the three lists it’s compared with"
        columns={5}
      >
        {on.map((f, i) => (
          <Hit
            key={i}
            cell={i}
            label={`Row ${Math.floor(i / 5) + 1}, column ${(i % 5) + 1}`}
            on={f}
            run={() => {
              note(all)
              draw(on.map((v, k) => (k === i ? !v : v)))
            }}
          >
            <rect
              x={2 + (i % 5) * 27}
              y={6 + Math.floor(i / 5) * 27}
              width={25}
              height={25}
              rx={3}
              fill={f ? CORAL : 'color-mix(in srgb, var(--ink) 9%, transparent)'}
            />
          </Hit>
        ))}
        {keys.map((k, n) => (
          <g key={k} transform={`translate(${166 + n * 80} 26)`}>
            {m.weights[k].map((w, i) => (
              <rect
                key={i}
                x={(i % 5) * 14}
                y={Math.floor(i / 5) * 14}
                width={13}
                height={13}
                rx={2}
                fill={w > 0 ? BLUE : '#f7b6dc'}
                opacity={on[i] ? 1 : 0.35}
              />
            ))}
            <text x={34} y={92} textAnchor="middle" className="mo-tag">
              {m.shapeNames[k]}
            </text>
          </g>
        ))}
      </Stage>
      <Bars
        label="One sum per list"
        rows={keys.map((k) => ({
          name: m.shapeNames[k],
          part: Math.max(0, s.list[k]) / 12,
          say: String(s.list[k]).replace('-', '−'),
          hue: k === s.first && s.lead > 0 ? 'good' : 'dim',
        }))}
      />
      <Row>
        {keys.map((k) => (
          <Do
            key={k}
            run={() => {
              note(all)
              draw([...m.shapes[k].join('')].map((c) => c === '#'))
            }}
          >
            Draw a {m.shapeNames[k].toLowerCase()}
          </Do>
        ))}
        <Reset
          run={() => {
            note(all)
            draw(Array(25).fill(false))
          }}
          name="Empty"
        />
      </Row>
      <Say>
        {s.lead > 0
          ? `Looks like a ${m.shapeNames[s.first].toLowerCase()}, ${s.lead} points ahead. Blue fields count +1 and pink ones −0.5, but only where you’ve drawn something.`
          : 'Tap the fields and draw something. Each of the three lists then gets one sum: your drawing times its 25 numbers.'}
      </Say>
    </>
  )
}

export function ModelfitsSim({ set: _ }: { set: Sims['modelfits'] }) {
  const [p, set] = useState<m.Plan>({
      billions: 7,
      bits: 16,
      train: false,
      addon: false,
      again: false,
      words: 8000,
    }),
    [hall, take] = useState<m.Hall>('hall')
  const r = m.memory(p, hall),
    hues = ['cool', 'warm', 'bad', 'violet'] as const
  return (
    <>
      <Goal now={{ fits: r.fits ? 1 : 0, billions: p.train ? p.billions : 0, room: r.room }} />
      <Pick
        label="The card"
        value={hall}
        set={take}
        options={[
          ['gaming', 'RTX 4090, 24 GB'],
          ['hall', 'H100, 80 GB'],
          ['large', 'MI300X, 192 GB'],
        ]}
      />
      <Pick
        label="What you want to do"
        value={p.train ? 'train' : 'ask'}
        set={(v) => set({ ...p, train: v === 'train' })}
        options={[
          ['ask', 'Ask it something'],
          ['train', 'Train it'],
        ]}
      />
      <Slide
        label="Weights"
        value={p.billions}
        set={(billions) => set({ ...p, billions })}
        min={1}
        max={70}
        show={`${p.billions} billion`}
      />
      <Slide
        label="Words at the same time"
        value={p.words}
        set={(words) => set({ ...p, words })}
        min={1000}
        max={64000}
        step={1000}
        show={count(p.words)}
      />
      <Pick
        label="Bits for each weight"
        value={p.bits}
        set={(bits) => set({ ...p, bits })}
        options={[
          [32, '32'],
          [16, '16'],
          [8, '8'],
          [4, '4'],
        ]}
      />
      {p.train && (
        <Row>
          <Toggle on={p.addon} set={(addon) => set({ ...p, addon })}>
            Only train a small add-on
          </Toggle>
          <Toggle on={p.again} set={(again) => set({ ...p, again })}>
            Work some of it out again
          </Toggle>
        </Row>
      )}
      <Bars
        label="Memory"
        rows={[
          ...r.rows.map((x, i) => ({
            name: x.name,
            part: x.gb / Math.max(r.total, r.room),
            say: `${x.gb < 1 ? x.gb.toFixed(1) : count(x.gb)} GB`,
            hue: hues[i],
          })),
          {
            name: 'All together',
            part: r.total / Math.max(r.total, r.room),
            limit: r.room / Math.max(r.total, r.room),
            say: `${count(r.total)} of ${r.room} GB`,
            hue: r.fits ? 'good' : 'bad',
          },
        ]}
      />
      <Say>
        {r.fits
          ? p.train
            ? 'It fits. For training, the weights themselves are only a small part.'
            : 'It fits, with room for the conversation. The longer that gets, the more it takes.'
          : p.train
            ? 'It doesn’t fit. Look at which bar is the longest and what could shrink it.'
            : 'It doesn’t fit. Fewer bits per weight are the easiest way out if you only want answers.'}
      </Say>
    </>
  )
}

export function SmallstepsSim({ set: _ }: { set: Sims['smallsteps'] }) {
  const [copy, keep] = useState(false),
    [log, up] = useState(0)
  const r = m.learn(copy, 2 ** log),
    part = (v: number) => (v - 0.995) * 1000
  return (
    <>
      <Goal now={{ off: r.off * 100 }} />
      <Row>
        <Toggle on={copy} set={keep}>
          Keep an exact copy of the weight in 32 bits
        </Toggle>
      </Row>
      <Slide label="Multiply all slopes by" value={log} set={up} max={18} show={count(2 ** log)} />
      <Plot
        label="The weight over 400 steps"
        rows={[
          {
            name: 'weight',
            at: r.path.filter((_, i) => i % 4 === 0).map(part),
            hue: r.off < 0.05 ? 'good' : 'bad',
          },
        ]}
        limit={{ at: part(1.05), say: 'where it should go' }}
        top={62}
        from="step 0"
        to="400"
        bare
      />
      <Stats
        items={[
          ['The weight', r.weight.toFixed(4)],
          ['It should be', '1.0500'],
          ['Slopes that became 0', percent(r.lost)],
          ['Steps left out', percent(r.burst)],
        ]}
      />
      <Say>
        {r.burst > 0.5
          ? 'Now the largest slopes in the model are beyond 65,504 and turn into infinity. Such steps have to be left out, so nothing is learned.'
          : r.lost > 0.5
            ? 'The slopes are so tiny that they turn into 0 in 16 bits. Multiply them by something before you store them.'
            : !copy
              ? 'The slopes arrive now. But next to 1, the smallest step with 16 bits is about 0.001, and these steps are smaller. The weight doesn’t move.'
              : r.off < 0.05
                ? 'It works. The tiny steps add up in the exact copy, and everything else runs with half the digits.'
                : 'Nearly. Some of the slopes near the end are still too small.'}
      </Say>
    </>
  )
}

export function FillbusSim({ set: _ }: { set: Sims['fillbus'] }) {
  const [seats, build] = useState(0),
    [wait, hold] = useState(10),
    [rate, come] = useState(800)
  const n = 2 ** seats,
    b = m.bus(n, wait, rate),
    late = Number.isFinite(b.slowest)
  return (
    <>
      <Goal now={{ slowest: late ? b.slowest : 9999, rate }} />
      <Slide label="Seats on the bus" value={seats} set={build} max={7} show={`${n}`} />
      <Slide
        label="Leave after at most"
        value={wait}
        set={hold}
        max={100}
        step={5}
        show={`${wait} ms`}
      />
      <Slide
        label="Questions per second"
        value={rate}
        set={come}
        min={100}
        max={2000}
        step={100}
        show={count(rate)}
      />
      <div className="mo-bus" role="img" aria-label={`${b.aboard} of ${n} seats are taken`}>
        {range(n).map((i) => (
          <i key={i} style={i < b.aboard ? { background: paint(i % 8) } : {}} />
        ))}
      </div>
      <Shifts
        rows={[
          {
            name: 'First',
            bars: [
              { from: 0, to: b.leaves, say: b.leaves > 14 ? 'waits' : '', kind: 'wait' },
              { from: b.leaves, to: b.leaves + b.ride, say: 'ride', kind: 'hot' },
            ].filter((x) => x.to > x.from) as never,
          },
          { name: 'Last', bars: [{ from: b.leaves, to: b.leaves + b.ride, say: 'ride', kind: 'hot' }] },
        ]}
        unit="ms"
        end={190}
        label={`The bus leaves after ${count(b.leaves)} ms, and the ride takes ${count(b.ride)}`}
      />
      <Stats
        items={[
          ['The card could do', `${count(b.most)} per second`],
          ['Slowest answer', late ? `${count(b.slowest)} ms` : 'the line keeps growing'],
        ]}
      />
      <Say>
        {!b.keeps
          ? `With ${plural(b.aboard, 'passenger')} per ride, the bus carries ${count(b.most)} per second, but ${count(rate)} are coming. The line at the stop grows without end.`
          : b.slowest > 100
            ? 'It keeps up now. But the first passenger sits there for a long time until the bus leaves.'
            : 'It keeps up, and nobody waits for long. A few more passengers hardly make the ride longer.'}
      </Say>
    </>
  )
}

export function ChathallSim({ set: _ }: { set: Sims['chathall'] }) {
  const [flow, let1] = useState(false),
    [pages, cut] = useState(false),
    [cards, buy] = useState(1)
  const c = m.chats(flow, pages, cards),
    row = 11,
    W = 340 / Math.max(c.end, 40)
  return (
    <>
      <Goal now={{ wait: c.wait, cards }} />
      <Row>
        <Toggle on={flow} set={let1}>
          A free seat goes to the next one at once
        </Toggle>
        <Toggle on={pages} set={cut}>
          Hand out memory page by page
        </Toggle>
      </Row>
      <Slide label="Cards" value={cards} set={buy} min={1} max={4} />
      <Stage h={c.slots * row + 26} label={`${c.slots} answers at the same time, 24 questions in all`}>
        {c.rows.map((bars, r) =>
          bars.map((b, i) => (
            <rect
              key={`${r}-${i}`}
              x={46 + b.from * W}
              y={r * row + 2}
              width={Math.max(1, (b.to - b.from) * W - 1)}
              height={row - 2}
              rx={2}
              fill={b.idle ? 'color-mix(in srgb, var(--ink) 14%, transparent)' : paint(b.who % 8)}
            />
          )),
        )}
        {[0, 20, 40, 60, 80]
          .filter((s) => s * W < 345)
          .map((s) => (
            <text key={s} x={46 + s * W} y={c.slots * row + 18} textAnchor="middle" className="mo-tag">
              {`${s} s`}
            </text>
          ))}
        <text x={2} y={12} className="mo-tag">
          Seats
        </text>
      </Stage>
      <Stats
        items={[
          ['Seats', c.slots],
          ['Longest wait for the first word', `${c.wait.toFixed(1)} s`],
          ['Seats that are writing', percent(c.busy)],
          ['All answered after', `${count(c.end)} s`],
        ]}
      />
      <Say>
        {!flow
          ? 'Gray: this answer is finished, but the seat stays taken until the longest one in the group is done.'
          : !pages
            ? 'No more gray. But everybody still gets memory for the longest answer that’s possible, so there are few seats.'
            : 'More seats on the same card, because each answer only takes the pages that it really needs.'}
      </Say>
    </>
  )
}
