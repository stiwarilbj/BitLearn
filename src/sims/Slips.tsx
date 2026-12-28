import { useMemo, useState } from 'react'
import { css, lay } from '../run/gpu/pictures'
import { Wall } from '../read/Stones.tsx'
import { Shifts } from '../read/Strings'
import { Goal, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Log } from './Rig'
import { Part, Side } from './Reef'
import { Facts } from './Cast'
import * as m from './slips'
import type { Sims } from './model'
import './mosaic.css'

// One Recipe, Many Hands
const two = (on: boolean[]) => ({
  wide: m.wide,
  high: m.all / m.wide,
  cells: on.map((v) => (v ? '#3f7de8' : '#f3d9a4')),
})
export function OnesheetSim({ set: _ }: { set: Sims['onesheet'] }) {
  const [a, group] = useState(1),
    [b, every] = useState(2),
    [c, first] = useState(1),
    [k, pick] = useState(0),
    [done, tick] = useState<string[]>([])
  const now = m.sheetRule(a, b, c),
    same = m.matches(now, m.sheetRule(...m.plans[k].rule)),
    hits = m.plans.filter((p) => m.matches(now, m.sheetRule(...p.rule)) === m.all).map((p) => p.name),
    all = [...new Set([...done, ...hits])]
  // Whoever moves on keeps the plans that are done.
  const turn = (set: (n: number) => void) => (n: number) => {
    tick(all)
    set(n)
  }
  return (
    <>
      <Goal now={{ plans: all.length }} />
      <pre className="rg-mono">{`int i = threadIdx.x;
wall[i] = i / ${a} % ${b} < ${c} ? BLUE : SAND;`}</pre>
      <Slide label="Divide i by" value={a} set={turn(group)} min={1} max={16} />
      <Slide label="Start again after" value={b} set={turn(every)} min={1} max={16} />
      <Slide label="How many are blue" value={c} set={turn(first)} min={1} max={8} />
      <Pick
        label="The plan"
        value={k}
        set={turn(pick)}
        options={m.plans.map((p, i) => [i, p.name + (all.includes(p.name) ? ' ✓' : '')] as const)}
      />
      <Side>
        <Part name="The plan">
          <Wall g={two(m.sheetRule(...m.plans[k].rule))} label={'The plan: ' + m.plans[k].name} />
        </Part>
        <Part name="What 128 threads lay">
          <Wall g={two(now)} label={`The wall. ${same} of 128 stones match the plan`} />
        </Part>
      </Side>
      <Say>
        {same === m.all
          ? 'Every stone is right, and all threads had the same line.'
          : `${same} of 128 stones are like the plan. Thread 6 works out ${Math.floor(6 / a) % b}, so it takes ${Math.floor(6 / a) % b < c ? 'blue' : 'sand'}.`}
      </Say>
    </>
  )
}

const tints = ['#9fc3ff', '#ffe08a', '#7fe5b4', '#ffb9a6', '#cbb5ff', '#8fe3ee']
export function WhereamiSim({ set: _ }: { set: Sims['whereami'] }) {
  const [x, across] = useState(10),
    [y, down] = useState(5),
    [size, cut] = useState(8)
  const { wide, high } = m.field,
    w = m.whoLays(x, y, size),
    s = 400 / wide
  return (
    <>
      <Goal now={{ size, ...w }} />
      <Pick
        label="Threads in a block"
        value={size}
        set={cut}
        options={[
          [4, '4 × 4'],
          [8, '8 × 8'],
          [16, '16 × 16'],
        ]}
      />
      <Slide label="Stone: x" value={x} set={across} max={wide - 1} />
      <Slide label="Stone: y" value={y} set={down} max={high - 1} />
      <Stage
        h={high * s}
        label={`Stone ${x}, ${y} belongs to thread ${w.tx}, ${w.ty} of block ${w.bx}, ${w.by}`}
        tap={(a, b) => {
          across(Math.min(wide - 1, Math.floor(a / s)))
          down(Math.min(high - 1, Math.floor(b / s)))
        }}
      >
        {range((wide / size) * (high / size)).map((i) => {
          const bx = i % (wide / size),
            by = Math.floor(i / (wide / size)),
            on = bx === w.bx && by === w.by
          return (
            <rect
              key={i}
              x={bx * size * s + 0.7}
              y={by * size * s + 0.7}
              width={size * s - 1.4}
              height={size * s - 1.4}
              rx="2"
              fill={tints[(bx + by * 2) % 6]}
              opacity={on ? 1 : 0.45}
              stroke={on ? 'var(--ink)' : 'none'}
              strokeWidth="2"
            />
          )
        })}
        <path
          d={`M${range(size - 1)
            .map((i) => {
              const at = (w.bx * size + i + 1) * s,
                low = (w.by * size + i + 1) * s
              return `${at} ${w.by * size * s}v${size * s}M${w.bx * size * s} ${low}h${size * s}`
            })
            .join('M')}`}
          stroke="#15171b"
          strokeWidth="0.6"
          opacity="0.5"
        />
        <rect
          x={x * s}
          y={y * s}
          width={s}
          height={s}
          fill="#e2583c"
          stroke="#15171b"
          strokeWidth="1.5"
        />
      </Stage>
      <Facts
        list={[
          { name: 'blockIdx.x, blockIdx.y', say: `${w.bx}, ${w.by}` },
          { name: 'threadIdx.x, threadIdx.y', say: `${w.tx}, ${w.ty}` },
        ]}
      />
      <pre className="rg-mono">{`x = blockIdx.x * blockDim.x + threadIdx.x
  = ${w.bx} * ${size} + ${w.tx} = ${x}
y = blockIdx.y * blockDim.y + threadIdx.y
  = ${w.by} * ${size} + ${w.ty} = ${y}`}</pre>
    </>
  )
}

