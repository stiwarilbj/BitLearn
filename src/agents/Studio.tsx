import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cards, agentUnits } from './course'
import { engines } from './engines'
import { AgentIcon } from './Art'
import { missions, recipe } from './missions'
import { Bench } from './Bench'
const rubrics = [
  ['Define verified delivery', 'Budget a question and a scan', 'Handle carrier delays'],
  ['Separate reads and writes', 'Recheck the slot on commit', 'Recover a lost reply'],
  [
    'Draw the dependency graph',
    'Distinguish work from elapsed time',
    'Identify when the budget is infeasible',
  ],
  ['Filter by account first', 'Bind the rule to the current quote', 'Name any missing evidence'],
  ['Bind amount and payee', 'Distinguish review from scope', 'Explain the audit trail'],
  ['Persist the operation key', 'Explain uncertain outcomes', 'State the provider guarantee'],
  ['Trace each source to its origin', 'Explain the voting rule', 'Preserve minority objections'],
  ['Compute precision and recall', 'Explain the sample size limit', 'Give a rollback trigger'],
]
export default function Studio({ unit }: { unit: number }) {
  const i = unit * 8 + 7,
    [title, brief, how, , , , defense] = cards[i]
  const [twist, reply] = defense.split('? ')
  const [value, change] = useState(''),
    [checks, mark] = useState([false, false, false])
  return (
    <section className="page labpage ai-room">
      <a className="maplink" href="#labs">
        <ArrowLeft />
        All labs
      </a>
      <h1>Agent interview room</h1>
      <select
        aria-label="Interview scenario"
        value={unit}
        onChange={(e) => (location.hash = 'labs/agent-' + e.target.value)}
      >
        {agentUnits.map((name, j) => (
          <option key={j} value={j}>
            {j + 1}. {name}
          </option>
        ))}
      </select>
      <h2>
        <AgentIcon unit={unit} />
        {title.slice(12)}
      </h2>
      <p>{brief}</p>
      <p>{engines[unit].about}</p>
      <strong>{missions[i][1]}</strong>
      <Bench index={i} answer={value} change={change} />
      <label>
        Pitch your design
        <textarea
          placeholder="What should the agent do, what can go wrong, and how will you measure success?"
          rows={4}
        />
      </label>
      <small>Private scratchpad · cleared when you leave this case</small>
      <details>
        <summary>Interviewer follow-up</summary>
        <p>{twist}?</p>
        <textarea rows={3} aria-label="Response to follow-up" placeholder="Adapt your proposal…" />
      </details>
      <details>
        <summary>Compare with a worked answer</summary>
        <p>{how}</p>
        <p>{recipe(i)}</p>
        <p>{reply}</p>
      </details>
      <h3>Self-review · {checks.filter(Boolean).length}/3</h3>
      {rubrics[unit].map((r, j) => (
        <label key={r}>
          <input
            type="checkbox"
            checked={checks[j]}
            onChange={() => mark(checks.map((v, k) => (j === k ? !v : v)))}
          />{' '}
          {r}
        </label>
      ))}
      <a className="maplink" href={'#lesson/' + (881 + i)}>
        Open this lesson <ArrowRight />
      </a>
      <a className="maplink" href={'#labs/agent-' + ((unit + 1) % 8)}>
        Next interview <ArrowRight />
      </a>
    </section>
  )
}
