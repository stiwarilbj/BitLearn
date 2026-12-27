import { useMemo, useState } from 'react'
import {
  Count,
  Do,
  Goal,
  Pick,
  plural,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Bars } from './Rig'
import { Board, Lines, Part, Result, Side, Source } from './Reef'
import type { Sims } from './model'
import * as m from './hurry'

const beats = (n: number) => n.toLocaleString('en-US')
// A sheet of squares seen from above. Deeper means bluer, green ones lie on the desk right now.
function Sheet(p: {
  label: string
  side: number
  deep: number[]
  on?: Set<number>
  seen?: Set<number>
  at?: number
  bad?: boolean
  text?: boolean
}) {
  const w = 256 / p.side,
    spot = (i: number) => [(i % p.side) * w, Math.floor(i / p.side) * w],
    path = (list: number[]) => list.map((i) => `M${spot(i)[0]} ${spot(i)[1]}h${w}v${w}h-${w}z`).join(''),
    most = Math.max(...p.deep, 1),
    levels = Array.from({ length: 6 }, (_, k) =>
      p.deep.flatMap((v, i) => (Math.min(5, Math.floor((v / most) * 6)) === k ? [i] : [])),
    )
  return (
    <svg className="rf-sheet" viewBox="-2 -2 260 260" role="img" aria-label={p.label}>
      {levels.map((l, k) => (
        <path key={k} d={path(l)} className={'deep' + k} />
      ))}
      {p.seen && <path d={path([...p.seen])} className="seen" />}
      {p.on && <path d={path([...p.on])} className="on" />}
      {p.side <= 16 &&
        Array.from({ length: p.side + 1 }, (_, i) => (
          <path key={'g' + i} d={`M${i * w} 0v256M0 ${i * w}h256`} className="grid" />
        ))}
      {p.text &&
        p.deep.map((v, i) => (
          <text key={'t' + i} x={spot(i)[0] + w / 2} y={spot(i)[1] + w / 2 + 4}>
            {v}
          </text>
        ))}
      {p.at !== undefined && (
        <rect
          x={spot(p.at)[0]}
          y={spot(p.at)[1]}
          width={w}
          height={w}
          className={p.bad ? 'now miss' : 'now'}
        />
      )}
    </svg>
  )
}
const spread = (shelves: number[], size: number, from = 0, to = Infinity) =>
  new Set(
    shelves.flatMap((s) =>
      Array.from({ length: size }, (_, i) => s * size + i).filter((i) => i >= from && i < to),
    ),
  )

// ——— Walk along the shelf
export function ShelfwalkSim({ set: _ }: { set: Sims['shelfwalk'] }) {
  const [text, write] = useState(m.walkText),
    [at, go] = useState(0)
  const x = useMemo(() => m.voyage(text, 8), [text]),
    first = useMemo(() => m.voyage(m.walkText, 8) as m.Trip, []),
    ok = typeof x !== 'string',
    list = ok ? x.visits : [],
    done = at >= list.length
  const step = () => {
      go(Math.min(list.length, at + 1))
      return at + 1 < list.length
    },
    [on, turn] = useClock(step, 130)
  const back = () => {
    turn(false)
    go(0)
  }
  const d = m.desk(4, 8)
  list.slice(0, at).forEach((v) => d.ask(v.at))
  const now = list[at - 1],
    trips = list.slice(0, at).filter((v) => v.miss).length
  return (
    <>
      <Goal now={{ trips: ok ? x.trips : 999, seen: ok ? x.seen : 0 }} />
      <Source
        code={text}
        set={(s) => {
          back()
          write(s)
        }}
      />
      {ok ? (
        <>
          <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
          <Part name="The sea. What’s green lies on the desk right now.">
            <Sheet
              label="The sea, eight by eight"
              side={8}
              deep={m.floors[8]}
              on={spread(d.now, 8)}
              at={now?.at}
              bad={now?.miss}
              text
            />
          </Part>
          <Bars
            label="Beats"
            rows={[
              {
                name: 'The first version',
                part: first.beats / 9000,
                say: beats(first.beats),
                hue: 'dim',
              },
              { name: 'Yours', part: x.beats / 9000, say: beats(x.beats), hue: 'good' },
            ]}
          />
          <Stats
            items={[
              ['Squares read', String(at)],
              ['Trips to the shelf', String(trips)],
              ['Trips in all', String(x.trips)],
            ]}
          />
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}</>
        ) : !now ? (
          <>One trip to the shelf takes 100 beats, and it always brings back a whole row of eight.</>
        ) : done ? (
          x.trips <= 8 && x.seen === 64 ? (
            <b>
              All 64 squares with only {x.trips} trips. Each row was used up before the next one came.
            </b>
          ) : (
            <>
              {plural(x.trips, 'trip')} for {plural(x.seen, 'square')}. Can’t we use more of each row?
            </>
          )
        ) : now.miss ? (
          <b>Not on the desk. Off to the shelf, and back with the whole row.</b>
        ) : (
          <>It’s here already. That’s quick.</>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            back()
            write(m.walkText)
          }}
          off={text === m.walkText}
          name="Old text"
        />
      </Row>
    </>
  )
}

