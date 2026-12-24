import { use, useState } from 'react'
import { Pin, RotateCcw, CheckCircle2, Target } from 'lucide-react'
import { Task, Goal, range } from '../sims/kit'
import { engines } from './engines'
import { unitOf, missions, passes, run, recipe, valid } from './missions'
import { titleOf } from './course'
import { Visual } from './Art'
export function Bench({
  index,
  answer,
  change,
}: {
  index: number
  answer: string
  change: (s: string) => void
}) {
  const [pinned, pin] = useState(''),
    unit = unitOf(index)
  const inputs = valid(index, answer) ? answer : missions[index][0]
  const result = run(index, inputs)
  return (
    <div className="ai-board">
      <Visual unit={unit} result={result} old={pinned ? run(index, pinned) : undefined} />
      <div className="ai-note" role="status">
        {result.note}
      </div>
      {engines[unit].controls.map(([label, opts], i) => (
        <div className="ai-control" key={label} role="group" aria-label={label}>
          <strong>{label}</strong>
          <div>
            {opts.map((o, n) => (
              <button
                key={o}
                aria-pressed={+inputs[i] === n}
                onClick={() => change(inputs.slice(0, i) + n + inputs.slice(i + 1))}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="ai-tools">
        <button onClick={() => pin(pinned ? '' : inputs)}>
          <Pin size={15} />
          {pinned ? 'Unpin' : 'Pin to compare'}
        </button>
        <button
          onClick={() => {
            change('')
            pin('')
          }}
        >
          <RotateCcw size={15} />
          Reset
        </button>
        {passes(index, inputs) && (
          <b>
            <CheckCircle2 size={16} />
            Goal met
          </b>
        )}
      </div>
      {pinned && <small>Pinned · {recipe(index, pinned)}</small>}
    </div>
  )
}
export function AgentSim({ set }: { set: { index: number } }) {
  const { open } = use(Task),
    [i, select] = useState(set.index),
    [value, change] = useState('')
  const u = unitOf(i)
  return (
    <>
      {open ? (
        <>
          <select
            aria-label="Mission"
            value={i}
            onChange={(e) => {
              select(+e.target.value)
              change('')
            }}
          >
            {range(8).map((j) => (
              <option key={j} value={u * 8 + j}>
                {titleOf(881 + u * 8 + j)}
              </option>
            ))}
          </select>
          <p>{engines[u].about}</p>
          <p>
            <Target size={16} /> {missions[i][1]}
          </p>
        </>
      ) : (
        <Goal now={{ resolved: Number(passes(i, value)) }} />
      )}
      <Bench key={i} index={i} answer={value} change={change} />
    </>
  )
}
