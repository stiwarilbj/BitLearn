import { useState } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw, Undo2 } from 'lucide-react'
import { Steps } from '../Steps'
import { Figure, Switches, Slider } from '../llm/Visual'
import { archLabs } from './course'
import {
  gates,
  gate,
  logic,
  reg,
  bin,
  signed,
  bits,
  nums,
  tracks,
  word,
  field,
  mini,
  pipe,
  predict,
  cache,
  line,
  ribbon,
  bars,
  fmt,
} from './tools'
import { add4, latch, runCPU, dram, actions, msi, roof } from './simulation'

function Gates() {
  const [pair, update] = useState(2),
    [op, set] = useState(2)
  const a = pair >> 1,
    b = pair & 1
  return (
    <>
      <Switches items={gates} index={op} change={set} />
      <section className="lm-stage">
        <Figure
          frame={gate(
            gates[op],
            pair,
            [
              'Both switches must be on.',
              'At least one switch must be on.',
              'The inputs must differ.',
              'All pairs except 11 light the lamp.',
              'Only 00 lights the lamp.',
              'Equal inputs light the lamp.',
            ][op],
          )}
        />
        <div className="lm-switches">
          {['A', 'B'].map((label, i) => (
            <button
              key={label}
              aria-label={'Toggle ' + label}
              aria-pressed={!!(pair & (2 >> i))}
              onClick={() => update(pair ^ (2 >> i))}
            >
              {label} · {pair & (2 >> i) ? 'On' : 'Off'}
            </button>
          ))}
        </div>
        <Figure
          frame={tracks(
            'A|B|' + gates[op],
            [
              '0 0 1 1',
              '0 1 0 1',
              nums(4)
                .map((i) => logic(gates[op], i >> 1, i & 1))
                .join(' '),
            ],
            'The outlined column follows your switches.',
            pair,
          )}
        />
      </section>
      <output>
        Half adder · carry {a & b} · sum {a ^ b} · binary {bin(a + b, 2)}
      </output>
      <p>
        Try turning both switches on. XOR goes dark while AND lights up. Read the AND output as the twos
        place and XOR as the ones place to add the inputs.
      </p>
    </>
  )
}
function Clock() {
  const [data, draw] = useState('00110011'),
    [enable, write] = useState('11001111'),
    [slot, move] = useState(3)
  const f = reg(
    data,
    enable,
    slot,
    'Clock rises at 1, 3, 5 and 7. Inputs are established just before sampling.',
  )
  f.waves.push(latch(data, enable))
  f.names[3] = 'Edge'
  f.names.push('Latch')
  return (
    <>
      <section className="lm-stage">
        {[data, enable].map((v, r) => (
          <div className="ca-edit" key={r}>
            <strong>{r ? 'Enable' : 'Data'}</strong>
            {Array.from(v, (b, i) => (
              <button
                key={i}
                aria-label={(r ? 'Enable ' : 'Data ') + i}
                aria-pressed={b === '1'}
                onClick={() =>
                  (r ? write : draw)(v.slice(0, i) + (b === '1' ? '0' : '1') + v.slice(i + 1))
                }
              >
                {b}
              </button>
            ))}
          </div>
        ))}
        <Figure frame={f} />
        <output>
          Slot {slot} · flip-flop {f.waves[3][slot]} · latch {f.waves[4][slot]}
        </output>
        <Steps value={slot} max={7} change={move} />
      </section>
      <p>
        Each column is a time slot. Edit the two input rows above. Try enabling slot 2 alone between slots
        1 and 3. A level-sensitive latch follows data whenever enabled. The flip-flop samples only at an
        enabled rising edge. Both start at zero.
      </p>
    </>
  )
}
function Adder() {
  const [a, setA] = useState(7),
    [b, setB] = useState(1),
    [sub, mode] = useState(0),
    [j, move] = useState(0)
  const m = add4(a, b, !!sub),
    c = m.columns[j]
  return (
    <>
      <Switches items={['Add', 'Subtract']} index={sub} change={mode} />
      <div className="lm-fields">
        <Figure frame={bits(a, 'A · ' + a, 4, true)} change={setA} />
        <Figure frame={bits(b, 'B · ' + b, 4, true)} change={setB} />
      </div>
      <section className="lm-stage">
        <Figure
          frame={tracks(
            'A|' + (sub ? 'Invert B' : 'B') + '|Carry in|Sum|Carry out',
            (['left', 'right', 'carry', 'sum', 'out'] as const).map((k) =>
              m.columns
                .map((c) => c[k])
                .reverse()
                .join(' '),
            ),
            'Read right to left. Each carry out becomes the carry in of the next column.',
            3 - j,
          )}
        />
        <output>
          Bit {j} · {c.left} + {c.right} + {c.carry} = {c.left + c.right + c.carry} · carry {c.out} · sum{' '}
          {c.sum}
        </output>
        <Steps value={j} max={3} change={move} />
      </section>
      <output>
        Result {bin(m.result)} · signed {signed(m.result)} · carry {m.carry} · signed overflow{' '}
        {m.overflow ? 'yes' : 'no'}
      </output>
      <p>
        {sub
          ? 'Subtract by inverting B and injecting one into the lowest carry. A final carry of one means no unsigned borrow.'
          : 'Try 7 + 1 and 15 + 1. Watch the carry pass through the low bits and compare unsigned carry with signed overflow.'}{' '}
        Both interpretations use the same result wires.
      </p>
    </>
  )
}
function Float() {
  const [v, set] = useState(56)
  const { s, e, f, label, kind } = mini(v)
  const normal = e > 0 && e < 7
  const next = mini(v + 1)
  return (
    <>
      <Switches
        items={['Zero', 'Tiny', 'One', '−3', 'Infinity', 'NaN']}
        index={[0, 1, 48, 200, 112, 113].indexOf(v)}
        change={(i) => set([0, 1, 48, 200, 112, 113][i])}
      />
      <section className="lm-stage">
        <Figure
          change={set}
          frame={word(
            [field(v >> 7, 1, 'Sign'), field(e, 3, 'Exponent'), field(f, 4, 'Fraction')],
            'Tap any bit. Numbers below the switches are raw byte weights.',
            true,
          )}
        />
        <Slider value={v} max={255} label="Raw byte" change={set} />
        <output>
          {kind === 'NaN'
            ? 'NaN · not a number'
            : kind === 'Infinity'
              ? s > 0
                ? 'Positive infinity'
                : 'Negative infinity'
              : kind + ' · ' + label}
        </output>
        {e < 7 ? (
          <>
            <div className="lm-math">
              {s < 0 ? '−' : '+'}({normal ? 1 : 0} + {f}/16) × 2<sup>{normal ? e - 3 : -2}</sup> = {label}
            </div>
            <p>
              Next larger magnitude · {next.label}
              {Number.isFinite(next.value) && ' · gap ' + 2 ** ((e || 1) - 7)}
            </p>
          </>
        ) : (
          <p>
            {f
              ? 'A nonzero fraction marks an invalid numeric result.'
              : 'The all-zero fraction selects infinity.'}
          </p>
        )}
      </section>
      <p>
        This teaching format uses a bias of three. Try moving from code 15 to 16. The implicit leading bit
        becomes one, but spacing stays the same until code 32. Try flipping only the sign of zero.
      </p>
    </>
  )
}

