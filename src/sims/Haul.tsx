import { useMemo, useState } from 'react'
import { css, lay } from '../run/gpu/pictures'
import { Trolley } from '../read/Stones.tsx'
import {
  Goal,
  Pick,
  plural,
  range,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Bars, flip, Picks } from './Rig'
import { Part, Side } from './Reef'
import * as m from './haul'
import type { Sims } from './model'
import './mosaic.css'

// The Long Way to the Warehouse
const count = (n: number) => Math.round(n).toLocaleString('en-US')
const percent = (n: number) => `${Math.round(n * 100)}%`
const BLUE = '#3f7de8',
  CORAL = '#ff7f5c',
  SUN = '#ffcf4a',
  LEAF = '#4cc38a'

export function PlaceitSim({ set: _ }: { set: Sims['placeit'] }) {
  const [where, put] = useState<Record<string, m.Place>>({
    sum: 'yard',
    weights: 'yard',
    tile: 'yard',
    wall: 'yard',
  })
  const s = m.stock(where),
    bad = s.rows.find((r) => !r.fits)
  return (
    <>
      <Goal now={{ fits: s.fits ? 1 : 0, beats: s.beats }} />
      {m.goods.map((g) => (
        <Pick
          key={g.key}
          label={`${g.name}, ${g.size}, used ${plural(g.uses, 'time')}`}
          value={where[g.key]}
          set={(p) => put({ ...where, [g.key]: p })}
          options={[
            ['pocket', 'In the pocket'],
            ['shelf', 'On the shelf'],
            ['yard', 'In the warehouse'],
          ]}
        />
      ))}
      <Bars
        label="Beats for each of the four"
        rows={s.rows.map((r) => ({
          name: r.name,
          part: r.fits ? Math.sqrt(r.beats / 100000) : 1,
          say: r.fits ? `${count(r.beats)} beats` : 'doesn’t fit',
          hue: !r.fits ? 'bad' : r.beats > 5000 ? 'warm' : 'good',
        }))}
      />
      <Stats
        items={[
          ['Beats in all', s.fits ? count(s.beats) : '–'],
          ['One look at', '1, 30 or 500 beats'],
        ]}
      />
      <Say>
        {bad
          ? `${bad.name} needs ${bad.size}. ${bad.place === 'pocket' ? 'A person’s pockets hold a few hundred bytes.' : 'This shelf holds 32 KB.'}`
          : s.beats > 100000
            ? 'Everything lies in the warehouse, so every look at the running total is a walk across the yard.'
            : s.beats > 4000
              ? 'Better. Which of the bars is still the longest?'
              : 'What you use often lies close to you. Only the wall itself stays outside, and you go there once.'}
      </Say>
    </>
  )
}

export function TrolleysSim({ set: _ }: { set: Sims['trolleys'] }) {
  const [way, go] = useState<m.Way>('step'),
    [step, far] = useState(4),
    [first, from] = useState(12)
  const stones = m.picked(way, step, first),
    t = m.trips(stones)
  return (
    <>
      <Goal now={{ used: Math.round(t.used * 100), trips: t.lines.length }} />
      <Pick
        label="Which stone does each of the 32 take?"
        value={way}
        set={go}
        options={[
          ['step', 'In steps'],
          ['mixed', 'All mixed up'],
          ['same', 'Everybody the same one'],
        ]}
      />
      <Slide label="Size of a step" value={step} set={far} min={1} max={16} off={way !== 'step'} />
      <Slide label="First stone" value={first} set={from} max={31} />
      <div
        className="mo-fleet"
        role="group"
        aria-label={`${plural(t.lines.length, 'trolley')} on the way`}
      >
        {t.lines.map((l) => (
          <span key={l}>
            <small>{l * 32}</small>
            <Trolley
              on={t.own.filter((s) => Math.floor(s / 32) === l).map((s) => s % 32)}
              name={`Trolley ${l}`}
            />
          </span>
        ))}
      </div>
      <Stats
        items={[
          ['Trolleys', t.lines.length],
          ['Trays that are filled', t.trays],
          ['Stones that somebody wanted', percent(t.used)],
        ]}
      />
      <Say>
        {way === 'same'
          ? 'One tray for everybody. It’s one single trip, although only one of its eight stones is needed.'
          : way === 'mixed'
            ? 'Nearly everybody needs a tray of their own, and seven of its eight stones ride along for nothing.'
            : step === 1
              ? first % 32
                ? first % 8
                  ? `The row starts in the middle of a tray, so one more has to come.`
                  : 'The trays are full, but the row reaches over two trolleys.'
                : 'One trolley, four full trays, and nothing on it that nobody wants.'
              : `With steps of ${step}, ${step >= 8 ? 'every person needs a tray of their own' : `only ${Math.round(8 / step)} of 8 stones in a tray are needed`}.`}
      </Say>
    </>
  )
}