export function CutcrewsSim({ set: _ }: { set: Sims['cutcrews'] }) {
  const [n, stones] = useState(200),
    [size, crew] = useState(64),
    [up, round] = useState(false),
    [check, look] = useState(false)
  const c = m.cut(n, size, up, check)
  return (
    <>
      <Goal now={{ stones: n, missing: c.missing, outside: c.outside }} />
      <Slide label="Stones" value={n} set={stones} min={20} max={320} step={10} />
      <Pick
        label="People in a crew"
        value={size}
        set={crew}
        options={[
          [32, '32'],
          [64, '64'],
          [128, '128'],
        ]}
      />
      <Row>
        <Toggle on={up} set={round}>
          Round the number of crews up
        </Toggle>
        <Toggle on={check} set={look}>
          Everybody checks i &lt; {n}
        </Toggle>
      </Row>
      <pre className="rg-mono">{`lay<<<${up ? `(${n} + ${size - 1})` : n} / ${size}, ${size}>>>(wall);   // ${plural(c.crews, 'crew')}
${check ? `if (i < ${n}) wall[i] = BLUE;` : 'wall[i] = BLUE;'}`}</pre>
      <div
        className="mo-crews"
        role="img"
        aria-label={`${c.laid} stones laid, ${c.missing} missing, ${c.outside} outside of the wall`}
      >
        {range(Math.max(1, Math.ceil(Math.max(n, c.hands) / size))).map((k) => (
          <p key={k} style={{ '--wide': 32 } as object}>
            {range(size).map((i) => {
              const at = k * size + i,
                there = at < c.hands
              return (
                <i
                  key={i}
                  className={
                    at < n ? (there ? 'good' : 'miss') : there ? (check ? 'idle' : 'bad') : 'none'
                  }
                />
              )
            })}
          </p>
        ))}
      </div>
      <Stats
        items={[
          ['Stones laid', c.laid],
          ['Forgotten', c.missing],
          ['Laid beyond the wall', c.outside],
        ]}
      />
      <Say>
        {c.missing
          ? `${n} divided by ${size} is ${c.crews}, and the rest falls under the table. ${plural(c.missing, 'stone is', 'stones are')} never laid.`
          : c.outside
            ? `The last crew doesn’t know that the wall has ended. ${plural(c.outside, 'person writes', 'people write')} into somebody else’s memory.`
            : c.over
              ? `Everything is right. ${plural(c.over, 'person', 'people')} in the last crew came along for nothing, and that’s fine.`
              : 'It comes out even, so nobody is too many.'}
      </Say>
    </>
  )
}

