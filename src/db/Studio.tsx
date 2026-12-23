import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cards } from './cards'
import { databaseUnits } from './course'
import { engines } from './engines'
import { recipe } from './missions'
import { DatabaseBench } from './Bench'
import { DbIcon } from './Art'
import Sql from './Sql'

const checks = [
  [
    'Choose enrollment grain',
    'Enforce the unique pair and reference',
    'Handle the final seat atomically',
  ],
  ['Exclude unknown amounts', 'Resolve ties with an ID', 'Explain what happens with no results'],
  [
    'Keep unmatched rows from both inputs',
    'Identify the guest purchase',
    'Check cardinality before reconciling',
  ],
  ['Count paid rows before filtering buyers', 'Define the balance window', 'Handle subsequent refunds'],
  ['Trace every eviction', 'Include dirty writebacks', 'Disclose deferred flushing'],
  ['Locate the two leaves', 'Account for every data fetch', 'Recalculate for a wider index'],
  ['Separate estimates from observations', 'Quantify spill costs', 'Reconsider when memory changes'],
  ['Protect the stock invariant', 'Check the version again on retry', 'Deduplicate a lost receipt'],
  [
    'Choose the safe checkpoint',
    'Replay only committed effects',
    'Verify balances and fence old writes',
  ],
  ['Name a freshness boundary', 'Separate waiting and read time', 'Handle missing archive records'],
]
export default function DatabaseStudio({ unit }: { unit: number }) {
  const i = unit * 8 + 7,
    [title, brief, how, , , , defense, , , goal] = cards[i]
  const [question, answer] = defense.split('? ')
  const [choice, change] = useState(''),
    [review, mark] = useState([false, false, false]),
    [example, pick] = useState(i)
  return (
    <section className="page labpage db-room">
      <a className="maplink" href="#labs">
        <ArrowLeft />
        All labs
      </a>
      <h1>Database interviews</h1>
      <select
        aria-label="Interview scenario"
        value={unit}
        onChange={(e) => (location.hash = 'labs/db-' + e.target.value)}
      >
        {databaseUnits.map((name, j) => (
          <option key={j} value={j}>
            {j + 1}. {name}
          </option>
        ))}
      </select>
      <h2>
        <DbIcon unit={unit} />
        {title.replace('Challenge · ', '')}
      </h2>
      <p>{brief}</p>
      <p>{engines[unit].about}</p>
      <strong>{goal}</strong>
      <DatabaseBench index={i} answer={choice} change={change} />
      <details className="db-practice">
        <summary>Try the SQL lab</summary>
        <select aria-label="SQL example" value={example} onChange={(e) => pick(+e.target.value)}>
          {cards.slice(unit * 8, i + 1).map(([t], j) => (
            <option key={t} value={unit * 8 + j}>
              {t}
            </option>
          ))}
        </select>
        <p>{cards[example][7]}</p>
        <Sql program={cards[example][8]} key={example} />
      </details>
      <label>
        Your design
        <textarea
          rows={4}
          placeholder="State the invariant, trace the example and defend the tradeoff."
        />
      </label>
      <small>Practice notes stay here until you leave this case.</small>
      <details>
        <summary>Interviewer follow-up</summary>
        <p>{question}?</p>
        <textarea rows={3} aria-label="Follow-up response" placeholder="What changes in your design?" />
      </details>
      <details>
        <summary>Compare with a worked answer</summary>
        <p>{how}</p>
        <p>{recipe(i)}</p>
        <p>{answer}</p>
      </details>
      <h3>Self-review · {review.filter(Boolean).length}/3</h3>
      {checks[unit].map((item, j) => (
        <label key={item}>
          <input
            type="checkbox"
            checked={review[j]}
            onChange={() => mark(review.map((v, k) => (k === j ? !v : v)))}
          />{' '}
          {item}
        </label>
      ))}
      <a className="maplink" href={'#lesson/' + (945 + i)}>
        Open this lesson <ArrowRight />
      </a>
      <a className="maplink" href={'#labs/db-' + ((unit + 1) % 10)}>
        Next interview <ArrowRight />
      </a>
    </section>
  )
}
