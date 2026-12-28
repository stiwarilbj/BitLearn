import { useMemo, useState } from 'react'
import { Crew, Wall } from '../read/Stones.tsx'
import { Shifts } from '../read/Strings'
import { Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Bars } from './Rig'
import * as m from './caller'
import type { Sims } from './model'
import './mosaic.css'

// Thirty-Two at the Same Word
const percent = (n: number) => `${Math.round(n * 100)}%`

export function CallerSim({ set: _ }: { set: Sims['caller'] }) {
  const [k, pick] = useState(0),
    [said, say] = useState<number[]>([]),
    [done, tick] = useState<number[]>([])
  const now = m.heard(said),
    { row, par } = m.wishes[k],
    hit = m.same(now, row) && said.length <= par,
    all = hit && !done.includes(k) ? [...done, k] : done
  return (
    <>
      <Goal now={{ rows: all.length }} />
      <Pick
        label="The row that Tove wants"
        value={k}
        set={(n) => {
          tick(all)
          pick(n)
          say([])
        }}
        options={m.wishes.map(
          (w, i) =>
            [
              i,
              `${['One', 'Two', 'Three'][i]}, in ${w.par} calls${all.includes(i) ? ' ✓' : ''}`,
            ] as const,
        )}
      />
      <div className="mo-seats" aria-label="The row that’s wanted">
        {row.map((v, i) => (
          <span key={i} className="wish">
            {v}
          </span>
        ))}
      </div>
      <div className="mo-seats" role="status" aria-label="What the eight people have now">
        {now.map((v, i) => (
          <span key={i} className={v === row[i] ? 'good' : ''}>
            {v}
          </span>
        ))}
      </div>
      <div className="mo-calls">
        {m.calls.map((c, i) => (
          <button key={c.say} disabled={said.length > 7} onClick={() => say([...said, i])}>
            {c.say}
          </button>
        ))}
      </div>
      <Row>
        <Do run={() => say(said.slice(0, -1))} off={!said.length}>
          Take back the last call
        </Do>
        <Reset run={() => say([])} off={!said.length} />
      </Row>
      <Say>
        {!said.length
          ? 'Everybody starts with their own number, from 0 to 7. Nobody can be spoken to alone.'
          : hit
            ? `${plural(said.length, 'call')} for eight people. With a thousand, it would be the same.`
            : `Nuri has called: ${said.map((c) => m.calls[c].say).join(', then ')}.${
                said.length >= par ? ' That was enough calls for this row.' : ''
              }`}
      </Say>
    </>
  )
}

const hue = { r: '#e2583c', b: '#3f7de8' }
export function HalfwaitSim({ set: _ }: { set: Sims['halfwait'] }) {
  const [seats, sit] = useState(m.mixed),
    [held, hold] = useState<number>(),
    [swaps, count] = useState(0)
  const crews = [seats.slice(0, 8), seats.slice(8)].map(m.crewCalls),
    calls = crews[0].calls + crews[1].calls
  const tap = (i: number) => {
    if (held === undefined) return hold(i)
    if (seats[held] !== seats[i]) {
      const next = [...seats]
      ;[next[held], next[i]] = [next[i], next[held]]
      sit(next)
      count(swaps + 1)
    }
    hold(undefined)
  }
  return (
    <>
      <Goal now={{ calls }} />
      {crews.map((c, k) => (
        <div key={k} className="mo-band">
          <b>Crew {k}</b>
          <div className="mo-seats">
            {seats.slice(k * 8, k * 8 + 8).map((s, i) => (
              <button
                key={i}
                aria-label={`Crew ${k}, place ${i}: ${s === 'r' ? 'red' : 'blue'}`}
                aria-pressed={held === k * 8 + i}
                style={{ background: hue[s] }}
                onClick={() => tap(k * 8 + i)}
              />
            ))}
          </div>
          <Crew
            wide={8}
            rows={[
              { name: 'Everybody: 2 calls', on: range(8), tone: 'leaf', say: '' },
              { name: `Red: ${c.red.length ? 5 : 0} calls`, on: c.red, tone: 'coral', say: '' },
              { name: `Blue: ${c.blue.length ? 5 : 0} calls`, on: c.blue, tone: 'blue', say: '' },
            ]}
          />
        </div>
      ))}
      <Stats
        items={[
          ['Calls', calls],
          [
            'Hands busy',
            percent((crews[0].busy * crews[0].calls + crews[1].busy * crews[1].calls) / calls),
          ],
          ['Stones swapped', swaps],
        ]}
      />
      <Row>
        <Reset
          run={() => {
            sit(m.mixed)
            hold(undefined)
            count(0)
          }}
          off={!swaps && held === undefined}
        />
      </Row>
      <Say>
        {held !== undefined
          ? 'Now tap the stone that it should change places with.'
          : calls <= 14
            ? 'Each crew has one color. Nobody waits, and the same 16 stones need 14 calls instead of 24.'
            : 'Tap a red stone and then a blue one, and they change places.'}
      </Say>
    </>
  )
}