const tasks: [m.Step, string, string][] = [
  ['room', 'Get a room', 'cudaMalloc(&there, 16)'],
  ['there', 'Truck there', 'cudaMemcpy(there, here, …)'],
  ['work', 'Start the crew', 'twice<<<1, 4>>>(there)'],
  ['back', 'Truck back', 'cudaMemcpy(here, there, …)'],
  ['print', 'Read it in the office', 'printf(…, here[3])'],
  ['free', 'Give the room back', 'cudaFree(there)'],
]
export function TwohousesSim({ set: _ }: { set: Sims['twohouses'] }) {
  const [h, set] = useState(m.fresh)
  const box = (list: (number | null)[], name: string) => (
    <div
      className="mo-seats four"
      role="img"
      aria-label={`${name}: ${list.map((v) => v ?? 'garbage').join(', ')}`}
    >
      {list.map((v, i) => (
        <span
          key={i}
          className={v === null ? 'none' : v === (i + 1) * 2 ? 'good' : v === i + 1 ? 'cool' : 'bad'}
        >
          {v ?? '?'}
        </span>
      ))}
    </div>
  )
  return (
    <>
      <Goal now={{ right: h.right ? 1 : 0, steps: h.right ? h.steps : 99 }} />
      <Side wide={170}>
        <Part name="Office: here">{box(h.office, 'In the office')}</Part>
        <Part name="Hall: there">
          {h.hall ? box(h.hall, 'In the hall') : <p className="mo-none">No room yet</p>}
        </Part>
      </Side>
      <div className="mo-tasks" role="group" aria-label="What’s next?">
        {tasks.map(([key, name, code]) => (
          <button key={key} aria-label={name} onClick={() => set((o) => m.act(o, key))}>
            <b>{name}</b>
            <code>{code}</code>
          </button>
        ))}
      </div>
      <Log
        label="What happened"
        items={h.log.slice(-6).map((l, i) => ({
          at: String(Math.max(0, h.log.length - 6) + i + 1),
          say: l.say,
          hue: l.ok ? undefined : ('bad' as const),
        }))}
      />
      <Row>
        <Reset run={() => set(m.fresh())} off={!h.steps} />
      </Row>
    </>
  )
}

export function OrderslipSim({ set: _ }: { set: Sims['orderslip'] }) {
  const [wait, stop] = useState<m.Wait>('never'),
    [first, hurry] = useState(true)
  const d = m.slipDay(wait, first)
  return (
    <>
      <Goal now={{ right: d.right ? 1 : 0, time: d.time }} />
      <Pick
        label="What does the office do first?"
        value={first ? 1 : 0}
        set={(v) => hurry(!!v)}
        options={[
          [1, 'Look at the wall'],
          [0, 'Its other work'],
        ]}
      />
      <Pick
        label="When does it wait for the crew?"
        value={wait}
        set={stop}
        options={[
          ['never', 'Never'],
          ['early', 'Right after the slip'],
          ['late', 'Just before it looks'],
        ]}
      />
      <Shifts
        label={`The office is done after ${d.time} microseconds and has ${d.right ? 'seen the finished wall' : 'looked too early'}`}
        end={115}
        unit="µs"
        rows={[
          { name: 'Office', bars: d.bars },
          { name: 'Crew', bars: [{ from: m.slip.start, to: d.done, say: 'lays stones' }] },
        ]}
        mark={{ at: d.done, say: 'wall is done' }}
      />
      <Say>
        {d.right
          ? d.time > 90
            ? `Correct, but the office has been idle for a long time. Everything takes ${d.time} microseconds.`
            : `Correct, and both were busy at the same time. Everything takes ${d.time} microseconds.`
          : 'The office has looked at a wall that isn’t finished. Sometimes it’s nearly done, sometimes it’s empty, and there’s no error.'}
      </Say>
    </>
  )
}

export function ShearSim({ set: _ }: { set: Sims['shear'] }) {
  const [w, set] = useState(45),
    [y, row] = useState(12)
  const cells = m.sheared(w),
    from = y * w
  return (
    <>
      <Goal now={{ off: Math.abs(w - 48) }} />
      <pre className="rg-mono">{`color = line[y * ${w} + x];`}</pre>
      <Slide label="Width in the formula" value={w} set={set} min={40} max={56} />
      <Wall
        g={{ wide: 48, high: 30, cells: cells.map((c) => (c === null ? null : css(c))) }}
        label={w === 48 ? 'A fish' : 'A fish whose rows are shifted against each other'}
      />
      <Slide label="Look at row" value={y} set={row} max={29} />
      <Stage h={76} label={`Row ${y} starts at place ${from} of the line`}>
        <g className="mo-road">
          {lay('fish', 48, 30)
            .slice(y * 48 - Math.min(24, y * 48), y * 48 - Math.min(24, y * 48) + 96)
            .map((c, i) => (
              <rect key={i} x={8 + i * 4} y={26} width={3.4} height={20} fill={css(c)} stroke="none" />
            ))}
          {(() => {
            const start = y * 48 - Math.min(24, y * 48),
              at = 8 + (from - start) * 4
            return at < -180 || at > 392 ? null : (
              <>
                <rect
                  x={at}
                  y={22}
                  width={192}
                  height={28}
                  fill="none"
                  rx="3"
                  stroke="var(--ink)"
                  strokeWidth="3"
                />
                <text x={Math.max(8, Math.min(330, at))} y={14}>{`${y} × ${w} = ${from}`}</text>
              </>
            )
          })()}
          <text className="soft" x="8" y="68">
            A piece of the line, with the 48 stones that row {y} takes
          </text>
        </g>
      </Stage>
      <Say>
        {w === 48
          ? 'Every row starts where it should.'
          : `Each row starts ${plural(Math.abs(w - 48), 'stone')} too ${w < 48 ? 'early' : 'late'} compared with the one above it, and that adds up.`}
      </Say>
    </>
  )
}