const hues = ['#3f7de8', '#7fb2ff', '#cbb5ff', '#e2583c', '#4cc38a', '#2450a8', '#ffcf4a', '#ff9dc4']
export function BoxupSim({ set: _ }: { set: Sims['boxup'] }) {
  const [pack, put] = useState<m.Pack>('stone'),
    [needs, want] = useState<number[]>([3])
  const p = m.packed(pack, needs),
    at = new Map<number, number>()
  for (let i = 0; i < 32; i++) for (let f = 0; f < 8; f++) at.set(m.spot(pack, i, f), f)
  const s = 400 / 32,
    good = (needs: number[]) => m.packed(pack, needs).used >= 0.9
  return (
    <>
      <Goal now={{ one: good([3]) ? 1 : 0, all: good(range(8)) ? 1 : 0, facts: needs.length }} />
      <Pick
        label="How the warehouse packs"
        value={pack}
        set={put}
        options={[
          ['stone', 'One box per stone'],
          ['fact', 'One box per fact'],
        ]}
      />
      <div className="mo-chips">
        <Picks
          label="What the crew needs to know"
          items={m.facts.map((f, i) => ({ key: String(i), name: f }))}
          on={needs.map(String)}
          flip={(k) => want(flip(needs, +k).sort())}
        />
      </div>
      <Stage
        h={8 * s + 2}
        label={`256 places in the warehouse. ${p.trays.size} of 32 trays are fetched, and ${percent(p.used || 0)} of what’s on them is needed`}
      >
        {range(256).map((i) => {
          const f = at.get(i)!,
            tray = p.trays.has(Math.floor(i / 8)),
            on = needs.includes(f)
          return (
            <rect
              key={i}
              x={(i % 32) * s + 0.8}
              y={Math.floor(i / 32) * s + 1.8}
              width={s - 1.6}
              height={s - 1.6}
              rx="2"
              fill={hues[f]}
              opacity={on ? 1 : tray ? 0.32 : 0.1}
            />
          )
        })}
        {[...p.trays].map((t) => (
          <rect
            key={t}
            x={(t % 4) * 8 * s + 0.8}
            y={Math.floor(t / 4) * s + 1}
            width={8 * s - 1.6}
            height={s}
            rx="2.5"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.3"
          />
        ))}
      </Stage>
      <Stats
        items={[
          ['Trays fetched', p.trays.size],
          ['Needed', needs.length ? percent(p.used) : '–'],
        ]}
      />
      <Say>
        {!needs.length
          ? 'Nobody wants to know anything, so nothing is fetched.'
          : p.used > 0.99
            ? pack === 'stone'
              ? 'If you need everything about a stone, a box per stone is fine as well.'
              : 'Every fact that you ask for lies in a tray with 7 others of its kind.'
            : `${plural(8 - needs.length, 'fact')} per stone ${needs.length === 7 ? 'comes' : 'come'} along, and nobody asked for ${needs.length === 7 ? 'it' : 'them'}.`}
      </Say>
    </>
  )
}

