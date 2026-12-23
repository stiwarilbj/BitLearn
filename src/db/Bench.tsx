import { lazy, Suspense, use, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Pin, RotateCcw, Target } from 'lucide-react'
import { Task, Goal } from '../sims/kit'
import { cards, goals, unitOf } from './cards'
import { engines, type Frame } from './engines'
import { matchingSQL } from './matching'
import { presets } from './presets'
import { run, recipe, passes, valid } from './missions'
import { DbFlow, GridView, Visual } from './Art'
const Sql = lazy(() => import('./Sql'))

export function DatabasePicture({ database, index }: { database: string; index: number }) {
  if (database === 'flow') return <DbFlow index={index} />
  if (database === 'sql')
    return (
      <Suspense fallback={<p>Opening SQLite…</p>}>
        <Sql program={cards[index][8]} key={index} />
      </Suspense>
    )
  const trace = run(index, '')
  return (
    <div className="db-board">
      <small>{recipe(index, presets[index][0])}</small>
      <Visual unit={unitOf(index)} trace={trace} />
      <GridView frame={trace.frames.at(-1)!} />
    </div>
  )
}
function Replay({ frames }: { frames: Frame[] }) {
  const [i, step] = useState(frames.length - 1)
  return (
    <div className="db-replay">
      <div className="db-toolbar">
        <button disabled={i === 0} aria-label="Previous step" onClick={() => step(i - 1)}>
          <ArrowLeft size={16} />
        </button>
        <input
          aria-label="Trace step"
          type="range"
          value={i + 1}
          min={1}
          max={frames.length}
          onChange={(e) => step(Number(e.target.value) - 1)}
        />
        <b>
          {i + 1} / {frames.length}
        </b>
        <button disabled={i === frames.length - 1} aria-label="Next step" onClick={() => step(i + 1)}>
          <ArrowRight size={16} />
        </button>
      </div>
      <GridView frame={frames[i]} />
    </div>
  )
}
export function DatabaseBench({
  index,
  answer,
  change,
  locked = false,
}: {
  index: number
  answer: string
  change: (s: string) => void
  locked?: boolean
}) {
  const [snapshot, setSnapshot] = useState('')
  const [pinned, pin] = useState('')
  const unit = unitOf(index),
    engine = engines[unit],
    current = valid(index, answer) ? answer : presets[index][0],
    trace = run(index, current),
    query = matchingSQL(unit, current)
  return (
    <div className="db-board">
      <Visual unit={unit} trace={trace} old={pinned ? run(index, pinned) : undefined} />
      <div className="db-note">{trace.note}</div>
      {engine.controls.map(([label, options], j) => (
        <div className="db-control" role="group" aria-label={label} key={label}>
          <strong>{label}</strong>
          <div>
            {options.map((option, k) => (
              <button
                key={option}
                aria-pressed={+current[j] === k}
                disabled={locked}
                onClick={() => change(current.slice(0, j) + k + current.slice(j + 1))}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="db-toolbar">
        <button onClick={() => pin(pinned ? '' : current)}>
          <Pin size={15} />
          {pinned ? 'Unpin' : 'Pin to compare'}
        </button>
        <button
          disabled={locked}
          onClick={() => {
            pin('')
            change('')
          }}
        >
          <RotateCcw size={15} />
          Reset
        </button>
        {query && (
          <button aria-expanded={!!snapshot} onClick={() => setSnapshot(snapshot ? '' : current)}>
            {snapshot ? 'Close SQL' : 'Show matching SQL'}
          </button>
        )}
        {passes(index, current) && (
          <b className="db-met">
            <CheckCircle2 size={17} />
            Goal met
          </b>
        )}
      </div>
      {pinned && <small>Pinned · {recipe(index, pinned)}</small>}
      <details>
        <summary>
          Inspect the trace · {trace.frames.length} {trace.frames.length === 1 ? 'step' : 'steps'}
        </summary>
        <Replay key={current} frames={trace.frames} />
      </details>
      {snapshot && query && (
        <section aria-label="SQL for this trace">
          <b>Check the trace in SQLite</b>
          <p>
            Run this snapshot and compare the rows with the final step. Edit the statement to test a
            different rule.
          </p>
          <small>{recipe(index, snapshot)}</small>
          {current !== snapshot && (
            <div className="db-toolbar">
              <button onClick={() => setSnapshot(current)}>Replace SQL with current settings</button>
            </div>
          )}
          <Suspense fallback={<p>Opening SQLite…</p>}>
            <Sql key={index + ':' + snapshot} program={matchingSQL(unit, snapshot)} />
          </Suspense>
        </section>
      )}
    </div>
  )
}
export function DatabaseSim({ set }: { set: { index: number } }) {
  const { open } = use(Task),
    [index, select] = useState(set.index),
    [answer, change] = useState('')
  const u = unitOf(index)
  return (
    <>
      {open ? (
        <>
          <select
            aria-label="Mission"
            value={index}
            onChange={(e) => {
              select(+e.target.value)
              change('')
            }}
          >
            {cards.slice(u * 8, u * 8 + 8).map(([title], j) => (
              <option key={title} value={u * 8 + j}>
                {title}
              </option>
            ))}
            <option value={80 + u}>Extra experiment</option>
          </select>
          <p>{engines[u].about}</p>
          <p>
            <Target size={16} /> {goals[index][0]}
          </p>
        </>
      ) : (
        <Goal now={{ resolved: Number(passes(index, answer)) }} />
      )}
      <DatabaseBench index={index} key={index} answer={answer} change={change} />
    </>
  )
}
