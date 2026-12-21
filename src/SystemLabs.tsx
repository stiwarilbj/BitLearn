import { useState } from 'react'
import { Mail, MailX, Network, RotateCcw, Server, Undo2 } from 'lucide-react'
import { ReplicaLab, SystemIcon } from './Systems'
function SplitLab() {
  const [west, set] = useState('ABC')
  const [r, read] = useState(3)
  const [w, write] = useState(3)
  function region(name: string, n: number) {
    return (
      <div>
        <b>
          {name} · {n}
        </b>{' '}
        {n >= r ? 'Reads OK' : 'Reads blocked'} · {n >= w ? 'Writes OK' : 'Writes blocked'}
      </div>
    )
  }
  return (
    <section className="systemwork labrun">
      <strong>Move a server across the split</strong>
      <div className="machines">
        {[...'ABCDE'].map((id) => (
          <button
            key={id}
            aria-label={'Move ' + id}
            aria-pressed={west.includes(id)}
            onClick={() => set(west.includes(id) ? west.replace(id, '') : west + id)}
          >
            <SystemIcon index={west.includes(id) ? 1 : 0} icon={Server} />
            <b>{id}</b>
            {west.includes(id) ? 'West' : 'East'}
          </button>
        ))}
      </div>
      <div className="path-read" aria-live="polite">
        {region('West', west.length)}
        {region('East', 5 - west.length)}
      </div>
      <label className="slider">
        Read size · {r}
        <input type="range" min={1} max={5} value={r} onChange={(e) => read(+e.target.value)} />
      </label>
      <label className="slider">
        Write size · {w}
        <input type="range" min={1} max={5} value={w} onChange={(e) => write(+e.target.value)} />
      </label>
      <div className="path-read" aria-live="polite">
        {r + w > 5
          ? 'Every read set overlaps every completed write set by at least ' + (r + w - 5) + '.'
          : 'A read can miss an entire write set. Try a larger R or W.'}{' '}
        {2 * w <= 5 ? 'Two disjoint write sets are also possible.' : 'Every two write sets overlap.'}
      </div>
      <div className="transport">
        <button
          onClick={() => {
            set('ABC')
            read(3)
            write(3)
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
    </section>
  )
}
type Delivery = { kind: 'Drop request' | 'Lose reply' | 'Deliver both'; key: number; protected: boolean }
function DeliveryLab() {
  const [events, record] = useState<Delivery[]>([])
  const [dedup, enable] = useState(true)
  const [reuse, same] = useState(true)
  const attempt = events.length + 1
  const id = reuse ? 1 : attempt
  const seen = new Set<number>()
  const steps = events.map((event) => {
    const received = event.kind !== 'Drop request'
    const applied = received && (!event.protected || !seen.has(event.key))
    if (received && event.protected) seen.add(event.key)
    return {
      ...event,
      applied,
      result: !received ? 'Never arrived' : applied ? 'Added $5' : 'Replayed receipt',
    }
  })
  const applied = steps.filter((e) => e.applied).length
  const done = events.at(-1)?.kind === 'Deliver both'
  return (
    <section className="systemwork labrun">
      <strong>One $5 deposit · Bank added {'$' + 5 * applied}</strong>
      <div className="path-read" aria-live="polite">
        {done
          ? 'The phone received its receipt.'
          : events.length
            ? 'The phone timed out. Retry the deposit.'
            : 'Choose what happens on the network.'}
      </div>
      <div className="attempts">
        {steps.map((e, i) => (
          <div key={i}>
            <b>#{e.key}</b>
            {e.kind === 'Deliver both' ? <Mail /> : <MailX />}
            <span>{e.kind}</span>
            <b>{e.result}</b>
          </div>
        ))}
      </div>
      {events.length < 6 && !done && (
        <div className="transport">
          {(['Drop request', 'Lose reply', 'Deliver both'] as const).map((kind) => (
            <button key={kind} onClick={() => record([...events, { kind, key: id, protected: dedup }])}>
              {kind}
            </button>
          ))}
        </div>
      )}
      <div className="preferences">
        <label>
          <input
            type="checkbox"
            checked={dedup}
            disabled={!!events.length}
            onChange={(e) => enable(e.target.checked)}
          />{' '}
          Remember receipts by ID
        </label>
        <label>
          <input
            type="checkbox"
            checked={reuse}
            disabled={done}
            onChange={(e) => same(e.target.checked)}
          />{' '}
          Retry with ID #1
        </label>
      </div>
      <div className="transport">
        <button disabled={!events.length} onClick={() => record(events.slice(0, -1))}>
          <Undo2 />
          Undo
        </button>
        <button
          onClick={() => {
            record([])
            enable(true)
            same(true)
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
      <div className="path-read">
        {applied > 1
          ? 'One intention created several deposits. Try again with both protections enabled.'
          : events.length === 6 && !done
            ? 'Six attempts made. Pause and check the bank before retrying.'
            : done
              ? 'One deposit survived. Reset and try losing a reply without storing receipts.'
              : 'Change the retry ID between attempts, or reset to change how the bank saves receipts.'}
      </div>
    </section>
  )
}
export const systemLabs = [
  {
    slug: 'delivery',
    lessons: [89, 94, 96, 154, 155, 179],
    name: 'Retry a deposit',
    intro:
      'Send a single $5 deposit. Lose a reply, then retry with the same ID or a fresh one. Compare the phone’s view with the bank’s balance.',
    Experiment: DeliveryLab,
    icon: Mail,
  },
  {
    slug: 'replicas',
    lessons: [105, 108, 112, 180, 184],
    name: 'Replica routing',
    intro:
      'Save a new value at A. Slow down B or take A offline, then choose where to read. The session must see its own write.',
    Experiment: ReplicaLab,
    icon: Server,
  },
  {
    slug: 'quorums',
    lessons: [130, 132, 136, 181],
    name: 'Split a cluster',
    intro:
      'Five replicas can communicate only within their region. Adjust the number of replies each operation needs. Can both regions read while only one can write?',
    Experiment: SplitLab,
    icon: Network,
  },
]
export function RelatedLab({ id }: { id: number }) {
  const lab = systemLabs.find((sim) => sim.lessons.includes(id))
  if (!lab) return null
  return (
    <details className="recap lab-recap">
      <summary>Experiment · {lab.name}</summary>
      <p>{lab.intro}</p>
      <lab.Experiment />
    </details>
  )
}
