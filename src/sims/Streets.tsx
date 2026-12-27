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
import * as m from './streets'
import type { Sims } from './model'
import './mosaic.css'

// More Than One Workshop
const count = (n: number) => Math.round(n).toLocaleString('en-US')
const percent = (n: number) => `${Math.round(n * 100)}%`
const hall = (i: number) => String.fromCharCode(65 + i)

export function ThreelinesSim({ set: _ }: { set: Sims['threelines'] }) {
  const [lines, open] = useState(1),
    [walls, take] = useState(6),
    [pinned, lock] = useState(false)
  const r = m.ramp(lines, walls, pinned),
    names = { in: 'Unload', lay: 'Lay', out: 'Load' } as const,
    share = (walls * m.jobs.lay) / r.time
  return (
    <>
      <Goal now={{ time: walls >= 6 ? r.time : 99 }} />
      <Row>
        <Toggle on={pinned} set={lock}>
          The office reserves fixed shelves
        </Toggle>
      </Row>
      <Slide label="Lines" value={lines} set={open} min={1} max={4} />
      <Slide label="Walls" value={walls} set={take} min={1} max={8} />
      <Shifts
        rows={(['in', 'lay', 'out'] as const).map((k) => ({
          name: names[k],
          bars: r.bars[k].map((b) => ({
            from: b.from,
            to: b.to,
            say: String(b.wall + 1),
            kind: k === 'lay' ? 'hot' : 'done',
          })),
        }))}
        unit="ms"
        end={Math.max(84, r.time)}
        label={`${plural(walls, 'wall')} in ${r.time} ms`}
      />
      <Stats
        items={[
          ['Everything’s done after', `${r.time} ms`],
          ['The hall is at work', percent(share)],
        ]}
      />
      <Say>
        {lines < 2
          ? 'One line: everything happens in order, and two of the three places always stand still.'
          : !pinned
            ? 'Several lines, but the office still stands next to each truck until it’s empty. It can’t send the next one in the meantime.'
            : lines === 2
              ? 'Now one wall is laid while the next one comes in. With one more line, the third place gets something to do too.'
              : 'Unloading, laying and loading at the same time. The hall hardly has any gaps left, so more lines won’t help.'}
      </Say>
    </>
  )
}

