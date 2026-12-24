import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cards } from './cards'
import { databaseUnits } from './course'
import { engines } from './engines'
import { recipe } from './missions'
import { DatabaseBench } from './Bench'
import { DbIcon } from './Art'
import Sql from './Sql'

// What an answer should mention for each case
const points = [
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
    [example, pick] = useState(i)
  return (
    <section className="page labpage db-room">
      <a className="maplink" href="#labs">
        <ArrowLeft />
        All labs
      </a>
      <h1>Database interview guide</h1>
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
        {title.replace('Put it together · ', '')}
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
      <h3>How you could explain it</h3>
      <p>{how}</p>
      <p>
        <b>One way to set it up:</b> {recipe(i)}
      </p>
      <h3>If they want to know more</h3>
      <p>
        <b>{question}?</b> {answer}
      </p>
      <h3>What to mention</h3>
      <ul>
        {points[unit].map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <a className="maplink" href={'#lesson/' + (945 + i)}>
        Open this lesson <ArrowRight />
      </a>
      <a className="maplink" href={'#labs/db-' + ((unit + 1) % 10)}>
        Next case <ArrowRight />
      </a>
    </section>
  )
}