// One column for each person: how long they work, and how long they only wait.
function Loads({ work, label }: { work: number[]; label: string }) {
  const most = Math.max(...work, 1),
    w = 400 / work.length
  return (
    <Stage h={96} label={label}>
      {work.map((v, i) => (
        <g key={i}>
          <rect
            x={i * w + 1}
            y={4}
            width={w - 2}
            height={88}
            rx="2"
            fill="color-mix(in srgb, var(--ink) 9%, transparent)"
          />
          <rect
            x={i * w + 1}
            y={92 - (88 * v) / most}
            width={w - 2}
            height={(88 * v) / most}
            rx="2"
            fill={v === most ? '#e2583c' : '#3f7de8'}
          />
        </g>
      ))}
    </Stage>
  )
}
const shapes: [number, number][] = [
  [32, 1],
  [16, 2],
  [8, 4],
  [4, 8],
]
const heat = (n: number) =>
  n >= m.board.limit
    ? '#15171b'
    : ['#dcecff', '#a9ccff', '#6f9dff', '#3f7de8', '#ffcf4a', '#ff9d5c', '#e2583c'][
        Math.min(6, Math.floor(Math.log2(n) * 1.17))
      ]
export function FractalSim({ set: _ }: { set: Sims['fractal'] }) {
  const [view, look] = useState(0),
    [s, cut] = useState(0),
    [crew, point] = useState(21)
  const work = useMemo(() => m.heights(view), [view]),
    [w, h] = shapes[s],
    all = useMemo(() => m.shifts(work, w, h), [work, w, h]),
    mine = all.crews[crew],
    most = Math.max(...mine)
  return (
    <>
      <Goal now={{ whole: view === 0 ? 1 : 0, calls: all.beats }} />
      <Pick
        label="Part of the picture"
        value={view}
        set={look}
        options={m.views.map((v, i) => [i, v.name])}
      />
      <Pick
        label="A crew covers"
        value={s}
        set={cut}
        options={shapes.map(([a, b], i) => [i, `${a} × ${b}`] as const)}
      />
      <Wall
        g={{ wide: m.board.wide, high: m.board.high, cells: work.map(heat) }}
        blocks={[w, h]}
        hot={[crew]}
        label={`The rounds that each stone needs, with crew ${crew} marked`}
      />
      <Slide label="Look at crew" value={crew} set={point} max={63} />
      <Loads
        work={mine}
        label={`Crew ${crew}: the longest of its 32 people needs ${most} rounds, the shortest ${Math.min(...mine)}`}
      />
      <Stats
        items={[
          ['Calls for all 64 crews', all.beats.toLocaleString('en-US')],
          ['Hands busy', percent(all.busy)],
          ['This crew', `${most} rounds`],
        ]}
      />
      <Say>
        {most === Math.min(...mine)
          ? 'Everybody in this crew needs the same number of rounds. Nobody waits.'
          : `In this crew, the first one is done after ${plural(Math.min(...mine), 'round')} and waits for the one who needs ${most}.`}
      </Say>
    </>
  )
}

