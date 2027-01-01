import { useState } from 'react'
import { Slide } from '../sims/kit'
import { Surface } from '../sims/Surface'
import { box, text, link, blue, mint, ink, coral, sun, violet, fog, each, fmt } from '../sims/diagram'
import { unixLessons } from './course'
import { examples, frame } from './experiments'
import { UnixFrame, copies } from './Frame'
import * as model from './models'
import './studio.css'
function Stats({ values }: { values: Record<string, number | string> }) {
  return (
    <div className="nn-measures" aria-live="polite">
      {Object.entries(values).map(([label, v]) => (
        <span key={label}>
          {label}
          <b>{typeof v === 'number' ? fmt(v) : v}</b>
        </span>
      ))}
    </div>
  )
}
function Options({ names, value, set }: { names: string[]; value: string; set: (s: string) => void }) {
  return (
    <div className="nn-bar">
      {names.map((n) => (
        <button key={n} className="sim-do" aria-pressed={value === n} onClick={() => set(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}
function Note({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="unix-note">
      {children}
    </div>
  )
}
function Chart({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 360 175" className="unix-chart" role="img" aria-label={label}>
      {children}
    </svg>
  )
}
function Inspect({ rows, children }: { rows: string[]; children: React.ReactNode }) {
  return (
    <details className="unix-inspect">
      <summary>Inspect simulated state</summary>
      <pre>{rows.join('\n')}</pre>
      <p>{children}</p>
    </details>
  )
}
function Reads() {
  const [size, S] = useState(4),
    [cap, C] = useState(8),
    [step, T] = useState(1)
  const trace = model.readPlan(16, size, cap),
    n = Math.min(trace.length, step)
  const done = trace.slice(0, n).reduce((x, y) => x + y, 0)
  return (
    <>
      <p>
        Read a 16-byte file. The kernel can return fewer bytes than requested. Step once beyond the data
        to see the EOF probe.
      </p>
      <Stats values={{ Calls: n, Delivered: done, Remaining: 16 - done }} />
      <Chart label={'Return counts ' + trace.slice(0, n).join(', ')}>
        {text(180, 24, 'Bytes in the file')}
        {each(16).map((i) => (
          <g key={i}>
            {box(
              20 + 20 * i,
              35,
              18,
              27,
              i < done ? [blue, mint, violet, sun][Math.floor(i / Math.min(size, cap)) % 4] : fog,
            )}
            {text(29 + 20 * i, 53, String.fromCharCode(65 + i), 11)}
          </g>
        ))}
        {text(180, 88, 'Return value of each read')}
        {trace.map((v, i) => {
          const w = 320 / trace.length
          return (
            <g key={i}>
              {box(20 + i * w, 98, w - 2, 38, i < n ? (v ? mint : coral) : fog)}
              {text(19 + w * (i + 0.5), 121, i < n ? v : '?', 12)}
            </g>
          )
        })}
        {text(180, 158, 'Color changes mark separate transfers', 12)}
      </Chart>
      <Slide
        label="Buffer bytes"
        min={1}
        max={8}
        value={size}
        set={(v) => {
          S(v)
          T(1)
        }}
      />
      <Slide
        label="Return cap"
        min={1}
        max={8}
        value={cap}
        set={(v) => {
          C(v)
          T(1)
        }}
      />
      <div className="nn-bar">
        <button className="sim-do" disabled={n === trace.length} onClick={() => T(n + 1)}>
          Next read
        </button>
        <button className="sim-do" onClick={() => T(trace.length)}>
          Run to EOF
        </button>
        <button className="sim-do" onClick={() => T(0)}>
          Rewind
        </button>
      </div>
      <Note>
        {!n
          ? 'Ready at byte zero.'
          : n === trace.length
            ? 'EOF. The last call returned zero.'
            : 'read(fd, buf, ' + size + ') returned ' + trace[n - 1] + '. Next offset is ' + done + '.'}
      </Note>
      <Inspect
        rows={trace
          .slice(0, n)
          .map((v) => 'read(3, buf, ' + size + ') = ' + v)
          .concat('offset = ' + done)}
      >
        In a system call trace, the third argument is the request. The return value counts bytes
        delivered. EOF costs one last call when the length is unknown.
      </Inspect>
    </>
  )
}
function Children() {
  const [kids, K] = useState<model.Child[]>([]),
    [next, N] = useState(21),
    [status, S] = useState('Fork a shell child to begin.')
  const act = (cmd: string, pid: number) => {
    K(model.family(kids, cmd, pid))
    if (cmd === 'fork') N(next + 1)
    S(
      cmd === 'wait'
        ? 'Collected status ' + kids.find((c) => c.pid === pid)?.status + ' from PID ' + pid + '.'
        : cmd === 'exec'
          ? 'PID ' + pid + ' now runs a worker. Its identity stayed the same.'
          : cmd === 'fork'
            ? 'Parent sees ' + pid + '. New child sees zero.'
            : 'PID ' + pid + ' exited. Wait to remove its record.',
    )
  }
  return (
    <>
      <p>
        Run a parent shell. Replace a child image with a worker, finish it and collect the exit status.
      </p>
      <Stats
        values={{
          Parent: 20,
          Live: kids.filter((c) => c.status === null).length,
          Zombies: kids.filter((c) => c.status !== null).length,
        }}
      />
      <Chart label={'Process tree, ' + kids.length + ' children'}>
        {box(123, 12, 114, 38, blue)}
        {text(180, 36, 'Shell · 20')}
        {kids.map(({ pid, status, image }, i) => {
          const x = 180 + (i - (kids.length - 1) / 2) * 86
          return (
            <g key={pid}>
              {link(180, 50, x, 92)}
              {box(x - 40, 92, 80, 66, status === null ? mint : coral, 10)}
              {text(x, 116, 'PID ' + pid)}
              {text(x, 141, status === null ? image : 'Z · ' + status)}
            </g>
          )
        })}
      </Chart>
      <div className="nn-bar">
        <button className="sim-do" disabled={kids.length === 4} onClick={() => act('fork', next)}>
          Fork child
        </button>
        <button
          className="sim-do"
          onClick={() => {
            K([])
            N(21)
            S('Tree reset.')
          }}
        >
          Reset tree
        </button>
      </div>
      {kids.map((c) => (
        <div className="nn-bar" key={c.pid}>
          {(c.status === null
            ? [...(c.image === 'shell' ? ['exec'] : []), 'exit', 'fail']
            : ['wait']
          ).map((cmd) => (
            <button className="sim-do" key={cmd} onClick={() => act(cmd, c.pid)}>
              {cmd} {c.pid}
            </button>
          ))}
        </div>
      ))}
      <Note>{status}</Note>
      <Inspect
        rows={[
          'PID  PPID  STATE  IMAGE',
          '20   1     S      shell',
          ...kids.map(
            (c) => c.pid + '   20    ' + (c.status === null ? 'R' : 'Z') + '      ' + c.image,
          ),
        ]}
      >
        A simplified ps snapshot. The parent sleeps here, live children are runnable and Z marks a
        retained exit record. Compare the PID before and after exec.
      </Inspect>
    </>
  )
}
function Handles() {
  const [mode, M] = useState('Duplicate'),
    [cursor, C] = useState([0, 0]),
    [log, L] = useState<string[]>([])
  const reset = () => {
    C([0, 0])
    L([])
  }
  const shared = mode === 'Duplicate'
  return (
    <>
      <p>
        Read three letters at a time. Follow the two handles through the kernel to a single file.
        Changing the open strategy rewinds both.
      </p>
      <Options
        names={['Duplicate', 'Open twice']}
        value={mode}
        set={(v) => {
          M(v)
          reset()
        }}
      />
      <Chart label={'Offsets ' + cursor.join(' and ')}>
        {[0, 1].map((i) => (
          <g key={i}>
            {link(80, 35 + i * 57, 190, shared ? 64 : 35 + i * 57)}
            {box(18, 15 + i * 57, 62, 40, i ? sun : blue)}
            {text(49, 40 + i * 57, 'fd ' + (3 + i))}
            {(!i || !shared) && (
              <>
                {box(190, shared ? 44 : 15 + i * 57, 150, 40, mint, 10)}
                {text(265, shared ? 69 : 40 + i * 57, 'Offset ' + cursor[i])}
              </>
            )}
          </g>
        ))}
        {each(12).map((i) => (
          <g key={i}>
            {box(18 + 27 * i, 128, 25, 30, fog)}
            {text(30 + 27 * i, 149, 'ABCDEFGHIJKL'[i])}
          </g>
        ))}
        {cursor.map((n, i) => (
          <g key={i}>{box(16 + 27 * n, 121 + i * 40, 7, 7, i ? sun : blue)}</g>
        ))}
      </Chart>
      <div className="nn-bar">
        {cursor.map((offset, i) => (
          <button
            key={i}
            className="sim-do"
            onClick={() => {
              C(model.handles(cursor, shared, i))
              L([
                ...log.slice(-3),
                'fd ' + (3 + i) + ' → ' + ('ABCDEFGHIJKL'.slice(offset, offset + 3) || 'EOF'),
              ])
            }}
          >
            Read fd {3 + i}
          </button>
        ))}
        <button className="sim-do" onClick={reset}>
          Reset file
        </button>
      </div>
      <Note>{log.join(' · ') || 'Alternate reads and compare the returned letters.'}</Note>
      <Inspect
        rows={[
          shared ? 'dup(3) = 4' : 'open(path, O_RDONLY) = 4',
          ...cursor.map((p, i) => 'fdinfo/' + (3 + i) + '   pos: ' + p),
        ]}
      >
        Linux exposes file positions through /proc/PID/fdinfo. Equal positions alone cannot prove
        sharing. Read through one descriptor and watch the other.
      </Inspect>
    </>
  )
}
function Links() {
  const [names, N] = useState(2),
    [refs, R] = useState(1)
  const state = model.file(names, refs)
  return (
    <>
      <p>
        Two names refer to an eight MiB file. Remove the directory entries while a reader still holds
        the file open.
      </p>
      <Stats values={{ Names: names, Readers: refs, 'Held MiB': names || refs ? 8 : 0 }} />
      <Chart label={state}>
        {['report', 'backup', 'reader × ' + refs].map((name, i) => {
          const active = i === 2 ? refs > 0 : names > i
          return (
            <g key={i}>
              {active && link(115, 34 + i * 54, 213, 88)}
              {box(12, 13 + i * 54, 103, 42, active ? (i === 2 ? sun : blue) : fog)}
              {text(63, 39 + i * 54, active ? name : '×')}
            </g>
          )
        })}
        {box(208, 48, 140, 80, names || refs ? mint : fog, 14)}
        {text(278, 79, 'Inode 42')}
        {text(278, 107, state)}
      </Chart>
      <div className="nn-bar">
        <button className="sim-do" disabled={!names} onClick={() => N(names - 1)}>
          Unlink name
        </button>
        <button className="sim-do" disabled={!names || refs >= 8} onClick={() => R(refs + 1)}>
          Open reader
        </button>
        <button className="sim-do" disabled={!refs} onClick={() => R(refs - 1)}>
          Close reader
        </button>
        <button
          className="sim-do"
          onClick={() => {
            N(2)
            R(1)
          }}
        >
          Restore file
        </button>
      </div>
      <Note>
        {names
          ? 'The file is reachable by name.'
          : refs
            ? 'No names remain. The reader still pins the blocks.'
            : 'Final reference gone. Space can be reclaimed.'}
      </Note>
      <Inspect
        rows={
          names || refs
            ? [
                'inode = 42    nlink = ' + names,
                'open references = ' + refs,
                'reader path = ' + (!refs ? 'none' : names ? 'report' : 'report (deleted)'),
              ]
            : ['No open file or directory entry']
        }
      >
        A directory walk misses an unlinked file. Where permitted, /proc/PID/fd can still reveal a
        deleted path. The inode link count excludes open handles.
      </Inspect>
    </>
  )
}
function Pipes() {
  const [state, S] = useState(model.emptyPipe)
  return (
    <>
      <p>
        Two write ends feed one reader. Fill the six slots, then close both writers and read past the
        final pair.
      </p>
      <Stats
        values={{ Writers: state.writers, Queued: state.queue.length, Free: 6 - state.queue.length }}
      />
      <Chart label={'Pipe contains ' + (state.queue || 'no data')}>
        {text(180, 27, 'Flow toward the reader →')}
        {[0, 1].map((i) => (
          <g key={i}>
            {link(51, 59 + 58 * i, 91, 88)}
            {box(10, 40 + 58 * i, 45, 38, i < state.writers ? sun : fog)}
            {text(32, 64 + i * 58, i < state.writers ? 'W' + (i + 1) : '×')}
          </g>
        ))}
        {box(80, 59, 208, 60, ink, 12)}
        {each(6).map((i) => (
          <g key={i}>
            {box(88 + 32 * i, 70, 30, 38, state.queue[5 - i] ? mint : fog)}
            {text(103 + i * 32, 94, state.queue[5 - i] || '·', 16)}
          </g>
        ))}
        {link(288, 89, 307, 89)}
        {box(307, 64, 43, 50, blue)}
        {text(328, 94, 'R', 16)}
        {text(180, 150, 'Oldest byte exits first', 12)}
      </Chart>
      <div className="nn-bar">
        {['Send pair', 'Read pair', 'Close writer'].map((a) => (
          <button
            className="sim-do"
            key={a}
            disabled={!state.writers && a !== 'Read pair'}
            onClick={() => S(model.pipe(state, a))}
          >
            {a}
          </button>
        ))}
        <button className="sim-do" onClick={() => S(model.emptyPipe)}>
          Reset pipe
        </button>
      </div>
      <Note>{state.message}</Note>
      <Inspect
        rows={[
          'write ends = ' + state.writers,
          'buffer = [' + state.queue + ']',
          'next read(3, buf, 2) → ' +
            (state.queue ? state.queue.slice(0, 2) : state.writers ? 'wait' : '0 (EOF)'),
        ]}
      >
        This predicts the next blocking read. Switching to nonblocking mode would turn a wait into
        EAGAIN. The final zero would stay the same.
      </Inspect>
    </>
  )
}
function CPU() {
  const [a, A] = useState(3),
    [b, B] = useState(1),
    [count, C] = useState(12),
    [sleep, S] = useState(false)
  const { left, right, schedule } = model.service(a, b, count, sleep)
  return (
    <>
      <p>
        Give each tick to the ready task with less accumulated runtime divided by weight. A wins ties.
        This is a teaching scheduler.
      </p>
      <Stats
        values={{ 'Ticks A': left, 'Ticks B': right, 'A share': fmt((100 * left) / count) + '%' }}
      />
      <Chart label={schedule.join(' ')}>
        {text(180, 25, 'Dispatch order · one tick per tile')}
        {each(24).map((i) => {
          const x = 22 + (i % 8) * 40,
            y = 39 + Math.floor(i / 8) * 34
          return (
            <g key={i}>
              {box(x, y, 36, 29, !schedule[i] ? fog : schedule[i] === 'A' ? mint : violet)}
              {text(x + 18, y + 19, schedule[i] || '·')}
              {sleep && i >= 4 && i < 10 && link(x + 4, y + 28, x + 32, y + 28, coral, 3)}
            </g>
          )
        })}
        {text(180, 161, sleep ? 'Coral underline · B sleeps' : 'Both tasks ready', 12)}
      </Chart>
      <Slide label="Weight A" value={a} set={A} min={1} max={8} />
      <Slide label="Weight B" value={b} set={B} min={1} max={8} />
      <Slide label="Ticks" value={count} set={C} min={1} max={24} />
      <div className="nn-bar">
        <button className="sim-do" onClick={() => S(!sleep)}>
          {sleep ? 'Keep B ready' : 'Sleep B on ticks 5–10'}
        </button>
        <button className="sim-do" onClick={() => C(count + 1)} disabled={count === 24}>
          One more tick
        </button>
      </div>
      <Note>
        Virtual time · A {fmt(left / a)} · B {fmt(right / b)}.{' '}
        {sleep
          ? 'B keeps its old score while asleep.'
          : 'Compare a long run with the ideal A share of ' + fmt((100 * a) / (a + b)) + '%.'}
      </Note>
      <Inspect
        rows={[
          'tick   A time   B time',
          ...schedule.map((_, i) => {
            const t = schedule.slice(0, i + 1).filter((v) => v === 'A').length
            return String(i + 1).padEnd(7) + String(t).padEnd(9) + (i + 1 - t)
          }),
        ]}
      >
        Compare cumulative service with each peer’s weight. This model always lets B retain its old
        score while asleep. Actual Linux placement and wakeup rules can differ.
      </Inspect>
    </>
  )
}
function Pages() {
  const [written, W] = useState<number[]>([]),
    [count, C] = useState(0)
  return (
    <>
      <p>
        Fork a process with six resident pages. Write to a page twice and watch when it actually needs a
        copy.
      </p>
      <Stats
        values={{ Writes: count, Frames: 6 + written.length, 'Physical KiB': 4 * (6 + written.length) }}
      />
      <Chart label={'Copied page IDs ' + written.join(', ')}>{copies(6, written)}</Chart>
      <div className="unix-chips">
        {each(6).map((i) => (
          <button
            key={i}
            style={{ background: written.includes(i) ? sun : blue }}
            onClick={() => {
              W(model.memory(written, i))
              C(count + 1)
            }}
          >
            Write {i}
          </button>
        ))}
      </div>
      <div className="nn-bar">
        <button
          className="sim-do"
          onClick={() => {
            W([])
            C(0)
          }}
        >
          Fork again
        </button>
      </div>
      <Note>
        Shared pages · {6 - written.length}. Writes requiring no new copy · {count - written.length}.
      </Note>
      <Inspect
        rows={[
          'Child mapping in KiB',
          'Rss: 24',
          'Pss: ' + (12 + 2 * written.length),
          'Private_Dirty: ' + 4 * written.length,
        ]}
      >
        These are simplified smaps fields. The child receives a half charge for each untouched page and
        a full charge for each private page. Total resident size stays constant.
      </Inspect>
    </>
  )
}
function Events() {
  const [mode, M] = useState('Edge'),
    [state, S] = useState(model.socket)
  return (
    <>
      <p>
        Send one burst. Read just three bytes in the callback, then wait again. Switching notification
        modes resets the connection.
      </p>
      <Options
        names={['Edge', 'Level']}
        value={mode}
        set={(v) => {
          M(v)
          S(model.socket)
        }}
      />
      <Stats
        values={{
          Buffered: state.bytes,
          Event: state.pending ? 'Ready' : 'None',
          Callbacks: state.turns,
        }}
      />
      <Chart label={'Socket queue ' + state.bytes + ' bytes'}>
        {text(180, 26, 'Receive buffer')}
        {each(16).map((i) => (
          <g key={i}>
            {box(18 + (i % 8) * 41, 40 + Math.floor(i / 8) * 37, 37, 33, i < state.bytes ? blue : fog)}
            {text(36 + (i % 8) * 41, 61 + Math.floor(i / 8) * 37, i < state.bytes ? i + 1 : '·')}
          </g>
        ))}
        {box(55, 124, 250, 36, state.pending ? mint : state.bytes ? coral : fog, 12)}
        {text(
          180,
          147,
          state.pending
            ? 'Callback scheduled'
            : state.bytes
              ? 'Data without a wakeup'
              : 'Awaiting input',
        )}
      </Chart>
      <div className="nn-bar">
        {['Push 8 bytes', 'Read 3 bytes', 'Wait again', 'Drain to EAGAIN'].map((a, i) => (
          <button
            key={a}
            className="sim-do"
            disabled={
              i === 0 ? state.bytes > 8 : i === 1 ? !state.pending : i === 3 ? !state.bytes : false
            }
            onClick={() => S(model.notify(state, a, mode === 'Edge'))}
          >
            {a}
          </button>
        ))}
        <button className="sim-do" onClick={() => S(model.socket)}>
          Clear socket
        </button>
      </div>
      <Note>{state.report}</Note>
      <Inspect
        rows={[
          'interest = EPOLLIN' + (mode === 'Edge' ? ' + EPOLLET' : ''),
          'readable = ' + (state.bytes > 0),
          'pending event = ' + state.pending,
        ]}
      >
        The ready list and socket buffer are separate. If you stop mid-burst in edge mode, schedule a
        continuation yourself or drain until the socket would block.
      </Inspect>
    </>
  )
}
function Modes() {
  const [req, R] = useState(0o666),
    [mask, M] = useState(0o022)
  const out = model.permissions(req, mask)
  return (
    <>
      <p>
        Toggle requested rights or mask bits. A lit mask bit removes that permission. Assume ordinary
        file creation without a default ACL.
      </p>
      {(
        [
          ['Request', req, R],
          ['Mask', mask, M],
          ['Created', out, null],
        ] as const
      ).map(([label, v, set]) => (
        <div className="unix-bits" key={label}>
          <b>
            {label} · 0{v.toString(8).padStart(3, '0')}
          </b>
          <div className="unix-grid">
            {['Owner', 'Group', 'Others'].map((who, j) => (
              <div key={who}>
                <small>{who}</small>
                <div>
                  {['r', 'w', 'x'].map((c, i) => {
                    const bit = 1 << (8 - 3 * j - i),
                      on = !!(v & bit),
                      style = { background: on ? (set === M ? coral : mint) : fog }
                    return set ? (
                      <button
                        key={c}
                        aria-label={label + ' ' + who + ' ' + c}
                        aria-pressed={on}
                        style={style}
                        onClick={() => set(v ^ bit)}
                      >
                        {c}
                      </button>
                    ) : (
                      <span key={c} style={style}>
                        {on ? c : '–'}
                      </span>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="nn-bar">
        <button
          className="sim-do"
          onClick={() => {
            R(0o666)
            M(0o022)
          }}
        >
          File defaults
        </button>
        <button
          className="sim-do"
          onClick={() => {
            R(0o777)
            M(0o077)
          }}
        >
          Private directory
        </button>
      </div>
      <Note>
        {out & 4 ? 'Other users get the read bit.' : 'Other users lack the read bit.'} Masked bits
        cannot add rights.
      </Note>
      <Inspect
        rows={[
          'requested  ' + req.toString(2).padStart(9, '0'),
          'allowed    ' + (511 ^ mask).toString(2).padStart(9, '0'),
          'created    ' + out.toString(2).padStart(9, '0'),
        ]}
      >
        Read each column vertically. A one survives only if both upper rows contain one. The allowed row
        is the nine-bit complement of the mask.
      </Inspect>
    </>
  )
}
function Quota() {
  const [w, W] = useState(4),
    [budget, B] = useState(60),
    [ms, T] = useState(100)
  const q = model.quota(w, budget, ms)
  return (
    <>
      <p>
        Replay two CPU periods. Each busy worker gets a core until the group runs out of runtime. A
        refill arrives every 100 ms.
      </p>
      <Stats
        values={{
          'Run per period': fmt(q.active) + ' ms',
          'Spent CPU ms': q.spent,
          'Throttled ms': q.waiting,
        }}
      />
      <Chart label={'Running ' + q.active + ' ms per period'}>
        {text(180, 21, 'Green runs · coral waits')}
        {each(w).map((i) => (
          <g key={i}>
            {text(20, 48 + i * 16, 'W' + (i + 1), 10)}
            {[0, 1].map((j) => (
              <g key={j}>
                {box(41 + 150 * j, 37 + 16 * i, 148, 13, coral, 2)}
                {box(41 + 150 * j, 37 + 16 * i, 1.48 * q.active, 13, mint, 2)}
              </g>
            ))}
          </g>
        ))}
        {link(41 + ms * 1.5, 31, 41 + ms * 1.5, 140, ink, 2)}
        {[0, 100, 200].map((v) => (
          <g key={v}>{text(41 + v * 1.5, 159, v, 11)}</g>
        ))}
      </Chart>
      <Slide label="Busy workers" min={1} max={6} value={w} set={W} />
      <Slide label="Budget in CPU ms" min={10} max={200} step={10} value={budget} set={B} />
      <Slide label="Elapsed ms" min={0} max={200} value={ms} set={T} />
      <div className="nn-bar">
        <button className="sim-do" onClick={() => T(Math.min(200, ms + 10))} disabled={ms === 200}>
          Advance 10 ms
        </button>
        <button className="sim-do" onClick={() => T(0)}>
          Start over
        </button>
      </div>
      <Note>
        {ms === 200
          ? 'Two periods complete.'
          : q.phase >= q.active
            ? 'Throttled until the next refill.'
            : 'Running with ' + fmt(budget - q.phase * w) + ' CPU ms left in this period.'}
      </Note>
      <Inspect
        rows={[
          'cpu.max   ' + budget * 1000 + ' 100000',
          'CPU spent = ' + fmt(q.spent) + ' ms',
          'remaining = ' + fmt(Math.max(0, budget - w * q.phase)) + ' ms',
        ]}
      >
        Linux cgroup v2 reports quota and period in microseconds. Compare changes in cpu.stat across
        intervals. The graph shows wall time stalled in this model, separate from cumulative CPU
        accounting.
      </Inspect>
    </>
  )
}
const tools = { Reads, Children, Handles, Links, Pipes, CPU, Pages, Events, Modes, Quota }
type Tab = keyof typeof tools
const tabs = Object.keys(tools) as Tab[]
export default function Bench({ set }: { set: { index?: number } }) {
  const [index, pick] = useState(set.index ?? 0)
  const [tab, select] = useState<string>(set.index === undefined ? 'Reads' : 'Response map')
  const names = ['Response map', ...(set.index === undefined ? tabs : [tabs[unixLessons[index].unit]])]
  const [visited, remember] = useState(() => new Set([tab]))
  return (
    <div className="nn-bench unix-lab">
      <Options
        names={names}
        value={tab}
        set={(t) => {
          select(t)
          remember(new Set(visited).add(t))
        }}
      />
      <div hidden={tab !== 'Response map'}>
        {set.index === undefined && (
          <div className="nn-bar">
            <select aria-label="Experiment" value={index} onChange={(e) => pick(+e.target.value)}>
              {unixLessons.map((l, i) => (
                <option key={i} value={i}>
                  {i + 1}. {l.title}
                </option>
              ))}
            </select>
          </div>
        )}
        <Surface
          key={index}
          sample={examples[index]}
          render={(row, col) => <UnixFrame {...frame(index, row, col)} />}
        />
      </div>
      {tabs.map((t) => {
        const Tool = tools[t]
        return (
          visited.has(t) && (
            <div key={t} hidden={tab !== t} className="nn-lab">
              <Tool />
            </div>
          )
        )
      })}
    </div>
  )
}
