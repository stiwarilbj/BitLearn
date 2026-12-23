import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Lightbulb, Pause, Pencil, Play, Plus, Trash2, X } from 'lucide-react'
import type { Circuit, Sims, Walk } from './model'
import {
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
import {
  cacheRun,
  circuits,
  cold,
  pipeline,
  predict,
  reading,
  runCode,
  settle,
  truth,
  use,
  walks,
  words,
  type Board,
  type GateKind,
  type Lines,
} from './machine'

const spot = (at: number) => [104 + Math.floor(at / 4) * 78, 14 + (at % 4) * 62]
export function Gates({ set }: { set: Sims['gates'] }) {
  const load = (c: Circuit): Board => {
    const b = circuits[c].board,
      gone = (set.miss ?? '').split(' ')
    if (set.blank) return { ...b, gates: [], wires: [] }
    return {
      ...b,
      gates: b.gates.filter((g) => !gone.includes(g.id)),
      wires: b.wires.filter((w) => !gone.includes(w.from) && !gone.includes(w.to)),
    }
  }
  const [name, open] = useState<Circuit>(set.circuit),
    [b, build] = useState(() => load(set.circuit)),
    [on, flip] = useState<Record<string, boolean>>({}),
    [state, keep] = useState(() => settle(load(set.circuit), {})),
    [held, hold] = useState('')
  const plan = circuits[name]
  const apply = (next: Board, now = on) => {
    build(next)
    flip(now)
    keep(settle(next, now, state.v))
  }
  const { v, calm } = state,
    rows = useMemo(() => truth(b, plan.want), [b, plan]),
    fine = rows.filter((r) => r.fine).length
  const inY = (i: number) =>
      26 + (i * 218) / Math.max(1, b.inputs.length - 1 || 1) + (b.inputs.length < 2 ? 100 : 0),
    outY = (i: number) => 132 + (i - (b.outputs.length - 1) / 2) * 76
  const gate = (id: string) => b.gates.find((g) => g.id === id)
  // "NAND", or "NAND 2" if there are several of them.
  const call = (id: string) => {
    const g = gate(id),
      same = b.gates.filter((k) => k.kind === g?.kind)
    return g ? g.kind + (same.length > 1 ? ' ' + (same.indexOf(g) + 1) : '') : id
  }
  const start = (id: string) => {
    const g = gate(id)
    if (g) return [spot(g.at)[0] + 54, spot(g.at)[1] + 20]
    return [52, inY(b.inputs.indexOf(id))]
  }
  const end = (id: string, pin: number) => {
    const g = gate(id)
    if (g) return [spot(g.at)[0], spot(g.at)[1] + (g.kind === 'NOT' ? 20 : 10 + pin * 20)]
    return [352, outY(b.outputs.indexOf(id))]
  }
  const connect = (to: string, pin: number) => {
    const rest = b.wires.filter((w) => w.to !== to || w.pin !== pin)
    if (!held) return apply({ ...b, wires: rest })
    apply({ ...b, wires: [...rest, { from: held, to, pin }] })
    hold('')
  }
  const free = range(12).find((i) => !b.gates.some((g) => g.at === i))
  const add = (kind: GateKind) => {
    if (free === undefined) return
    const id = 'g' + (1 + Math.max(0, ...b.gates.map((g) => +g.id.slice(1))))
    apply({ ...b, gates: [...b.gates, { id, kind, at: free }] })
  }
  const Pin = ({ to, pin, name }: { to: string; pin: number; name: string }) => {
    const [x, y] = end(to, pin),
      wire = b.wires.find((w) => w.to === to && w.pin === pin)
    return (
      <Hit
        at={`translate(${x} ${y})`}
        label={
          held
            ? `Connect ${call(held)} to ${name}`
            : wire
              ? `Remove the wire to ${name}`
              : `${name}, without a wire`
        }
        off={!held && !wire}
        run={() => connect(to, pin)}
      >
        <circle r={12} fill="transparent" />
        <circle
          r={6}
          className="sim-dot"
          fill={held ? '#ffcf4a' : wire && v[wire.from] ? '#ff9a3d' : '#fff'}
        />
      </Hit>
    )
  }
  const from = (id: string, x: number, y: number) => (
    <Hit
      at={`translate(${x} ${y})`}
      label={held === id ? 'Let go of this wire' : `Start a wire at ${call(id)}`}
      on={held === id}
      run={() => hold(held === id ? '' : id)}
    >
      <circle r={12} fill="transparent" />
      <circle r={6.5} className="sim-dot" fill={held === id ? '#2f80ed' : v[id] ? '#ff9a3d' : '#fff'} />
    </Hit>
  )
  return (
    <>
      <Goal
        now={{
          gates: b.gates.length,
          wires: b.wires.length,
          match: plan.want ? Math.round((100 * fine) / rows.length) : NaN,
          lit: b.outputs.filter((o) => v[o]).length,
          on: b.inputs.filter((i) => on[i]).length,
        }}
      />
      <p className="sim-say">{plan.say}</p>
      <Stage h={264} live label="A circuit board with switches on the left and lamps on the right">
        <rect x={0} y={0} width={400} height={264} rx={12} className="gates-board" />
        {b.wires.map((w) => {
          const [x, y] = start(w.from),
            [p, q] = end(w.to, w.pin),
            back = p <= x
          const d = back
            ? `M${x} ${y}C${x + 40} ${y + 34} ${p - 40} ${q + (q > y ? -34 : 34)} ${p} ${q}`
            : `M${x} ${y}C${(x + p) / 2} ${y} ${(x + p) / 2} ${q} ${p} ${q}`
          return <path key={w.to + w.pin} d={d} className={v[w.from] ? 'gates-wire on' : 'gates-wire'} />
        })}
        {b.inputs.map((id, i) => (
          <g key={id}>
            <Hit
              at={`translate(10 ${inY(i) - 13})`}
              label={`Switch ${id} is ${on[id] ? 'on' : 'off'}`}
              on={!!on[id]}
              run={() => apply(b, { ...on, [id]: !on[id] })}
            >
              <rect
                width={34}
                height={26}
                rx={7}
                className="sim-dot"
                fill={on[id] ? '#ff9a3d' : '#fff'}
              />
              <text x={17} y={17.5} textAnchor="middle" className={id.length > 3 ? 'on small' : 'on'}>
                {id}
              </text>
            </Hit>
            {from(id, 52, inY(i))}
          </g>
        ))}
        {b.gates.map((g) => {
          const [x, y] = spot(g.at)
          return (
            <g key={g.id}>
              <Hit
                at={`translate(${x} ${y})`}
                label={`Take out the gate ${call(g.id)}`}
                run={() => {
                  hold('')
                  apply({
                    ...b,
                    gates: b.gates.filter((k) => k !== g),
                    wires: b.wires.filter((w) => w.from !== g.id && w.to !== g.id),
                  })
                }}
              >
                <path
                  d="M0 0H30Q54 2 54 20 54 38 30 40H0Z"
                  className="sim-dot"
                  fill={v[g.id] ? '#ffcf4a' : '#fff'}
                />
                <text x={25} y={24.5} textAnchor="middle" className="on small">
                  {g.kind}
                </text>
              </Hit>
              <Pin
                to={g.id}
                pin={0}
                name={`the ${g.kind === 'NOT' ? '' : 'upper '}pin of ${call(g.id)}`}
              />
              {g.kind !== 'NOT' && <Pin to={g.id} pin={1} name={`the lower pin of ${call(g.id)}`} />}
              {from(g.id, x + 54, y + 20)}
            </g>
          )
        })}
        {b.outputs.map((id, i) => (
          <g key={id}>
            <circle
              cx={374}
              cy={outY(i)}
              r={15}
              className="sim-dot"
              fill={v[id] ? '#ffe14a' : '#5b6170'}
            />
            {v[id] && <circle cx={374} cy={outY(i)} r={21} className="gates-glow" />}
            <text x={374} y={outY(i) + 33} textAnchor="middle" className="small gates-name">
              {id}
            </text>
            <Pin to={id} pin={0} name={`the lamp ${id}`} />
          </g>
        ))}
      </Stage>
      <Say>
        {held
          ? 'Now tap the pin where the wire should end.'
          : calm
            ? 'Tap a round pin on the right side of a part to start a wire.'
            : 'This circuit never comes to rest. It keeps switching back and forth.'}
      </Say>
      <Row>
        {plan.kinds.map((k) => (
          <Do key={k} off={free === undefined} run={() => add(k)} label={`Add a gate: ${k}`}>
            <Plus />
            {k}
          </Do>
        ))}
      </Row>
      {name !== 'latch' && (
        <div className="gates-table sim-scroll">
          <table>
            <thead>
              <tr>
                {b.inputs.map((i) => (
                  <th key={i}>{i}</th>
                ))}
                {b.outputs.map((o) => (
                  <th key={o}>{o}</th>
                ))}
                {plan.want && <th>wanted</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className={b.inputs.every((k, x) => !!on[k] === r.ins[x]) ? 'here' : ''}>
                  {r.ins.map((x, k) => (
                    <td key={k}>{+x}</td>
                  ))}
                  {r.outs.map((x, k) => (
                    <td key={k}>
                      <b>{+x}</b>
                    </td>
                  ))}
                  {r.goal && (
                    <td className={r.fine ? 'fine' : 'miss'}>
                      {r.goal.map(Number).join(' ')} {r.fine ? '✓' : '✗'}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Options
        set={set}
        items={[
          [
            ' circuit',
            <Pick
              label="Circuit"
              options={(Object.keys(circuits) as Circuit[]).map((k) => [k, circuits[k].name] as const)}
              value={name}
              set={(c) => {
                open(c)
                hold('')
                flip({})
                const next = load(c)
                build(next)
                keep(settle(next, {}))
              }}
            />,
          ],
        ]}
      />
      <Row>
        <Do
          run={() => {
            hold('')
            apply({ ...b, gates: [], wires: [] })
          }}
          off={!b.gates.length && !b.wires.length}
        >
          <Trash2 />
          Empty the board
        </Do>
        <Do
          main
          run={() => {
            const n = b.inputs.reduce((s, k) => s * 2 + +!!on[k], 0) + 1
            apply(
              b,
              Object.fromEntries(b.inputs.map((k, i) => [k, !!((n >> (b.inputs.length - 1 - i)) & 1)])),
            )
          }}
        >
          <Lightbulb />
          Next switches
        </Do>
      </Row>
      <p className="sim-note">
        Tap a switch to flip it, a gate to take it out, or the end of a wire to remove it.
      </p>
    </>
  )
}

export function CpuSim({ set }: { set: Sims['cpu'] }) {
  const memory = (set.memory ?? '').split(' ').filter(Boolean).map(Number)
  const [code, write] = useState(set.code),
    [draft, type] = useState(set.code),
    [editing, edit] = useState(false),
    [at, move] = useState(0)
  const run = useMemo(() => runCode(code, memory), [code])
  const end = run.states.length - 1,
    s = run.states[Math.min(at, end)],
    last = at >= end
  const [on, turn] = useClock(() => {
    if (at >= end) return false
    move(at + 1)
  }, 550)
  const lines = code.split('\n'),
    here = run.ops[s.pc]?.line
  const used = Math.max(
    3,
    ...run.ops.flatMap((o) => (o.args.join().match(/R(\d)/gi) ?? []).map((r) => +r[1])),
  )
  return (
    <>
      <Goal
        now={{
          halted: +(last && s.halted && !run.error),
          steps: at,
          r1: s.regs[1],
          r2: s.regs[2],
          r3: s.regs[3],
          edited: +(code !== set.code),
          failed: +(last && !!run.error),
        }}
      />
      <div className="code-split">
        {editing ? (
          <div className="sim-tray">
            <textarea
              className="code-edit"
              aria-label="Program"
              rows={Math.max(8, lines.length + 1)}
              value={draft}
              spellCheck={false}
              onChange={(e) => type(e.target.value)}
            />
            <Do
              main
              run={() => {
                write(draft)
                edit(false)
                move(0)
              }}
            >
              <Play />
              Use this program
            </Do>
          </div>
        ) : (
          <ol className="code-lines">
            {lines.map((l, i) => (
              <li
                key={i}
                className={
                  last && run.error ? (i === here ? 'bad' : '') : i === here && !s.halted ? 'here' : ''
                }
              >
                <code>{l || ' '}</code>
              </li>
            ))}
          </ol>
        )}
        <div className="cpu-side">
          <div className="cpu-regs">
            {range(used + 1).map((r) => (
              <div key={r} className={s.reg === r ? 'new' : ''}>
                <small>R{r}</small>
                <b>{s.regs[r]}</b>
              </div>
            ))}
            <div>
              <small>PC</small>
              <b>{here === undefined ? '–' : here + 1}</b>
            </div>
            <div>
              <small>compared</small>
              <b>{['<', '=', '>'][s.flag + 1]}</b>
            </div>
          </div>
          <div className="cpu-mem" aria-label="Memory, cells 0 to 15">
            {s.mem.map((v, i) => (
              <div key={i} className={(s.cell === i ? 'new' : '') + (i >= s.sp ? ' stack' : '')}>
                <small>{i}</small>
                <b>{v}</b>
              </div>
            ))}
          </div>
          {s.sp < 16 && <p className="sim-note">Blue cells belong to the stack.</p>}
        </div>
      </div>
      <Say>{last && run.error ? <span className="sim-bad">{run.error}</span> : s.note}</Say>
      <Slide
        label={`Step ${Math.min(at, end)} of ${end}`}
        max={Math.max(1, end)}
        value={Math.min(at, end)}
        set={move}
        off={editing || !end}
      />
      <Row>
        <Do off={!at || editing} run={() => move(at - 1)}>
          <ChevronLeft />
          Back
        </Do>
        <Do main off={last || editing} run={() => move(at + 1)}>
          Next
          <ChevronRight />
        </Do>
        <Do
          off={editing || !end}
          run={() => {
            if (last) move(0)
            turn(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Run'}
        </Do>
        <Do
          run={() => {
            turn(false)
            type(code)
            edit(!editing)
          }}
        >
          {editing ? <X /> : <Pencil />}
          {editing ? 'Never mind' : 'Edit the program'}
        </Do>
      </Row>
      {editing && (
        <p className="sim-note">It knows: {words.join(', ')}. Cells look like 4, [R2] or [R2 + 1].</p>
      )}
    </>
  )
}

const stages = ['F', 'D', 'E', 'M', 'W'] as const
export function Pipe({ set }: { set: Sims['pipe'] }) {
  const [code, write] = useState(set.code),
    [forward, wire] = useState(set.forward ?? false),
    [guess, know] = useState(set.guess ?? false),
    [picked, pick] = useState(-1)
  const p = useMemo(() => pipeline(code, forward, guess), [code, forward, guess])
  const w = Math.min(26, 280 / Math.max(9, p.cycles)),
    h = Math.min(25, 250 / Math.max(1, p.lanes.length))
  const lines = code.split('\n')
  const move = (i: number, by: number) => {
    const next = [...lines]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    write(next.join('\n'))
    pick(i + by)
  }
  return (
    <>
      <Goal
        now={{
          cycles: p.cycles || NaN,
          stalls: p.error ? NaN : p.stalls,
          flushed: p.flushed,
          count: p.count,
        }}
      />
      <div className="pipe-code">
        {lines.map((l, i) => (
          <button key={i} aria-pressed={i === picked} onClick={() => pick(i === picked ? -1 : i)}>
            <small>{i + 1}</small>
            <code>{l || ' '}</code>
          </button>
        ))}
      </div>
      <Row>
        <Do off={picked < 1} run={() => move(picked, -1)}>
          Move up
        </Do>
        <Do off={picked < 0 || picked > lines.length - 2} run={() => move(picked, 1)}>
          Move down
        </Do>
        <Do
          off={picked < 0 || lines.length < 2}
          run={() => {
            write(lines.filter((_, i) => i !== picked).join('\n'))
            pick(-1)
          }}
        >
          <Trash2 />
          Remove
        </Do>
        <Do
          off={lines.length > 11}
          run={() => write([...lines, `OR R7, R7, ${lines.length}`].join('\n'))}
        >
          <Plus />
          Add an OR
        </Do>
      </Row>
      {picked >= 0 && (
        <div className="sim-field">
          <input
            aria-label={`Line ${picked + 1}`}
            className="sim-mono"
            style={{ width: '15em' }}
            value={lines[picked]}
            onChange={(e) => write(lines.map((l, i) => (i === picked ? e.target.value : l)).join('\n'))}
          />
        </div>
      )}
      {p.error ? (
        <p className="sim-say sim-bad" role="status">
          {p.error}
        </p>
      ) : (
        <Stage h={p.lanes.length * h + 24} label={`${p.count} instructions take ${p.cycles} cycles`}>
          {range(p.cycles).map((c) => (
            <text key={c} x={112 + (c + 0.5) * w} y={12} textAnchor="middle" className="small dim">
              {c + 1}
            </text>
          ))}
          {p.lanes.map((l, i) => {
            const y = 20 + i * h
            return (
              <g key={i} opacity={l.ghost ? 0.5 : 1}>
                <text
                  x={0}
                  y={y + h / 2 + 4}
                  className="small"
                  textDecoration={l.ghost ? 'line-through' : undefined}
                >
                  {p.ops[l.at].line + 1} {p.ops[l.at].name} {p.ops[l.at].args[0] ?? ''}
                </text>
                {range(p.cycles).map((c) => {
                  const k = stages.findIndex((s) => l[s] === c)
                  // Between F and the end of D, the instruction waits.
                  const wait = k < 0 && c > l.F && c < l.D && !l.ghost
                  if (k < 0 && !wait) return null
                  return (
                    <g key={c} transform={`translate(${112 + c * w} ${y})`}>
                      <rect
                        width={w - 1.5}
                        height={h - 3}
                        rx={3}
                        fill={wait ? 'var(--line)' : l.ghost ? '#b9bdc7' : paint([1, 0, 3, 2, 4][k])}
                        stroke="#15171b"
                        strokeWidth={wait ? 0.6 : 1.3}
                        strokeDasharray={wait ? '3 2' : undefined}
                      />
                      <text
                        x={w / 2 - 0.7}
                        y={h / 2 + 3}
                        textAnchor="middle"
                        className={wait ? 'small dim' : 'on small'}
                      >
                        {wait ? '…' : stages[k]}
                      </text>
                    </g>
                  )
                })}
              </g>
            )
          })}
        </Stage>
      )}
      <Say>
        {p.lanes.find((l) => l.why)?.why ??
          (p.flushed
            ? 'After a jump, two instructions were fetched for nothing.'
            : 'Nobody has to wait for anybody.')}
      </Say>
      <Stats
        items={[
          ['Instructions', p.count],
          ['Cycles', p.cycles || '–'],
          ['Cycles spent waiting', p.stalls],
          ['Fetched for nothing', p.flushed],
        ]}
      />
      <Row>
        <Toggle on={guess} set={know}>
          Guess jumps right
        </Toggle>
        <Toggle on={forward} set={wire}>
          Hand results over (forwarding)
        </Toggle>
      </Row>
      <p className="sim-note">
        Tap a line to move or change it. F fetches, D decodes, E calculates, M uses the memory, and W
        writes the result.
      </p>
    </>
  )
}

export function Cache({ set }: { set: Sims['cache'] }) {
  const [size, a] = useState(set.size ?? 16),
    [ways, b] = useState(set.ways ?? 1),
    [block, c] = useState(set.block ?? 4),
    [walk, choose] = useState<Walk | 'own'>(set.walk ?? 'rows'),
    [own, step] = useState<number[]>([]),
    [at, move] = useState(0)
  const path = walk === 'own' ? own : walks[walk],
    shown = Math.min(at, path.length)
  const lines = size / block,
    w = Math.min(ways, lines)
  const { log, sets, slots } = useMemo(
      () => cacheRun(path.slice(0, shown), size, w, block),
      [path, shown, size, w, block],
    ),
    full = useMemo(() => cacheRun(path, size, w, block).log, [path, size, w, block])
  const hits = log.filter((h) => h.hit).length,
    now = log.at(-1)
  const [on, turn] = useClock(() => {
    if (shown >= path.length) return false
    move(shown + 1)
  }, 110)
  const inside = new Set(slots.flatMap((s) => s.filter(Boolean).map((x) => x.tag)))
  const rest = () => {
    turn(false)
    move(0)
    step([])
  }
  const all = full.filter((h) => h.hit).length
  return (
    <>
      <Goal
        now={{
          hits,
          misses: shown - hits,
          rate: shown >= path.length && path.length > 7 ? Math.round((100 * all) / path.length) : NaN,
          size,
          ways: w,
          block,
        }}
      />
      <div className="sim-split">
        <Stage w={280} h={280} columns={8} live label="64 numbers in 8 rows. Choose one to read it.">
          {range(64).map((i) => {
            const mine = now?.cell === i,
              tag = Math.floor(i / block),
              seen = log.findLast((h) => h.cell === i)
            return (
              <Hit
                key={i}
                cell={i}
                at={`translate(${(i % 8) * 35} ${Math.floor(i / 8) * 35})`}
                label={`Read row ${Math.floor(i / 8)}, column ${i % 8}`}
                run={() => {
                  turn(false)
                  const next = [...(walk === 'own' ? own : []), i].slice(-64)
                  choose('own')
                  step(next)
                  move(next.length)
                }}
              >
                <rect
                  x={1}
                  y={1}
                  width={33}
                  height={33}
                  rx={5}
                  fill={
                    mine
                      ? now.hit
                        ? '#7fe5b4'
                        : '#ffa593'
                      : inside.has(tag)
                        ? '#cfe0ff'
                        : 'var(--shade)'
                  }
                  stroke={mine ? '#15171b' : inside.has(tag) ? '#2f80ed' : 'var(--line)'}
                  strokeWidth={mine ? 2.5 : 1.2}
                />
                <text
                  x={17.5}
                  y={22}
                  textAnchor="middle"
                  className={inside.has(tag) || mine ? 'on small' : 'small dim'}
                >
                  {seen ? (seen.hit ? '✓' : '✗') : i}
                </text>
              </Hit>
            )
          })}
        </Stage>
        <div className="cache-sets" aria-label="What the cache holds">
          {range(sets).map((s) => (
            <div key={s} className={now?.set === s ? 'here' : ''}>
              <small>{sets > 1 ? 'Set ' + s : 'All'}</small>
              {range(w).map((k) => {
                const x = slots[s][k]
                return (
                  <b
                    key={k}
                    className={now?.set === s && now.way === k ? (now.hit ? 'hit' : 'miss') : ''}
                  >
                    {x ? (block > 1 ? `${x.tag * block}–${x.tag * block + block - 1}` : x.tag) : 'empty'}
                  </b>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <Say>
        {now
          ? now.hit
            ? `Number ${now.cell} is in the cache already.`
            : `Number ${now.cell} isn’t there. ${block > 1 ? `The cache fetches ${Math.floor(now.cell / block) * block} to ${Math.floor(now.cell / block) * block + block - 1}` : 'It has to be fetched'}${now.out === undefined ? '' : `, and ${block > 1 ? `the line with ${now.out * block}` : now.out * block} has to go`}.`
          : 'Blue squares are in the cache. Tap a number to read it, or let the walk run.'}
      </Say>
      <Stats
        items={[
          ['Hits', hits],
          ['Misses', shown - hits],
          ['Hit rate', shown ? Math.round((100 * hits) / shown) + '%' : '–'],
        ]}
      />
      <Pick
        label="Walk"
        options={[
          ['rows', 'Row by row'],
          ['columns', 'Column by column'],
          ['blocks', 'In small blocks'],
          ['pair', 'Two rows in turn'],
          ['random', 'Here and there'],
          ['own', 'Your own'],
        ]}
        value={walk}
        set={(v) => {
          choose(v)
          rest()
        }}
      />
      <Row>
        <Do main off={shown >= path.length || on} run={() => move(shown + 1)}>
          One step
        </Do>
        <Do
          off={!path.length}
          run={() => {
            if (shown >= path.length) move(0)
            turn(!on)
          }}
        >
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : 'Walk'}
        </Do>
        <Do off={!path.length || shown >= path.length} run={() => move(path.length)}>
          To the end
        </Do>
        <Reset off={!shown} run={rest} />
      </Row>
      <Options
        set={set}
        items={[
          [
            'size',
            <Slide
              label="Room for"
              min={3}
              max={5}
              value={Math.log2(size)}
              set={(v) => (a(2 ** v), rest())}
              show={size + ' numbers'}
            />,
          ],
          [
            'block',
            <Slide
              label="Numbers per line"
              max={3}
              value={Math.log2(block)}
              set={(v) => (c(2 ** v), rest())}
              show={String(block)}
            />,
          ],
          [
            'ways',
            <Slide
              label="Places per set"
              max={Math.log2(lines)}
              value={Math.log2(w)}
              set={(v) => (b(2 ** v), rest())}
              show={w === lines ? w + ' (all)' : String(w)}
            />,
          ],
        ]}
      />
    </>
  )
}

const kinds = {
  plain: 'Whole number',
  signed: 'With a minus',
  hex: 'Hexadecimal',
  fixed: 'Fixed point',
  float: 'Floating point',
} as const
type Reading = keyof typeof kinds
export function Bits({ set }: { set: Sims['bits'] }) {
  const [bits, flip] = useState(set.value ?? 0b00101101),
    [kind, choose] = useState<Reading>(set.kind)
  const value = reading(bits, kind),
    bit = (i: number) => (bits >> i) & 1
  const hex = bits.toString(16).toUpperCase().padStart(2, '0')
  const power = (bits >> 4) & 7
  const worth = (i: number) =>
    kind === 'signed' && i === 7
      ? '−128'
      : kind === 'fixed'
        ? i > 3
          ? String(2 ** (i - 4))
          : '1/' + 2 ** (4 - i)
        : kind === 'hex'
          ? String(2 ** (i % 4))
          : kind === 'float'
            ? i === 7
              ? 'sign'
              : i > 3
                ? String(2 ** (i - 4))
                : '1/' + 2 ** (4 - i)
            : String(2 ** i)
  const color = (i: number) =>
    kind === 'float'
      ? i === 7
        ? 3
        : i > 3
          ? 1
          : 2
      : kind === 'hex'
        ? i > 3
          ? 1
          : 0
        : kind === 'fixed'
          ? i > 3
            ? 0
            : 2
          : kind === 'signed' && i === 7
            ? 3
            : 0
  const shown = Number.isNaN(value)
    ? 'not a number'
    : Math.abs(value) === Infinity
      ? value < 0
        ? '−∞'
        : '∞'
      : String(value).replace('-', '−')
  const parts = range(8)
    .reverse()
    .filter((i) => bit(i))
    .map(worth)
    .join(' + ')
    .replace(/\+ −/g, '− ')
  const change = (n: number) => flip(((n % 256) + 256) % 256)
  return (
    <>
      <Goal
        now={{ value: Math.abs(value) === Infinity ? NaN : value, ones: range(8).filter(bit).length }}
      />
      <Stage h={104} live label={`The bits ${bits.toString(2).padStart(8, '0')} mean ${shown}`}>
        {range(8).map((k) => {
          const i = 7 - k
          return (
            <Hit
              key={i}
              at={`translate(${6 + k * 49} 26)`}
              label={`Bit worth ${worth(i)} is ${bit(i)}. Flip it`}
              on={!!bit(i)}
              run={() => flip(bits ^ (1 << i))}
            >
              <rect
                width={45}
                height={52}
                rx={9}
                className="sim-dot"
                fill={bit(i) ? paint(color(i)) : 'var(--bg)'}
              />
              <text
                x={22.5}
                y={35}
                textAnchor="middle"
                className={bit(i) ? 'on bits-digit' : 'bits-digit'}
              >
                {bit(i)}
              </text>
              <text x={22.5} y={-9} textAnchor="middle" className="small">
                {worth(i)}
              </text>
            </Hit>
          )
        })}
        {(kind === 'float' || kind === 'hex' || kind === 'fixed') && (
          <g>
            <text x={kind === 'float' ? 128 : 102} y={98} textAnchor="middle" className="small dim">
              {kind === 'float'
                ? 'exponent'
                : kind === 'hex'
                  ? 'first digit: ' + hex[0]
                  : 'before the point'}
            </text>
            <text x={299} y={98} textAnchor="middle" className="small dim">
              {kind === 'float'
                ? 'digits after 1.'
                : kind === 'hex'
                  ? 'second digit: ' + hex[1]
                  : 'after the point'}
            </text>
          </g>
        )}
      </Stage>
      <p className="bits-value" role="status">
        {kind === 'hex' ? '0x' + hex : shown}
      </p>
      <Say>
        {kind === 'float' && Number.isFinite(value)
          ? `${bits > 127 ? '−' : ''}${power ? '1' : '0'}.${(bits & 15).toString(2).padStart(4, '0')} in binary, times 2 to the power of ${(power || 1) - 3}`
          : kind === 'float'
            ? 'An exponent of all ones is kept for infinity and for results that aren’t numbers.'
            : kind === 'hex'
              ? `Each group of four bits is one digit. As a whole number, it’s ${bits}.`
              : parts || 'No bit is on, so it’s zero.'}
      </Say>
      <Pick
        label="Read the same bits as"
        options={Object.entries(kinds) as [Reading, string][]}
        value={kind}
        set={choose}
      />
      <Row>
        <Do run={() => change(bits - 1)}>− 1</Do>
        <Do main run={() => change(bits + 1)}>
          + 1
        </Do>
        <Do run={() => change(bits ^ 255)}>Flip all</Do>
        <Do run={() => change(bits << 1)}>Shift left</Do>
        <Do run={() => change(bits >> 1)}>Shift right</Do>
      </Row>
      <p className="sim-note">
        {kind === 'signed'
          ? 'Try − 1 at zero, or + 1 at 127.'
          : kind === 'float'
            ? 'One bit for the sign, three for the exponent with a bias of 3, and four for the digits.'
            : 'Tap a bit to flip it.'}
      </p>
    </>
  )
}

export function Cohere({ set }: { set: Sims['cohere'] }) {
  const [s, go] = useState<Lines>(cold),
    [apart, move] = useState(false),
    [done, count] = useState(0)
  const split = !!set.split
  // With two variables, A and B each have their own one, but C reads the first.
  const line = (core: number) => (split && apart && core === 1 ? 1 : 0)
  const act = (core: number, write: boolean) => {
    go((o) => use(o, core, write, line(core)))
    count(done + 1)
  }
  const [on, turn] = useClock(() => {
    if (done > 40) return false
    act(split ? done % 2 : [0, 1, 0, 2, 1][done % 5], split || done % 5 < 2)
  }, 420)
  const tint = { M: '#ffcf4a', S: '#9fc3ff', I: '#d5d8df' }
  const wipe = () => {
    go(cold())
    count(0)
    turn(false)
  }
  const flat = split && apart ? [s.state[0][0], s.state[1][1], s.state[0][2]] : s.state[0]
  return (
    <>
      <Goal
        now={{
          messages: s.messages,
          owners: flat.filter((x) => x === 'M').length,
          sharers: flat.filter((x) => x === 'S').length,
          actions: done,
          free: s.free,
        }}
      />
      <div className="cohere">
        {range(3).map((c) => {
          const st = s.state[line(c)][c]
          return (
            <section key={c}>
              <h4>Core {'ABC'[c]}</h4>
              <div style={{ background: tint[st] }} className={st === 'I' ? 'off' : ''}>
                <b>{st}</b>
                <span>{{ M: 'modified', S: 'shared', I: 'invalid' }[st]}</span>
                <strong>{split ? ['x', 'y', 'x'][c] : st === 'I' ? '–' : s.value[0][c]}</strong>
              </div>
              <Do run={() => act(c, false)} label={`Core ${'ABC'[c]} reads`}>
                Read
              </Do>
              <Do run={() => act(c, true)} label={`Core ${'ABC'[c]} writes`}>
                Write
              </Do>
            </section>
          )
        })}
      </div>
      <Say>{s.said}</Say>
      <Stats
        items={[
          ['Reads and writes', done],
          ['Without asking anyone', s.free],
          ['Messages between cores', s.messages],
          ...(split ? [] : [['In memory', s.ram[0]] as const]),
        ]}
      />
      {split && (
        <Pick
          label="Where x and y are"
          options={[
            ['no', 'On the same line'],
            ['yes', 'On two lines'],
          ]}
          value={apart ? 'yes' : 'no'}
          set={(v) => {
            move(v === 'yes')
            wipe()
          }}
        />
      )}
      <Row>
        <Reset off={!done} run={wipe} />
        <Do main run={() => turn(!on)}>
          {on ? <Pause /> : <Play />}
          {on ? 'Pause' : split ? 'A writes x, B writes y' : 'Let them work'}
        </Do>
      </Row>
    </>
  )
}

const minds = [
  ['taken', 'Always “jump”'],
  ['one', 'Same as last time'],
  ['two', 'Two bits'],
  ['history', 'Two bits and a history'],
] as const
export function Predict({ set }: { set: Sims['predict'] }) {
  const first = [...set.pattern].map((x) => x === 'T')
  const [pattern, draw] = useState(first),
    [kind, choose] = useState(set.kind ?? 'one'),
    [rounds, repeat] = useState(3)
  const all = range(rounds).flatMap(() => pattern),
    said = predict(all, kind),
    right = said.filter((g) => g.right).length
  // The last round shows what the predictor has learned.
  const tail = said.slice(-pattern.length),
    late = tail.filter((g) => g.right).length
  const last = said.at(-1)!
  return (
    <>
      <Goal
        now={{
          right,
          wrong: all.length - right,
          rate: Math.round((100 * late) / pattern.length),
        }}
      />
      <Row>
        {pattern.map((t, i) => (
          <button
            key={i}
            className="sim-key"
            aria-pressed={t}
            aria-label={`Branch ${i + 1} ${t ? 'jumps' : 'doesn’t jump'}. Change it`}
            onClick={() => draw(pattern.map((x, k) => (k === i ? !x : x)))}
          >
            {t ? 'T' : 'N'}
          </button>
        ))}
        <Do off={pattern.length > 11} run={() => draw([...pattern, true])} label="Add a branch">
          <Plus />
        </Do>
        <Do off={pattern.length < 2} run={() => draw(pattern.slice(0, -1))} label="Remove a branch">
          <X />
        </Do>
      </Row>
      <p className="sim-note">T means the branch is taken, N means it isn’t. Tap to draw a pattern.</p>
      <div className="predict">
        {range(rounds).map((r) => (
          <div key={r}>
            <small>Round {r + 1}</small>
            {pattern.map((t, i) => {
              const g = said[r * pattern.length + i]
              return (
                <i key={i} className={g.right ? 'fine' : 'miss'} title={`Guess: ${g.said ? 'T' : 'N'}`}>
                  {t ? 'T' : 'N'}
                  <span>{g.said ? 'T' : 'N'}</span>
                </i>
              )
            })}
          </div>
        ))}
      </div>
      <p className="sim-note">Large: what happened. Small: what it had guessed.</p>
      {(kind === 'two' || kind === 'history') && (
        <div className="predict-dial" aria-label={`The counter stands at ${last.state}`}>
          {['surely not', 'rather not', 'rather yes', 'surely yes'].map((n, i) => (
            <span key={n} className={last.state === i ? 'here' : ''}>
              {n}
            </span>
          ))}
        </div>
      )}
      <Say>
        {kind === 'history'
          ? 'It keeps one counter for each combination of the last two outcomes.'
          : kind === 'two'
            ? 'It takes two surprises in a row to change its mind.'
            : kind === 'one'
              ? 'It expects whatever happened last time.'
              : 'It never learns anything, and it doesn’t need any memory.'}
      </Say>
      <Stats
        items={[
          ['Right in total', `${right} of ${all.length}`],
          ['Right in the last round', `${late} of ${pattern.length}`],
        ]}
      />
      <Pick label="Predictor" options={minds} value={kind} set={choose} />
      <Row>
        <Reset run={() => draw(first)} off={pattern.join() === first.join()} />
        <Do main run={() => repeat(rounds > 5 ? 2 : rounds + 1)}>
          {rounds > 5 ? 'Back to two rounds' : 'One more round'}
        </Do>
      </Row>
    </>
  )
}
