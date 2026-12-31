import { useState } from 'react'
import { Slide } from '../sims/kit'
import { Surface } from '../sims/Surface'
import { box, text, link, blue, mint, ink, coral, sun, violet, fog, each, fmt } from '../sims/diagram'
import { qaLessons } from './course'
import { examples, frame } from './experiments'
import { QaFrame } from './Frame'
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
const toggle = (list: number[], n: number) =>
  list.includes(n) ? list.filter((i) => i !== n) : [...list, n]
function Tickets() {
  const [age, A] = useState(12),
    [limit, L] = useState(12),
    [mode, M] = useState('Strict <')
  const [saved, S] = useState([11, 13])
  const price = (n: number) => model.fare(n, limit, mode === 'Inclusive ≤')
  const now = price(age)
  return (
    <>
      <p>
        Children pay four through the cutoff age. Save a failing example, then repair the kiosk and
        replay the suite.
      </p>
      <Options names={['Strict <', 'Inclusive ≤']} value={mode} set={M} />
      <QaFrame {...frame(0, limit - 8, age - 8)} result={now.charged - now.expected} />
      <Slide label="Passenger age" min={8} max={16} value={age} set={A} />
      <Slide label="Last child age" min={8} max={16} value={limit} set={L} />
      <div className="nn-bar">
        <button className="sim-do" onClick={() => S(toggle(saved, age))}>
          {saved.includes(age) ? 'Remove age' : 'Save age'} {age}
        </button>
      </div>
      <div className="qa-chips">
        {saved.map((n) => (
          <button key={n} onClick={() => A(n)} style={{ background: price(n).pass ? mint : coral }}>
            Age {n} · {price(n).pass ? 'Pass' : 'Fail'}
          </button>
        ))}
      </div>
      <div className="qa-note" role="status">
        {saved.filter((n) => !price(n).pass).length} failing of {saved.length} saved.{' '}
        {now.pass
          ? 'This fare matches the tariff.'
          : 'The tariff includes this birthday. Does your suite?'}
      </div>
    </>
  )
}
function Pairs() {
  const [ids, S] = useState([0, 7])
  const groups = model.coverage(ids),
    covered = groups.flat().filter((p) => p.hits).length
  return (
    <>
      <p>
        Select launches to cover all twelve pairs of device, language and payment. A number on a pair
        counts launches that exercise it.
      </p>
      <div className="qa-grid qa-two">
        {model.triples.map((triple, i) => (
          <button
            className="sim-do"
            key={i}
            aria-pressed={ids.includes(i)}
            onClick={() => S(toggle(ids, i))}
          >
            {triple.join(' · ')}
          </button>
        ))}
      </div>
      <div className="qa-grid">
        {groups.map((pairs, i) => (
          <div key={i}>
            {pairs.map((p) => (
              <div className="qa-cell" key={p.label} style={{ background: p.hits ? mint : fog }}>
                {p.label} <b>{p.hits}</b>
              </div>
            ))}
          </div>
        ))}
      </div>
      <Stats
        values={{ Launches: ids.length, Pairs: covered + ' / 12', 'Triples missed': 8 - ids.length }}
      />
      <div className="qa-note">
        {covered < 12
          ? 'Each launch covers three pairs. Can four launches fill the board?'
          : ids.length < 8
            ? 'Full pair coverage. Still untested · ' +
              model.triples
                .filter((_, i) => !ids.includes(i))
                .map((t) => t.join(' / '))
                .join(', ')
            : 'Every triple is covered. Try removing one launch.'}
      </div>
      <div className="nn-bar">
        <button className="sim-do" onClick={() => S([])}>
          Clear launches
        </button>
        <button className="sim-do" onClick={() => S([0, 3, 5, 6])}>
          Show four launches
        </button>
      </div>
    </>
  )
}
function Fixtures() {
  const [order, O] = useState(['Reserve', 'Inspect']),
    [mode, M] = useState('Shared coach'),
    [time, T] = useState(1)
  const rows = model.fixtures(order, mode === 'Fresh coach', time)
  return (
    <>
      <p>
        Both checks expect one free seat at setup. Reserve holds it for five minutes. Inspect only
        counts. Change order, then give each test its own fixture.
      </p>
      <Options names={['Shared coach', 'Fresh coach']} value={mode} set={M} />
      <svg
        className="qa-chart"
        viewBox="0 0 360 156"
        role="img"
        aria-label="Two fixture snapshots with seat counts before and after each test"
      >
        {rows.map(({ action, start, finish, pass }, i) => (
          <g key={i}>
            {box(12 + i * 184, 13, 152, 130, pass ? mint : coral, 14)}
            {text(88 + i * 184, 36, i + 1 + ' · ' + action)}
            {box(23 + i * 184, 50, 130, 52, 'white', 8)}
            {text(88 + i * 184, 70, 'Free seats')}
            {text(88 + i * 184, 90, start + ' → ' + finish, 16)}
            {text(88 + i * 184, 127, pass ? 'Pass' : 'Fail')}
          </g>
        ))}
        {text(180, 87, '→', 20)}
      </svg>
      <Slide label="Minutes between checks" value={time} set={T} max={8} />
      <div className="nn-bar">
        <button className="sim-do" onClick={() => O([...order].reverse())}>
          Reverse order
        </button>
      </div>
      <div className="qa-note">
        {mode === 'Fresh coach'
          ? 'Both start clean at any speed.'
          : rows.some((r) => !r.pass)
            ? 'Inspect inherits the hold. Reverse the order to reproduce the difference.'
            : order[0] === 'Inspect'
              ? 'This order hides the leak.'
              : 'Expiry masks the leak. Try a faster run.'}
      </div>
    </>
  )
}
function Mutants() {
  const [ages, A] = useState([11, 15])
  const killed = model.rules.map((_, i) => ages.some((n) => model.mutation(n)[i]))
  return (
    <>
      <p>
        The rule is age ≤ 12 for whole years. Choose test ages. Each row below is one changed rule. A
        test kills it if the fare changes.
      </p>
      <div className="qa-chips">
        {each(7).map((i) => (
          <button
            key={i}
            aria-pressed={ages.includes(i + 9)}
            style={{ background: ages.includes(i + 9) ? blue : fog }}
            onClick={() => A(toggle(ages, i + 9))}
          >
            {i + 9}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 360 199"
        role="img"
        aria-label="Mutant detection matrix by age"
        className="qa-chart"
      >
        {each(7).map((i) => (
          <g key={i}>{text(117 + i * 36, 22, 9 + i)}</g>
        ))}
        {model.rules.map((rule, j) => (
          <g key={rule}>
            {text(51, 53 + j * 40, rule)}
            {each(7).map((i) => (
              <g key={i}>
                {box(
                  101 + i * 36,
                  32 + j * 40,
                  32,
                  32,
                  !ages.includes(i + 9) ? fog : model.mutation(i + 9)[j] ? mint : sun,
                  6,
                )}
                {text(
                  117 + i * 36,
                  53 + j * 40,
                  !ages.includes(i + 9) ? '·' : model.mutation(i + 9)[j] ? 'K' : '=',
                )}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <Stats values={{ Ages: ages.length, Killed: killed.filter(Boolean).length, Equivalent: 1 }} />
      <div className="qa-note">
        K means detected. = means the verdict stayed the same.{' '}
        {killed.slice(0, 3).every(Boolean)
          ? 'Only age < 13 survives. It is equivalent on integers.'
          : 'Try ages on both sides of the final child birthday.'}
      </div>
    </>
  )
}
const baskets = [
  [8, 2, 4, 7, 2, 9, 5],
  [5, 4, 5, 8, 3, 4, 6, 7],
  [1, 9, 3, 7, 3, 1, 8, 6, 4],
]
function Shrink() {
  const [seed, S] = useState(0),
    [list, L] = useState(baskets[0]),
    [blocked, B] = useState(false)
  const id = model.duplicate(baskets[seed])!
  function change(trial: number[]) {
    const same = model.duplicate(trial) === id
    B(!same)
    if (same) L(trial)
  }
  function fresh(i: number) {
    S(i)
    L(baskets[i])
    B(false)
  }
  return (
    <>
      <p>
        Remove stops from the route. The first repeated stop must stay {id}. A different failure is
        rejected, even if the route still has a duplicate.
      </p>
      <div className="qa-chips">
        {list.map((n, i) => (
          <button
            key={i}
            style={{ background: n === id ? sun : blue }}
            onClick={() => change(list.filter((_, j) => j !== i))}
            aria-label={'Remove stop ' + n + ' at position ' + (i + 1)}
          >
            {n} ×
          </button>
        ))}
      </div>
      <Stats values={{ Original: baskets[seed].length, Remaining: list.length, 'Repeat ID': id }} />
      <div className="nn-bar">
        <button
          className="sim-do"
          disabled={list.length === 2}
          onClick={() => change(model.shrink(list, id))}
        >
          Shrink once
        </button>
        <button className="sim-do" onClick={() => fresh(seed)}>
          Restore route
        </button>
        <button className="sim-do" onClick={() => fresh((seed + 1) % baskets.length)}>
          Next route
        </button>
      </div>
      <div className="qa-note" role="status">
        {blocked
          ? 'Deletion rejected. It would lose the original failure.'
          : list.length === 2
            ? 'Minimal witness. Either deletion now removes the duplicate.'
            : 'Gold marks the failure to preserve. Try deleting one of those stops.'}
      </div>
    </>
  )
}
const receipt = (v2: boolean) =>
  JSON.stringify({ order: 'R17', cents: 850, ...(v2 ? { currency: 'USD' } : {}) }, null, 2)
function Contract() {
  const [source, S] = useState(receipt(false)),
    [reader, R] = useState('Reader v2'),
    [mode, M] = useState('Allow extras')
  const rows = model.contract(source, reader === 'Reader v2', mode === 'Reject extras')
  const errors = rows.filter((r) => r.issue && r.issue !== 'Ignored')
  return (
    <>
      <p>
        Version one requires an order ID and whole cents. Version two also needs a three-letter
        currency. Edit the message or replay a writer, then switch readers.
      </p>
      <div className="nn-bar">
        {[1, 2].map((n) => (
          <button className="sim-do" key={n} onClick={() => S(receipt(n === 2))}>
            Send v{n}
          </button>
        ))}
      </div>
      <textarea
        className="qa-json"
        value={source}
        onChange={(e) => S(e.target.value)}
        aria-label="Receipt JSON"
        spellCheck={false}
        maxLength={1500}
        rows={5}
      />
      <Options names={['Reader v1', 'Reader v2']} value={reader} set={R} />
      <Options names={['Allow extras', 'Reject extras']} value={mode} set={M} />
      <div className="qa-chips">
        {rows.map(({ name, issue }) => (
          <span key={name} style={{ background: issue === 'Ignored' ? sun : issue ? coral : mint }}>
            {name} · {issue || 'Valid'}
          </span>
        ))}
      </div>
      <div className="qa-note" role="status">
        {errors.length
          ? 'Rejected · ' + errors.length + ' contract errors'
          : 'Accepted · structure checks passed. Verify that the amount is really in cents.'}
      </div>
    </>
  )
}
function Race() {
  const [actions, A] = useState<number[]>([]),
    [mode, M] = useState('Stale write')
  const { log, seats, sold, done, snapshots } = model.race(actions, mode === 'Atomic check')
  return (
    <>
      <p>
        Two buyers want one seat. Read twice before confirming. Switch to an atomic check to replay the
        same schedule with a fresh stock check at commit.
      </p>
      <Options names={['Stale write', 'Atomic check']} value={mode} set={M} />
      <svg
        className="qa-chart"
        viewBox="0 0 360 208"
        role="img"
        aria-label="Buyer actions, inventory and cumulative receipts in execution order"
      >
        {['Ada', 'Bo', 'Stock', 'Receipts'].map((s, i) => (
          <g key={s}>
            {text(54 + 87 * i, 23, s)}
            {link(54 + 87 * i, 35, 54 + 87 * i, 195, fog, 4)}
          </g>
        ))}
        {log.map(({ buyer, event, seats, sold }, i) => (
          <g key={i} transform={'translate(0 ' + (39 + 40 * i) + ')'}>
            {link(54 + 87 * buyer, 15, 315, 15, ink, 1)}
            {box(12 + 87 * buyer, 0, 84, 30, buyer ? violet : blue, 7)}
            {text(54 + 87 * buyer, 20, event, 12)}
            {box(207, 0, 42, 30, sun, 9)}
            {text(228, 20, seats)}
            {box(294, 0, 42, 30, sold > 1 ? coral : mint, 9)}
            {text(315, 20, sold)}
          </g>
        ))}
      </svg>
      <div className="nn-bar">
        {['Ada', 'Bo'].map((n, i) => (
          <button key={n} className="sim-do" disabled={done[i]} onClick={() => A([...actions, i])}>
            {n} · {done[i] ? 'Done' : snapshots[i] === undefined ? 'Read' : 'Commit'}
          </button>
        ))}
      </div>
      <div className="nn-bar">
        <button className="sim-do" onClick={() => A([0, 1, 0, 1])}>
          Race both
        </button>
        <button className="sim-do" disabled={!actions.length} onClick={() => A(actions.slice(0, -1))}>
          Back a step
        </button>
        <button className="sim-do" onClick={() => A([])}>
          Clear race
        </button>
      </div>
      <div className="qa-note" role="status">
        {seats} free + {sold} sold ·{' '}
        {seats + sold > 1
          ? 'Oversold despite zero stock.'
          : done.every(Boolean)
            ? 'One sale, one refusal.'
            : 'Stock still balances.'}
      </div>
    </>
  )
}
function Pipeline() {
  const [lanes, L] = useState([0, 0, 0, 1, 2, 2]),
    [setup, S] = useState(2),
    [booking, B] = useState(10)
  const durations = [3, 5, 9, booking, 4, 2]
  const { finish, busy, idle, starts, sums } = model.schedule(lanes, durations, setup)
  const scale = 273 / finish
  return (
    <>
      <p>
        Move a job to its next worker by pressing its name. Gray time is setup, paid once per active
        worker. Shorten the longest lane without changing the tests.
      </p>
      <svg
        className="qa-chart"
        viewBox="0 0 360 172"
        role="img"
        aria-label={'Three parallel test workers finish after ' + finish + ' seconds'}
      >
        {sums.map((n, i) => (
          <g key={i}>
            {text(21, 46 + 43 * i, 'W' + (i + 1), 12)}
            {box(40, 24 + 43 * i, 273, 32, 'white', 5)}
            {!!n && box(40, 24 + 43 * i, scale * setup, 32, fog)}
            {text(335, 46 + 43 * i, n + 's', 12)}
          </g>
        ))}
        {lanes.map((lane, i) => (
          <g key={i}>
            {box(
              40 + scale * starts[i],
              24 + 43 * lane,
              scale * durations[i] - 1,
              32,
              [mint, sun, blue, coral, violet, mint][i],
            )}
            {text(40 + scale * (starts[i] + durations[i] / 2), 45 + 43 * lane, i + 1, 11)}
          </g>
        ))}
        {text(180, 157, '0 to ' + finish + ' seconds · numbers identify jobs', 12)}
      </svg>
      <div className="qa-grid qa-two">
        {model.jobs.map((j, i) => (
          <button
            className="sim-do"
            key={j}
            onClick={() => L(lanes.map((l, k) => (k === i ? (l + 1) % 3 : l)))}
          >
            {i + 1}. {j} · {durations[i]}s · W{lanes[i] + 1}
          </button>
        ))}
      </div>
      <Slide label="Setup seconds" value={setup} set={S} max={6} />
      <Slide label="Booking seconds" value={booking} set={B} min={2} max={20} />
      <Stats values={{ 'Finish (s)': finish, 'Busy (s)': busy, 'Idle (s)': idle }} />
      <div className="nn-bar">
        <button className="sim-do" onClick={() => L([0, 0, 0, 0, 0, 0])}>
          Run serially
        </button>
        <button
          className="sim-do"
          onClick={() => {
            L([0, 0, 0, 1, 2, 2])
            S(2)
            B(10)
          }}
        >
          Restore workers
        </button>
      </div>
      <div className="qa-note">
        Worker {1 + sums.indexOf(finish)} finishes last. Idle time counts unused capacity across all
        three workers until the last job ends.
      </div>
    </>
  )
}
const tools = { Tickets, Pairs, Fixtures, Mutants, Shrink, Contract, Race, Pipeline }
type Tab = keyof typeof tools
const tabs = Object.keys(tools) as Tab[]
export default function Bench({ set }: { set: { index?: number } }) {
  const [index, pick] = useState(set.index ?? 0)
  const [tab, select] = useState<string>(set.index === undefined ? 'Tickets' : 'Response map')
  const names = ['Response map', ...(set.index === undefined ? tabs : [tabs[qaLessons[index].unit]])]
  const [visited, remember] = useState(() => new Set([tab]))
  return (
    <div className="nn-bench qa-lab">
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
              {qaLessons.map((l, i) => (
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
          render={(row, col) => <QaFrame {...frame(index, row, col)} />}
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
