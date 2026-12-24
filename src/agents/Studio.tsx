import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cards, agentUnits } from './course'
import { engines } from './engines'
import { AgentIcon } from './Art'
import { missions, recipe } from './missions'
import { Bench } from './Bench'
// What an answer should mention for each case
const points = [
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
  const [value, change] = useState('')
  return (
    <section className="page labpage ai-room">
      <a className="maplink" href="#labs">
        <ArrowLeft />
        All labs
      </a>
      <h1>Agent interview guide</h1>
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
        {title.replace('Put it together · ', '')}
      </h2>
      <p>{brief}</p>
      <p>{engines[unit].about}</p>
      <strong>{missions[i][1]}</strong>
      <Bench index={i} answer={value} change={change} />
      <h3>How you could explain it</h3>
      <p>{how}</p>
      <p>
        <b>One way to set it up:</b> {recipe(i)}
      </p>
      <h3>If they want to know more</h3>
      <p>
        <b>{twist}?</b> {reply}
      </p>
      <h3>What to mention</h3>
      <ul>
        {points[unit].map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <a className="maplink" href={'#lesson/' + (881 + i)}>
        Open this lesson <ArrowRight />
      </a>
      <a className="maplink" href={'#labs/agent-' + ((unit + 1) % 8)}>
        Next case <ArrowRight />
      </a>
    </section>
  )
}