const people = ['#3f7de8', '#ff7f5c', '#4cc38a', '#ffcf4a']
export function RowcolumnSim({ set: _ }: { set: Sims['rowcolumn'] }) {
  const [who, ask] = useState<'one' | 'crew'>('one'),
    [plan, choose] = useState<Record<'one' | 'crew', 'rows' | 'columns'>>({
      one: 'columns',
      crew: 'rows',
    }),
    [t, move] = useState(0)
  const w = useMemo(() => m.walk(who, plan[who]), [who, plan]),
    end = w.order.length,
    pace = who === 'one' ? 8 : 1,
    s = 400 / 32,
    seen = new Map(
      w.order.slice(0, t).flatMap((l, k) => l.map((i, p) => [i, who === 'one' ? k : p] as const)),
    )
  const next = () => {
    move((n) => Math.min(end, n + pace))
    return t + pace < end
  }
  const [on, turn] = useClock(next, who === 'one' ? 90 : 420)
  const restart = () => {
    turn(false)
    move(0)
  }
  const last = new Set(t ? w.order.slice(Math.max(0, t - pace), t).flat() : [])
  return (
    <>
      <Goal
        now={{
          one: plan.one === 'rows' ? 1 : 0,
          crew: plan.crew === 'columns' ? 1 : 0,
        }}
      />
      <Pick
        label="Who does the work?"
        value={who}
        set={(v) => {
          ask(v)
          restart()
        }}
        options={[
          ['one', 'One quick person'],
          ['crew', 'A crew of 32'],
        ]}
      />
      <Pick
        label={who === 'one' ? 'Which way does this person go?' : 'Which way does each of them go?'}
        value={plan[who]}
        set={(v) => {
          choose({ ...plan, [who]: v })
          restart()
        }}
        options={[
          ['rows', 'Along the row'],
          ['columns', 'Down the column'],
        ]}
      />
      <Stage h={8 * s} label={`${seen.size} of 256 stones are done`}>
        {range(256).map((i) => (
          <rect
            key={i}
            x={(i % 32) * s + 0.7}
            y={Math.floor(i / 32) * s + 0.7}
            width={s - 1.4}
            height={s - 1.4}
            rx="2"
            fill={
              seen.has(i)
                ? who === 'one'
                  ? BLUE
                  : people[seen.get(i)! % 4]
                : 'color-mix(in srgb, var(--ink) 12%, transparent)'
            }
            opacity={seen.has(i) && !last.has(i) ? 0.45 : 1}
          />
        ))}
      </Stage>
      <Transport on={on} turn={turn} step={next} reset={restart} done={t >= end} fresh={!t} />
      <Stats
        items={[
          ['Stones needed so far', seen.size],
          ['Stones brought so far', count(t ? w.counts[t - 1] : 0)],
          ['For the whole wall', count(w.fetched)],
        ]}
      />
      <Say>
        {who === 'one'
          ? plan.one === 'rows'
            ? 'A box of 16 stones comes, and the next 15 are already there.'
            : 'For every stone, a new box of 16 comes. When this person needs the next one from it, it’s long gone.'
          : plan.crew === 'columns'
            ? 'At every call, the 32 people stand side by side and take one full trolley.'
            : 'Everybody follows their own row, as you’d do it alone. But now 32 people want 32 different trays.'}
      </Say>
    </>
  )
}

export function ShelfonceSim({ set: _ }: { set: Sims['shelfonce'] }) {
  const [tile, cut] = useState(4),
    [reach, look] = useState(3),
    [shelf, use] = useState(false)
  const t = m.shelfTile(tile, reach),
    wide = 40,
    s = 400 / wide,
    from = (wide - t.whole) / 2,
    per = shelf ? t.per : t.each
  return (
    <>
      <Goal now={{ reach, per }} />
      <Row>
        <Toggle on={shelf} set={use}>
          Bring everything onto the shelf first
        </Toggle>
      </Row>
      <Pick
        label="A block covers"
        value={tile}
        set={cut}
        options={[4, 8, 16, 32].map((n) => [n, `${n} × ${n}`] as const)}
      />
      <Slide label="How far each stone looks" value={reach} set={look} min={1} max={4} />
      <Stage
        h={400}
        label={`A tile of ${tile} by ${tile} stones with an edge of ${reach}`}
        small={false}
      >
        <rect width="400" height="400" fill="color-mix(in srgb, var(--ink) 6%, transparent)" />
        <rect
          x={from * s}
          y={from * s}
          width={t.whole * s}
          height={t.whole * s}
          fill={shelf ? SUN : 'color-mix(in srgb, var(--ink) 16%, transparent)'}
        />
        <rect
          x={(from + reach) * s}
          y={(from + reach) * s}
          width={tile * s}
          height={tile * s}
          fill={BLUE}
        />
        <rect
          x={from * s}
          y={from * s}
          width={(2 * reach + 1) * s}
          height={(2 * reach + 1) * s}
          fill="none"
          stroke="#e2583c"
          strokeWidth="4"
        />
        <rect x={(from + reach) * s} y={(from + reach) * s} width={s} height={s} fill="#e2583c" />
        <path
          d={range(wide + 1)
            .map((i) => `M${i * s} 0V400M0 ${i * s}H400`)
            .join('')}
          stroke="var(--bg)"
          strokeWidth="0.8"
        />
      </Stage>
      <Stats
        items={[
          ['Threads in the block', count(t.threads)],
          ['Fetched per stone', per.toFixed(1)],
          ['Shared memory', shelf ? `${t.kb.toFixed(1)} KB` : 'none'],
        ]}
      />
      <Say>
        {shelf
          ? `The block fetches ${t.whole} × ${t.whole} stones once, and every one of them is used up to ${t.each} times. The yellow edge belongs to the neighbors.`
          : `Every person fetches ${t.each} stones on their own. The one next to them fetches nearly the same ones.`}
      </Say>
    </>
  )
}