// ——— Small tiles
const desks = [4, 8, 16]
export function SmalltilesSim({ set: _ }: { set: Sims['smalltiles'] }) {
  const [tile, cut] = useState<number>(16),
    [room, make] = useState(8),
    [at, go] = useState(0),
    [found, note] = useState<number[]>([]),
    [tried, keep] = useState<Record<string, number>>({})
  const x = useMemo(() => m.turning(tile, room), [tile, room]),
    best = useMemo(() => m.bestTile(room), [room]),
    n = m.turnSide * m.turnSide,
    done = at >= n
  if (x.trips === best && !found.includes(room)) note([...found, room])
  if (tried[`${room} ${tile}`] === undefined) keep({ ...tried, [`${room} ${tile}`]: x.trips })
  const step = () => {
      go(Math.min(n, at + 1))
      return at + 1 < n
    },
    [on, turn] = useClock(step, 45)
  const back = () => {
    turn(false)
    go(0)
  }
  const now = x.steps[at - 1],
    seen = x.steps.slice(0, at)
  return (
    <>
      <Goal now={{ found: found.length }} />
      <Pick
        label="Size of a tile"
        options={m.tileSizes.map((t) => [t, t === 16 ? 'no tiles' : `${t} × ${t}`] as [number, string])}
        value={tile}
        set={(t) => {
          back()
          cut(t)
        }}
      />
      <Pick
        label="Shelves that fit on the desk"
        options={desks.map((d) => [d, `${d}${found.includes(d) ? ' ✓' : ''}`] as [number, string])}
        value={room}
        set={(d) => {
          back()
          make(d)
        }}
      />
      <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
      <Side wide={130}>
        <Part name="Read here, row by row …">
          <Sheet
            label="The old sheet"
            side={16}
            deep={Array(256).fill(0)}
            seen={new Set(seen.map((s) => s.from))}
            on={spread(now?.now ?? [], 4, 0, n)}
            at={now?.from}
          />
        </Part>
        <Part name="… and write there, column by column">
          <Sheet
            label="The new sheet"
            side={16}
            deep={Array(256).fill(0)}
            seen={new Set(seen.map((s) => s.to))}
            on={new Set([...spread(now?.now ?? [], 4, n, 2 * n)].map((i) => i - n))}
            at={now?.to}
          />
        </Part>
      </Side>
      <Bars
        label="Trips to the shelf"
        rows={m.tileSizes.map((t) => {
          const n = tried[`${room} ${t}`]
          return {
            name: t === 16 ? 'no tiles' : `${t} × ${t}`,
            part: (n ?? 0) / 400,
            say: n === undefined ? 'not tried yet' : String(n),
            hue: n === best ? 'good' : t === tile ? 'warm' : 'dim',
          }
        })}
      />
      <Say>
        {x.trips === best ? (
          <b>
            {x.trips} trips. With {room} shelves on the desk, it doesn’t get any better.
          </b>
        ) : tile === 16 ? (
          <>
            {x.trips} trips. When the next row comes, the pieces of the new sheet have been put away long
            ago.
          </>
        ) : (
          <>
            {x.trips} trips.{' '}
            {tile * 2 > room * 2 || tile / 2 > room / 4
              ? 'Such a tile needs more shelves than there’s room for.'
              : 'There’s still room on the desk that you don’t use.'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— Four rounds in one
export function RoundsinoneSim({ set: _ }: { set: Sims['roundsinone'] }) {
  const [by, fold] = useState(1),
    [n, turnTo] = useState(22),
    [rest, keep] = useState(false)
  const x = useMemo(() => m.unrolled(n, by, rest), [n, by, rest]),
    was = useMemo(() => m.unrolled(n, 1, false), [n]),
    always = by === 1 || rest,
    per = x.beats / n
  return (
    <>
      <Goal now={{ always: +always, per, words: x.words }} />
      <Pick
        label="Rounds in one"
        options={[1, 2, 4, 8].map((b) => [b, String(b)] as [number, string])}
        value={by}
        set={fold}
      />
      <Slide label="Numbers in the list" value={n} set={turnTo} min={8} max={40} show={String(n)} />
      <Row>
        <Toggle on={rest} set={keep}>
          A second loop for the rest
        </Toggle>
      </Row>
      <Part name="The loop that comes out of it">
        <Lines label="The loop" list={x.text.map((say, i) => ({ say, key: String(i) }))} />
      </Part>
      <Bars
        label="Beats and room"
        rows={[
          {
            name: 'Beats per number, before',
            part: was.beats / n / 25,
            say: (was.beats / n).toFixed(1),
            hue: 'dim',
          },
          {
            name: 'Beats per number, now',
            part: per / 25,
            say: per.toFixed(1),
            hue: x.right ? 'good' : 'bad',
            limit: 13.5 / 25,
          },
          {
            name: 'Words of code',
            part: x.words / 70,
            say: String(x.words),
            hue: 'cool',
            limit: 40 / 70,
          },
          { name: 'Times it asks “done?”', part: x.asked / 45, say: String(x.asked), hue: 'violet' },
        ]}
      />
      <Say>
        {!x.right ? (
          <b>
            It says {x.said}, and {x.sum} would be right. The last {n % by} numbers were left out.
          </b>
        ) : !always ? (
          <>
            Right, but only because {n} can be divided by {by}. Try one more number.
          </>
        ) : by === 1 ? (
          <>
            For each number, there’s one sum, one step forward, and one question. That’s a lot of asking.
          </>
        ) : x.words > 40 ? (
          <>Fast, and right for every length. But the program has become very long.</>
        ) : (
          <>
            Right for every length, and it asks {x.asked} times instead of {was.asked}.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Four numbers in one go
export function FourlanesSim({ set: _ }: { set: Sims['fourlanes'] }) {
  const [list, put] = useState<m.Order[]>(['load']),
    [wide, make] = useState(4),
    [n, turnTo] = useState(19),
    [at, go] = useState(0)
  const x = useMemo(() => m.lanes(list, n, wide), [list, n, wide]),
    done = at >= x.film.length,
    now = x.film[at - 1],
    times = x.alone / x.beats
  const step = () => {
      go(Math.min(x.film.length, at + 1))
      return at + 1 < x.film.length
    },
    [on, turn] = useClock(step, 420)
  const back = () => {
    turn(false)
    go(0)
  }
  const change = (l: m.Order[]) => {
    back()
    put(l)
  }
  const stored = x.film.slice(0, at).filter((f) => f.say === m.orders.store).length * wide
  return (
    <>
      <Goal now={{ right: +x.right, times: x.right ? times : 0 }} />
      <Pick
        label="Lanes"
        options={[2, 4, 8].map((w) => [w, String(w)] as [number, string])}
        value={wide}
        set={(w) => {
          back()
          make(w)
        }}
      />
      <Slide
        label="Numbers in the list"
        value={n}
        set={(v) => {
          back()
          turnTo(v)
        }}
        min={8}
        max={24}
        show={String(n)}
      />
      <Row>
        {(Object.keys(m.orders) as m.Order[]).map((o) => (
          <Do
            key={o}
            run={() => change([...list, o])}
            off={list.length >= 7}
            label={`Add: ${m.orders[o].replaceAll('=', 'is')}`}
          >
            {m.orders[o]}
          </Do>
        ))}
      </Row>
      <Part name="One round of your loop. Tap a line to take it out.">
        <Lines
          label="One round"
          hot={now ? (at - 1) % list.length : -1}
          list={
            list.length
              ? list.map((o, i) => ({ say: m.orders[o], name: `Remove line ${i + 1}` }))
              : [{ say: 'still empty', still: true }]
          }
          tap={(i) => change(list.filter((_, k) => k !== i))}
        />
      </Part>
      <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
      <Board
        label="The lanes"
        rows={['a', 'b', 'm']}
        cols={Array.from({ length: wide }, (_, i) => String(i + 1))}
        cell={(i, j) => {
          const v = now ? (i === 0 ? now.now.a[j] : i === 1 ? now.now.b[j] : now.now.m[j]) : undefined
          return v === undefined
            ? undefined
            : typeof v === 'boolean'
              ? { say: v ? '✓' : '✗', hue: v ? 'good' : undefined }
              : { say: v, hue: i ? undefined : 'cool' }
        }}
      />
      <Part name="The list, before and after">
        <Board
          label="The list"
          rows={['before', 'after']}
          cols={Array.from({ length: Math.min(n, 8) }, (_, i) => String(i + 1))}
          cell={(i, j) => {
            const v = i ? (j < stored ? x.out[j] : undefined) : x.from[j]
            return v === undefined
              ? undefined
              : { say: v, hue: i ? (v === Math.min(5, x.from[j]) ? 'good' : 'bad') : undefined }
          }}
        />
      </Part>
      <Stats
        items={[
          ['One by one', `${x.alone} beats`],
          ['With lanes', `${x.beats} beats`],
          ['Left over at the end', String(x.left)],
        ]}
      />
      <Say>
        {x.right ? (
          <b>
            Right, and {times.toFixed(1)} times as fast.{' '}
            {x.left
              ? `The last ${plural(x.left, 'number')} had to be done one by one.`
              : 'Nothing was left over.'}
          </b>
        ) : !list.includes('store') ? (
          <>Whatever is above 5 should become 5. All lanes always do the same thing, so there’s no if.</>
        ) : !list.includes('ask') ? (
          <>The result isn’t right yet. Which lanes should get the 5? Somebody has to ask them.</>
        ) : (
          <>The result isn’t right yet. Step through it, and look at the lanes.</>
        )}
      </Say>
    </>
  )
}

// ——— Does round 5 need round 4?
export function DependswebSim({ set: _ }: { set: Sims['dependsweb'] }) {
  const [read, reach] = useState(-1),
    [write, put] = useState(0),
    [wide, make] = useState(4),
    [seen, note] = useState({ edge: false, free: false })
  const x = useMemo(() => m.reaching(write, read, wide), [write, read, wide]),
    edge = m.reaching(write, read, 2).same && !m.reaching(write, read, 4).same,
    free = m.reaching(write, read, 8).same
  if (edge && !seen.edge) note({ ...seen, edge: true })
  if (free && !seen.free) note({ ...seen, free: true })
  const say = (d: number) => (d ? `i ${d < 0 ? '-' : '+'} ${Math.abs(d)}` : 'i')
  const gap = 36
  return (
    <>
      <Goal now={{ edge: +seen.edge, free: +seen.free }} />
      <Part name="In each round">
        <Lines label="The loop" list={[{ say: `list[${say(write)}] = list[${say(read)}] + 1` }]} />
      </Part>
      <Count label="writes" value={write} set={put} min={-2} max={2} />
      <Count label="reads" value={read} set={reach} min={-4} max={2} />
      <Pick
        label="Rounds at the same time"
        options={[1, 2, 4, 8].map((w) => [w, String(w)] as [number, string])}
        value={wide}
        set={make}
      />
      <Part name="Who needs whose result?">
        <svg
          className="rf-web"
          viewBox="0 0 300 96"
          role="img"
          aria-label={`${plural(x.needs.length, 'arrow')} between the rounds`}
        >
          {Array.from({ length: 8 / wide }, (_, g) => (
            <rect
              key={g}
              x={6 + g * wide * gap}
              y={58}
              width={wide * gap - 4}
              height={34}
              rx={9}
              className="group"
            />
          ))}
          {x.needs.map(([a, b], i) => {
            const together = Math.floor(a / wide) === Math.floor(b / wide),
              xa = 22 + a * gap,
              xb = 22 + b * gap,
              top = 62 - Math.min(52, 16 + (b - a) * 12)
            return (
              <g key={i} className={together ? 'bad' : ''}>
                <path d={`M${xa} 62C${xa} ${top - 6} ${xb} ${top - 6} ${xb} 57`} />
                <path className="tip" d={`M${xb} 63l-4.5 -8h9z`} />
              </g>
            )
          })}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <circle cx={22 + i * gap} cy={75} r={11} />
              <text x={22 + i * gap} y={79}>
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
      </Part>
      <Board
        label="The list afterwards"
        rows={['one by one', 'in groups']}
        cols={Array.from({ length: 8 }, (_, i) => String(i + 1))}
        cell={(i, j) => {
          const a = x.one[4 + write + j],
            b = x.many[4 + write + j]
          return { say: i ? b : a, hue: a === b ? 'good' : 'bad' }
        }}
      />
      <Say>
        {!x.same ? (
          <b>
            Wrong! Some rounds needed a result that was only made at the same moment. Those are the red
            arrows.
          </b>
        ) : !x.needs.length ? (
          <b>No round waits for an earlier one. You can do as many at once as you like.</b>
        ) : wide === 1 ? (
          <>One after the other is always right. It’s just slow.</>
        ) : (
          <>
            Right. Each result is read {plural(x.far, 'round')} later, and by then, its group has been
            finished.
          </>
        )}
      </Say>
    </>
  )
}

// ——— A map of the sea floor
export function SeafloorSim({ set: _ }: { set: Sims['seafloor'] }) {
  const [text, write] = useState(m.floorText)
  const x = useMemo(() => m.voyage(text, 64), [text]),
    first = useMemo(() => m.voyage(m.floorText, 64) as m.Trip, []),
    ok = typeof x !== 'string',
    said = ok ? JSON.stringify(x.did) : '',
    right = said === JSON.stringify(first.did) && ok && x.seen === x.all
  return (
    <>
      <Goal now={{ right: +right, beats: ok ? x.beats : 1e9 }} />
      <Source code={text} set={write} />
      {ok ? (
        <>
          <Side wide={190}>
            <Part name="The first 200 squares that you read">
              <Sheet
                label="The sea floor"
                side={64}
                deep={m.floors[64]}
                seen={new Set(x.visits.slice(0, 200).map((v) => v.at))}
              />
            </Part>
            <div>
              <Bars
                label="Beats"
                rows={[
                  { name: 'At first', part: 1, say: beats(first.beats), hue: 'dim' },
                  {
                    name: 'Now',
                    part: x.beats / first.beats,
                    say: beats(x.beats),
                    hue: right ? 'good' : 'bad',
                    limit: 180000 / first.beats,
                  },
                  {
                    name: 'of which: trips to the shelf',
                    part: (x.trips * m.trip) / first.beats,
                    say: beats(x.trips * m.trip),
                    hue: 'violet',
                  },
                ]}
              />
              <Result did={x.did} name="Twice the deepest point" />
            </div>
          </Side>
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}</>
        ) : !right ? (
          <b>
            {x.seen < x.all
              ? `Only ${beats(x.seen)} of the 4,096 squares were read.`
              : 'That’s another result than before.'}{' '}
            Faster doesn’t count if it’s wrong.
          </b>
        ) : x.beats <= 180000 ? (
          <b>
            {(first.beats / x.beats).toFixed(1)} times as fast, with the same result. The fog can come.
          </b>
        ) : x.trips > 1000 ? (
          <>The yellow squares show it: you walk across the shelves, and each step is a trip.</>
        ) : x.beats < first.beats ? (
          <>
            Better! Now look at the loop itself. What does it do 4,096 times that would be enough once?
          </>
        ) : (
          <>The machine goes through 4,096 squares here. Every single beat in the loop counts.</>
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.floorText)} off={text === m.floorText} name="Old text" />
      </Row>
    </>
  )
}
