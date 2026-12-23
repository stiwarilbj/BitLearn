import { briefs } from './briefs'
import { python } from '../run/model'
import { Runner } from '../run/Runner'
import { programs } from './programs'
import { Trace } from './Trace'
import { use, useState } from 'react'
import { Task, Goal } from '../sims/kit'
import { ArrowLeft, ArrowRight, RotateCcw, Undo2, CheckCircle2 } from 'lucide-react'
import { Slider } from '../llm/Visual'
import { Route } from './Art'
import { replay } from './experiments'
import { rounds, traffic } from './cases'
import { fmt } from './model'

export function IncidentSim({ set }: { set: { unit: number } }) {
  const { open } = use(Task)
  const [unit, pick] = useState(set.unit)
  return (
    <>
      {open && (
        <label>
          Choose an incident{' '}
          <select aria-label="Choose an incident" value={unit} onChange={(e) => pick(+e.target.value)}>
            {rounds.map((r, i) => (
              <option key={r.slug} value={i}>
                {r.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <Incident unit={unit} key={unit} />
      {open && (
        <a className="lm-link" href={'#labs/' + rounds[unit].slug}>
          Open the full studio <ArrowRight />
        </a>
      )}
    </>
  )
}
export function Incident({ unit }: { unit: number }) {
  const [events, record] = useState<number[]>([])
  const state = replay(unit, events)
  const { text } = use(Task)
  return (
    <section className="sd-panel sd-incident">
      <div className="sd-head">
        <h3>{state.name}</h3>
        <button disabled={!events.length} onClick={() => record([])}>
          <RotateCcw size={16} />
          Restart
        </button>
      </div>
      {text ? <Goal now={{ resolved: Number(state.success) }} /> : <p>{state.goal}</p>}
      <Route
        unit={unit}
        ordered={false}
        route={rounds[unit].name}
        labels={state.labels}
        details={state.values}
      />
      <div className="sd-btns">
        {state.buttons.map((text, i) => (
          <button key={text} onClick={() => record((log) => [...log, i])}>
            {text}
          </button>
        ))}
        <button
          aria-label="Undo event"
          disabled={!events.length}
          onClick={() => record((log) => log.slice(0, -1))}
        >
          <Undo2 size={18} />
          Undo
        </button>
      </div>
      <div className="sd-status" aria-live="polite">
        {state.success && (
          <strong>
            <CheckCircle2 size={20} />
            Goal reached
          </strong>
        )}{' '}
        {state.result}
      </div>
      {events.length > 0 && (
        <ol className="sd-events" aria-label="Recent events">
          {events.slice(-5).map((a, i) => (
            <li key={i}>
              {Math.max(0, events.length - 5) + i + 1} · {state.buttons[a]}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
function CapacityLab({ unit }: { unit: number }) {
  const r = rounds[unit]
  const [load, setLoad] = useState(r.base),
    [pct, reduce] = useState(r.relief),
    [nodes, resize] = useState(3),
    [outage, fail] = useState(false)
  const { work, active, served, excess, capacity } = traffic(unit, load, pct, nodes, outage)
  return (
    <section className="sd-panel">
      <div className="sd-head">
        <h3>Capacity drill</h3>
        <button aria-pressed={outage} onClick={() => fail(!outage)}>
          {outage ? 'Restore node' : 'Fail one node'}
        </button>
      </div>
      <p>
        Assume evenly balanced traffic and a fixed limit of {r.rate} {r.unit} per node. Double demand,
        lose one node and try to clear the excess with the fewest nodes.
      </p>
      <Route
        labels={r.path}
        ordered
        unit={unit}
        route={r.unit}
        details={[fmt(load), fmt(load - work) + ' diverted', fmt(work) + ' incoming']}
      />
      <div className="sd-pool">
        {Array.from({ length: nodes }, (_, i) => (
          <div key={i} aria-label={i >= active ? 'Offline' : 'Online'}>
            <b
              style={{
                width: i >= active ? '100%' : Math.min(100, (work / capacity) * 100) + '%',
                background: i >= active ? '#ff9a82' : undefined,
              }}
            />
            {i >= active ? 'Out' : i + 1}
          </div>
        ))}
      </div>
      <div aria-live="polite" className="sd-summary">
        <strong>{fmt(served)} served</strong>
        <strong>{fmt(capacity)} capacity</strong>
        <strong data-over={excess > 0}>{fmt(excess)} excess</strong>
      </div>
      <Slider
        label={'Demand · ' + r.unit}
        min={100}
        max={3 * r.base}
        step={100}
        value={load}
        change={setLoad}
      />
      <Slider label={r.lever + ' (%)'} min={0} max={100} step={5} value={pct} change={reduce} />
      <Slider label="Nodes" min={1} max={10} value={nodes} change={resize} />
      <p>
        Unserved work is shown per second. Explain whether you would queue it, reject it or lower the
        demand. Increasing the diverted share also changes the service users receive.
      </p>
    </section>
  )
}
export default function Studio({ unit }: { unit: number }) {
  const [version, reset] = useState(0)
  const r = rounds[unit],
    next = rounds[(unit + 1) % 8]
  return (
    <section className="page lm-lab sd-studio">
      <div className="lm-lab-nav">
        <button onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <select
          aria-label="Interview scenario"
          value={unit}
          onChange={(e) => (location.hash = 'labs/' + rounds[+e.target.value].slug)}
        >
          {rounds.map((c, i) => (
            <option value={i} key={i}>
              {c.title}
            </option>
          ))}
        </select>
        <button onClick={() => reset((v) => v + 1)}>
          <RotateCcw />
          Reset lab
        </button>
      </div>
      <div className="sd-name">Design studio · {unit + 1} / 8</div>
      <h1>{r.name}</h1>
      <p>{r.brief}</p>
      <div key={version}>
        <section className="sd-panel sd-brief">
          <h3>Ask the interviewer</h3>
          <p>
            State your assumptions out loud, then open each question. Use these constraints for your
            proposal. The drills below isolate individual effects with example values.
          </p>
          {briefs[unit].map(([ask, answer]) => (
            <details key={ask}>
              <summary>{ask}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
        <Trace unit={unit} />
        <Incident unit={unit} />
        <CapacityLab unit={unit} />
        <details className="sd-panel sd-code">
          <summary>Python · {programs[unit].title}</summary>
          <p>{programs[unit].intro}</p>
          <Runner r={python(programs[unit].code)} />
        </details>
        <section className="sd-panel">
          <h3>Defend your design</h3>
          <p>{r.twist}</p>
          <textarea
            aria-label="Practice answer"
            placeholder="State a guarantee, walk through one request and explain what breaks first."
            rows={4}
          />
          <small>
            Private scratch space for this visit. Leaving or resetting the lab clears your notes.
          </small>
          <details className="sd-pitch">
            <summary>Compare with one possible answer</summary>
            <p>{r.pitch}</p>
          </details>
        </section>
      </div>
      <a className="lm-link" href={'#labs/' + next.slug}>
        Next interview · {next.title}
        <ArrowRight />
      </a>
      <a className="lm-link" href={'#lesson/' + (817 + unit * 8)}>
        Open this unit <ArrowRight />
      </a>
      <a className="lm-link" href="#system-design-interviews">
        Back to System Design Interviews <ArrowRight />
      </a>
    </section>
  )
}