export function WideroadSim({ set: _ }: { set: Sims['wideroad'] }) {
  const [k, pick] = useState(2),
    [log, many] = useState(8)
  const n = Math.min(270336, Math.round(2 ** log)),
    r = m.road(k, n),
    lanes = [2, 10, 24][k],
    dots = Math.round(r.full * lanes * 20)
  return (
    <>
      <Goal now={{ road: k, full: Math.round(r.full * 100) }} />
      <Pick
        label="The road to the memory of"
        value={k}
        set={pick}
        options={m.roads.map((x, i) => [i, x.name] as const)}
      />
      <Slide
        label="Threads that wait for a number"
        value={log}
        set={many}
        min={0}
        max={18.05}
        step={0.5}
        show={count(n)}
      />
      <Stage h={lanes * 8 + 8} label={`The road is ${percent(r.full)} full`}>
        <rect
          width="400"
          height={lanes * 8 + 8}
          rx="6"
          fill="color-mix(in srgb, var(--ink) 9%, transparent)"
        />
        {range(lanes * 20).map((i) => {
          const at = (i * 7919) % (lanes * 20)
          return (
            <rect
              key={i}
              x={8 + (at % 20) * 19.5}
              y={5 + Math.floor(at / 20) * 8}
              width="14"
              height="5"
              rx="2"
              fill={i < dots ? CORAL : 'color-mix(in srgb, var(--ink) 10%, transparent)'}
            />
          )
        })}
      </Stage>
      <Bars
        label="How full the road is"
        rows={[
          {
            name: 'Road used',
            part: r.full,
            say: percent(r.full),
            hue: r.full > 0.94 ? 'good' : 'warm',
          },
        ]}
      />
      <Stats
        items={[
          ['One trip', `${r.ns} ns`],
          ['Arrives per second', `${r.gb < 10 ? r.gb.toFixed(1) : count(r.gb)} GB`],
          ['Has to be on the way', `${count(r.needed / 1024)} KB`],
        ]}
      />
      <Say>
        {r.full > 0.94
          ? 'Now something arrives in every lane at every moment. No single trip got any quicker.'
          : `${plural(n, 'thread')} with 4 bytes each: that’s far too little for such a wide road. It’s a highway with ${n < 64 ? 'a few bicycles' : 'very little traffic'}.`}
      </Say>
    </>
  )
}