const names: Record<m.Spot, string> = {
  before: 'Before the if',
  in: 'In both branches',
  after: 'After the if',
}
export function MeetagainSim({ set: _ }: { set: Sims['meetagain'] }) {
  const [spots, put] = useState<Record<string, m.Spot>>({ measure: 'in', glue: 'in', press: 'in' })
  const p = m.branchPlan(spots),
    at = (s: m.Spot) => m.chores.filter((c) => c.both && spots[c.key] === s),
    inside = (color: string) =>
      m.chores
        .filter((c) => c.key === 'lay' || spots[c.key] === 'in')
        .map((c) => '  ' + (c.key === 'lay' ? `lay_${color}(i);` : c.code))
        .join('\n'),
    code = [
      ...at('before').map((c) => c.code),
      'if (is_red[i]) {',
      inside('red'),
      '} else {',
      inside('blue'),
      '}',
      ...at('after').map((c) => c.code),
    ].join('\n')
  return (
    <>
      <Goal now={{ beats: p.beats, right: p.right ? 1 : 0 }} />
      {m.chores
        .filter((c) => c.both)
        .map((c) => (
          <Pick
            key={c.key}
            label={`${c.say} takes ${c.beats} calls`}
            value={spots[c.key]}
            set={(s) => put({ ...spots, [c.key]: s })}
            options={(['before', 'in', 'after'] as const).map((s) => [s, names[s]] as const)}
          />
        ))}
      <pre className="rg-mono">{code}</pre>
      <Bars
        label="Calls for everybody and calls for one group"
        rows={[
          {
            name: 'All 32 together',
            part: (p.together * p.beats) / 54,
            say: `${p.together * p.beats} calls`,
            hue: 'good',
          },
          {
            name: 'Only one group',
            part: 1 - p.together ? ((1 - p.together) * p.beats) / 54 : 0,
            say: `${Math.round((1 - p.together) * p.beats)} calls`,
            hue: 'bad',
          },
        ]}
      />
      <Stats items={[['Calls for a mixed crew', p.beats]]} />
      <Say>
        {!p.right
          ? p.wrong.includes('press')
            ? 'Now the stone is pressed before it’s laid. That’s quick, and it’s wrong.'
            : p.wrong.includes('lay')
              ? 'The stone is laid before the glue is mixed. It won’t stay on the wall.'
              : 'The glue is mixed before anybody knows the size.'
          : p.beats === 54
            ? 'Both branches have nearly the same lines. A mixed crew hears all of them twice.'
            : p.beats > 30
              ? 'Better. Whatever stands outside of the if is said once, for everybody.'
              : 'Only what’s really different is still inside. The crew splits up for 6 calls and comes together again.'}
      </Say>
    </>
  )
}