function CPU() {
  const [a, setA] = useState(200),
    [b, setB] = useState(100),
    [mode, set] = useState(0),
    [step, move] = useState(0)
  const log = runCPU(a, b, !!mode),
    s = log[step]
  const boxes: [number, number, string, string, string, number[]][] = [
    [10, 15, 'PC', String(s.pc), '#ffd25e', [0, 1]],
    [
      234,
      15,
      'Memory',
      s.address >= 0 ? '[' + s.address + '] = ' + s.memory[s.address] : 'Ready',
      '#94bdff',
      [1, 3, 5, 6],
    ],
    [458, 15, 'Instruction', step ? bin(s.ir, 8) : '—', '#c7acff', [1, 2]],
    [10, 173, 'Accumulator', String(s.acc), '#8ce6ba', [5, 7, 8]],
    [234, 173, 'ALU', s.alu, '#ffa18f', [4, 8]],
    [458, 173, 'Data bus', s.input, '#ffe188', [3, 4, 7]],
  ]
  const paths: [string, number[]][] = [
    ['M162 56H234', [1]],
    ['M386 56H458', [1]],
    ['M534 97V125H310V97', [2]],
    ['M386 77H416V214H458', [3]],
    ['M458 214H386', [4]],
    ['M162 214H234', [4]],
    ['M234 236H162', [8]],
    ['M534 255V277H86V255', [7]],
    ['M86 173V125H261V97', [5]],
  ]
  return (
    <>
      <Switches
        items={['Add A and B', 'Double A']}
        index={mode}
        change={(i) => {
          set(i)
          move(0)
        }}
      />
      <div className="lm-fields">
        <Slider
          label="A at byte 8"
          max={255}
          value={a}
          change={(x) => {
            setA(x)
            move(0)
          }}
        />
        <Slider
          label="B at byte 9"
          max={255}
          value={b}
          locked={!!mode}
          change={(x) => {
            setB(x)
            move(0)
          }}
        />
      </div>
      <section className="lm-stage">
        <svg
          className="ca-chip ca-board"
          viewBox="0 0 620 290"
          role="img"
          aria-label={boxes.map((b) => b[2] + ' ' + b[3]).join(', ')}
        >
          <defs>
            <marker
              id="ca-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="4"
              markerHeight="4"
              orient="auto-start-reverse"
            >
              <path d="M0 0 L10 5 L0 10Z" fill="#15af78" />
            </marker>
          </defs>
          {paths.map(([d]) => (
            <path key={d} d={d} fill="none" stroke="var(--line)" strokeWidth="5" />
          ))}
          {paths
            .filter(([, m]) => m.includes(s.active))
            .map(([d]) => (
              <path
                key={d}
                d={d}
                fill="none"
                stroke="#15af78"
                markerEnd="url(#ca-arrow)"
                strokeWidth="6"
                strokeLinejoin="round"
              />
            ))}
          {boxes.map(([x, y, l, v, c, active]) => (
            <g key={l} transform={'translate(' + x + ' ' + y + ')'}>
              {active.includes(s.active) && (
                <rect
                  x="-6"
                  y="-6"
                  width="164"
                  height="94"
                  rx="20"
                  fill="none"
                  style={{ stroke: '#15af78', strokeWidth: 4 }}
                />
              )}
              <rect width={152} height={82} rx="14" fill={c} />
              <text x={76} y={29} style={{ fontSize: 17 }}>
                {l}
              </text>
              <text x={76} y={61}>
                {v}
              </text>
            </g>
          ))}
        </svg>
        <output>
          {step} · {s.stage} · RAM[10] = {s.memory[10]}
        </output>
        <div className="lm-hint" aria-live="polite">
          {s.note}
        </div>
        <Slider label="Microstep" max={log.length - 1} value={step} change={move} />
        <Steps value={step} max={log.length - 1} change={move} />
      </section>
      <Figure
        frame={tracks(
          'Address|Byte',
          ['0 1 2 3 8 9 10', [0, 1, 2, 3, 8, 9, 10].map((i) => s.memory[i]).join(' ')],
          'Selected bytes of the same memory in decimal. Addresses 0–3 contain the program.',
          [0, 1, 2, 3, 8, 9, 10].indexOf(s.address),
        )}
      />
      <p>
        Each step highlights one transfer or control decision. The two high bits mean LOAD, ADD, STORE or
        HALT. The six low bits select a byte. Switch to Double A to change just one instruction from
        01001001 to 01001000. The second read now uses address 8 again.
      </p>
    </>
  )
}
function Pipeline() {
  const [src, source] = useState(2),
    [fwd, enable] = useState(1),
    [cycle, move] = useState(3)
  const p = pipe(src, !!fwd, cycle)
  return (
    <>
      <Switches
        items={['Independent', 'Use ADD result', 'Use load result']}
        index={src}
        change={(x) => {
          source(x)
          move(3)
        }}
      />
      <Switches
        items={['Wait for writeback', 'Forward']}
        index={fwd}
        change={(x) => {
          enable(x)
          move(3)
        }}
      />
      <section className="lm-stage">
        <output>
          {p.cycles} cycles · {p.stalls} {p.stalls === 1 ? 'stall' : 'stalls'} · {fmt(3 / p.cycles)}{' '}
          instructions per cycle
        </output>
        <Figure frame={p.diagram} />
        <div className="lm-hint">
          Cycle {cycle} ·{' '}
          {p.diagram.data
            .map(
              (r, i) =>
                p.diagram.labels[i] +
                ' ' +
                (r[cycle] === '·' ? 'idle' : cycle && r[cycle] === r[cycle - 1] ? 'held' : r[cycle]),
            )
            .join(' · ')}
        </div>
        <Steps value={cycle} max={p.cycles - 1} change={move} />
      </section>
      <p>
        The SUB{' '}
        {src === 0
          ? 'has independent inputs.'
          : src === 1
            ? 'needs the previous ADD result.'
            : 'uses the value returned by LD.'}{' '}
        OR is independent but cannot overtake it. Without bypasses, decode reads after writeback within
        the same cycle. With bypasses, an ALU result is available after E and load data only after M.
      </p>
    </>
  )
}
function Branch() {
  const [seq, edit] = useState('TTTNTTTN'),
    [mode, set] = useState(2),
    [cursor, move] = useState(4)
  const rows = predict(seq, mode),
    row = rows[cursor],
    wins = rows.slice(0, cursor + 1).filter((r) => r.hit).length
  const reset = (s: string) => {
    edit(s)
    move(0)
  }
  return (
    <>
      <Switches items={['Always N', 'Last outcome', 'Two-bit counter']} index={mode} change={set} />
      <div className="ca-input">
        <label>
          Outcomes{' '}
          <input
            type="text"
            aria-label="Outcomes"
            value={seq}
            maxLength={12}
            placeholder="T or N"
            onChange={(e) => reset(e.target.value.toUpperCase().replace(/[^NT]/g, ''))}
          />
        </label>
        <div className="lm-lab-actions">
          <button onClick={() => reset('TNTNTNTN')}>Alternate</button>
          <button onClick={() => reset('TTTNTTTN')}>Loop</button>
        </div>
      </div>
      {row ? (
        <section className="lm-stage">
          <Figure
            frame={line(
              'State',
              mode === 2 ? '0 1 2 3' : mode ? '0 1' : '0',
              mode === 2
                ? 'States 2 and 3 predict T. Start at 0.'
                : mode
                  ? 'State 1 predicts T. Start at 0.'
                  : 'Always predict N.',
              row.before,
            )}
          />
          <output>
            Guess {row.guess} · actual {row.actual} · {row.hit ? 'hit' : 'miss'} · next state {row.state}
          </output>
          <Figure
            frame={tracks(
              'Actual|Guess|Result',
              [
                seq.split('').join(' '),
                rows.map((r, i) => (i <= cursor ? r.guess : '·')).join(' '),
                rows.map((r, i) => (i > cursor ? '·' : r.hit ? '✓' : '×')).join(' '),
              ],
              wins + ' correct after ' + (cursor + 1) + (cursor === 0 ? ' branch.' : ' branches.'),
              cursor,
            )}
          />
          <Steps value={cursor} max={seq.length - 1} change={move} />
        </section>
      ) : (
        <p>Enter up to twelve T or N outcomes to start.</p>
      )}
      <p>
        T means taken and N means fall through. Try the loop and compare the fifth guess. The two-bit
        predictor can tolerate an isolated loop exit once it has built up confidence.
      </p>
    </>
  )
}
function Cache() {
  const [text, edit] = useState('0 4 0 4 1 5 0 1'),
    [way, set] = useState(0),
    [power, scale] = useState(0),
    [cursor, move] = useState(2)
  const values = text.trim().split(/[ ,]+/),
    ways = 2 ** way,
    size = 2 ** power
  const valid = values.length <= 12 && values.every((s) => /^\d{1,2}$/.test(s) && Number(s) < 64)
  const rows = valid ? cache(values.map(Number), ways, size) : [],
    row = rows[cursor],
    hits = rows.slice(0, cursor + 1).filter((x) => x.hit).length
  return (
    <>
      <Switches items={['Direct mapped', 'Two ways', 'Four ways']} index={way} change={set} />
      <Switches items={['1 byte', '2 bytes', '4 bytes', '8 bytes']} index={power} change={scale} />
      <div className="ca-input">
        <label>
          Byte addresses{' '}
          <input
            type="text"
            aria-label="Byte addresses"
            value={text}
            maxLength={40}
            onChange={(e) => {
              move(0)
              edit(e.target.value)
            }}
          />
        </label>
      </div>
      {row ? (
        <section className="lm-stage">
          <Figure
            frame={word(
              [
                field(row.tag, 6 - power - (2 - way), 'Tag ' + row.tag),
                ...(way === 2 ? [] : [field(row.set, 2 - way, 'Set ' + row.set)]),
                ...(power ? [field(row.offset, power, 'Offset ' + row.offset)] : []),
              ],
              'Byte ' +
                row.addr +
                ' → block ' +
                row.block +
                ' · ' +
                ways +
                '-way · capacity ' +
                size * 4 +
                ' bytes',
            )}
          />
          <output>
            {row.hit ? 'Hit' : 'Miss'} ·{' '}
            {row.victim === undefined ? 'no eviction' : 'evict block ' + row.victim} · {hits}{' '}
            {hits === 1 ? 'hit' : 'hits'} so far
          </output>
          <Figure
            frame={tracks(
              row.rows.map((_, i) => 'Set ' + i).join('|'),
              row.rows.map((r) =>
                nums(ways)
                  .map((i) => r[i] ?? '·')
                  .join(' '),
              ),
              'Cached blocks, most recently used first within each set. Dot means empty.',
            )}
          />
          <Figure
            frame={tracks(
              'Byte|Result',
              [values.join(' '), rows.map((r, i) => (i > cursor ? '·' : r.hit ? 'H' : 'M')).join(' ')],
              'H hit · M miss. Settings replay the same prefix.',
              cursor,
            )}
          />
          <Steps value={cursor} max={rows.length - 1} change={move} />
        </section>
      ) : (
        <p>Use one to twelve byte addresses from 0 to 63, separated by spaces.</p>
      )}
      <p>
        All configurations have four lines and start empty. Try switching to two ways with one byte per
        line. Addresses 0 and 4 now fit together. Increasing the line size changes both spatial reuse and
        total capacity.
      </p>
    </>
  )
}
function Dram() {
  const [history, save] = useState<number[]>([]),
    [selected, select] = useState(6)
  const row = selected >> 2,
    col = selected % 4,
    open = history.length ? history.at(-1)! >> 2 : -1
  const next = dram(open, row, col)
  const elapsed = history.reduce(
    (t, n, i) => t + dram(i ? history[i - 1] >> 2 : -1, n >> 2, n % 4).latency,
    0,
  )
  return (
    <>
      <section className="lm-stage">
        <div className="ca-bank">
          {nums(16).map((n) => (
            <button
              key={n}
              className={n >> 2 === open ? 'ca-resident' : ''}
              aria-label={'Byte ' + n}
              aria-pressed={selected === n}
              onClick={() => select(n)}
            >
              {n}
            </button>
          ))}
        </div>
        <Figure
          frame={line(
            'Buffer',
            nums(4)
              .map((i) => (open === -1 ? '·' : 4 * open + i))
              .join(' '),
            open < 0 ? 'No row open' : 'Open row ' + open,
            open === row ? col : -1,
          )}
        />
        <Figure
          frame={ribbon(
            'Next read · row ' + row + ', column ' + col,
            next.commands,
            next.kind + ' · ' + next.latency + ' cycles',
            [],
            true,
          )}
        />
        <div className="lm-lab-actions">
          <button className="primary" onClick={() => save([...history, selected])}>
            Read byte {selected}
          </button>
          <button disabled={!history.length} onClick={() => save(history.slice(0, -1))}>
            <Undo2 />
            Undo
          </button>
        </div>
        <output>
          {history.length ? 'Last byte ' + history.at(-1) + ' · ' : ''}
          {elapsed} cycles elapsed
        </output>
      </section>
      <p>
        Select a byte, then read it. Each cell holds its own address. A read costs three cycles, opening a
        row costs four, and closing an old row costs three. Try 6, 7 and 12. Watch the next command
        sequence change as the row buffer fills.
      </p>
    </>
  )
}
function Coherence() {
  const [events, send] = useState<number[]>([])
  const m = msi(events)
  return (
    <>
      <section className="lm-stage">
        <svg
          className="ca-chip ca-wide"
          viewBox="0 0 550 234"
          role="img"
          aria-label={'A ' + m.states[0] + ' B ' + m.states[1] + ' RAM ' + m.ram}
        >
          {m.states.map((s, i) => (
            <g key={i}>
              <path
                d={'M' + (118 + i * 314) + ' 96V134H275V164'}
                fill="none"
                stroke={s === 'M' ? '#f69b29' : s === 'S' ? '#2ab893' : 'var(--soft)'}
                strokeDasharray={s === 'I' ? '5 7' : undefined}
                strokeWidth={5}
              />
              <rect
                x={18 + 314 * i}
                y={6}
                width="200"
                height="92"
                rx="15"
                fill={s === 'M' ? '#ffcc5b' : s === 'S' ? '#83eab6' : '#e1e6ee'}
              />
              <text x={118 + 314 * i} y={42}>
                Core {i ? 'B' : 'A'} · {s}
              </text>
              <text x={118 + 314 * i} y={77}>
                {s === 'I' ? 'Invalid' : 'x = ' + m.data[i]}
              </text>
            </g>
          ))}
          <rect x={165} y={162} width="220" height="64" rx="14" fill="#97bbfe" />
          <text x={275} y={202}>
            RAM · x = {m.ram}
          </text>
        </svg>
        <output aria-live="polite">{m.note}</output>
        <div className="lm-lab-actions">
          {actions.map((name, i) => (
            <button key={name} onClick={() => send([...events, i])}>
              {name}
            </button>
          ))}
        </div>
        <div className="lm-hint">
          Invalidations {m.invalidations} · writebacks {m.transfers} · latest value {m.writes}
        </div>
        <div className="lm-lab-actions">
          <button disabled={!events.length} onClick={() => send(events.slice(0, -1))}>
            <Undo2 />
            Undo
          </button>
        </div>
      </section>
      <p>
        Writes install successive integers. M means one modified owner, S means a shared clean copy, and I
        means invalid. In this MSI model a request to another core’s modified line first writes the value
        back. Try writing on A and reading on B before evicting either copy.
      </p>
    </>
  )
}
function Roof() {
  const [peak, p] = useState(80),
    [bw, b] = useState(20),
    [intensity, set] = useState(2)
  const m = roof(peak, bw, intensity)
  const x = (n: number) => 62 + 40 * n,
    y = (n: number) => 231 - (180 * n) / 120
  const knee = Math.min(12, m.knee)
  return (
    <>
      <div className="lm-fields">
        <Slider label="Peak GOP/s" value={peak} min={10} max={120} step={10} change={p} />
        <Slider label="GB/s" min={5} max={50} step={5} value={bw} change={b} />
      </div>
      <section className="lm-stage">
        <Slider label="Operations per byte" value={intensity} min={1} max={12} change={set} />
        <svg
          className="ca-chip ca-wide"
          role="img"
          aria-label={m.bound + ' at ' + m.rate + ' GOP/s'}
          viewBox="0 0 560 283"
        >
          <text className="ca-label" x="69" y="25">
            GOP/s
          </text>
          {[0, 30, 60, 90, 120].map((n) => (
            <g key={n}>
              <path d={'M62 ' + y(n) + 'H542'} stroke="var(--line)" strokeWidth="2" />
              <text x="29" y={y(n) + 6} className="ca-label">
                {n}
              </text>
            </g>
          ))}
          {[0, 2, 4, 6, 8, 10, 12].map((n) => (
            <text key={n} x={x(n)} y="255" className="ca-label">
              {n}
            </text>
          ))}
          <path d={'M62 231L' + x(knee) + ' ' + y(knee * bw)} stroke="#5995ff" strokeWidth={6} />
          {m.knee <= 12 && (
            <path d={'M' + x(knee) + ' ' + y(peak) + 'H542'} stroke="#19b67e" strokeWidth={6} />
          )}
          <path
            d={'M62 ' + y(m.rate) + 'H' + x(intensity) + 'V231'}
            stroke="var(--soft)"
            strokeDasharray="6 5"
            fill="none"
            strokeWidth="2"
          />
          <circle cx={x(intensity)} cy={y(m.rate)} r="9" fill="#ffca44" />
          <text className="ca-label" x="300" y="280">
            Operations per byte
          </text>
        </svg>
        <output>
          {m.bound} · {m.rate} GOP/s · balance at {fmt(m.knee)} operations per byte
        </output>
        <Figure
          frame={bars(
            'Compute peak|Memory limit',
            [peak, bw * intensity],
            'The smaller ceiling limits performance. Rates in billions of operations per second.',
          )}
        />
      </section>
      <p>
        Move right by reusing the same bytes for more work. In the rising blue region, bandwidth matters.
        On the green plateau, more bandwidth buys no additional peak performance. This ideal roof ignores
        scheduling, latency and partial utilization.
      </p>
    </>
  )
}
const experiments = [Gates, Clock, Adder, Float, CPU, Pipeline, Branch, Cache, Dram, Coherence, Roof]
export default function ArchitectureLabs({ index }: { index: number }) {
  const [, title, description] = archLabs[index],
    Experiment = experiments[index]
  const [revision, reset] = useState(0)
  const next = archLabs[(index + 1) % archLabs.length]
  return (
    <section className="page lm-lab os-panel">
      <div className="lm-lab-nav">
        <button onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <button onClick={() => reset((n) => n + 1)}>
          <RotateCcw />
          Reset lab
        </button>
      </div>
      <h1>{title}</h1>
      <p>{description}</p>
      <Experiment key={revision} />
      <a className="lm-link" href={'#labs/' + next[0]}>
        Next lab · {next[1]}
        <ArrowRight />
      </a>
      <a className="lm-link" href="#computer-architecture">
        Back to Computer Architecture
      </a>
    </section>
  )
}