export function ForgetsSim({ set: _ }: { set: Sims['forgets'] }) {
  const [piece, cut] = useState(24),
    [t, look] = useState(96)
  const c = m.coats(piece),
    now = c.seen.slice(0, t),
    s = 400 / 24,
    last = now[now.length - 1],
    kept = [...new Set(now.map((x) => x.line).reverse())].slice(0, m.cache.room)
  return (
    <>
      <Goal now={{ hits: Math.round(c.share * 100), piece }} />
      <Slide label="Trolleys in one piece" value={piece} set={cut} min={1} max={24} />
      <Slide label="Moment" value={t} set={look} min={1} max={96} show={`${t} of 96`} />
      <Stage h={4 * 26 + 44} label={`${c.hits} of 96 looks find their trolley on the shelf`}>
        {range(4).map((k) => (
          <g key={k}>
            {range(24).map((l) => {
              const i = now.findIndex((x) => x.line === l && x.coat === k),
                hit = i >= 0 && now[i].hit
              return (
                <rect
                  key={l}
                  x={l * s + 1}
                  y={k * 26 + 1}
                  width={s - 2}
                  height={23}
                  rx="3"
                  fill={i < 0 ? 'color-mix(in srgb, var(--ink) 9%, transparent)' : hit ? LEAF : CORAL}
                  stroke={last?.line === l && last.coat === k ? 'var(--ink)' : 'none'}
                  strokeWidth="2.5"
                />
              )
            })}
          </g>
        ))}
        {range(24).map((l) => (
          <rect
            key={l}
            x={l * s + 1}
            y={114}
            width={s - 2}
            height={14}
            rx="3"
            fill={kept.includes(l) ? SUN : 'color-mix(in srgb, var(--ink) 9%, transparent)'}
          />
        ))}
        <text x="200" y="143" className="mo-small">
          On the shelf at this moment
        </text>
      </Stage>
      <Stats
        items={[
          ['Found on the shelf', percent(c.share)],
          ['Trips across the yard', c.trips],
        ]}
      />
      <Say>
        {piece > 8
          ? piece >= 12
            ? 'When the second coat begins, the first trolley has just been thrown out. Then the second one, then the third…'
            : 'One trolley too many for the shelf, and that’s enough to lose nearly everything.'
          : 'Four coats on one piece, then the next piece. The first coat brings the trolleys, and the others find them there.'}
      </Say>
    </>
  )
}

export function TurnitSim({ set: _ }: { set: Sims['turnit'] }) {
  const [log, cut] = useState(0),
    [bx, right] = useState(1),
    [by, down] = useState(0)
  const tile = 2 ** log,
    t = m.turned(tile),
    old = useMemo(() => lay('fish', 32, 32), []),
    s = 200 / 32,
    x = Math.min(bx, 32 / tile - 1),
    y = Math.min(by, 32 / tile - 1),
    trays = (left: number, top: number) =>
      range(tile).flatMap((j) =>
        range(Math.ceil(tile / 8)).map((k) => ({ x: (Math.floor(left / 8) + k) * 8, y: top + j })),
      )
  const wall = (turn: boolean, left: number, top: number) => (
    <Stage w={200} h={200} label={turn ? 'The new wall, turned' : 'The old wall'}>
      {range(1024).map((i) => {
        const cx = i % 32,
          cy = Math.floor(i / 32),
          on = cx >= left && cx < left + tile && cy >= top && cy < top + tile,
          ride = trays(left, top).some((r) => r.y === cy && cx >= r.x && cx < r.x + 8)
        return (
          <rect
            key={i}
            x={cx * s + 0.25}
            y={cy * s + 0.25}
            width={s - 0.5}
            height={s - 0.5}
            fill={css(old[turn ? cx * 32 + cy : i])}
            opacity={on ? 1 : ride ? 0.6 : 0.28}
          />
        )
      })}
      {trays(left, top).map((r) => (
        <rect
          key={r.x + ' ' + r.y}
          x={r.x * s}
          y={r.y * s}
          width={8 * s}
          height={s}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="1"
        />
      ))}
    </Stage>
  )
  return (
    <>
      <Goal now={{ waste: t.waste, tile }} />
      <Slide label="Size of a tile" value={log} set={cut} max={5} show={`${tile} × ${tile}`} />
      <Slide label="Tile to the right" value={x} set={right} max={32 / tile - 1} off={tile === 32} />
      <Slide label="Tile down" value={y} set={down} max={32 / tile - 1} off={tile === 32} />
      <Side>
        <Part name="Read from here">{wall(false, x * tile, y * tile)}</Part>
        <Part name="Write to here">{wall(true, y * tile, x * tile)}</Part>
      </Side>
      <Stats
        items={[
          ['Moved for each stone', t.waste === 1 ? 'just the stone' : `${t.waste} stones`],
          ['Shelf space', t.kb < 1 ? `${Math.round(t.kb * 1024)} bytes` : `${t.kb} KB`],
        ]}
      />
      <Say>
        {t.waste > 1
          ? `The frames are trays with eight stones. On each of them, only ${tile} of 8 stones ${tile === 1 ? 'is' : 'are'} needed.`
          : tile === 8
            ? 'Eight full trays come in and lie on the shelf. Then they’re turned there, and eight full trays leave.'
            : 'The trays are full here as well, but the shelf has to hold more.'}
      </Say>
    </>
  )
}
