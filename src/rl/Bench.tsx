import { useState } from 'react'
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
import { rlLessons } from './course'
import { examples, frame } from './experiments'
import { RlFrame } from './Frame'
import {
  arrows,
  pits,
  drive,
  forecast,
  bandit,
  planner,
  credit,
  train,
  network,
  learn,
  replay,
  objective,
  audit,
} from './models'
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
function Options({ names, value, set }: { names: string[]; value: string; set: (s: string) => void }) {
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
function Percent({
  label,
  value,
  set,
  min = 0,
  max = 100,
}: {
  label: string
  value: number
  set: (v: number) => void
  min?: number
  max?: number
}) {
  return <Slide label={label} value={value} set={set} min={min} max={max} show={value + '%'} step={5} />
}
const reset = (label: string, action: () => void, disabled = false) => (
  <button className="sim-do" disabled={disabled} onClick={action}>
    {label}
  </button>
)
const xy = (n: number) => [43 + 68 * (n % 5), 31 + 56 * Math.floor(n / 5)]
function Drive() {
  const [moves, M] = useState<number[]>([]),
    [g, G] = useState(90)
  const { cell, trail, rewards, done, total } = drive(moves, g / 100)
  const [x, y] = xy(cell)
  return (
    <>
      <div className="rl-note">
        {cell === 4
          ? 'Delivered at the flag'
          : done
            ? 'Crater reached · trip over'
            : 'Reach the flag and avoid both craters'}
      </div>
      <svg className="rl-chart" viewBox="0 0 360 232" role="img" aria-label={'Rover on tile ' + cell}>
        {each(20).map((i) => {
          const [u, v] = xy(i)
          return (
            <g key={i}>
              {box(
                u - 32,
                v - 26,
                64,
                52,
                pits.includes(i)
                  ? coral
                  : i === 4
                    ? mint
                    : trail.includes(i)
                      ? '#ffe296'
                      : i % 2
                        ? '#dce5ff'
                        : '#ced9fa',
                9,
              )}
              {pits.includes(i) ? (
                <>
                  <ellipse cx={u} cy={v} rx="20" ry="12" fill="#873f3a" />
                  <ellipse cx={u} cy={v + 3} rx="14" ry="6" fill="#542d3a" />
                </>
              ) : i === 4 ? (
                <path
                  d="M-9 16V-15H13L8-7L13 1H-9"
                  fill="#fff"
                  stroke={ink}
                  strokeWidth="2.7"
                  transform={'translate(' + u + ' ' + v + ')'}
                />
              ) : (
                dot(u - 19, v - 13, '#fff', 2)
              )}
            </g>
          )
        })}
        <polyline
          points={trail.map((i) => xy(i).join(',')).join(' ')}
          stroke="#6843bc"
          strokeWidth="4"
          strokeDasharray="6 4"
          strokeLinecap="round"
          fill="none"
        />
        <g transform={'translate(' + x + ' ' + y + ')'}>
          {box(-20, -16, 40, 29, sun, 8)}
          {box(-15, -12, 30, 19, ink, 6)}
          {dot(-6, -3, mint, 4)}
          {dot(6, -3, mint, 4)}
          {dot(-12, 13, ink, 5)}
          {dot(12, 13, ink, 5)}
        </g>
      </svg>
      <div className="nn-bar">
        {['Up', 'Right', 'Down', 'Left'].map((name, i) => (
          <button
            className="sim-do"
            disabled={done || moves.length >= 40}
            key={i}
            onClick={() => M([...moves, i])}
          >
            {arrows[i]} {name}
          </button>
        ))}
      </div>
      <Stats values={{ Steps: moves.length, 'Last reward': rewards.at(-1) ?? '–', Return: total }} />
      <div className="rl-tape">
        {rewards.map((r, i) => (
          <span key={i} style={{ background: r > 0 ? mint : r === -6 ? coral : fog }}>
            {arrows[moves[i]]} {r}
          </span>
        ))}
      </div>
      <Percent label="Discount" value={g} set={G} />
      <div className="nn-bar">
        {reset('Undo step', () => M(moves.slice(0, -1)), !moves.length)}
        {reset('New trip', () => M([]))}
      </div>
      <small>
        Each move costs one, even against a wall. Entry into the flag pays nine net and a crater pays −6
        net. Change the discount to rescore the same trip. Undo or reset after 40 steps.
      </small>
    </>
  )
}
function Bandits() {
  const [n, N] = useState(45),
    [eps, E] = useState(20),
    [seed, S] = useState(6),
    [mode, M] = useState('Stable'),
    [rule, R] = useState('Explore')
  const rules = ['Greedy', 'Explore', 'UCB'],
    colors = ['#c53930', '#096e71', '#6443b6']
  const runs = rules.map((s) => bandit(s, n, eps / 100, seed, mode === 'Shift'))
  const r = runs[rules.indexOf(rule)],
    max = Math.max(2, ...runs.map((o) => o.regrets[n]))
  return (
    <>
      <Options names={['Stable', 'Shift']} value={mode} set={M} />
      <svg
        className="rl-chart"
        viewBox="0 0 360 178"
        role="img"
        aria-label="Cumulative expected regret for three strategies"
      >
        {text(180, 20, 'Cumulative regret · lower is better')}
        {link(23, 130, 337, 130)}
        {link(23, 34, 23, 130)}
        {mode === 'Shift' && n > 60 && (
          <path d={'M' + (23 + (314 * 60) / n) + ' 30v100'} stroke={ink} strokeDasharray="4 3" />
        )}
        {runs.map(({ regrets }, i) => (
          <g key={i}>
            <polyline
              points={regrets
                .map((v, k) => 23 + (k / n) * 314 + ',' + (130 - (94 * v) / max))
                .join(' ')}
              stroke={colors[i]}
              strokeWidth={rule === rules[i] ? 4 : 2}
              fill="none"
            />
            {dot(20 + i * 118, 155, colors[i], 5)}
            {text(75 + i * 118, 159, rules[i] + ' ' + fmt(regrets[n]), 11)}
          </g>
        ))}
      </svg>
      <Options names={rules} value={rule} set={R} />
      <Stats
        values={Object.fromEntries(
          r.counts.map((v, i) => [
            'Bed ' + (i + 1) + ' · ' + v + ' pulls',
            fmt(r.means[i] * 100) + '% hits',
          ]),
        )}
      />
      <div className="rl-tape">
        {r.history.slice(-24).map((v, i) => (
          <span key={i} style={{ background: [blue, sun, mint][v] }}>
            {v + 1}
          </span>
        ))}
      </div>
      <Slide min={3} max={180} label="Pulls" value={n} set={N} />
      <Percent label="Explore probability" value={eps} set={E} />
      <div className="nn-bar">
        {reset('One more pull', () => N(n + 1), n >= 180)}
        {reset('New reward tape', () => S(seed + 1))}
      </div>
      <small>
        {r.wins} hits. Last 24 choices shown. After one draw per bed, compare strategies on the same
        seeded streams. Chances start at 35%, 55%, 75%. Shift switches to 80%, 55%, 25% after pull 60.
        UCB uses the uncertainty bonus.
      </small>
    </>
  )
}
function Forecast() {
  const [risk, S] = useState(25),
    [g, G] = useState(80),
    [v, V] = useState(9)
  const f = forecast(risk / 100, v, g / 100)
  return (
    <>
      <svg
        className="rl-chart"
        viewBox="0 0 360 184"
        role="img"
        aria-label="Bridge outcomes weighted by landing probability"
      >
        {link(71, 89, 209, 46, blue, 3 + (100 - risk) / 7)}
        {link(71, 89, 209, 138, coral, 3 + risk / 7)}
        {box(12, 68, 76, 44, sun, 12)}
        {text(50, 94, 'Bridge')}
        {text(135, 42, 100 - risk + '%')}
        {text(135, 148, risk + '%')}
        {[f.forward, f.fall].map((z, i) => (
          <g key={i}>
            {box(197, 14 + 93 * i, 150, 64, i ? coral : blue, 12)}
            {text(272, 38 + 93 * i, i ? 'Fall · −6' : 'Valley · −1 + γV')}
            {text(272, 61 + 93 * i, 'Adds ' + fmt(z))}
          </g>
        ))}
      </svg>
      <Stats
        values={{
          Bridge: f.bridge,
          Detour: f.detour,
          Preferred:
            Math.abs(f.bridge - f.detour) < 1e-8 ? 'Tie' : f.bridge > f.detour ? 'Bridge' : 'Detour',
        }}
      />
      <Percent label="Slip probability" value={risk} set={S} />
      <Slide label="Valley value" value={v} min={1} max={15} set={V} />
      <Percent label="Discount" value={g} set={G} />
      <small>
        Each branch shows its weighted contribution. The detour always costs one and leaves a state
        worth three. A fall ends the episode.
      </small>
    </>
  )
}
function Planner() {
  const [walls, W] = useState([6, 13]),
    [rounds, R] = useState(6),
    [risk, S] = useState(10),
    [g, G] = useState(90)
  const { policy, v, path } = planner(walls, rounds, risk / 100, g / 100)
  return (
    <>
      <div className="rl-note">Select a plain tile to add a wall. Select a wall to remove it.</div>
      <div className="rl-board">
        {v.map((value, i) => {
          const fixed = i === 4 || pits.includes(i) || i === 15,
            wall = walls.includes(i)
          return (
            <button
              key={i}
              aria-label={'Tile ' + i + (wall ? ' wall' : '')}
              aria-description={
                wall
                  ? 'Remove wall'
                  : i === 4
                    ? 'Goal, reward nine'
                    : pits.includes(i)
                      ? 'Crater, reward minus six'
                      : (i === 15 ? 'Start. ' : '') +
                        (arrows[policy[i]] ?? 'No policy') +
                        ' value ' +
                        value.toFixed(1)
              }
              disabled={fixed}
              aria-pressed={wall}
              onClick={() => W(wall ? walls.filter((j) => j !== i) : [...walls, i])}
              style={{
                background: wall
                  ? ink
                  : i === 4
                    ? mint
                    : pits.includes(i)
                      ? coral
                      : 'color-mix(in srgb,' +
                        (value < 0 ? coral : mint) +
                        ' ' +
                        Math.min(100, Math.abs(value) * 9) +
                        '%,#f3f6ff)',
              }}
              className={path.includes(i) ? 'rl-path' : ''}
            >
              <b>{wall ? '■' : i === 4 ? '⚑' : pits.includes(i) ? '×' : (arrows[policy[i]] ?? '·')}</b>
              {wall ? 'Wall' : i === 4 ? '+9' : pits.includes(i) ? '−6' : value.toFixed(1)}
            </button>
          )
        })}
      </div>
      <Stats
        values={{
          'Start value': v[15],
          'Intended path':
            path.at(-1) === 4
              ? 'Goal'
              : pits.includes(path.at(-1)!)
                ? 'Crater'
                : rounds
                  ? 'Blocked or loop'
                  : 'No policy',
        }}
      />
      <div className="nn-bar">
        {reset('One sweep', () => R(rounds + 1), rounds >= 60)}
        {reset('Plan 60 sweeps', () => R(60))}
        {reset('Clear values', () => R(0))}
        {reset('Reset walls', () => W([6, 13]))}
      </div>
      <Slide label="Sweeps" value={rounds} max={60} set={R} />
      <Percent label="Sideways slip" value={risk} set={S} max={60} />
      <Percent label="Discount" value={g} set={G} min={5} max={95} />
      <small>
        Start at bottom left. Each sweep reads the previous values. Purple traces intended moves. Slip
        splits evenly left and right of the arrow. Walls keep you in place. A move costs one unless a
        terminal tile pays its marked value.
      </small>
    </>
  )
}
function Credit() {
  const [n, N] = useState(3),
    [g, G] = useState(80),
    [tail, T] = useState(5),
    [mode, M] = useState('Finish'),
    [rs, R] = useState([-1, -1, -1, 9])
  const c = credit(rs, n, g / 100, mode === 'Finish', tail)
  return (
    <>
      <Options names={['Finish', 'Cutoff']} value={mode} set={M} />
      <div className="rl-note">Select a reward to cycle through −1, +9, and −6.</div>
      <div className="rl-tape">
        {rs.map((r, i) => (
          <button
            className="sim-do"
            key={i}
            onClick={() => R(rs.map((v, j) => (i === j ? (v === -1 ? 9 : v === 9 ? -6 : -1) : v)))}
            aria-pressed={i < n}
          >
            Step {i + 1} · {r}
          </button>
        ))}
      </div>
      <svg
        className="rl-chart"
        viewBox="0 0 360 175"
        role="img"
        aria-label="Discounted contribution of each step and tail"
      >
        {link(9, 90, 350, 90)}
        {[...rs.map((_, i) => c.earned[i] ?? 0), c.boot].map((v, i) => (
          <g key={i}>
            {box(
              19 + i * 70,
              90 - Math.max(v, 0) * 7,
              42,
              Math.abs(v) * 7,
              i === 4 ? violet : v < 0 ? coral : mint,
            )}
            {text(40 + i * 70, 84 - 7 * v + (v < 0 ? 21 : 0), fmt(v), 12)}
            {text(40 + i * 70, 166, i === 4 ? 'Tail' : 'Step ' + (i + 1), 11)}
          </g>
        ))}
      </svg>
      <Stats values={{ 'Observed part': c.total - c.boot, Continuation: c.boot, Target: c.total }} />
      <Slide label="Observed steps" value={n} min={1} max={4} set={N} />
      <Slide label="Tail estimate" value={tail} max={10} set={T} />
      <Percent label="Discount" value={g} set={G} />
      <small>
        Only highlighted steps enter the target. Bootstrap after the last included step unless you
        observed all four and the trip truly ended.
      </small>
    </>
  )
}
function Control() {
  const [tile, select] = useState(21)
  const [count, C] = useState(200),
    [eps, E] = useState(15),
    [seed, S] = useState(4)
  return (
    <>
      <div className="rl-note">
        Same cliff, different targets. Compare the greedy paths after training.
      </div>
      {[false, true].map((sarsa) => {
        const { path, returns, falls, finished, q } = train(sarsa, count, eps / 100, seed)
        const recent = returns.slice(-25),
          last = path.at(-1)!
        return (
          <div className="rl-agent" key={String(sarsa)}>
            <b>
              {sarsa ? 'SARSA' : 'Q-learning'} ·{' '}
              {last === 27 ? path.length - 1 + ' moves to goal' : last > 21 ? 'Falls' : 'Stalls'}
            </b>
            <svg
              viewBox="0 0 350 119"
              role="img"
              aria-label={'Greedy route through tiles ' + path.join(', ')}
            >
              {each(28).map((i) => (
                <g key={i}>
                  {box(
                    2 + 50 * (i % 7),
                    2 + Math.floor(i / 7) * 30,
                    46,
                    26,
                    i === 21 ? sun : i === 27 ? mint : i > 21 ? coral : fog,
                    6,
                  )}
                  {i > 21 && i < 27 && text(25 + 50 * (i % 7), 110, '−50', 10)}
                </g>
              ))}
              <polyline
                stroke="#5132b0"
                strokeWidth="4"
                strokeLinejoin="round"
                points={path
                  .map((i) => 25 + 50 * (i % 7) + ',' + (15 + 30 * Math.floor(i / 7)))
                  .join(' ')}
                fill="none"
              />
              {path
                .filter((i) => i < 21)
                .map((i) => (
                  <g key={i}>{dot(25 + 50 * (i % 7), 15 + 30 * Math.floor(i / 7), sun, 4)}</g>
                ))}
              <rect
                x={2 + 50 * (tile % 7)}
                y={2 + Math.floor(tile / 7) * 30}
                width="46"
                height="26"
                fill="none"
                stroke={ink}
                strokeDasharray="5 3"
                strokeWidth="2"
                rx="6"
              />
              {dot(25, 105, mint, 11)}
              {dot(325, 105, mint, 11)}
              {text(25, 110, 'S', 11)}
              {text(325, 110, 'G', 11)}
            </svg>
            <div className="rl-q" aria-label="Learned action values">
              {q[tile].map((value, i) => (
                <span
                  key={i}
                  style={{ background: i === q[tile].indexOf(Math.max(...q[tile])) ? mint : fog }}
                >
                  {arrows[i]} {value.toFixed(2)}
                </span>
              ))}
            </div>
            <Stats
              values={{
                'Mean return': recent.reduce((a, b) => a + b, 0) / recent.length,
                'All falls': falls,
                Goals: finished,
              }}
            />
          </div>
        )
      })}
      <Slide
        label="Inspect tile"
        value={tile}
        set={select}
        max={21}
        show={tile === 21 ? 'Start' : String(tile)}
      />
      <small>
        The dashed tile shows where to compare action values. Green marks the greedy choice. Ties go to
        the first move. A zero can mean the learner has never tried that move.
      </small>
      <Slide label="Training episodes" min={10} max={800} step={10} value={count} set={C} />
      <Percent label="Exploration" value={eps} set={E} max={40} />
      <div className="nn-bar">{reset('New training seed', () => S(seed + 1))}</div>
      <small>
        Start at S. Each step costs one. A fall costs 50 instead and resets position. Training uses a
        0.25 step size and 0.95 discount, capped at 150 moves per trip. Mean return covers the last 25
        trips or fewer, including exploration. The paths turn exploration off.
      </small>
    </>
  )
}
function Network() {
  const [x, X] = useState(2),
    [y, Y] = useState(1),
    [target, T] = useState(6)
  const start = { weights: [1, -1], bias: 1 }
  const [net, N] = useState(start)
  const { weights: w, bias } = net,
    { raw, out } = network(x, y, w, bias)
  const change = (i: number, v: number) => N({ ...net, weights: w.map((a, j) => (i === j ? v : a)) })
  return (
    <>
      <svg
        className="rl-chart"
        viewBox="0 0 360 174"
        role="img"
        aria-label="Two adjustable inputs feed one rectified value unit"
      >
        {[x, y].map((v, i) => (
          <g key={i}>
            {link(77, 42 + i * 90, 223, 87, w[i] < 0 ? '#be3b38' : '#118269', Math.abs(w[i]) * 2 + 1)}
            {box(7, 17 + i * 90, 88, 51, i ? blue : sun, 12)}
            {text(51, 38 + i * 90, i ? 'Slope' : 'Energy')}
            {text(51, 56 + i * 90, v)}
            {text(153, i ? 139 : 42, '× ' + fmt(w[i]), 12)}
          </g>
        ))}
        {box(209, 47, 91, 78, violet, 14)}
        {text(254, 69, 'Bias ' + fmt(bias), 12)}
        {text(254, 90, 'Sum ' + fmt(raw), 12)}
        {text(254, 111, 'ReLU', 12)}
        {link(300, 87, 333, 87)}
        {dot(329, 87, mint, 23)}
        {text(329, 91, Number(out.toFixed(2)), 10)}
      </svg>
      <Stats
        values={{
          Here: out,
          'Nearby (1, 1)': network(1, 1, w, bias).out,
          'Squared error': (target - out) ** 2,
        }}
      />
      <Slide label="Energy" value={x} set={X} max={2} step={0.5} />
      <Slide label="Slope" value={y} set={Y} max={2} step={0.5} />
      {w.map((v, i) => (
        <Slide
          key={i}
          label={i ? 'Slope weight' : 'Energy weight'}
          min={Math.min(-4, v)}
          max={Math.max(4, v)}
          value={v}
          step={0.01}
          set={(v) => change(i, v)}
          show={String(fmt(v))}
        />
      ))}
      <Slide
        label="Bias"
        min={Math.min(-4, bias)}
        max={Math.max(4, bias)}
        value={bias}
        set={(v) => N({ ...net, bias: v })}
        step={0.01}
        show={String(fmt(bias))}
      />
      <Slide label="Learning target" value={target} max={9} set={T} />
      <div className="nn-bar">
        {reset('Train one step', () => N(learn(x, y, w, bias, target)))}
        {reset('Reset weights', () => N(start))}
      </div>
      <small>
        {raw <= 0
          ? 'The unit is silent, so the gradient is zero. Raise the bias or change an input.'
          : 'Train on half the squared error at this tile with rate 0.1. Watch the other prediction move too.'}{' '}
        Green lines carry nonnegative weights and red lines carry negative weights.
      </small>
    </>
  )
}
function Replay() {
  const [live, L] = useState([5, 7]),
    [frozen, F] = useState([6, 2]),
    [mode, M] = useState('Double DQN')
  const { action, value, target } = replay(live, frozen, mode === 'Double DQN')
  return (
    <>
      <Options names={['DQN', 'Double DQN']} value={mode} set={M} />
      <svg
        className="rl-chart"
        viewBox="0 0 360 151"
        role="img"
        aria-label={'Selected column ' + (action ? 'east' : 'north')}
      >
        {text(159, 22, 'North')}
        {text(281, 22, 'East')}
        {[live, frozen].map((row, i) => (
          <g key={i}>
            {text(48, 61 + 60 * i, i ? 'Target' : 'Online')}
            {row.map((v, j) => (
              <g key={j}>
                {box(
                  106 + j * 122,
                  32 + i * 60,
                  106,
                  48,
                  action === j ? (i ? mint : mode === 'DQN' ? fog : sun) : fog,
                  10,
                )}
                {text(159 + j * 122, 62 + i * 60, v, 18)}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <Stats values={{ Move: action ? 'East' : 'North', Evaluation: value, Target: target }} />
      {live.map((v, i) => (
        <Slide
          key={i}
          label={i ? 'Online east' : 'Online north'}
          min={1}
          max={10}
          value={v}
          set={(v) => L(live.map((a, j) => (i === j ? v : a)))}
        />
      ))}
      <div className="nn-bar">
        {reset('Copy into target', () => F(live))}
        {reset('Reset networks', () => {
          F([6, 2])
          L([5, 7])
        })}
      </div>
      <small>
        Replay one move costing one with discount 0.8. Yellow chooses online. Green evaluates the
        selected column. DQN chooses and evaluates in the target row. North wins ties.
      </small>
    </>
  )
}
function Policy() {
  const [chance, P] = useState(65),
    [adv, A] = useState(4),
    [clip, C] = useState(20)
  const score = (p: number) => objective(p / 50, adv, clip / 100)
  const now = score(chance)
  const x = (p: number) => 24 + p * 3.12,
    y = (v: number) => 95 - 6.7 * v
  return (
    <>
      <svg
        className="rl-chart"
        viewBox="0 0 360 204"
        role="img"
        aria-label="Raw and clipped objectives as probability changes"
      >
        {box(x(50 - clip / 2), 14, 3.12 * clip, 160, '#cfefe6')}
        {link(24, 95, 336, 95, ink, 1)}
        {link(180, 14, 180, 174, ink, 1)}
        <line
          x1={x(0)}
          x2={x(100)}
          y1={y(0)}
          y2={y(2 * adv)}
          stroke="#b23830"
          strokeDasharray="6 4"
          strokeWidth={5}
        />
        <polyline
          points={each(101)
            .map((i) => x(i) + ',' + y(score(i).score))
            .join(' ')}
          stroke="#4e36bb"
          strokeWidth={3}
          fill="none"
        />
        {dot(x(chance), y(now.score), sun, 7)}
        {text(26, 192, '0%')}
        {text(180, 192, 'Old · 50%')}
        {text(332, 192, '100%')}
      </svg>
      <Stats values={{ Ratio: chance / 50, Raw: now.raw, Clipped: now.score }} />
      <Slide label="New probability" value={chance} set={P} max={100} show={chance + '%'} />
      <Slide label="Advantage" min={-5} max={5} value={adv} set={A} />
      <Percent label="Ratio margin" min={5} max={40} value={clip} set={C} />
      <small>
        Purple follows the smaller objective. Red dashes show any lost credit. The green band marks
        ratios within the margin. Flip the sign of advantage to move the plateau to the other side.
      </small>
    </>
  )
}
function Audit() {
  const [logger, L] = useState(10),
    [target, T] = useState(65),
    [rare, R] = useState(8)
  const outcomes = [rare, 2, 3, 2, 4, 3, 2, 3, 4, 2]
  const a = audit(logger / 100, target / 100, outcomes)
  const max = Math.max(...a.weights)
  return (
    <>
      <svg
        className="rl-chart"
        viewBox="0 0 360 160"
        role="img"
        aria-label="Weight and return of ten logged trips"
      >
        {text(180, 21, 'Height is weight · numbers are returns')}
        {a.weights.map((v, i) => (
          <g key={i}>
            {box(12 + i * 34, 129 - (v / max) * 80, 30, (v / max) * 80, i ? blue : sun)}
            {text(27 + i * 34, 122 - (v / max) * 80, outcomes[i])}
            {text(27 + i * 34, 146, i ? 'D' : 'B')}
          </g>
        ))}
      </svg>
      <Stats values={{ 'Weighted mean¹': a.ips, Normalized: a.normalized, 'Effective size': a.ess }} />
      <Percent label="Logger bridge chance" min={5} max={95} value={logger} set={L} />
      <Percent label="Candidate bridge chance" value={target} set={T} />
      <Slide label="Bridge return" min={-8} max={10} value={rare} set={R} />
      <small>
        One bridge trip and nine detours are fixed. Test different assumptions about the probability
        that produced this log. ¹Divide weighted rewards by ten for ordinary importance sampling or by
        total weight for the normalized estimate. A small effective size calls for more evidence.
      </small>
    </>
  )
}
const tools = { Drive, Bandits, Forecast, Planner, Credit, Control, Network, Replay, Policy, Audit }

type Tab = keyof typeof tools
const tabs = Object.keys(tools) as Tab[]
export default function Bench({ set }: { set: { index?: number } }) {
  const [index, pick] = useState(set.index ?? 0)
  const [tab, select] = useState<string>(set.index === undefined ? 'Drive' : 'Response map')
  const names = ['Response map', ...(set.index === undefined ? tabs : [tabs[Math.floor(index / 5)]])]
  const [visited, remember] = useState(() => new Set([tab]))
  return (
    <div className="nn-bench rl-lab">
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
              {rlLessons.map((l, i) => (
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
          render={(row, col) => <RlFrame {...frame(index, row, col)} />}
        />
      </div>
      {tabs.map((t) => {
        const Tool = tools[t]
        return (
          visited.has(t) && (
            <div key={t} hidden={tab !== t} className="nn-lab">
              <Tool />
            </div>
          )
        )
      })}
    </div>
  )
}