export function NeighborhallSim({ set: _ }: { set: Sims['neighborhall'] }) {
  const [from, start] = useState(0),
    [to, end] = useState(5),
    [next, turn] = useState<'from' | 'to'>('from'),
    [yard, build] = useState(false),
    [straight, dig] = useState(false),
    [gb, load] = useState(10)
  const legs = m.route(from, to, yard, straight),
    ms = m.travel(legs, gb),
    spot = (k: string): [number, number] =>
      k === 'A'
        ? [95, 148]
        : k === 'B'
          ? [305, 148]
          : ((h: number): [number, number] => [
              (h < 4 ? 50 : 260) + (h % 2) * 90,
              34 + Math.floor((h % 4) / 2) * 56,
            ])(+k.slice(4)),
    hues = { yard: '#2f9e5b', truck: '#ff7f5c', street: '#3f7de8' }
  return (
    <>
      <Goal now={{ ms: legs.length ? ms : 9999, gb }} />
      <Row>
        <Toggle on={yard} set={build}>
          Direct roads between the halls
        </Toggle>
        <Toggle on={straight} set={dig}>
          The street leads right into each hall
        </Toggle>
      </Row>
      <Slide label="Load" value={gb} set={load} min={1} max={40} show={`${gb} GB`} />
      <Stage h={196} label="Two buildings with four halls each. Tap a start and a target" columns={4}>
        {[0, 210].map((x, i) => (
          <g key={x}>
            <rect
              x={x + 8}
              y={6}
              width={174}
              height={166}
              rx={10}
              fill="none"
              stroke="var(--line)"
              strokeWidth={2}
            />
            <text x={x + 95} y={188} textAnchor="middle" className="mo-tag">
              {`Building ${i + 1}`}
            </text>
          </g>
        ))}
        {legs.map((l, i) => {
          const [x1, y1] = spot(l.a),
            [x2, y2] = spot(l.b)
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={hues[l.road]}
              strokeWidth={l.road === 'yard' ? 14 : l.road === 'truck' ? 5 : 4}
              strokeDasharray={l.road === 'street' ? '7 5' : undefined}
              strokeLinecap="round"
            />
          )
        })}
        {['A', 'B'].map((k) => {
          const [x, y] = spot(k),
            on = legs.some((l) => l.a === k || l.b === k)
          return (
            <g key={k}>
              <rect
                x={x - 34}
                y={y - 15}
                width={68}
                height={30}
                rx={6}
                fill={on ? '#ffd9cd' : 'var(--bg)'}
                stroke="var(--ink)"
                strokeWidth={1.4}
              />
              <text x={x} y={y + 4} textAnchor="middle" className={on ? 'mo-ink' : 'mo-tag'}>
                Office
              </text>
            </g>
          )
        })}
        {range(8).map((h) => {
          const [x, y] = spot(`hall${h}`),
            is = h === from ? 'from' : h === to ? 'to' : ''
          return (
            <Hit
              key={h}
              cell={Math.floor((h % 4) / 2) * 4 + (h < 4 ? 0 : 2) + (h % 2)}
              label={`Hall ${hall(h)}${is === 'from' ? ', the start' : is ? ', the target' : ''}`}
              on={!!is}
              run={() => {
                if (next === 'from') {
                  start(h)
                  if (h === to) end(from)
                } else if (h !== from) end(h)
                turn(next === 'from' ? 'to' : 'from')
              }}
            >
              <rect
                x={x - 28}
                y={y - 19}
                width={56}
                height={38}
                rx={7}
                fill={is === 'from' ? '#ffcf4a' : is ? '#7fdca4' : 'var(--bg)'}
                stroke="var(--ink)"
                strokeWidth={1.8}
              />
              <text x={x} y={y + 5} textAnchor="middle" className={is ? 'mo-ink big' : 'mo-tag big'}>
                {hall(h)}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Stats
        items={[
          [`From ${hall(from)} to ${hall(to)}`, `${count(ms)} ms`],
          ['Roads on the way', legs.length],
        ]}
      />
      <Say>
        {next === 'to'
          ? 'And now tap the hall where the stones should go.'
          : legs.length === 1 && legs[0].road === 'yard'
            ? 'Straight over the yard, with 450 GB per second. The office doesn’t even notice.'
            : legs.length === 1
              ? 'From hall to hall over the street. It’s only 50 GB per second, but nobody unloads anything on the way.'
              : legs.length === 2
                ? 'Down to the office with 63 GB per second, and up again. Every stone travels twice.'
                : 'Down to the office, over the street, and up again. That’s three trips for the same stones.'}
      </Say>
    </>
  )
}

export function SplitwallSim({ set: _ }: { set: Sims['splitwall'] }) {
  const [halls, cut] = useState(2),
    [rows, send] = useState(0),
    [every, wait] = useState(1),
    [mark, show] = useState(false)
  const s = useMemo(() => m.split(2 ** halls, rows, every), [halls, rows, every]),
    n = 2 ** halls,
    { wide, high } = m.wall,
    c = 8
  return (
    <>
      <Goal now={{ wrong: s.wrong, trips: s.trips }} />
      <Slide label="Halls" value={halls} set={cut} min={1} max={3} show={String(n)} />
      <Slide label="Rows from each neighbor" value={rows} set={send} max={4} />
      <Slide
        label="Fetch them"
        value={every}
        set={wait}
        min={1}
        max={6}
        show={every < 2 ? 'in every round' : `every ${every} rounds`}
      />
      <Stage
        h={high * c + 4}
        label={`The picture after 12 rounds on ${n} halls. ${s.wrong} stones are wrong`}
      >
        <g transform="translate(40 2)">
          {s.cells.map((v, i) => (
            <rect
              key={i}
              x={(i % wide) * c}
              y={Math.floor(i / wide) * c}
              width={c - 0.7}
              height={c - 0.7}
              fill={
                mark && s.off[i]
                  ? `color-mix(in srgb, #ff2d87 ${Math.min(100, 18 + s.off[i] * 4).toFixed(0)}%, ${css(v)})`
                  : css(v)
              }
            />
          ))}
          {range(n - 1).map((i) => (
            <line
              key={i}
              x1={-14}
              x2={wide * c + 14}
              y1={((i + 1) * high * c) / n}
              y2={((i + 1) * high * c) / n}
              stroke="var(--ink)"
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          ))}
        </g>
      </Stage>
      <Row>
        <Toggle on={mark} set={show}>
          Mark wrong stones
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Wrong stones', count(s.wrong)],
          ['Trips to the neighbors', s.trips],
          ['Rows worked out twice', s.twice],
        ]}
      />
      <Say>
        {!rows
          ? 'Every hall pretends that the world ends at its edge. So the seams are wrong, and the error creeps further in with each round.'
          : every > rows
            ? `The borrowed rows get old from the outside, one per round. ${plural(rows, 'row')} last for ${plural(rows, 'round')}, but you use them for ${every}.`
            : every === rows
              ? 'Exactly right. The borrowed rows are used up just when the new ones arrive.'
              : 'That’s correct, but you borrow more rows than you need. Each of them is worked out twice.'}
      </Say>
    </>
  )
}

export function RingsumSim({ set: _ }: { set: Sims['ringsum'] }) {
  const [way, choose] = useState<m.Way>('one'),
    [n, build] = useState(5),
    [t, go] = useState(0)
  const s = m.sums(way, n, t),
    again = () => {
      play(false)
      go(0)
    },
    tick = () => {
      go(Math.min(s.steps, t + 1))
      return t + 1 < s.steps
    },
    [on, play] = useClock(tick, 800),
    spot = (h: number): [number, number] => {
      const a = (h / n) * 2 * Math.PI - Math.PI / 2
      return [200 + Math.cos(a) * 138, 126 + Math.sin(a) * 92]
    },
    w = 64
  return (
    <>
      <Goal now={{ done: s.done ? 1 : 0, most: s.most }} />
      <Pick
        label="How they share"
        value={way}
        set={(v) => {
          choose(v)
          again()
        }}
        options={[
          ['one', 'Everything to hall A and back'],
          ['ring', 'Around in a ring'],
        ]}
      />
      <Slide
        label="Halls"
        value={n}
        set={(v) => {
          build(v)
          again()
        }}
        min={3}
        max={8}
      />
      <Stage h={256} label={`${n} halls, step ${Math.min(t, s.steps)} of ${s.steps}`}>
        {s.last.map(({ from, to, piece }) => {
          const [x1, y1] = spot(from),
            [x2, y2] = spot(to)
          return (
            <line
              key={from}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={piece < 0 ? '#ff7f5c' : paint(piece)}
              strokeWidth={piece < 0 ? 10 : 5}
            />
          )
        })}
        {range(n).map((h) => {
          const [x, y] = spot(h)
          return (
            <g key={h} transform={`translate(${x - w / 2} ${y - 20})`}>
              <rect
                width={w}
                height={40}
                rx={6}
                fill="var(--bg)"
                stroke="var(--ink)"
                strokeWidth={1.6}
              />
              <text x={w / 2} y={14} textAnchor="middle" className="mo-tag">
                {hall(h)}
              </text>
              {s.own[h].map((k, p) => {
                const wide = (w - 8) / n
                return (
                  <g key={p}>
                    <rect
                      x={4 + p * wide}
                      y={19}
                      width={wide - 1}
                      height={16}
                      fill="none"
                      stroke="var(--line)"
                    />
                    <rect
                      x={4 + p * wide}
                      y={19 + 16 * (1 - k / n)}
                      width={wide - 1}
                      height={(16 * k) / n}
                      fill={k === n ? '#2f9e5b' : paint(p)}
                    />
                  </g>
                )
              })}
            </g>
          )
        })}
      </Stage>
      <Transport on={on} turn={play} step={tick} done={t >= s.steps} fresh={!t} reset={again} />
      <Stats
        items={[
          ['Step', `${Math.min(t, s.steps)} of ${s.steps}`],
          ['The busiest hall has sent', `${+s.most.toFixed(2)} lists`],
          ['Time for all of it', `${+s.time.toFixed(2)} s`],
        ]}
      />
      <Say>
        {!t
          ? 'Each box is a list with several pieces. A piece fills up when the numbers of more halls are in it. Green means that everybody’s in.'
          : s.done
            ? way === 'ring'
              ? 'Done. Nobody has sent more than two lists, and with a hundred halls, it would still be less than two.'
              : 'Done. But hall A has sent a list to every other hall. With a hundred halls, that’s 99 lists over one road.'
            : way === 'ring'
              ? 'All halls send at the same time, and each one sends another piece. No road stays empty.'
              : 'One pair is busy, and all the others watch.'}
      </Say>
    </>
  )
}

export function CutmodelSim({ set: _ }: { set: Sims['cutmodel'] }) {
  const [cut, choose] = useState<m.Cut>('copy'),
    [size, grow] = useState(40),
    [n, buy] = useState(4),
    [pieces, split] = useState(4),
    [yard, pave] = useState(true)
  const r = m.cards(cut, size, n, pieces, yard),
    floors = 8,
    w = 180 / n
  return (
    <>
      <Goal now={{ fits: r.fits ? 1 : 0, size, busy: r.busy * 100 }} />
      <Pick
        label="Each card gets"
        value={cut}
        set={choose}
        options={[
          ['copy', 'a copy'],
          ['floor', 'some floors'],
          ['slice', 'a slice of each'],
        ]}
      />
      <Slide
        label="Space for the training"
        value={size}
        set={grow}
        min={20}
        max={400}
        step={20}
        show={`${size} GB`}
      />
      <Slide label="Cards" value={n} set={buy} min={1} max={8} />
      {cut === 'floor' && (
        <Slide label="Portions per batch" value={pieces} set={split} min={1} max={32} />
      )}
      <Row>
        <Toggle on={yard} set={pave}>
          Direct roads between the cards
        </Toggle>
      </Row>
      <Stage h={138} label={`${plural(n, 'card')}, and what lies on which of them`}>
        {cut === 'copy'
          ? range(n).flatMap((c) =>
              range(floors).map((f) => (
                <rect
                  key={`${c}-${f}`}
                  x={200 - (n * 42) / 2 + c * 42 + 2}
                  y={8 + f * 13}
                  width={36}
                  height={11}
                  rx={2}
                  fill={paint(c)}
                />
              )),
            )
          : cut === 'floor'
            ? range(floors).map((f) => (
                <rect
                  key={f}
                  x={110}
                  y={8 + f * 13}
                  width={180}
                  height={11}
                  rx={2}
                  fill={paint(Math.floor((f * n) / floors))}
                />
              ))
            : range(floors).flatMap((f) =>
                range(n).map((c) => (
                  <rect
                    key={`${c}-${f}`}
                    x={110 + c * w}
                    y={8 + f * 13}
                    width={w - 1.5}
                    height={11}
                    rx={2}
                    fill={paint(c)}
                  />
                )),
              )}
        <text x={200} y={130} textAnchor="middle" className="mo-tag">
          {`${cut === 'copy' ? 'Each color is a whole model' : 'One model with 8 layers'}. One color per card`}
        </text>
      </Stage>
      <Bars
        label="Each card"
        rows={[
          {
            name: 'Memory it needs',
            part: r.mem / Math.max(r.mem, 100),
            limit: 80 / Math.max(r.mem, 100),
            say: `${count(r.mem)} of 80 GB`,
            hue: r.fits ? 'good' : 'bad',
          },
          {
            name: 'Time at work',
            part: r.busy,
            say: percent(r.busy),
            hue: r.busy >= 0.85 ? 'good' : r.busy > 0.6 ? 'warm' : 'bad',
          },
        ]}
      />
      <Say>
        {!r.fits
          ? cut === 'copy'
            ? 'Every card needs all of it. More cards make it quicker, but they never make it fit.'
            : 'Still too much for each card. Take more of them.'
          : cut === 'copy'
            ? 'It fits. After each step, all cards have to add up what they’ve found, and that takes longer the larger the model is.'
            : cut === 'floor'
              ? 'The upper floors wait for the first portion, and the lower ones have nothing to do at the end. More and smaller portions fill these gaps.'
              : yard
                ? 'Every layer needs all cards, and they talk all the time. With direct roads, that’s fine.'
                : 'Every layer needs all cards, and they talk all the time. Over the slow street, that takes longer than the work.'}
      </Say>
    </>
  )
}

export function ShareshopSim({ set: _ }: { set: Sims['shareshop'] }) {
  const [way, choose] = useState<m.Share>('turns'),
    [loud, shout] = useState(4),
    [crash, fail] = useState(false)
  const g = m.guests(way, loud),
    big = way === 'turns' ? 5 * loud : way === 'together' ? 5 * loud * 1.1 : 5 * loud * 3,
    small = (i: number) =>
      way === 'turns'
        ? [
            { from: 0, to: g.quiet - 5, say: g.quiet > 25 ? 'waits' : '', kind: 'wait' as const },
            { from: g.quiet - 5, to: g.quiet, say: '', kind: 'done' as const },
          ]
        : [{ from: i, to: g.quiet, say: '', kind: 'done' as const }]
  return (
    <>
      <Goal now={{ loud, quiet: g.quiet, down: crash ? g.down : 9 }} />
      <Pick
        label="How they share"
        value={way}
        set={choose}
        options={[
          ['turns', 'Take turns'],
          ['together', 'All at once'],
          ['walls', 'Put up walls'],
        ]}
      />
      <Slide
        label="The loud one’s jobs"
        value={loud}
        set={shout}
        min={1}
        max={20}
        show={`${loud} times as large`}
      />
      <div
        className="mo-guests"
        role="img"
        aria-label={`Seven customers. ${crash ? g.down : 0} of them are down`}
      >
        {range(7).map((i) => {
          const down = crash && (i === 6 || g.down > 1)
          return (
            <span
              key={i}
              className={`${way === 'walls' ? 'walled ' : ''}${down ? 'down' : ''}`}
              style={{ background: down ? undefined : i === 6 ? '#ff7f5c' : paint(i) }}
            >
              {down ? '×' : i === 6 ? 'Loud' : i + 1}
            </span>
          )
        })}
      </div>
      <Shifts
        rows={[
          { name: 'Small 1', bars: small(0) },
          { name: 'Small 2', bars: small(1) },
          {
            name: 'Loud',
            bars: [{ from: 0, to: Math.min(120, big), say: 'a huge job', kind: 'hot' as const }],
          },
        ]}
        unit="ms"
        end={120}
        label={`A small answer takes ${count(g.quiet)} ms`}
      />
      <Row>
        <Do run={() => fail(!crash)}>{crash ? 'Start it again' : 'Let the loud one crash'}</Do>
      </Row>
      <Stats
        items={[
          ['A small answer takes', `${count(g.quiet)} ms`],
          ['The hall is used by', percent(g.busy)],
          ['Down after the crash', crash ? `${g.down} of 7` : '?'],
        ]}
      />
      <Say>
        {way === 'turns'
          ? 'Only one of them is in the hall at a time. If the loud one is in there, everybody else waits until its job is done.'
          : way === 'together'
            ? 'They fill each other’s gaps, so the hall is used best. But they all sit in the same boat, and if one program crashes, all of them stop.'
            : 'Everybody has their own rooms, their own shelves, and their own part of the memory. Nobody hears the loud one, but its empty rooms are of no use to the others.'}
      </Say>
    </>
  )
}

const sizes = [8, 128, 1024, 4096, 16384]
const spans = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240]
const tones = { work: '#2f9e5b', save: '#ffcf4a', lost: '#e5484d', back: '#8b8f98' }
export function DarkhallSim({ set: _ }: { set: Sims['darkhall'] }) {
  const [size, build] = useState(4),
    [every, wait] = useState(8),
    [to, put] = useState<m.Saving>('store'),
    [seed, roll] = useState(4)
  const halls = sizes[size],
    span = spans[every],
    u = m.useful(halls, span, m.saving[to]),
    day = useMemo(() => m.day(halls, span, m.saving[to], seed), [halls, span, to, seed]),
    falls = day.filter((h) => h.is === 'back').length,
    curve = spans.map((s) => m.useful(halls, s, m.saving[to]).part * 100)
  return (
    <>
      <Goal now={{ halls, useful: u.part * 100 }} />
      <Slide label="Halls" value={size} set={build} max={4} show={count(halls)} />
      <Slide
        label="Save"
        value={every}
        set={wait}
        max={spans.length - 1}
        show={`every ${span < 60 ? `${span} minutes` : span === 60 ? 'hour' : `${span / 60} hours`}`}
      />
      <Pick
        label="Where to"
        value={to}
        set={put}
        options={[
          ['store', 'The warehouse in town, 5 min'],
          ['near', 'The hall next door, 20 s'],
        ]}
      />
      <Stage h={66} label={`One day: ${plural(falls, 'breakdown')}`}>
        {day.map((h, i) => (
          <rect
            key={i}
            x={6 + (h.from / 1440) * 388}
            y={8}
            width={Math.max(0.4, ((h.to - h.from) / 1440) * 388)}
            height={34}
            fill={tones[h.is]}
          />
        ))}
        {[0, 6, 12, 18, 24].map((h) => (
          <text
            key={h}
            x={6 + (h / 24) * 388}
            y={60}
            textAnchor={h ? (h > 23 ? 'end' : 'middle') : 'start'}
            className="mo-tag"
          >
            {`${h} h`}
          </text>
        ))}
      </Stage>
      <p className="mo-legend">
        {(
          [
            ['work', 'work that counts'],
            ['save', 'saving'],
            ['lost', 'lost work'],
            ['back', 'starting again'],
          ] as const
        ).map(([k, say]) => (
          <span key={k}>
            <i style={{ background: tones[k] }} /> {say}
          </span>
        ))}
      </p>
      <Plot
        label="How much of the time counts, for each time between two saves"
        rows={[{ name: 'useful time', at: curve, hue: 'good' }]}
        now={every / (spans.length - 1)}
        top={100}
        from="save every 5 min"
        to="4 hours"
        unit="%"
        h={140}
      />
      <Stats
        items={[
          [
            'Something breaks',
            u.gap > 1440 ? `every ${count(u.gap / 1440)} days` : `every ${(u.gap / 60).toFixed(1)} h`,
          ],
          ['Useful time, on average', percent(u.part)],
        ]}
      />
      <Row>
        <Do run={() => roll(seed + 1)}>Another day</Do>
      </Row>
      <Say>
        {u.saving > u.lost
          ? `Saving alone takes ${percent(u.saving)} of the time. You could save less often, or find a quicker way to do it.`
          : u.lost > 0.12
            ? `On average, ${percent(u.lost)} of the time is lost to breakdowns. The longer you wait with saving, the more goes up in smoke.`
            : 'Saving and losing are about equal. That’s where the hill in the drawing has its top.'}
      </Say>
    </>
  )
}