export function PhrasebookSim({ set: _ }: { set: Sims['phrasebook'] }) {
  const [t, speak] = useState(0),
    [w, ask] = useState(0),
    [seen, note] = useState<string[]>(['0 0'])
  const go = (a: number, b: number) => {
    speak(a)
    ask(b)
    note((all) => (all.includes(a + ' ' + b) ? all : [...all, a + ' ' + b]))
  }
  const far = seen.filter((s) => s[0] !== '0'),
    tongue = m.tongues[t]
  return (
    <>
      <Goal
        now={{
          words: new Set(far.map((s) => s.slice(2))).size,
          tongues: new Set(far.map((s) => s[0])).size,
        }}
      />
      <Pick
        label="Language"
        value={t}
        set={(v) => go(v, w)}
        options={m.tongues.map((x, i) => [i, x.name] as const)}
      />
      <pre className="rg-mono">{tongue.code}</pre>
      <Pick
        label="In CUDA, it’s called"
        value={w}
        set={(v) => go(t, v)}
        options={m.words.map((x, i) => [i, x] as const)}
      />
      <Facts
        list={[
          { name: `In ${tongue.name}`, say: <code>{tongue.said[w]}</code>, hue: 'hot' },
          { name: 'Runs on', say: tongue.made },
        ]}
      />
    </>
  )
}

export function SoftedgesSim({ set: _ }: { set: Sims['softedges'] }) {
  const [weights, weigh] = useState<[number, number, number]>([1, 1, 1]),
    [rounds, again] = useState(1),
    [careful, look] = useState(false)
  const g = useMemo(() => {
      const c = m.treat(weights, rounds, careful)
      return { wide: 48, high: 30, cells: c.map(css) }
    }, [weights, rounds, careful]),
    dark = careful ? 0 : m.darkEdge(weights, rounds),
    name = Object.entries(m.looksLike).find(([, w]) => w.join() === weights.join())?.[0] ?? ''
  const put = (i: number) => (v: number) =>
    weigh(weights.map((w, k) => (k === i ? v : w)) as [number, number, number])
  return (
    <>
      <Goal now={{ rounds, dark, soft: weights.every((w) => w > 0) ? 1 : 0 }} />
      <Pick
        label="What the neighbors count"
        value={name}
        set={(k) => weigh(m.looksLike[k])}
        options={Object.keys(m.looksLike).map((k) => [k, k] as const)}
      />
      <Side wide={190}>
        <Wall g={g} label={`The fish after ${plural(rounds, 'round')}`} />
        <div
          className="mo-seats three"
          role="img"
          aria-label={`Weights: center ${weights[0]}, sides ${weights[1]}, corners ${weights[2]}`}
        >
          {[2, 1, 2, 1, 0, 1, 2, 1, 2].map((k, i) => (
            <span key={i} className={k ? (weights[k] < 0 ? 'bad' : '') : 'warm'}>
              {weights[k]}
            </span>
          ))}
        </div>
      </Side>
      <Slide label="Weight of the center" value={weights[0]} set={put(0)} min={0} max={9} />
      <Slide label="Weight of the four sides" value={weights[1]} set={put(1)} min={-1} max={3} />
      <Slide label="Weight of the corners" value={weights[2]} set={put(2)} min={-1} max={3} />
      <Slide label="Rounds" value={rounds} set={again} min={1} max={6} />
      <Row>
        <Toggle on={careful} set={look}>
          At the edge, only count neighbors that exist
        </Toggle>
      </Row>
      <Say>
        {dark > 2
          ? `The outer stones are ${dark}% too dark. They’ve counted neighbors that don’t exist as black.`
          : 'The edge is as bright as it should be.'}
      </Say>
    </>
  )
}