export function CpuvectorsSim({ set: _ }: { set: Sims['cpuvectors'] }) {
  const [wide, pick] = useState(4),
    [mask, cover] = useState(false),
    [n, many] = useState(100)
  const v = m.vectors(n, wide, mask)
  let at = 0
  return (
    <>
      <Goal now={{ numbers: n, commands: v.count }} />
      <Slide label="Numbers" value={n} set={many} min={8} max={128} />
      <Pick
        label="One command takes"
        value={wide}
        set={pick}
        options={[
          [1, 'one number'],
          [4, '4 (SSE)'],
          [8, '8 (AVX2)'],
          [16, '16 (AVX-512)'],
        ]}
      />
      <Row>
        <Toggle on={mask} set={cover}>
          Use a mask for the rest
        </Toggle>
      </Row>
      <div className="mo-vectors" aria-label={`${n} numbers in ${plural(v.count, 'command')}`}>
        {v.steps.map((s, k) => {
          const from = at
          at += s
          return (
            <span key={k} className={s < wide ? 'rest' : ''}>
              {range(wide > 1 && (s === wide || mask) ? wide : 1).map((i) => (
                <i key={from + i} className={i < s ? 'on' : ''} />
              ))}
            </span>
          )
        })}
      </div>
      <Stats
        items={[
          ['Commands', v.count],
          ['Quicker than one by one', `${v.times.toFixed(1)}×`],
          ['Left over', v.rest],
        ]}
      />
      <Say>
        {wide === 1
          ? 'One number per command: that’s how a loop runs without any vectors.'
          : !v.rest
            ? 'It comes out even, so there’s nothing left over.'
            : mask
              ? `The last command only counts for ${plural(v.rest, 'number')}. The other places are switched off, exactly like in a crew.`
              : `The last ${v.rest} don’t fill a command, so they’re done one by one. That’s ${plural(v.rest, 'more command')}.`}
      </Say>
    </>
  )
}

export function NextcrewSim({ set: _ }: { set: Sims['nextcrew'] }) {
  const [crews, many] = useState(1),
    [work, lay] = useState(4),
    [wait, far] = useState(20)
  const d = m.callerDay(crews, work, wait)
  return (
    <>
      <Goal now={{ busy: Math.round(d.share * 100), crews, wait }} />
      <Slide label="Crews in the room" value={crews} set={many} min={1} max={10} />
      <Slide label="Calls until they need stones" value={work} set={lay} min={2} max={12} />
      <Slide label="Beats until the stones come" value={wait} set={far} min={4} max={40} />
      <Shifts
        rows={d.rows.map((bars, k) => ({ name: `Crew ${k}`, bars }))}
        unit="beats"
        end={72}
        label={`${plural(crews, 'crew')}: the caller is busy ${percent(d.share)} of the time`}
      />
      <Stats
        items={[
          ['The caller speaks', percent(d.share)],
          ['Crews needed for 100%', Math.ceil((work + wait) / work)],
        ]}
      />
      <Say>
        {d.share < 0.5
          ? 'Most of the time, everybody waits, and nobody says a word.'
          : d.share < 1
            ? 'Better. But there’s still a gap before the first crew has its stones.'
            : crews > Math.ceil((work + wait) / work)
              ? 'The caller can’t speak more than all the time. The extra crews only wait longer.'
              : 'When the last crew has had its turn, the stones of the first one have just arrived.'}
      </Say>
    </>
  )
}

export function RoomforSim({ set: _ }: { set: Sims['roomfor'] }) {
  const [pockets, sew] = useState(60),
    [size, cut] = useState(256),
    [shelf, build] = useState(16)
  const f = m.fits(pockets, size, shelf),
    why = {
      seats: 'All the seats are taken. That’s as full as a room can be.',
      rooms: `There are only ${m.room.blocks} places for blocks. Larger blocks would fill the room.`,
      pockets: `The pockets are used up: ${size} threads with ${pockets} each need ${(size * pockets).toLocaleString('en-US')} per block.`,
      shelf: `The shelf is full: ${f.blocks + 1} blocks with ${shelf} KB each would be more than ${m.room.shelf} KB.`,
    }
  return (
    <>
      <Goal now={{ crews: f.crews, shelf }} />
      <Slide label="Registers per thread" value={pockets} set={sew} min={16} max={128} step={4} />
      <Pick
        label="Threads in a block"
        value={size}
        set={cut}
        options={[64, 128, 256, 512, 1024].map((n) => [n, n.toLocaleString('en-US')] as const)}
      />
      <Slide label="Shared memory per block" value={shelf} set={build} max={48} show={`${shelf} KB`} />
      <div className="mo-room" aria-label={`${f.crews} of 64 crews fit in the room`}>
        {range(64).map((i) => (
          <i key={i} className={i < f.crews ? (Math.floor(i / (size / 32)) % 2 ? 'odd' : 'even') : ''} />
        ))}
      </div>
      <Bars
        label="What’s used up in the room"
        rows={(
          [
            ['Seats for crews', 'seats', `${f.crews} of 64`],
            ['Places for blocks', 'rooms', `${f.blocks} of 32`],
            ['Registers', 'pockets', percent(f.used.pockets)],
            ['Shared memory', 'shelf', percent(f.used.shelf)],
          ] as const
        ).map(([name, key, say]) => ({
          name,
          part: f.used[key],
          say,
          hue: f.tight === key ? 'warm' : 'cool',
        }))}
      />
      <Say>
        {f.blocks
          ? f.crews === 64
            ? why.seats
            : why[f.tight]
          : 'Not even one block fits in the room like this.'}
      </Say>
    </>
  )
}

