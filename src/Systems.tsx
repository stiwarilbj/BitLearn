import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  CloudOff,
  Database,
  FileCheck2,
  GitFork,
  Hourglass,
  Inbox,
  Layers,
  Link2,
  Mail,
  MailX,
  Network,
  Pause,
  Play,
  Receipt,
  RotateCcw,
  Send,
  Server,
  Settings2,
  Smartphone,
  Split,
  Timer,
  Undo2,
  Users,
  Vote,
  type LucideIcon,
} from 'lucide-react'
import { fastest, snapshot, destinations, type Snapshot, type Drill } from './drills'
import type { SystemsLesson } from './distributed'
import { Diagram } from './Diagrams'
import './systems.css'
const colors = ['#68b5ff', '#6be5b3', '#ffd349', '#ff9077', '#bb9bff']
const icons = [
  Mail,
  Network,
  Timer,
  Layers,
  FileCheck2,
  Receipt,
  Clock3,
  Server,
  Send,
  Database,
  Vote,
  Inbox,
  GitFork,
  Users,
  CloudOff,
  Settings2,
  Link2,
  Split,
]
export function SystemIcon({
  index,
  icon: Icon = icons[index % icons.length],
}: {
  index: number
  icon?: LucideIcon
}) {
  return (
    <span aria-hidden="true" className="sys-icon">
      <Icon color="#121212" strokeWidth={1.55} fill={colors[index % colors.length]} />
      <Icon color="#121212" strokeWidth={1.55} />
    </span>
  )
}
export function SystemArt({ index }: { index: number }) {
  return (
    <span className="art sys-art">
      <SystemIcon index={index} />
    </span>
  )
}
const failures = [
  [Smartphone, Server, MailX],
  [Server, Link2, CloudOff],
  [Send, Timer, Mail],
  [Layers, MailX, Layers],
  [FileCheck2, FileCheck2, CircleCheck],
  [Receipt, Hourglass, Send],
  [Users, Timer, Users],
  [Receipt, MailX, RotateCcw],
]
const groups = [
  [Smartphone, Server, MailX],
  [Clock3, Send, Clock3],
  [Database, Server, Server],
  [FileCheck2, Clock3, Receipt],
  [Database, Split, Database],
  [Server, Network, Server],
  [Server, Vote, Server],
  [Database, FileCheck2, Database],
  [Mail, Layers, Inbox],
  [Database, Database, GitFork],
  [Timer, Server, Timer],
  [Receipt, Network, Smartphone],
]
export function Trace({ lesson: l }: { lesson: SystemsLesson }) {
  const [stage, at] = useState(2)
  const [playing, play] = useState(false)
  const [alternate, drop] = useState(false)
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      if (stage < 2) at(stage + 1)
      else play(false)
    }, 950)
    return () => clearTimeout(timer)
  }, [stage, playing])
  const opening = l.id === 89
  const labels = alternate ? ['Send $5', 'Request lost', 'No reply'] : l.display.split('|')
  const picture = alternate
    ? [Smartphone, MailX, Hourglass]
    : l.unit === 0
      ? failures[(l.id - 1) % 8]
      : groups[l.unit]
  function seek(n: number) {
    at(n)
    play(false)
  }
  function start() {
    if (stage === 2) at(0)
    play(true)
  }
  return (
    <div className="trace">
      <div className="hops">
        {labels.map((label, i) => (
          <button
            key={i}
            className={i > stage ? 'future' : i === stage ? 'here' : ''}
            aria-pressed={stage === i}
            onClick={() => seek(i)}
          >
            <span>
              <SystemIcon
                icon={picture[i]}
                index={(opening && i === 2) || (alternate && i === 1) ? 3 : i}
              />
            </span>
            {label}
            {i > 0 && (
              <i aria-hidden="true">{playing && i === stage && <Mail fill="#ffd349" color="#111" />}</i>
            )}
          </button>
        ))}
      </div>
      <div className="transport">
        <button aria-label="Previous step" disabled={!stage} onClick={() => seek(stage - 1)}>
          <ChevronLeft />
        </button>
        <button onClick={() => (playing ? play(false) : start())}>
          {playing ? <Pause /> : stage === 2 ? <RotateCcw /> : <Play />}
          {playing ? 'Pause' : stage === 2 ? 'Replay' : 'Play'}
        </button>
        <button aria-label="Next step" disabled={stage === 2} onClick={() => seek(stage + 1)}>
          <ChevronRight />
        </button>
        {opening && (
          <button
            onClick={() => {
              drop(!alternate)
              at(0)
              play(true)
            }}
          >
            {alternate ? 'Lose reply' : 'Lose request'}
          </button>
        )}
      </div>
      {opening && (
        <div className="observation" aria-live="polite">
          {stage === 2
            ? 'Phone sees a timeout'
            : stage === 1
              ? 'Phone is waiting'
              : 'Phone sends a request'}{' '}
          · {stage > 0 && !alternate ? 'Bank added $5' : 'Bank added $0'}
        </div>
      )}
    </div>
  )
}
type Props = { id: number; d: Drill; value: string; locked: boolean; choose: (v: string) => void }
function Tools({ undo, reset }: { undo?: () => void; reset?: () => void }) {
  return (
    <div className="transport">
      <button disabled={!undo} onClick={undo}>
        <Undo2 />
        Undo
      </button>
      <button disabled={!reset} onClick={reset}>
        <RotateCcw />
        Reset
      </button>
    </div>
  )
}
function Servers({
  run,
  select,
  disabled,
  chosen,
}: {
  run: Snapshot
  select: (n: number) => void
  disabled: boolean
  chosen?: number
}) {
  return (
    <div className="machines">
      {run.versions.map((v, i) => (
        <button key={i} disabled={disabled} aria-pressed={chosen === i} onClick={() => select(i)}>
          <SystemIcon icon={run.delays[i] ? Server : CloudOff} index={run.delays[i] ? i : 3} />
          <b>
            {destinations[i]} · v{v}
          </b>
          <small>{run.delays[i] ? run.delays[i] + ' ms' : 'Offline'}</small>
        </button>
      ))}
    </div>
  )
}
export function SystemExperiment({ id, d, value, locked, choose }: Props) {
  const change = (i: number) =>
    choose(value.includes('' + i) ? value.replace('' + i, '') : [...value, '' + i].sort().join(''))
  const tools = (
    <Tools
      undo={!locked && value ? () => choose(value.slice(0, -1)) : undefined}
      reset={!locked && value ? () => choose('') : undefined}
    />
  )
  if (d.type === 'route') {
    const turn = Math.min(value.length, d.runs.length - 1),
      run = d.runs[turn],
      done = value.length === d.runs.length
    const select = (n: number) => choose((done ? value.slice(0, -1) : value) + n)
    const last = done ? +value[turn] : undefined
    return (
      <section className="systemwork">
        <strong>
          Read {turn + 1} of {d.runs.length} · {run.floor ? 'Minimum v' + run.floor : 'Any version'}
        </strong>
        <Servers run={run} select={select} chosen={last} disabled={locked} />
        <button className="wait" disabled={locked} aria-pressed={last === 3} onClick={() => select(3)}>
          <Hourglass />
          Wait
        </button>
        <div className="path-read" aria-live="polite">
          {value
            ? [...value].map((i) => destinations[+i]).join(' → ')
            : 'Choose the fastest eligible replica or wait.'}
        </div>
        {tools}
      </section>
    )
  }
  if (d.type === 'dial') {
    const n = value ? +value : d.min
    return (
      <section className="systemwork">
        <strong>
          {d.label} · {n}
        </strong>
        <Diagram id={id} n={n} />
        <div className="slider">
          <button
            disabled={locked || n === d.min}
            aria-label="Decrease"
            onClick={() => choose(String(n - 1))}
          >
            <ChevronLeft />
            {d.min}
          </button>
          <input
            aria-label={d.label}
            type="range"
            value={n}
            min={d.min}
            max={d.max}
            disabled={locked}
            onChange={(e) => choose(e.target.value)}
          />
          <button
            disabled={locked || n === d.max}
            aria-label="Increase"
            onClick={() => choose(String(n + 1))}
          >
            {d.max}
            <ChevronRight />
          </button>
        </div>
        <output>{d.preview(n)}</output>
      </section>
    )
  }
  const sequence = d.type === 'order'
  return (
    <section className="systemwork">
      {sequence ? (
        <>
          <strong>Tap the events in order.</strong>
          <div className="ordering" aria-live="polite">
            {d.items.map((_, i) => (
              <div key={i} className={value[i] ? 'filled' : ''}>
                <b>{i + 1}</b>
                {value[i] ? d.items[+value[i]] : '…'}
              </div>
            ))}
          </div>
        </>
      ) : (
        <strong>Select all that apply.</strong>
      )}
      {d.type === 'cluster' ? (
        <div className="machines">
          {d.nodes.map((name, i) => (
            <button
              key={i}
              disabled={locked}
              aria-pressed={value.includes('' + i)}
              onClick={() => change(i)}
            >
              <SystemIcon icon={Server} index={i} />
              <b>{name}</b>
              <small>{d.tags[i]}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className="choices multi">
          {d.items.map((item, i) => {
            const selected = value.includes('' + i)
            return (
              <button
                key={i}
                disabled={locked || (sequence && selected)}
                className={selected ? (locked ? 'picked pass' : 'picked') : ''}
                aria-pressed={selected}
                onClick={() => (sequence ? choose(value + i) : change(i))}
              >
                <span className="tick">
                  {selected && (sequence ? value.indexOf('' + i) + 1 : <Check size={16} />)}
                </span>
                {item}
              </button>
            )
          })}
        </div>
      )}
      {sequence && tools}
    </section>
  )
}

// An editable, deterministic replication trace. Receipt and application are separate events.
export function ReplicaLab() {
  const [tick, set] = useState(0)
  const [auto, play] = useState(false)
  const [lag, delay] = useState(3)
  const [cut, split] = useState(false)
  const [chosen, read] = useState<number>()
  const end = lag + 2
  useEffect(() => {
    if (!auto) return
    if (tick >= end) {
      play(false)
      return
    }
    const timeout = setTimeout(() => set(tick + 1), 1000)
    return () => clearTimeout(timeout)
  }, [tick, end, auto])
  function seek(n: number) {
    play(false)
    set(n)
  }
  const run = snapshot(tick ? 8 : 7, tick ? 8 : 7, tick >= end ? 8 : 7, tick >= 3 ? 8 : 7, cut ? 0 : 80)
  const best = fastest(run)
  return (
    <div className="systemwork labrun">
      <strong>
        Tick {tick} · {tick ? 'Ready saved at v8' : 'All copies show Draft at v7'}
      </strong>
      <Servers run={run} chosen={chosen} select={read} disabled={false} />
      <div className="path-read" aria-live="polite">
        {chosen === undefined
          ? 'Pick a server to inspect its response.'
          : !run.delays[chosen]
            ? 'A is unreachable.'
            : destinations[chosen] +
              ' returns ' +
              (run.versions[chosen] === 8 ? 'Ready' : 'Draft') +
              ' · ' +
              (run.versions[chosen] < run.floor ? 'Stale for this session' : 'Meets the session floor')}
        <br />
        {best === 3
          ? 'No safe answer yet. Wait for a follower.'
          : 'Fastest safe read · ' + destinations[best] + ' in ' + run.delays[best] + ' ms'}
      </div>
      <div className="transport">
        <button disabled={!tick} onClick={() => seek(tick - 1)}>
          <ArrowLeft />
          Back
        </button>
        <button
          onClick={() => {
            if (tick === end) set(0)
            play(!auto)
          }}
        >
          {auto ? <Pause /> : <Play />}
          {auto ? 'Pause' : 'Play'}
        </button>
        <button disabled={tick === end} onClick={() => seek(tick + 1)}>
          {tick ? 'Step' : 'Save v8'}
          <ArrowRight />
        </button>
        <button
          onClick={() => {
            seek(0)
            split(false)
            delay(3)
            read(undefined)
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
      <p>
        {tick === 0
          ? 'Save a new label at A to start replication.'
          : tick === 1
            ? 'The leader has acknowledged the write. Both followers are still behind.'
            : tick === 2
              ? 'C received v8. It will apply the update on the next tick.'
              : tick === end
                ? 'B has now applied v8. Both followers can serve the new value.'
                : tick === end - 1
                  ? 'B has received v8 but still reads v7. C is up to date.'
                  : 'C has applied v8. A packet for B is still in transit.'}
      </p>
      <label className="slider">
        Delay to B · {lag} ticks
        <input
          type="range"
          min={3}
          max={9}
          value={lag}
          onChange={(e) => {
            delay(+e.target.value)
            seek(Math.min(tick, +e.target.value + 2))
          }}
        />
      </label>
      <label>
        <input type="checkbox" checked={cut} onChange={(e) => split(e.target.checked)} /> Disconnect the
        client from A
      </label>
    </div>
  )
}