const fleets = [1024, 2048, 4096, 8192, 12288, 16384, 32768]
export function BighallSim({ set: _ }: { set: Sims['bighall'] }) {
  const [p, set] = useState<m.Hall>({ billions: 70, words: 15, halls: 1024, fast: false, every: 120 })
  const b = m.bill(p),
    k = fleets.indexOf(p.halls),
    s = spans.indexOf(p.every)
  return (
    <>
      <Goal now={{ billions: p.billions, words: p.words, days: b.days, cost: b.cost }} />
      <Slide
        label="Weights"
        value={p.billions}
        set={(billions) => set({ ...p, billions })}
        min={10}
        max={400}
        step={10}
        show={`${p.billions} billion`}
      />
      <Slide
        label="Words to read"
        value={p.words}
        set={(words) => set({ ...p, words })}
        min={1}
        max={20}
        show={`${p.words} trillion`}
      />
      <Slide
        label="Cards"
        value={k}
        set={(v) => set({ ...p, halls: fleets[v] })}
        max={fleets.length - 1}
        show={count(p.halls)}
      />
      <Slide
        label="Save"
        value={s}
        set={(v) => set({ ...p, every: spans[v] })}
        max={spans.length - 1}
        show={`every ${p.every} min`}
      />
      <Pick
        label="Roads between the buildings"
        value={p.fast ? 'fast' : 'plain'}
        set={(v) => set({ ...p, fast: v === 'fast' })}
        options={[
          ['plain', 'Ordinary, $2.10 per card and hour'],
          ['fast', 'Fast, $2.40 per card and hour'],
        ]}
      />
      <Stage h={46} label="Where the time goes">
        {(
          [
            ['work', tones.work],
            ['talk', '#3f7de8'],
            ['save', tones.lost],
          ] as const
        ).map(([key, fill], i) => {
          const x = i ? b.parts.work + (i > 1 ? b.parts.talk : 0) : 0
          return (
            <rect key={key} x={6 + x * 388} y={6} width={b.parts[key] * 388} height={34} fill={fill} />
          )
        })}
      </Stage>
      <p className="mo-legend">
        <span>
          <i style={{ background: tones.work }} /> real work, {percent(b.parts.work)}
        </span>
        <span>
          <i style={{ background: '#3f7de8' }} /> talking, {percent(b.parts.talk)}
        </span>
        <span>
          <i style={{ background: tones.lost }} /> saving and losing, {percent(b.parts.save)}
        </span>
      </p>
      <Stats
        items={[
          ['It takes', `${count(b.days)} days`],
          ['It costs', `$${b.cost.toFixed(1)} million`],
          ['Something breaks', `every ${b.gap > 600 ? count(b.gap / 60) : (b.gap / 60).toFixed(1)} h`],
        ]}
      />
      <Say>
        {b.days > 30
          ? 'That takes too long. More cards help, but the more there are, the more they talk and the more often one of them breaks.'
          : b.cost > 15
            ? 'Quick enough, but look at the blue and the red part. You pay for every hour in which the cards wait.'
            : 'A solid plan. Most of the bar is green, and that’s what the money’s for.'}
      </Say>
    </>
  )
}
