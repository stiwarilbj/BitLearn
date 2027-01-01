import { useState, useEffect } from 'react'
import { Slide } from '../sims/kit'
import { Surface } from '../sims/Surface'
import {
  box,
  dot,
  text,
  link,
  blue,
  mint,
  ink,
  coral,
  sun,
  violet,
  fog,
  each,
  fmt,
} from '../sims/diagram'
import { robotLessons } from './course'
import { examples, frame } from './experiments'
import { RobotFrame, Wave, ArmPlot, Trail } from './Frame'
import * as model from './models'
import './studio.css'
function Stats({ values }: { values: Record<string, number | string> }) {
  return (
    <div className="nn-measures" aria-live="polite">
      {Object.entries(values).map(([label, v]) => (
        <span key={label}>
          {label}
          <b>{typeof v === 'number' ? fmt(v) : v}</b>
        </span>
      ))}
    </div>
  )
}
function Options({
  names,
  value,
  set,
}: {
  names: string[]
  value: string
  set: (s: string) => void
}) {
  return (
    <div className="nn-bar">
      {names.map((n) => (
        <button key={n} className="sim-do" aria-pressed={value === n} onClick={() => set(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}
function Note({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="robot-note">
      {children}
    </div>
  )
}
function Chart({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 360 175" className="robot-chart" role="img" aria-label={label}>
      {children}
    </svg>
  )
}
function Inspect({ rows, children }: { rows: string[]; children: React.ReactNode }) {
  return (
    <details className="robot-inspect">
      <summary>Inspect simulated state</summary>
      <pre>{rows.join('\n')}</pre>
      <p>{children}</p>
    </details>
  )
}
function Actions({ items }: { items: Record<string, () => void> }) {
  return (
    <div className="nn-bar">
      {Object.entries(items).map(([name, action]) => (
        <button className="sim-do" key={name} onClick={action}>
          {name}
        </button>
      ))}
    </div>
  )
}
function Signals() {
  const [pulse, P] = useState(3),
    [gap, G] = useState(5),
    [phase, F] = useState(0)
  const { points, hits } = model.polls(pulse, gap, phase)
  return (
    <>
      <p>
        Four parcels cross a beam ten ticks apart. Shift the polling clock until an entire parcel
        disappears between reads.
      </p>
      <Stats
        values={{
          'Pulses seen': hits,
          Missed: 4 - hits,
          Samples: points.filter((p) => p.read).length,
        }}
      />
      <Chart label="Sensor level and sample instants">
        {points.map(({ read, high }, i) => {
          const x = 20 + 8 * i,
            y = high ? 46 : 91
          return (
            <g key={i}>
              {high && box(x, 32, 8, 92, '#ccece5', 0)}
              {link(x, y, x + 8, y, ink, 2)}
              {i > 0 && points[i - 1].high !== high && link(x, 46, x, 91)}
              {read && (
                <>
                  {link(x + 4, y, x + 4, 120, '#655a9d', 1.5)}
                  {dot(x + 4, y, high ? mint : coral, 4)}
                </>
              )}
              {i % 5 === 0 && text(x + 4, 143, i, 11)}
            </g>
          )
        })}
        {text(180, 18, 'High pulse · mint hit · coral low', 12)}
        {text(180, 162, 'Time in ticks', 11)}
      </Chart>
      <Slide label="High ticks" min={1} max={9} value={pulse} set={P} />
      <Slide
        label="Ticks per poll"
        min={2}
        max={10}
        value={gap}
        set={(v) => {
          G(v)
          F(Math.min(phase, v - 1))
        }}
      />
      <Slide label="First poll" max={gap - 1} value={phase} set={F} />
      <Note>
        {hits === 0
          ? 'All four pulses fall between reads.'
          : hits === 4
            ? 'Every pulse was sampled. Try shifting the first poll.'
            : 'The relative timing changes from parcel to parcel.'}
      </Note>
      <Inspect
        rows={[
          'Sample ticks → ' + points.flatMap((p, i) => (p.read ? [i] : [])).join(', '),
          'High at → ' +
            (points.flatMap((p, i) => (p.read && p.high ? [i] : [])).join(', ') || 'none'),
        ]}
      >
        Several high samples of the same pulse count as one sighting. At a five-tick interval, a
        phase error repeats every ten ticks.
      </Inspect>
    </>
  )
}
function Scope() {
  const [f, F] = useState(9),
    [rate, R] = useState(10)
  const alias = Math.min(f % rate, rate - (f % rate))
  return (
    <>
      <p>
        Sample a vibration, then swap the source for its apparent frequency. Look at the gold dots
        while the purple wave changes.
      </p>
      <Stats values={{ 'Source Hz': f, 'Samples/s': rate, 'Apparent Hz': alias }} />
      <Chart label="Actual cosine and sample instants">
        {text(180, 22, 'Signal and samples over time')}
        <Wave hz={f} rate={rate} />
      </Chart>
      <Slide label="Source Hz" max={14} value={f} set={F} />
      <Slide label="Sample Hz" min={2} max={30} value={rate} set={R} />
      <Actions
        items={{
          'Show alias': () => F(alias),
          Oversample: () => R(30),
          'Replay 9 Hz': () => {
            F(9)
            R(10)
          },
        }}
      />
      <Note>
        {alias !== f
          ? 'The samples also fit a ' + alias + ' Hz cosine.'
          : rate === 2 * f
            ? 'At exactly two samples per cycle, phase matters.'
            : 'This source is below half the sample rate.'}
      </Note>
      <Inspect
        rows={[
          'Sample values',
          each(rate)
            .map((i) => fmt(Math.cos((2 * Math.PI * i * f) / rate)))
            .join('  '),
        ]}
      >
        Sample zero occurs at a crest. The final dot on the plot marks the start of the next second.
        Straight segments only connect observations.
      </Inspect>
    </>
  )
}
function Buffer() {
  const [r, S] = useState(model.fresh)
  const add = (n: number) => () => S((s) => model.transfer(s, n))
  return (
    <>
      <p>
        Send a burst into an eight-slot receive ring. Drain two bytes, then send again. One slot
        stays free to distinguish full from empty.
      </p>
      <Stats
        values={{
          Queued: r.slots.filter((v) => v !== null).length,
          Dropped: r.lost,
          'Next ID': r.next,
        }}
      />
      <Chart label="Circular buffer contents and read and write positions">
        {each(8).map((i) => {
          const a = (i * Math.PI) / 4,
            x = 180 + 76 * Math.sin(a),
            y = 87 - 66 * Math.cos(a)
          return (
            <g key={i}>
              {box(x - 21, y - 15, 42, 30, r.slots[i] === null ? fog : blue, 8)}
              {text(x, y + 5, r.slots[i] ?? '·', 12)}
              {r.tail === i && dot(x - 17, y - 11, mint, 5)}
              {r.head === i && dot(x + 17, y - 11, sun, 5)}
            </g>
          )
        })}
        {text(180, 82, 'FIFO')}
        {text(180, 99, 'clockwise', 10)}
        {dot(22, 72, mint)}
        {text(60, 76, 'Read', 12)}
        {dot(291, 72, sun)}
        {text(323, 76, 'Write', 12)}
      </Chart>
      <Actions
        items={{
          'Send 1': add(1),
          'Burst 6': add(6),
          'Read 2': add(-2),
          Drain: add(-8),
          'Clear ring': () => S(model.fresh()),
        }}
      />
      <Note>Last bytes read · {r.read.join(' → ') || 'none yet'}</Note>
      <Inspect
        rows={[
          'head = ' + r.head + '   tail = ' + r.tail,
          'next head = ' + ((r.head + 1) % 8),
          'full = ' + ((r.head + 1) % 8 === r.tail),
        ]}
      >
        The newest byte is dropped when advancing the head would reach the tail. Missing sequence
        numbers let the receiver detect loss after another successful send.
      </Inspect>
    </>
  )
}
function Tasks() {
  const [a, A] = useState(1),
    [b, B] = useState(6),
    [mode, M] = useState('Cooperative')
  const s = model.schedule(a, b, mode === 'Preemptive')
  return (
    <>
      <p>
        Schedule two jobs on one core. A arrives every five ticks and B every eight. Can A meet its
        deadline while B runs to completion?
      </p>
      <Options names={['Cooperative', 'Preemptive']} value={mode} set={M} />
      <Stats
        values={{
          'Load %': s.load,
          'Missed deadlines': s.late.length,
          'Idle ticks': s.lane.filter((v) => !v).length,
        }}
      />
      <Chart label="Execution over forty ticks">
        {text(180, 20, 'Blue A · gold B · red deadline miss', 12)}
        {[0, 1].map((j) => (
          <g key={j}>
            {each(20).map((i) => {
              const k = i + j * 20,
                x = 20 + 16 * i,
                y = 43 + 67 * j
              return (
                <g key={i}>
                  {box(x, y, 15, 28, [fog, blue, sun][s.lane[k]], 3)}
                  {text(x + 7.5, y + 19, ['·', 'A', 'B'][s.lane[k]], 10)}
                  {s.late.includes(k + 1) && dot(x + 15, y - 6, coral, 5)}
                  {i % 5 === 0 && text(x, y + 43, k, 11)}
                </g>
              )
            })}
            {text(340, 86 + 67 * j, 20 + j * 20, 11)}
          </g>
        ))}
      </Chart>
      <Slide label="A work ticks" min={1} max={4} value={a} set={A} />
      <Slide label="B work ticks" min={1} max={7} value={b} set={B} />
      <Note>
        {s.late.length
          ? (s.late.length === 1 ? 'Deadline missed at tick ' : 'Deadlines missed at ticks ') +
            s.late.join(', ')
          : 'All jobs finish by their next release.'}
      </Note>
      <Inspect
        rows={[
          'A releases at 0, 5, …, 35',
          'B releases at 0, 8, …, 32',
          'Demand = ' + (8 * a + 5 * b) + ' of 40 ticks',
        ]}
      >
        A wins when both jobs are ready. In cooperative mode each job keeps the processor until it
        finishes. The replay charges no overhead for switching.
      </Inspect>
    </>
  )
}
function Rover({ active }: { active?: boolean }) {
  const [l, L] = useState(8),
    [r, R] = useState(16),
    [t, T] = useState(3),
    [play, Play] = useState(false)
  const p = model.drive(l, r, t)
  useEffect(() => {
    if (!play || !active || t >= 8) return
    const id = window.setTimeout(() => T((v) => Math.min(8, Math.round((v + 0.1) * 10) / 10)), 100)
    return () => window.clearTimeout(id)
  }, [play, active, t])
  return (
    <>
      <p>
        Steer from the red origin, facing right. Change either wheel speed to replay a new path with
        a 20 cm track. The view fits the trail.
      </p>
      <Stats values={{ 'X cm': p.x, 'Y cm': p.y, 'Heading °': (p.angle * 180) / Math.PI }} />
      <Chart label="Top view of rover and curved trail">
        <Trail left={l} right={r} time={t} horizon={8} />
      </Chart>
      <Actions
        items={{
          [play && t < 8 ? 'Pause' : 'Play']: () => {
            if (t >= 8) {
              T(0)
              Play(true)
            } else Play(!play)
          },
          Straight: () => {
            L(12)
            R(12)
          },
          Pivot: () => {
            L(-8)
            R(8)
          },
          Arc: () => {
            L(8)
            R(16)
          },
          Rewind: () => {
            T(0)
            Play(false)
          },
        }}
      />
      <Slide label="Left cm/s" min={-20} max={20} value={l} set={L} />
      <Slide label="Right cm/s" min={-20} max={20} value={r} set={R} />
      <Slide
        label="Seconds"
        max={8}
        step={0.1}
        value={t}
        set={(v) => {
          Play(false)
          T(v)
        }}
      />
      <Note>
        {!p.speed
          ? !p.yaw
            ? 'Parked.'
            : 'The center stays put as the chassis spins.'
          : !p.yaw
            ? 'Both wheels agree. The track is straight.'
            : 'Turning radius · ' + fmt(Math.abs(p.speed / p.yaw)) + ' cm'}
      </Note>
      <Inspect
        rows={[
          'Forward = (L + R) / 2 = ' + p.speed + ' cm/s',
          'Yaw = (R − L) / 20 = ' + fmt(p.yaw) + ' rad/s',
          'Arc length = ' + fmt(Math.abs(p.speed * t)) + ' cm',
        ]}
      >
        The forward velocity points along the body. The simulation integrates a constant twist along
        an exact circle, assuming both wheels roll without slip.
      </Inspect>
    </>
  )
}
function Arm() {
  const [x, X] = useState(5),
    [y, Y] = useState(4),
    [branch, B] = useState('Positive elbow')
  const pose = model.solve(x, y, branch === 'Negative elbow')
  return (
    <>
      <p>
        Move the target ring and flip the bend. The shoulder is fixed at the center of the green
        workspace. Both link lengths stay fixed.
      </p>
      <Stats
        values={{
          'Radius cm': Math.hypot(x, y),
          'Shoulder °': pose ? (pose.shoulder * 180) / Math.PI : '—',
          'Elbow °': pose ? (pose.elbow * 180) / Math.PI : '—',
        }}
      />
      <Chart label="Arm joints and target on reachable annulus">
        <ArmPlot pose={pose} target={[x, y]} />
      </Chart>
      <Options names={['Positive elbow', 'Negative elbow']} value={branch} set={B} />
      <Slide label="Target X cm" min={-11} max={11} value={x} set={X} />
      <Slide label="Target Y cm" min={-11} max={11} value={y} set={Y} />
      <Actions
        items={{
          'Near base': () => {
            X(1)
            Y(0)
          },
          'Full stretch': () => {
            X(10)
            Y(0)
          },
          'Reach tray': () => {
            X(5)
            Y(4)
          },
        }}
      />
      <Note>
        {!pose
          ? 'Unreachable. The two links can only span 2 to 10 cm.'
          : Math.abs(Math.sin(pose.elbow)) < 1e-8
            ? 'Singular pose. Both branches meet.'
            : 'Tip at (' + fmt(pose.tipX) + ', ' + fmt(pose.tipY) + ') cm. Try the other elbow.'}
      </Note>
      <Inspect
        rows={[
          'cos(elbow) = (x² + y² − 52) / 48 = ' + fmt((x * x + y * y - 52) / 48),
          pose ? 'Elbow position = (' + fmt(pose.x) + ', ' + fmt(pose.y) + ') cm' : 'No real angle',
        ]}
      >
        The two angle signs give the same cosine. Each needs its own shoulder rotation to keep the
        tip fixed. The model allows unrestricted planar joints.
      </Inspect>
    </>
  )
}
function History({
  values,
  base,
  at,
  samples,
}: {
  values: number[]
  base: number[]
  at: number
  samples?: { observed: number; used: boolean }[]
}) {
  const all = values.concat(base, samples?.map((s) => s.observed) ?? [])
  const high = Math.max(1, ...all),
    low = Math.min(0, ...all)
  const X = (i: number) => 34 + (i * 305) / (values.length - 1),
    Y = (v: number) => 150 - ((v - low) * 117) / (high - low)
  const points = (arr: number[]) => arr.map((v, i) => X(i) + ',' + Y(v)).join(' ')
  return (
    <Chart label="Time series comparing estimate or response with reference">
      {text(
        180,
        18,
        samples
          ? 'Purple estimate · dashed truth · dots observed'
          : 'Purple position · dashed target',
        12,
      )}
      {[0, 0.5, 1].map((m) => (
        <g key={m}>
          {link(31, 33 + 117 * m, 344, 33 + 117 * m, fog, 1.5)}
          {text(16, 37 + 117 * m, Math.round(high - m * (high - low)), 10)}
        </g>
      ))}
      <polyline
        points={points(base)}
        fill="none"
        stroke={ink}
        strokeDasharray="5 4"
        strokeWidth="2"
      />
      {samples?.map((s, i) => (
        <g key={i}>{dot(X(i), Y(s.observed), s.used ? mint : coral, 3)}</g>
      ))}
      <polyline points={points(values)} fill="none" stroke="#5942be" strokeWidth="3" />
      {link(X(at), 27, X(at), 152, '#a65a18', 1.5)}
      {dot(X(at), Y(values[at]), sun, 5)}
      {text(180, 168, 'Time →', 11)}
    </Chart>
  )
}
function Control() {
  const [p, P] = useState(0.5),
    [i, I] = useState(0.1),
    [d, D] = useState(0.1),
    [delay, L] = useState(0),
    [tick, T] = useState(8),
    [mode, M] = useState('Free integral')
  const { path, effort, memory } = model.control(p, i, d, delay, mode === 'Anti-windup')
  return (
    <>
      <p>
        Move a simulated carriage to position 10. Adjust the PID gains and sensor delay, then scrub
        the trace to inspect a correction.
      </p>
      <Stats
        values={{
          Position: path[tick],
          Command: effort[tick - 1],
          Overshoot: Math.max(0, Math.max(...path) - 10),
        }}
      />
      <History values={path} base={path.map(() => 10)} at={tick} />
      <Options names={['Free integral', 'Anti-windup']} value={mode} set={M} />
      <div className="robot-dials">
        <Slide label="P gain" max={2} step={0.05} value={p} set={P} />
        <Slide label="I gain" max={0.5} step={0.01} value={i} set={I} />
        <Slide label="D gain" max={2} step={0.1} value={d} set={D} />
        <Slide label="Delay ticks" max={6} value={delay} set={L} />
      </div>
      <Slide label="Inspect tick" min={1} max={60} value={tick} set={T} />
      <Note>
        {Math.abs(effort[tick - 1]) === 3 ? 'Command at the limit. ' : 'Within actuator range. '}
        Stored integral effort · {fmt(memory[tick - 1])}
      </Note>
      <Inspect
        rows={[
          'Observed position = ' + fmt(path[Math.max(0, tick - 1 - delay)]),
          'Target − current = ' + fmt(10 - path[tick]),
          'Ticks at limit = ' + effort.filter((v) => Math.abs(v) === 3).length,
        ]}
      >
        Each tick retains 60% of velocity and adds 40% of the command, capped at ±3. D opposes
        changes in measured position. Anti-windup blocks integral updates that drive the command
        deeper into saturation.
      </Inspect>
    </>
  )
}
function Fusion() {
  const [q, Q] = useState(0.5),
    [r, R] = useState(3),
    [spike, S] = useState('Bad echo'),
    [gate, G] = useState('Accept all'),
    [t, T] = useState(13)
  const data = model.fuse(q, r, spike === 'Bad echo', gate === 'Gate outliers'),
    s = data[t - 1]
  return (
    <>
      <p>
        The cart moves one unit per tick. A wheel estimate adds 1.15. A beacon jumps at tick 13.
        Decide how much to trust it.
      </p>
      <Stats
        values={{ Observed: s.observed, Estimate: s.estimate, Error: fmt(s.estimate - s.truth) }}
      />
      <History
        values={data.map((d) => d.estimate)}
        base={data.map((d) => d.truth)}
        at={t - 1}
        samples={data}
      />
      <Options names={['Bad echo', 'Clean trace']} value={spike} set={S} />
      <Options names={['Accept all', 'Gate outliers']} value={gate} set={G} />
      <div className="robot-dials">
        <Slide label="Motion variance" min={0.1} max={3} step={0.1} value={q} set={Q} />
        <Slide label="Sensor variance" min={1} max={12} value={r} set={R} />
      </div>
      <Slide label="Observation" min={1} max={24} value={t} set={T} />
      <Note>
        {s.used
          ? 'Accepted · correction gain ' + fmt(s.gain)
          : 'Rejected · keeping the predicted position'}
      </Note>
      <Inspect
        rows={[
          'Position variance = ' + fmt(s.variance),
          'Rejected points = ' + data.filter((v) => !v.used).length,
          'Mean absolute error = ' +
            fmt(data.reduce((sum, v) => sum + Math.abs(v.estimate - v.truth), 0) / data.length),
        ]}
      >
        The gate rejects an innovation beyond three modeled standard deviations. A rejected reading
        leaves prediction uncertainty intact. The same noise sequence plays on every run.
      </Inspect>
    </>
  )
}
function Belief() {
  const [prob, S] = useState(model.uniform),
    [trust, T] = useState(90),
    [events, E] = useState<string[]>([])
  const observe = (a: 'Move' | 'Landmark' | 'Empty') => () => {
    S(model.belief(prob, a, trust / 100))
    E([...events.slice(-6), a])
  }
  const max = Math.max(...prob),
    best = prob.flatMap((p, i) => (Math.abs(max - p) < 0.00001 ? [i] : []))
  return (
    <>
      <p>
        Locate yourself on a circular track. Report a landmark, move one step to the right, then
        report what you see. Gold squares mark known landmarks.
      </p>
      <Chart label="Belief at ten track positions">
        {text(180, 18, 'Probability at each cell · 0 to 100%', 12)}
        {prob.map((p, i) => (
          <g key={i}>
            {box(21 + 32 * i, 35, 28, 88, fog)}
            {box(21 + 32 * i, 123 - 88 * p, 28, 88 * p, best.includes(i) ? mint : blue)}
            {box(21 + 32 * i, 131, 28, 26, model.markers[i] ? sun : 'white')}
            {text(35 + 32 * i, 149, i)}
          </g>
        ))}
      </Chart>
      <Actions
        items={{
          Landmark: observe('Landmark'),
          Empty: observe('Empty'),
          Move: observe('Move'),
          'Start over': () => {
            S(model.uniform())
            E([])
          },
        }}
      />
      <Slide label="Sensor accuracy %" min={50} max={99} value={trust} set={T} />
      <Note>
        {best.length === 10
          ? 'Equal belief across the track.'
          : 'Most likely · ' + best.join(', ') + ' at ' + fmt(max * 100) + '% each'}
      </Note>
      <Inspect
        rows={[
          events.join(' → ') || 'No observations',
          'Percent by cell',
          prob.map((p) => fmt(p * 100)).join('  '),
        ]}
      >
        Each move advances with probability 0.8 or stays put with 0.2. Accuracy affects the next
        reading only. An accuracy of fifty percent cannot distinguish a landmark from a blank cell.
      </Inspect>
    </>
  )
}
const walls = [4, 14, 24, 34, 44, 17, 27, 37, 47, 57]
function Routes() {
  const [blocked, B] = useState(walls),
    [limit, L] = useState(60),
    [mode, M] = useState('A*')
  const { path, open, closed } = model.route(blocked, mode === 'A*', limit)
  const done = path.length > 0 || !open.length
  return (
    <>
      <p>
        Tap a tile to add or remove a wall. Get from S to G in the fewest steps, then compare how
        much of the map each search explores.
      </p>
      <Options names={['A*', 'Dijkstra']} value={mode} set={M} />
      <Stats
        values={{
          Expanded: closed.length,
          Frontier: open.length,
          Steps: path.length ? path.length - 1 : '—',
        }}
      />
      <div className="robot-board">
        {each(60).map((n) => {
          const label =
            n === 20
              ? 'S'
              : n === 39
                ? 'G'
                : blocked.includes(n)
                  ? '×'
                  : path.includes(n)
                    ? '●'
                    : open.includes(n)
                      ? '·'
                      : ''
          const color =
            n === 20 || n === 39
              ? sun
              : blocked.includes(n)
                ? ink
                : path.includes(n)
                  ? mint
                  : open.includes(n)
                    ? violet
                    : closed.includes(n)
                      ? blue
                      : fog
          return (
            <button
              key={n}
              disabled={n === 20 || n === 39}
              aria-label={'Tile ' + n}
              aria-pressed={blocked.includes(n)}
              style={{ background: color, color: color === ink ? 'white' : ink }}
              onClick={() =>
                B(blocked.includes(n) ? blocked.filter((v) => v !== n) : [...blocked, n])
              }
            >
              {label}
            </button>
          )
        })}
      </div>
      <small>Blue explored · purple frontier · mint route · × wall</small>
      <Actions
        items={{
          'Restart search': () => L(0),
          'Next cell': () => L(Math.min(60, closed.length + 1)),
          'Finish search': () => L(60),
          'Clear obstacles': () => {
            B([])
            L(60)
          },
          'Restore maze': () => {
            B(walls)
            L(60)
          },
        }}
      />
      <Note>
        {path.length
          ? 'Route found · ' + (path.length - 1) + ' moves'
          : done
            ? 'No route. Open a gap in the wall.'
            : 'Frontier ready · expand another cell.'}
      </Note>
      <Inspect
        rows={[
          'Expanded IDs: ' + (closed.join(', ') || 'none'),
          'Route IDs: ' + (path.join(' → ') || 'none'),
        ]}
      >
        Cell IDs run left to right from zero. Moves cost one. A* adds Manhattan distance and breaks
        ties toward the goal. Editing walls reruns the search to the current step.
      </Inspect>
    </>
  )
}
function Mission() {
  const [s, S] = useState(model.missionStart)
  const extra = model.surplus(s)
  const actions = ['Survey', 'Detour', 'Drive', 'Dock']
  return (
    <>
      <p>
        Bring the rover home with five Wh in reserve. A survey costs two Wh. Add a two-leg detour to
        see whether the plan still holds.
      </p>
      <Stats values={{ 'Energy Wh': s.energy, 'Legs left': s.legs, 'Surplus Wh': extra }} />
      <Chart label="Route home and remaining energy allocation">
        {text(180, 21, s.docked ? 'At the dock' : s.legs ? 'Two Wh per leg' : 'Ready to dock')}
        {link(38, 56, 318, 56, ink, 3)}
        {each(8).map((i) => (
          <g key={i}>{dot(38 + i * 40, 56, i < 7 - s.legs ? fog : i === 7 ? sun : blue, 7)}</g>
        ))}
        <g transform={'translate(' + (38 + (7 - s.legs) * 40) + ' 56)'}>
          {box(-15, -13, 30, 24, ink, 8)}
          {box(-12, -10, 24, 14, mint, 4)}
          {dot(-5, -3, ink, 2)}
          {dot(5, -3, ink, 2)}
        </g>
        {text(180, 94, 'Blue travel · gold dock · purple reserve', 12)}
        {each(24).map((i) => (
          <g key={i}>
            {box(
              24 + i * 13,
              105,
              11,
              26,
              i >= s.energy
                ? fog
                : i < 2 * s.legs
                  ? blue
                  : i < 2 * s.legs + (s.docked ? 0 : 3)
                    ? sun
                    : i < s.energy - extra
                      ? violet
                      : mint,
              3,
            )}
          </g>
        ))}
        {text(180, 153, 'Mint is spare energy · one Wh per block', 11)}
      </Chart>
      <div className="nn-bar">
        {actions.map((a) => {
          const next = model.mission(s, a)
          return (
            <button className="sim-do" key={a} disabled={next === s} onClick={() => S(next)}>
              {a}
            </button>
          )
        })}
        <button className="sim-do" onClick={() => S(model.missionStart)}>
          New mission
        </button>
      </div>
      <Note>
        {s.docked
          ? extra >= 0
            ? 'Docked with reserve intact.'
            : 'Docked below the planned reserve.'
          : extra < 0
            ? 'Reserve shortfall. Compare with fewer surveys.'
            : s.legs === 0
              ? 'At base. Account for docking next.'
              : extra < 2
                ? 'No room for another survey.'
                : 'Survey available. Check the detour risk first.'}
      </Note>
      <Inspect
        rows={[
          'Survey count = ' + s.scans,
          'Detour = ' + s.detour,
          'Return cost = ' + (s.legs * 2 + (s.docked ? 0 : 3)) + ' Wh',
          'Surplus after reserve = ' + extra + ' Wh',
        ]}
      >
        Travel spends the same energy it removes from the remaining route. A detour adds future cost
        immediately. This ledger assumes fixed leg costs and a known route.
      </Inspect>
    </>
  )
}
const tools = {
  Signals,
  Scope,
  Buffer,
  Tasks,
  Rover,
  Arm,
  Control,
  Fusion,
  Belief,
  Routes,
  Mission,
}
type Tab = keyof typeof tools
const tabs = Object.keys(tools) as Tab[]
export default function Bench({ set }: { set: { index?: number } }) {
  const [index, pick] = useState(set.index ?? 0)
  const [tab, select] = useState<string>(set.index === undefined ? 'Signals' : 'Response map')
  const names = [
    'Response map',
    ...(set.index === undefined ? tabs : [tabs[robotLessons[index].unit]]),
  ]
  const [visited, remember] = useState(() => new Set([tab]))
  return (
    <div className="nn-bench robot-lab">
      <Options
        names={names}
        value={tab}
        set={(t) => {
          select(t)
          remember(new Set(visited).add(t))
        }}
      />
      <div hidden={tab !== 'Response map'}>
        {set.index === undefined && (
          <div className="nn-bar">
            <select aria-label="Experiment" value={index} onChange={(e) => pick(+e.target.value)}>
              {robotLessons.map((l, i) => (
                <option key={i} value={i}>
                  {i + 1}. {l.title}
                </option>
              ))}
            </select>
          </div>
        )}
        <Surface
          key={index}
          sample={examples[index]}
          render={(row, col) => <RobotFrame {...frame(index, row, col)} />}
        />
      </div>
      {tabs.map((t) => {
        const Tool = tools[t]
        return (
          visited.has(t) && (
            <div key={t} hidden={tab !== t} className="nn-lab">
              {t === 'Rover' ? <Rover active={tab === t} /> : <Tool />}
            </div>
          )
        )
      })}
    </div>
  )
}
