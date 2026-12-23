import { useMemo, useState } from 'react'
import { Pause, Play, Plus, Shuffle, StepForward, Undo2, Utensils } from 'lucide-react'
import type { Evict, Policy, Program, Sims } from './model'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  paint,
  range,
  useClock,
} from './kit'
import { dice } from './goal'
import { pages } from './algorithms'
import {
  act,
  advance,
  cells,
  claim,
  emptyHeap,
  everyOrder,
  finished,
  giveBack,
  locked,
  oneLevel,
  opening,
  plan,
  programs,
  route,
  seats,
  type Block,
  type Fit,
  type Manners,
  type Table,
} from './system'

const rules: [Policy, string, string][] = [
  ['fifo', 'First come, first served', 'Whoever came first runs until the end.'],
  ['short', 'Shortest job', 'The shortest waiting job goes next and isn’t interrupted.'],
  ['left', 'Shortest time left', 'A newcomer with less work left takes over at once.'],
  ['turns', 'Round robin', 'Everyone gets a slice of time and then goes to the back of the line.'],
  [
    'levels',
    'Levels',
    'New jobs start at the top. Using up a whole slice moves a job down, where slices are longer.',
  ],
]
export function Sched({ set }: { set: Sims['sched'] }) {
  const [jobs, put] = useState(() => set.jobs.map((j) => [j[0], j[1], j[2] ?? 0])),
    [policy, choose] = useState<Policy>(set.policy ?? 'fifo'),
    [slice, cut] = useState(set.slice ?? 2),
    [cost, pay] = useState(set.cost ?? 0),
    [held, hold] = useState(0),
    [at, move] = useState(0)
  const p = useMemo(() => plan(jobs, policy, slice, cost), [jobs, policy, slice, cost])
  const total = p.row.length,
    shown = at || total
  const [on, turn] = useClock(() => {
    if (shown >= total) return false
    move(shown + 1)
  }, 160)
  const wait = jobs.map((j, i) => p.end[i] - j[0] - j[1] - Math.max(0, j[1] - 1) * j[2]),
    answer = jobs.map((j, i) => p.first[i] - j[0]),
    whole = jobs.map((j, i) => p.end[i] - j[0]),
    mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length
  const w = 372 / total,
    row = Math.min(34, 150 / jobs.length)
  const change = (i: number, k: number, v: number) => {
    put(jobs.map((j, x) => (x === i ? j.map((o, y) => (y === k ? v : o)) : j)))
    move(0)
  }
  const h = Math.min(held, jobs.length - 1)
  return (
    <>
      <Goal
        now={{
          wait: mean(wait),
          response: mean(answer),
          turnaround: mean(whole),
          switches: p.switches,
          worst: Math.max(...wait),
        }}
      />
      <Stage
        h={jobs.length * row + 50}
        live
        label={`A timeline of ${total} ticks. Choose a job to change it.`}
      >
        {jobs.map((j, i) => (
          <g key={i} transform={`translate(0 ${4 + i * row})`}>
            <Hit label={`Change job ${'ABCDEF'[i]}`} on={i === h} run={() => hold(i)}>
              <rect
                width={22}
                height={row - 6}
                rx={5}
                className="sim-dot"
                fill={paint(i)}
                strokeWidth={i === h ? 4 : 2}
              />
              <text x={11} y={row / 2 + 1.5} textAnchor="middle" className="on">
                {'ABCDEF'[i]}
              </text>
            </Hit>
            <rect
              x={28 + j[0] * w}
              width={Math.max(0, Math.min(shown, p.end[i]) - j[0]) * w}
              height={row - 6}
              rx={3}
              fill={paint(i)}
              opacity={0.25}
            />
            {p.row
              .slice(0, shown)
              .map(
                (r, t) =>
                  r === i && (
                    <rect key={t} x={28 + t * w} width={w + 0.3} height={row - 6} fill={paint(i)} />
                  ),
              )}
          </g>
        ))}
        {p.row.slice(0, shown).map((r, t) => (
          <rect
            key={t}
            x={28 + t * w}
            y={jobs.length * row + 8}
            width={w}
            height={18}
            fill={r === -2 ? '#3a3f4b' : r < 0 ? 'var(--shade)' : paint(r)}
            stroke="var(--bg)"
            strokeWidth={0.6}
          />
        ))}
        <text x={28} y={jobs.length * row + 42} className="small">
          0
        </text>
        <text x={398} y={jobs.length * row + 42} textAnchor="end" className="small">
          {total} ticks
        </text>
      </Stage>
      <Say>{rules.find((r) => r[0] === policy)![2]}</Say>
      <Stats
        items={[
          ['Average wait', mean(wait).toFixed(1)],
          ['Until first answer', mean(answer).toFixed(1)],
          ['Until finished', mean(whole).toFixed(1)],
          ['Switches', p.switches],
        ]}
      />
      <Pick
        label="Who goes next"
        options={rules.map((r) => [r[0], r[1]] as const)}
        value={policy}
        set={(v) => (choose(v), move(0))}
      />
      {(policy === 'turns' || policy === 'levels') && (
        <Slide label="Time slice" min={1} max={12} value={slice} set={(v) => (cut(v), move(0))} />
      )}
      <Options
        set={set}
        items={[
          [
            'cost',
            <Slide label="Ticks lost per switch" max={3} value={cost} set={(v) => (pay(v), move(0))} />,
          ],
          [
            'edit',
            <div className="sim-tray">
              <b>
                Job {'ABCDEF'[h]}, {jobs[h][2] ? 'which keeps pausing' : 'which only computes'}
              </b>
              <Slide label="Arrives at" max={20} value={jobs[h][0]} set={(v) => change(h, 0, v)} />
              <Slide label="Work" min={1} max={20} value={jobs[h][1]} set={(v) => change(h, 1, v)} />
              <Slide
                label="Pause after every tick"
                max={4}
                value={jobs[h][2]}
                set={(v) => change(h, 2, v)}
              />
            </div>,
          ],
        ]}
      />

      <Row>
        <Do
          main
          run={() => {
            if (shown >= total) move(1)
            turn(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Watch it run'}
        </Do>
        <Do
          off={jobs.length > 5}
          run={() => {
            put([...jobs, [jobs.length * 2, 3, 0]])
            hold(jobs.length)
            move(0)
          }}
        >
          <Plus />
          Another job
        </Do>
        <Do off={jobs.length < 2} run={() => (put(jobs.filter((_, i) => i !== h)), move(0))}>
          Remove {'ABCDEF'[h]}
        </Do>
      </Row>
      <p className="sim-note">
        Dark squares are the cost of switching, and pale bars show a job that waits.
      </p>
    </>
  )
}

const evict: [Evict, string, string][] = [
  ['fifo', 'Oldest', 'The page that came first has to go.'],
  ['lru', 'Longest unused', 'The page that wasn’t used for the longest time has to go.'],
  [
    'clock',
    'Clock',
    'The hand skips pages that were used, takes away their mark and removes the first one without it.',
  ],
  [
    'best',
    'Perfect',
    'It looks into the future and removes the page that’s needed last. No real system can do this.',
  ],
]
export function Paging({ set }: { set: Sims['paging'] }) {
  const first = set.refs.split(' ').map(Number)
  const [refs, put] = useState(first),
    [frames, size] = useState(set.frames ?? 3),
    [policy, choose] = useState<Evict>(set.policy ?? 'fifo'),
    [at, move] = useState(first.length)
  const run = useMemo(() => pages(refs, frames, policy), [refs, frames, policy])
  const shown = Math.min(at, refs.length),
    now = run[shown - 1]
  const [on, turn] = useClock(() => {
    if (shown >= refs.length) return false
    move(shown + 1)
  }, 600)
  const faults = run.slice(0, shown).filter((r) => !r.hit).length
  const w = Math.min(26, 388 / Math.max(1, refs.length))
  return (
    <>
      <Goal
        now={
          shown === refs.length && refs.length > 5
            ? { faults, hits: shown - faults, frames, asks: refs.length }
            : { frames, asks: refs.length }
        }
      />
      <Stage
        h={34 + frames * 25 + 22}
        label={`${refs.length} requests with ${frames} frames and ${faults} faults`}
      >
        {run.slice(0, shown).map((r, i) => (
          <g key={i} transform={`translate(${200 - (refs.length * w) / 2 + i * w} 0)`}>
            <text x={w / 2} y={18} textAnchor="middle">
              {r.page}
            </text>
            {r.frames.map((f, k) => (
              <g key={k} transform={`translate(1 ${28 + k * 25})`}>
                <rect
                  width={w - 2}
                  height={22}
                  rx={3}
                  className="sim-dot still"
                  fill={
                    f === undefined
                      ? 'var(--bg)'
                      : k === r.slot
                        ? r.hit
                          ? '#7fe5b4'
                          : '#ffa593'
                        : '#fff'
                  }
                />
                <text x={w / 2 - 1} y={16} textAnchor="middle" className="on small">
                  {f ?? ''}
                </text>
              </g>
            ))}
            <text x={w / 2} y={frames * 25 + 44} textAnchor="middle" className="small">
              {r.hit ? '✓' : '✗'}
            </text>
          </g>
        ))}
        {!refs.length && (
          <text x={200} y={60} textAnchor="middle">
            Tap a page below to ask for it
          </text>
        )}
      </Stage>
      <Say>
        {now
          ? now.hit
            ? `Page ${now.page} is in memory already.`
            : now.out === undefined
              ? `Page ${now.page} isn’t there, but a frame is still free.`
              : `Page ${now.page} isn’t there, so page ${now.out} has to go.`
          : 'Nothing has been asked for yet.'}
      </Say>
      <Stats
        items={[
          ['Faults', faults],
          ['Found in memory', shown - faults],
        ]}
      />
      <Row>
        {range(8).map((p) => (
          <button
            key={p}
            className="sim-key"
            aria-label={'Ask for page ' + p}
            disabled={refs.length > 23}
            onClick={() => {
              turn(false)
              put([...refs, p])
              move(refs.length + 1)
            }}
          >
            {p}
          </button>
        ))}
      </Row>
      <Pick
        label="Which page has to go"
        options={evict.map((e) => [e[0], e[1]] as const)}
        value={policy}
        set={choose}
      />
      <p className="sim-note">{evict.find((e) => e[0] === policy)![2]}</p>
      <Slide label="Frames" min={1} max={7} value={frames} set={size} />
      <Row>
        <Do off={!refs.length} run={() => (put(refs.slice(0, -1)), move(refs.length - 1))}>
          <Undo2 />
          Undo
        </Do>
        <Do off={!refs.length} run={() => (put([]), move(0))}>
          Clear
        </Do>
        <Do
          main
          off={!refs.length}
          run={() => {
            if (on) return turn(false)
            move(1)
            turn(true)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Step through it'}
        </Do>
        <Reset run={() => (put(first), move(first.length), size(set.frames ?? 3))} />
      </Row>
    </>
  )
}

const tone = ['#ffcf4a', '#9fc3ff']
export function ThreadsSim({ set }: { set: Sims['threads'] }) {
  const [program, load] = useState<Program>(set.program),
    [path, walk] = useState<number[]>([]),
    [seen, count] = useState<string[]>([]),
    [bad, spot] = useState(0)
  const p = programs[program],
    boxes = program === 'flags' || program === 'fenced'
  const states = path.reduce((all, c) => [...all, advance(program, all.at(-1)!, c)!], [opening(program)])
  const s = states.at(-1)!
  const next = range(4).map((c) => advance(program, s, c)),
    over = next.every((x) => !x),
    issue = over
      ? finished(program, s)
        ? p.check(s)
        : 'Both wait for each other, and nobody can go on.'
      : ''
  const every = useMemo(() => everyOrder(program), [program])
  const move = (c: number) => {
    const after = advance(program, s, c)
    if (!after) return
    const way = [...path, c]
    walk(way)
    if (range(4).some((k) => advance(program, after, k)) || seen.includes(way.join(''))) return
    count([...seen, way.join('')])
    if (!finished(program, after) || p.check(after)) spot(bad + 1)
  }
  const open = (x: Program) => {
    load(x)
    walk([])
    count([])
    spot(0)
  }
  return (
    <>
      <Goal now={{ done: +over, wrong: +!!issue, tried: seen.length, broken: bad }} />
      <p className="sim-say">{p.ends}</p>
      <div className="threads">
        {p.code.map((code, me) => (
          <section key={me} style={{ background: `color-mix(in srgb, ${tone[me]} 20%, var(--bg))` }}>
            <h4>Thread {'AB'[me]}</h4>
            <ol>
              {code.map((l, i) => (
                <li key={i} className={s.pc[me] === i ? 'here' : s.pc[me] > i ? 'past' : ''}>
                  <code>{l.text}</code>
                </li>
              ))}
            </ol>
            {boxes && (
              <button
                className="sim-key threads-box"
                disabled={!s.box[me].length}
                onClick={() => move(me + 2)}
              >
                {s.box[me].length
                  ? `Buffer holds ${s.box[me].map((b) => b.join(' = ')).join(', ')}. Send it`
                  : 'Buffer is empty'}
              </button>
            )}
            <Do
              main={!!next[me]}
              off={!next[me]}
              run={() => move(me)}
              label={`Run the next line of thread ${'AB'[me]}`}
            >
              {s.pc[me] >= code.length ? 'Finished' : next[me] ? `Run ${'AB'[me]}` : 'Has to wait'}
            </Do>
          </section>
        ))}
      </div>
      <Row>
        {Object.entries({ ...s.mem, ...s.reg }).map(([k, v]) => (
          <span key={k} className={k in s.mem ? 'code-pair threads-mem' : 'code-pair'}>
            <small>{k}</small>
            <b>{k === 'lock' || k.startsWith('lock') ? (v ? 'taken' : 'free') : v}</b>
          </span>
        ))}
      </Row>
      <div className="threads-path" aria-label="Order so far">
        {path.map((c, i) => (
          <i key={i} style={{ background: tone[c % 2] }}>
            {c > 1 ? '↓' : ''}
            {'AB'[c % 2]}
          </i>
        ))}
        {!path.length && <span>You decide who goes first.</span>}
      </div>
      <p className={'sim-say' + (issue ? ' sim-bad' : '')} role="status">
        {over ? issue || 'This order ends well.' : ' '}
      </p>
      <Row>
        <Do off={!path.length} run={() => walk(path.slice(0, -1))}>
          <Undo2 />
          Back
        </Do>
        <Reset off={!path.length} run={() => walk([])} />
      </Row>
      <Stats
        items={[
          ['Orders you’ve tried', `${seen.length} of ${every.all}`],
          ['Went wrong', bad],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            ' program',
            <Pick
              label="Program"
              options={(Object.keys(programs) as Program[]).map((k) => [k, programs[k].name] as const)}
              value={program}
              set={open}
            />,
          ],
        ]}
      />
    </>
  )
}

export function Dine({ set }: { set: Sims['dine'] }) {
  const [n, size] = useState(set.n ?? 5),
    [rule, choose] = useState<Manners>(set.rule ?? 'left'),
    [t, go] = useState<Table>(() => seats(set.n ?? 5)),
    [seed, reseed] = useState(1)
  const stuck = locked(t, rule)
  const step = () => {
    if (stuck) return false
    const roll = dice(seed * 503 + t.time * 7)
    go(act(t, Math.floor(roll() * n), rule))
  }
  const [on, turn] = useClock(step, 90)
  const meals = t.guests.map((g) => g.meals)
  const wipe = (k = n) => {
    go(seats(k))
    turn(false)
  }
  const at = (i: number, r: number) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2
    return [200 + r * Math.cos(a), 140 + r * Math.sin(a)]
  }
  return (
    <>
      <Goal
        now={{ stuck: +stuck, meals: meals.reduce((a, b) => a + b, 0), least: Math.min(...meals) }}
      />
      <Stage h={282} live label="Guests around a table. Choose one to let them move.">
        <circle cx={200} cy={140} r={62} className="sim-dot" fill="#f3e2c0" />
        {t.forks.map((who, f) => {
          // A free fork lies between two plates, and a taken one lies next to its guest.
          const a = who < 0 ? f - 0.5 : who + (f === who ? -0.2 : 0.2)
          const [x, y] = at(a, who < 0 ? 47 : 74)
          return (
            <g
              key={f}
              className="sim-glide"
              style={{ transform: `translate(${x}px, ${y}px) rotate(${(a / n) * 360}deg)` }}
            >
              <path
                d="M0 13V-3M-5-13V-7Q-5-3 0-3 5-3 5-7V-13M0-13V-3"
                fill="none"
                stroke={who < 0 ? '#15171b' : 'var(--ink)'}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            </g>
          )
        })}
        {t.guests.map((g, i) => {
          const [x, y] = at(i, 112)
          return (
            <Hit
              key={i}
              at={`translate(${x} ${y})`}
              label={`Guest ${i + 1} ${g.state}, ${g.has.length} forks, ${g.meals} meals. Let them move`}
              run={() => go(act(t, i, rule))}
            >
              <circle
                r={22}
                className="sim-dot"
                fill={
                  g.state === 'eats'
                    ? '#7fe5b4'
                    : g.has.length
                      ? '#ffa593'
                      : g.state === 'hungry'
                        ? '#ffcf4a'
                        : '#fff'
                }
              />
              <text y={-1} textAnchor="middle" className="on small">
                {g.state}
              </text>
              <text y={12} textAnchor="middle" className="on small">
                {g.meals}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <p className={'sim-say' + (stuck ? ' sim-bad' : '')} role="status">
        {stuck
          ? 'Everyone holds one fork and waits for the next one. Nobody will ever eat again.'
          : {
              left: 'Everyone takes the left fork first.',
              order: 'Forks have numbers, and everyone takes the lower number first.',
              waiter: `A waiter never lets all ${n} reach for a fork at the same time.`,
            }[rule]}
      </p>
      <Row>
        <Do main off={stuck || on} run={step}>
          <StepForward />
          Someone moves
        </Do>
        <Do off={stuck && !on} run={() => turn(!on)}>
          {on ? <Pause /> : <Utensils />}
          {on ? 'Pause' : 'Start dinner'}
        </Do>
        <Reset
          off={!t.time}
          run={() => {
            reseed(seed + 1)
            wipe()
          }}
        />
      </Row>
      <Pick
        label="Rule"
        options={[
          ['left', 'Left fork first'],
          ['order', 'Lower number first'],
          ['waiter', 'Ask a waiter'],
        ]}
        value={rule}
        set={(r) => {
          choose(r)
          wipe()
        }}
      />
      <Row>
        <Count
          label="Guests"
          min={3}
          max={7}
          value={n}
          set={(k) => {
            size(k)
            wipe(k)
          }}
        />
      </Row>
      <p className="sim-note">
        Tap a guest to let them make the next move. The number is their meals so far.
      </p>
    </>
  )
}

const fits: [Fit, string][] = [
  ['first', 'First that fits'],
  ['best', 'Smallest that fits'],
  ['worst', 'Largest'],
  ['buddy', 'Halve and halve again'],
]
export function HeapSim({ set }: { set: Sims['heap'] }) {
  const build = (fit: Fit) => {
    let b = emptyHeap(),
      id = 1
    // "8 -1" means a block of 8 cells, then the first block is freed again.
    for (const s of (set.blocks ?? '').split(' ').filter(Boolean)) {
      if (+s < 0) b = giveBack(b, -s, fit)
      else b = claim(b, +s, fit, id++) ?? b
    }
    return { b, id }
  }
  const [fit, choose] = useState<Fit>(set.fit ?? 'first'),
    [{ b: blocks, id }, put] = useState(() => build(set.fit ?? 'first')),
    [need, ask] = useState(8),
    [failed, fail] = useState(0),
    [said, say] = useState('A strip of 64 cells. Hand some out, then tap a block to free it.')
  const holes = blocks.filter((b) => !b.used),
    free = holes.reduce((s, b) => s + b.size, 0),
    largest = Math.max(0, ...holes.map((b) => b.size)),
    wasted = blocks.reduce((s, b) => s + (b.used ? b.size - b.used : 0), 0)
  const allocate = (size: number, at = blocks, name = id) => {
    const next = claim(at, size, fit, name)
    if (!next) {
      fail(failed + 1)
      say(
        free >= size
          ? `${free} cells are free, but no hole is ${fit === 'buddy' ? 2 ** Math.ceil(Math.log2(size)) : size} wide. The request fails.`
          : `Only ${free} cells are free, so a request for ${size} fails.`,
      )
      return false
    }
    put({ b: next, id: name + 1 })
    const mine = next.find((x) => x.id === name)!
    say(
      `Cells ${mine.at} to ${mine.at + mine.size - 1} belong to block ${name}${mine.size > size ? `, which wastes ${mine.size - size}` : ''}.`,
    )
  }
  const luck = () => {
    const roll = dice(id * 37 + blocks.length * 5 + failed)
    const used = blocks.filter((b) => b.used)
    if (used.length > 3 && roll() < 0.5) {
      const b = used[Math.floor(roll() * used.length)]
      put({ b: giveBack(blocks, b.id, fit), id })
      say(`Block ${b.id} is free again.`)
    } else return allocate(2 + Math.floor(roll() * 11))
  }
  const [on, turn] = useClock(luck, 350)
  const color = (b: Block) => (b.used ? paint(b.id) : 'transparent')
  return (
    <>
      <Goal
        now={{
          free,
          largest,
          holes: holes.length,
          failed,
          blocks: blocks.length - holes.length,
          wasted,
        }}
      />
      <Stage h={116} live label={`${cells} cells of memory. Choose a block to free it.`}>
        {blocks.flatMap((b) =>
          range(4)
            .filter((r) => b.at < (r + 1) * 16 && b.at + b.size > r * 16)
            .map((r) => {
              const from = Math.max(b.at, r * 16) - r * 16,
                to = Math.min(b.at + b.size, (r + 1) * 16) - r * 16
              return (
                <Hit
                  key={b.at + '-' + r}
                  off={!b.used}
                  label={`Free block ${b.id} with ${b.size} cells`}
                  run={() => {
                    put({ b: giveBack(blocks, b.id, fit), id })
                    say(
                      `Block ${b.id} is free again${fit === 'buddy' ? ', and equal halves join' : ', and holes side by side join'}.`,
                    )
                  }}
                >
                  <rect
                    x={from * 25 + 1}
                    y={r * 29 + 1}
                    width={(to - from) * 25 - 2}
                    height={26}
                    rx={5}
                    className={b.used ? 'sim-dot' : 'heap-hole'}
                    fill={color(b)}
                  />
                  <text
                    x={(from + to) * 12.5}
                    y={r * 29 + 19}
                    textAnchor="middle"
                    className={b.used ? 'on' : 'dim'}
                  >
                    {b.used
                      ? to - from > 1
                        ? `${b.id}`
                        : ''
                      : b.at >= r * 16 || to - from > 2
                        ? b.size
                        : ''}
                  </text>
                </Hit>
              )
            }),
        )}
      </Stage>
      <Say>{said}</Say>
      <Stats
        items={[
          ['Free cells', free],
          ['Largest hole', largest],
          ['Holes', holes.length],
          ...(fit === 'buddy' ? [['Wasted inside', wasted] as const] : []),
          ['Failed', failed],
        ]}
      />
      <Slide label="Cells to ask for" min={1} max={32} value={need} set={ask} />
      <Row>
        <Do main run={() => allocate(need)}>
          <Plus />
          Ask for {need}
        </Do>
        <Do run={() => turn(!on)}>
          {on ? <Pause /> : <Shuffle />}
          {on ? 'Pause' : 'Let a program run'}
        </Do>
        <Reset
          run={() => {
            put(build(fit))
            fail(0)
            turn(false)
            say('Back to the start.')
          }}
        />
      </Row>
      <Pick
        label="Which hole to use"
        options={fits}
        value={fit}
        set={(f) => {
          choose(f)
          put(build(f))
          fail(0)
          say('The strip starts again with the new rule.')
        }}
      />
      <p className="sim-note">Numbers in the empty parts show how many cells are free there.</p>
    </>
  )
}

const heads = [
  ['fcfs', 'In order of arrival'],
  ['near', 'Nearest first'],
  ['look', 'Up, then down'],
  ['loop', 'Up, then start again'],
] as const
export function Disk({ set }: { set: Sims['disk'] }) {
  const [asks, put] = useState(set.asks),
    [head, start] = useState(set.head ?? 50),
    [rule, choose] = useState(set.rule ?? 'fcfs'),
    [at, move] = useState(99)
  const way = route(head, asks, rule),
    shown = Math.min(at, way.length)
  const stops = [head, ...way.slice(0, shown)],
    far = stops.slice(1).reduce((s, t, i) => s + Math.abs(t - stops[i]), 0)
  let sum = 0
  const met = way.map((t, i) => (sum += Math.abs(t - (way[i - 1] ?? head))))
  const [on, turn] = useClock(() => {
    if (shown >= way.length) return false
    move(shown + 1)
  }, 420)
  const X = (t: number) => 12 + (t / 199) * 376,
    gap = Math.min(24, 190 / Math.max(1, way.length))
  return (
    <>
      <Goal
        now={{
          travel: shown === way.length ? sum : NaN,
          asks: asks.length,
          longest: shown === way.length ? Math.max(0, ...met) : NaN,
        }}
      />
      <Stage
        h={262}
        label={`A disk head on track ${head} with ${asks.length} requests`}
        tap={(x) => {
          const t = Math.round(((x - 12) / 376) * 199)
          if (t < 0 || t > 199 || asks.length > 11) return
          put(asks.includes(t) ? asks.filter((a) => a !== t) : [...asks, t])
          move(99)
        }}
      >
        <path d="M12 30H388" className="sim-axis" />
        {[0, 50, 100, 150, 199].map((t) => (
          <text key={t} x={X(t)} y={12} textAnchor="middle" className="small">
            {t}
          </text>
        ))}
        {asks.map((t, i) => (
          <circle
            key={i}
            cx={X(t)}
            cy={30}
            r={6.5}
            className="sim-dot"
            fill={way.slice(0, shown).includes(t) ? '#7fe5b4' : '#fff'}
          />
        ))}
        <polyline
          points={stops.map((t, i) => `${X(t)},${50 + i * gap}`).join(' ')}
          className="sim-line"
        />
        {stops.map((t, i) => (
          <circle
            key={i}
            cx={X(t)}
            cy={50 + i * gap}
            r={i === stops.length - 1 ? 7 : 4}
            className="sim-dot"
            fill={i ? '#ffcf4a' : '#9fc3ff'}
          />
        ))}
        {stops.length > 1 && (
          <text
            x={Math.min(376, Math.max(24, X(stops.at(-1)!)))}
            y={50 + (stops.length - 1) * gap + 22}
            textAnchor="middle"
            className="halo"
          >
            {stops.at(-1)}
          </text>
        )}
      </Stage>
      <Say>
        The head {shown < way.length ? 'has travelled' : 'travels'} <b>{far}</b> tracks
        {shown === way.length && way.length
          ? `. The unluckiest request, track ${way.at(-1)}, comes last.`
          : '.'}
      </Say>
      <Pick
        label="Order of the visits"
        options={heads}
        value={rule}
        set={(r) => (choose(r), move(99))}
      />
      <Slide label="The head starts at" max={199} value={head} set={(v) => (start(v), move(99))} />
      <Row>
        <Do
          main
          off={!way.length}
          run={() => {
            if (on) return turn(false)
            move(0)
            turn(true)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Move the head'}
        </Do>
        <Do
          off={asks.length > 11}
          run={() => (
            put([...asks, Math.floor(dice(asks.reduce((a, b) => a * 3 + b, 7))() * 200)]),
            move(99)
          )}
        >
          <Plus />
          Random request
        </Do>
        <Reset run={() => (put(set.asks), start(set.head ?? 50), move(99))} />
      </Row>
      <p className="sim-note">Tap the drawing to add a request on a track, or to remove it.</p>
    </>
  )
}

const bits = (n: number, size: number) => n.toString(2).padStart(size, '0')
export function Translate({ set }: { set: Sims['translate'] }) {
  const [address, aim] = useState(set.address ?? 0x37),
    [levels, nest] = useState(set.levels ?? 1),
    [table, map] = useState(oneLevel),
    [tlb, keep] = useState<number[]>([]),
    [tally, count] = useState({ asked: 0, hits: 0 }),
    [last, show] = useState('')
  const page = address >> 4,
    offset = address & 15,
    frame = table[page],
    hit = tlb.includes(page)
  const top = page >> 2,
    // With two levels, a part of the table without any page isn’t stored at all.
    part = (k: number) => table.slice(k * 4, k * 4 + 4),
    alive = range(4).filter((k) => part(k).some((f) => f !== null))
  const go = (where = address) => {
    const p = where >> 4,
      f = table[p],
      known = tlb.includes(p)
    count({ asked: tally.asked + 1, hits: tally.hits + +known })
    if (f === null)
      return show(`Page ${p} isn’t in memory. That’s a page fault, so the system has to step in.`)
    keep([p, ...tlb.filter((x) => x !== p)].slice(0, 3))
    show(
      known
        ? `Page ${p} was in the small memory, so the table wasn’t needed: no extra visit.`
        : `The table says frame ${f}. That took ${levels} extra ${levels === 1 ? 'visit' : 'visits'} to memory.`,
    )
  }
  const Bit = ({ i }: { i: number }) => (
    <Hit
      at={`translate(${46 + i * 39} 22)`}
      label={`Bit ${7 - i} of the address is ${(address >> (7 - i)) & 1}. Flip it`}
      run={() => {
        aim(address ^ (1 << (7 - i)))
        show('')
      }}
    >
      <rect
        width={34}
        height={34}
        rx={6}
        className="sim-dot"
        fill={i > 3 ? '#7fe5b4' : levels === 2 && i < 2 ? '#cbb5ff' : '#ffcf4a'}
      />
      <text x={17} y={23} textAnchor="middle" className="on">
        {(address >> (7 - i)) & 1}
      </text>
    </Hit>
  )
  return (
    <>
      <Goal
        now={{
          fault: +(frame === null && !!last),
          hits: tally.hits,
          asked: tally.asked,
          frame: frame ?? -1,
          stored: levels === 2 ? 4 + alive.length * 4 : 16,
        }}
      />
      <Stage h={levels === 2 ? 306 : 276} live label="The eight bits of an address and the page table">
        <text x={46} y={14} className="small">
          {levels === 2 ? 'which part, which page' : 'which page'}: {page}
        </text>
        <text x={202} y={14} className="small">
          place in it: {offset}
        </text>
        {range(8).map((i) => (
          <Bit key={i} i={i} />
        ))}
        {levels === 2 && (
          <g transform="translate(46 66)">
            {range(4).map((k) => (
              <g key={k} transform={`translate(${k * 78} 0)`}>
                <rect
                  width={74}
                  height={26}
                  rx={5}
                  className="sim-dot"
                  fill={k === top ? '#cbb5ff' : alive.includes(k) ? '#fff' : '#b9bdc7'}
                />
                <text x={37} y={18} textAnchor="middle" className="on small">
                  {bits(k, 2)} {alive.includes(k) ? '↓' : 'nothing'}
                </text>
              </g>
            ))}
          </g>
        )}
        {table.map((f, p) => {
          const col = levels === 2 ? p >> 2 : p % 4,
            row = levels === 2 ? p & 3 : p >> 2
          if (levels === 2 && !alive.includes(p >> 2)) return null
          return (
            <Hit
              key={p}
              at={`translate(${46 + col * 78} ${(levels === 2 ? 102 : 72) + row * 30})`}
              label={`Page ${p} is ${f === null ? 'not in memory' : 'in frame ' + f}. ${f === null ? 'Load' : 'Remove'} it`}
              on={p === page}
              run={() => {
                const used = new Set(table)
                map(
                  table.map((x, k) =>
                    k === p ? (x === null ? range(16).find((q) => !used.has(q))! : null) : x,
                  ),
                )
                keep(tlb.filter((x) => x !== p))
                show('')
              }}
            >
              <rect
                width={74}
                height={26}
                rx={5}
                className="sim-dot"
                fill={
                  p === page ? '#ffcf4a' : tlb.includes(p) ? '#9fc3ff' : f === null ? '#b9bdc7' : '#fff'
                }
              />
              <text x={8} y={18} className="on small">
                {p}
              </text>
              <text x={66} y={18} textAnchor="end" className="on small">
                {f === null ? 'absent' : '→ ' + f}
              </text>
            </Hit>
          )
        })}
        <g transform={`translate(46 ${levels === 2 ? 236 : 206})`}>
          <text y={12} className="small">
            {frame === null ? 'No frame, so there’s no real address' : `frame ${frame}, place ${offset}`}
          </text>
          {frame !== null &&
            [...bits(frame, 4), ...bits(offset, 4)].map((b, i) => (
              <g key={i} transform={`translate(${i * 39} 20)`}>
                <rect
                  width={34}
                  height={34}
                  rx={6}
                  className="sim-dot"
                  fill={i < 4 ? '#ffa593' : '#7fe5b4'}
                />
                <text x={17} y={23} textAnchor="middle" className="on">
                  {b}
                </text>
              </g>
            ))}
        </g>
      </Stage>
      <Say>
        {last ||
          (hit
            ? `Page ${page} is still in the small memory from last time.`
            : 'Tap the bits to change the address, or a page to load or remove it.')}
      </Say>
      <Row>
        <Do main run={() => go()}>
          Look it up
        </Do>
        <Do
          run={() => {
            const next = (address + 5) % 256
            aim(next)
            go(next)
          }}
        >
          <StepForward />
          Five further
        </Do>
        <Toggle on={levels === 2} set={(b) => nest(b ? 2 : 1)}>
          Table in two levels
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Small memory (TLB)', tlb.length ? tlb.join(', ') : 'empty'],
          ['Found there', `${tally.hits} of ${tally.asked}`],
          ['Table entries stored', levels === 2 ? 4 + alive.length * 4 : 16],
        ]}
      />
    </>
  )
}