export function SortfirstSim({ set: _ }: { set: Sims['sortfirst'] }) {
  const [job, take] = useState(0),
    [plan, how] = useState<m.Plan>('come'),
    [seen, note] = useState<string[]>([])
  const r = m.shiftPlan(job, plan),
    plain = m.shiftPlan(job, 'come'),
    all = [
      ...new Set([
        ...seen,
        ...(plan === 'come'
          ? []
          : [r.beats * 3 <= plain.beats ? 'much' : r.beats === plain.beats ? 'none' : 'some']),
      ]),
    ],
    most = 24
  const turn =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      note(all)
      set(v)
    }
  const rows = plan === 'refill' ? r.lists.map((l) => l) : r.crews
  return (
    <>
      <Goal now={{ much: all.includes('much') ? 1 : 0, none: all.includes('none') ? 1 : 0 }} />
      <Pick
        label="The stones"
        value={job}
        set={turn(take)}
        options={m.jobs.map((j, i) => [i, j.name] as const)}
      />
      <Pick
        label="How they’re handed out"
        value={plan}
        set={turn(how)}
        options={[
          ['come', 'As they come'],
          ['sort', 'Sorted first'],
          ['refill', 'Next one as soon as you’re done'],
        ]}
      />
      {plan === 'refill' ? (
        <Shifts
          rows={rows.map((l, k) => {
            let at = 0
            return {
              name: `Person ${k}`,
              bars: l.map((w) => ({
                from: at,
                to: (at += w),
                say: '',
                kind: w > 12 ? ('hot' as const) : undefined,
              })),
            }
          })}
          unit=""
          end={Math.max(r.beats, 1)}
          label={`Eight people take one stone after the other and are done after ${r.beats} beats`}
        />
      ) : (
        <div className="mo-loads">
          {rows.map((c, k) => (
            <div key={k} style={{ flexGrow: 1 }}>
              <span aria-label={`Crew ${k} needs ${Math.max(...c)} beats`}>
                {c.map((w, i) => (
                  <i
                    key={i}
                    className={w === Math.max(...c) ? 'top' : ''}
                    style={
                      {
                        height: `${(100 * w) / most}%`,
                        '--full': `${(100 * Math.max(...c)) / w}%`,
                      } as object
                    }
                  />
                ))}
              </span>
              <small>{Math.max(...c)}</small>
            </div>
          ))}
        </div>
      )}
      <Stats
        items={[
          ['Beats in all', r.beats],
          ['Without a plan', plain.beats],
          ['Hands busy', percent(r.busy)],
        ]}
      />
      <Say>
        {plan === 'come'
          ? r.busy > 0.99
            ? 'All stones are alike, so every crew is finished at the same moment.'
            : 'Each crew takes as long as its hardest stone, and the others watch.'
          : r.beats === plain.beats
            ? 'No difference at all. If all the stones are alike, a plan only costs time.'
            : plan === 'sort'
              ? 'The hard ones sit together now. Their crew takes long, and all the others are done early.'
              : 'Nobody waits for the others. Only at the very end, a few seats are empty.'}
      </Say>
    </>
  )
}
