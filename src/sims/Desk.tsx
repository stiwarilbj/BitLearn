import { useState, type KeyboardEvent } from 'react'
import { Hourglass } from 'lucide-react'
import { Do } from './kit'
import { Lines, Paper, Prompt, type Said } from './Terminal'
import { yard, type Yard } from './dock'
import './harbor.css'

// A terminal on a computer with the practice Docker or a practice cluster. The pictures next to it read
// their state from the same machine.
export function useDesk(setup: string, first?: (y: Yard) => void) {
  const made = () => {
    const y = yard(setup)
    first?.(y)
    return y
  }
  const [lab, open] = useState(made),
    [log, write] = useState<Said[]>([]),
    [count, add] = useState(0)
  const put = (...said: Said[]) => write((l) => [...l.slice(-40), ...said])
  return {
    lab,
    log,
    count,
    run(text: string) {
      if (!text.trim()) return
      const events = lab.shell.type(text)
      const said = events.flatMap((e): Said[] =>
        e.error
          ? [{ kind: 'bad', text: e.error.text }]
          : e.out
            ? [{ kind: e.tone === 'bad' ? 'bad' : 'out', text: e.out }]
            : [],
      )
      if (/^\s*clear\s*$/.test(text)) write([])
      else put({ kind: 'ask', text }, ...said)
      add((n) => n + 1)
    },
    wait(secs: number) {
      lab.shell.wait(secs * 1000)
      put({ kind: 'out', text: `(${secs < 60 ? secs + ' seconds' : secs / 60 + ' minutes'} later)` })
      add((n) => n + 1)
    },
    clean() {
      open(made())
      write([])
      add(0)
    },
  }
}
export type Desk = ReturnType<typeof useDesk>
export function Shell(p: { desk: Desk; name: string; lines: string[]; waits?: number[]; tip?: string }) {
  const { desk } = p,
    [line, type] = useState(''),
    [back, go] = useState(0)
  const send = (text: string) => {
    desk.run(text)
    type('')
    go(0)
  }
  const keys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    const old = desk.lab.shell.typed(),
      n = Math.max(0, Math.min(old.length, back + (e.key === 'ArrowUp' ? 1 : -1)))
    go(n)
    type(n ? old[old.length - n] : '')
  }
  return (
    <>
      <div className="tm-window hb-shell">
        <header>
          <i />
          <i />
          <i />
          <span>{p.name}</span>
        </header>
        <Paper rows={desk.log}>
          {!desk.log.length && <pre className="tip">{p.tip ?? 'Type a command, or tap one below.'}</pre>}
        </Paper>
        <Prompt label="Command" value={line} set={type} run={() => send(line)} keys={keys} />
      </div>
      <div className="hb-lines">
        <Lines list={p.lines} pick={send} />
      </div>
      {!!p.waits?.length && (
        <div className="sim-row">
          {p.waits.map((s) => (
            <Do key={s} run={() => desk.wait(s)}>
              <Hourglass />
              Wait {s < 60 ? s + ' seconds' : s === 60 ? 'a minute' : s / 60 + ' minutes'}
            </Do>
          ))}
        </div>
      )}
    </>
  )
}
