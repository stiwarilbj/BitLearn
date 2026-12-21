import { useState, lazy, Suspense } from 'react'
import { ChevronRight, Network, ArrowLeft, ArrowRight } from 'lucide-react'
import { units } from './course'
import { Art } from './Library'
import { Sandbox } from './Plot'
import { Neural } from './Neural'
const Python = lazy(() => import('./Python').then((m) => ({ default: m.Python })))
const labs = [
  [
    'Linear regression',
    'line:3:2',
    'Change the slope of the green line. Can it pass through all four observations?',
    3,
  ],
  [
    'Decision boundary',
    'boundary',
    'Move the cutoff. Blue circles should fall to its left and triangles to its right.',
    4,
  ],
  [
    'Training and validation',
    'capacity:5',
    'Compare training error in orange with validation error in blue as complexity rises.',
    2,
  ],
  [
    'Gradient descent',
    'rate:7:4:2',
    'Choose a learning rate and inspect one update from 7. Aim for the minimum at 4.',
    8,
  ],
  [
    'Nearest neighbors',
    'votes:0',
    'Change the number of voters. See how the predicted class can change as the neighborhood grows.',
    6,
  ],
  [
    'Threshold and recall',
    'cut:0',
    'Select every positive while keeping false alarms low. Positive scores at the cutoff count.',
    5,
  ],
  [
    'Neural network',
    'network',
    'Train a tiny network on four points. Change the task, input and training speed.',
    0,
  ],
  [
    'Python playground',
    'python',
    'Edit a worked example and run it locally with MicroPython. No code is needed to complete the course.',
    8,
  ],
] as const
export function Labs({ slug }: { slug?: string }) {
  const index = Number(slug),
    lab = labs[index]
  if (lab)
    return (
      <section className="page labpage">
        <button className="maplink" onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <h1>{lab[0]}</h1>
        <p>{lab[2]}</p>
        {lab[1] === 'python' ? (
          <Suspense fallback={<p>Preparing Python…</p>}>
            <Python />
          </Suspense>
        ) : lab[1] === 'network' ? (
          <Neural />
        ) : (
          <Sandbox key={index} code={lab[1]} />
        )}
      </section>
    )
  return (
    <section className="page">
      <h1>Labs</h1>
      <p>
        Try a different input, inspect the result and rewind. Experiments leave course progress unchanged.
      </p>
      {labs.map(([name, , , art], i) => (
        <button key={name} className="listitem" onClick={() => (location.hash = 'labs/' + i)}>
          <Art i={art} />
          {name}
          <ChevronRight />
        </button>
      ))}
      <button className="maplink" onClick={() => (location.hash = 'map')}>
        <Network />
        Concept map
        <ArrowRight />
      </button>
      <button className="maplink" onClick={() => (location.hash = 'studio')}>
        Lesson Studio
        <ArrowRight />
      </button>
    </section>
  )
}
const links = [
  [1, 2, 4],
  [5, 9],
  [3, 5],
  [4, 5],
  [6, 7, 9],
  [6, 7, 8, 9],
  [9, 10],
  [8, 9],
  [10],
  [10],
  [],
]
export function ConceptMap({ begin }: { begin: (id: number) => void }) {
  const [focus, pick] = useState(0)
  const node = (i: number) => (
    <button key={i} onClick={() => pick(i)}>
      {units[i]}
    </button>
  )
  return (
    <section className="page">
      <h1>Concept map</h1>
      <p>Follow the connections between Machine Learning units.</p>
      <select aria-label="Choose a concept" value={focus} onChange={(e) => pick(+e.target.value)}>
        {units.map((u, i) => (
          <option value={i} key={u}>
            {u}
          </option>
        ))}
      </select>
      <div className="tree">
        {!!focus && (
          <>
            <small>Builds on</small>
            <div>{links.flatMap((targets, i) => (targets.includes(focus) ? [node(i)] : []))}</div>
            <span />
          </>
        )}
        <button className="pill" onClick={() => begin(focus * 8 + 1)}>
          {units[focus]}
          <ArrowRight />
        </button>
        {links[focus].length > 0 && (
          <>
            <span />
            <div>{links[focus].map(node)}</div>
            <small>Leads to</small>
          </>
        )}
      </div>
    </section>
  )
}
