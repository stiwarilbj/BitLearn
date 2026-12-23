import { useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Database,
  Monitor,
  Layers,
  Server,
  FolderInput,
  Network,
} from 'lucide-react'
import { diagrams } from './routes'
import './design.css'

const icons = [Monitor, Server, Database, Monitor, Layers, FolderInput]
export function Trace({ unit }: { unit: number }) {
  const [path, pick] = useState(0)
  const [at, seek] = useState(0)
  const { nodes, paths } = diagrams[unit]
  const [name, ...steps] = paths[path]
  const [node, wire, description] = steps[at]
  const before = steps[at - 1]?.[0]
  const connections = [
    [0, 1],
    [1, 2],
    [3, 4],
    [4, 5],
    [0, 3],
    [1, 4],
    [2, 5],
  ]
  return (
    <section className="sd-panel sd-trace">
      <div className="sd-head">
        <h3>Follow the request</h3>
        <Network />
      </div>
      <div className="sd-btns">
        {paths.map(([title], i) => (
          <button
            aria-pressed={i === path}
            key={title}
            onClick={() => {
              pick(i)
              seek(0)
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="sd-grid" aria-label={name}>
        {nodes.map((label, i) => {
          const Icon = icons[i]
          return (
            <div
              className="sd-node"
              key={label}
              style={{ gridColumn: 1 + 2 * (i % 3), gridRow: i < 3 ? 1 : 3 }}
              data-active={i === node}
              data-past={steps.slice(0, at).some(([n]) => n === i)}
            >
              <Icon />
              <b>{label}</b>
            </div>
          )
        })}
        {connections.map(([a, b]) => {
          const vertical = b === a + 3
          const hops = steps
            .map(([n], i) => [steps[i - 1]?.[0], n])
            .filter(([p, q]) => (p === a && q === b) || (p === b && q === a))
          if (!hops.length) return null
          const lit = (before === a && node === b) || (before === b && node === a)
          const reverse = lit ? node === a : hops[0][0] === b
          return (
            <div
              key={a + '-' + b}
              className="sd-edge"
              data-active={lit}
              style={{
                gridColumn: (vertical ? 1 : 2) + 2 * (a % 3),
                gridRow: vertical ? 2 : a < 3 ? 1 : 3,
                transform: 'rotate(' + ((vertical ? 90 : 0) + (reverse ? 180 : 0)) + 'deg)',
              }}
            >
              <ArrowRight />
            </div>
          )
        })}
      </div>
      <div className="sd-message" aria-live="polite">
        <code>{wire}</code>
        <p>{description}</p>
      </div>
      <div className="sd-btns">
        <button disabled={!at} onClick={() => seek(at - 1)}>
          <ArrowLeft size={18} />
          Back
        </button>
        <span>
          {at + 1} / {steps.length}
        </span>
        {at + 1 === steps.length ? (
          <button onClick={() => seek(0)}>
            Replay
            <RotateCcw size={18} />
          </button>
        ) : (
          <button onClick={() => seek(at + 1)}>
            Next hop
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </section>
  )
}
