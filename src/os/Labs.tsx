import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Play,
  Pause,
  Undo2,
  Lock,
  LockOpen,
  Cpu,
  HardDrive,
} from 'lucide-react'
import { Switches, Figure, Slider } from '../llm/Visual'
import { osLabs } from './course'
import { nums, heat, tracks, line, ribbon, bars } from './tools'
import {
  names,
  policies,
  schedule,
  interleave,
  lockState,
  pages,
  resolve,
  replace,
  strategies,
  pipeState,
  diskPolicies,
  disk,
  stages,
  crash,
} from './simulation'

function Steps({ value, max, change }: { value: number; max: number; change: (x: number) => void }) {
  const [play, run] = useState(false)
  useEffect(() => {
    if (!play) return
    if (value === max) {
      run(false)
      return
    }
    const id = setTimeout(() => change(value + 1), 850)
    return () => clearTimeout(id)
  }, [value, play, max, change])
  return (
    <div className="lm-lab-actions">
      <button
        disabled={value === 0}
        onClick={() => {
          run(false)
          change(value - 1)
        }}
      >
        <ArrowLeft />
        Back
      </button>
      <button
        className="primary"
        onClick={() => {
          if (value === max) change(0)
          run(!play)
        }}
      >
        {play ? (
          <>
            <Pause />
            Pause
          </>
        ) : (
          <>
            <Play />
            Play
          </>
        )}
      </button>
      <button
        disabled={value === max}
        onClick={() => {
          run(false)
          change(value + 1)
        }}
      >
        Step
        <ArrowRight />
      </button>
    </div>
  )
}
function Scheduler() {
  const [policy, select] = useState(3),
    [q, setQ] = useState(2),
    [burst, setBurst] = useState(6),
    [arrival, setArrival] = useState(1),
    [cursor, move] = useState(0)
  const jobs = [burst, 2, 3],
    arrivals = [0, arrival, 2]
  const runs = policies.map((_, i) => schedule(jobs, arrivals, i, q)),
    m = runs[policy]
  const done = m.ticks.slice(0, cursor)
  const remaining = jobs.map((n, i) => n - done.filter((t) => t === names[i]).length)
  return (
    <>
      <Switches
        items={policies}
        index={policy}
        change={(i) => {
          select(i)
          move(0)
        }}
      />
      <div className="lm-fields">
        <Slider
          label="A burst"
          value={burst}
          min={2}
          max={8}
          change={(n) => {
            setBurst(n)
            move(0)
          }}
        />
        <Slider
          label="B arrival"
          value={arrival}
          max={4}
          change={(n) => {
            setArrival(n)
            move(0)
          }}
        />
      </div>
      {policy === 3 && (
        <Slider
          label="Quantum"
          min={1}
          max={5}
          value={q}
          change={(n) => {
            setQ(n)
            move(0)
          }}
        />
      )}
      <div className="lm-hint">A arrives at 0. B needs 2 ticks. C arrives at 2 and needs 3 ticks.</div>
      <section className="lm-stage">
        <h2>
          Time {cursor} · {cursor === m.ticks.length ? 'All done' : 'Next on CPU · ' + m.ticks[cursor]}
        </h2>
        <Figure
          frame={line(
            'Core',
            m.ticks.map((v, i) => (i < cursor ? v : '·')).join(' '),
            'One block per tick · last execution outlined',
            cursor - 1,
          )}
        />
        <Figure
          frame={tracks(
            'Job|State',
            [
              names.join(' '),
              remaining
                .map((n, i) =>
                  !n
                    ? 'Done'
                    : cursor < arrivals[i]
                      ? 'Later'
                      : m.ticks[cursor] === names[i]
                        ? 'CPU'
                        : 'Ready',
                )
                .join(' '),
            ],
            'State at the next dispatch boundary',
          )}
        />
        <Figure frame={bars(names, remaining, 'Service remaining · ticks', '', 8)} />
        <Steps value={cursor} max={m.ticks.length} change={move} />
        <Slider label="Elapsed ticks" value={cursor} max={m.ticks.length} change={move} />
      </section>
      <h2>Compare complete schedules</h2>
      <Figure
        frame={tracks(
          'FIFO|Short job|Short left|RR',
          runs.map((r) => r.ticks.join(' ')),
          'All arrivals at a slice boundary enter before the preempted task.',
        )}
      />
      <Figure
        frame={heat(
          policies,
          'Response|Wait|Total|Switches',
          runs.map((r) => [...r.means, r.switches]),
          'Mean times per task in ticks · total task switches',
        )}
      />
      <Figure
        frame={heat(
          names,
          'Response|Wait|Total',
          m.stats,
          policies[policy] + ' · individual completion delays',
        )}
      />
      <p>
        Response measures the delay before the first turn. Total measures arrival to finish. Waiting
        excludes CPU service. Try making A long and B late. Shortest remaining can interrupt A for B,
        while shortest job waits for a dispatch. This model knows the bursts and ignores switch costs.
      </p>
    </>
  )
}
function Workers({ locks = false }: { locks?: boolean }) {
  const [trace, set] = useState<number[]>([]),
    [mode, choose] = useState(0)
  const race = interleave(trace, !!mode),
    m = lockState(trace, !!mode)
  const events = locks ? m.events : race.events
  const enabled = locks ? m.step.map((s, i) => s < 3 && m.wait[i] < 0) : race.enabled
  const finished = enabled.every((x) => !x)
  const status = locks
    ? m.cycle
      ? 'Deadlock'
      : finished
        ? 'Both finished'
        : m.wait.some((i) => i >= 0)
          ? 'One worker waiting'
          : 'No cycle'
    : finished
      ? race.shared === 1
        ? 'Lost update'
        : 'Both increments saved'
      : 'Shared counter · ' + race.shared
  return (
    <>
      <Switches
        items={locks ? ['Opposite order', 'Same order'] : ['No lock', 'Use mutex']}
        index={mode}
        change={(i) => {
          choose(i)
          set([])
        }}
      />
      <section className="lm-stage">
        <h2>{status}</h2>
        {locks ? (
          <svg
            className="os-svg"
            viewBox="0 0 500 170"
            role="img"
            aria-label={status + ' · arrows point to the worker being waited on'}
          >
            <defs>
              <marker id="tip" markerWidth="8" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0 0L7 3.5L0 7Z" fill="#df5a49" />
              </marker>
            </defs>
            {[0, 1].map((i) => (
              <g key={i}>
                <rect
                  x={i ? 333 : 17}
                  y="35"
                  width="150"
                  height="100"
                  rx="22"
                  fill={i ? '#ffca51' : '#8cbcff'}
                  stroke="#131416"
                  strokeWidth="3"
                />
                <text x={i ? 408 : 92} y="73" textAnchor="middle" fontSize="25" fontWeight="850">
                  Worker {names[i]}
                </text>
                <text x={i ? 408 : 92} y="108" textAnchor="middle" fontSize="20" fontWeight="700">
                  Holds {['X', 'Y'].filter((_, j) => m.owners[j] === i).join(' + ') || '–'}
                </text>
                {m.wait[i] >= 0 && (
                  <>
                    <path
                      d={i ? 'M333 111H173' : 'M167 59H327'}
                      stroke="#df5a49"
                      strokeWidth="4"
                      markerEnd="url(#tip)"
                    />
                    <text
                      x="250"
                      y={i ? 142 : 38}
                      fill="var(--ink)"
                      textAnchor="middle"
                      fontWeight="700"
                      fontSize="19"
                    >
                      waits for
                    </text>
                  </>
                )}
              </g>
            ))}
          </svg>
        ) : (
          <>
            <svg
              viewBox="0 0 480 161"
              className="os-svg"
              role="img"
              aria-label={'Shared memory ' + race.shared}
            >
              {[0, 1].map((i) => (
                <g key={i}>
                  <path
                    d={'M' + (110 + i * 260) + ' 113V82H240V59'}
                    fill="none"
                    stroke="var(--soft)"
                    strokeWidth={3}
                  />
                  <rect
                    x={25 + i * 260}
                    y="101"
                    width="170"
                    height="54"
                    rx="15"
                    fill={i ? '#ffca51' : '#8cbcff'}
                    stroke="#161719"
                    strokeWidth="3"
                  />
                  <text textAnchor="middle" x={110 + i * 260} y="135" fontWeight="800" fontSize="21">
                    {names[i]} local · {race.pc[i] ? race.local[i] : '–'}
                  </text>
                </g>
              ))}
              <rect
                x="137"
                y="3"
                width="206"
                height="56"
                rx="14"
                fill="#81eab2"
                stroke="#161719"
                strokeWidth="3"
              />
              <text x="240" y="39" textAnchor="middle" fontWeight="800" fontSize="22">
                Memory · {race.shared}
              </text>
            </svg>
            <div className="lm-caption">
              {mode
                ? race.owner === -1
                  ? 'Mutex free'
                  : 'Mutex owner · ' + names[race.owner]
                : 'Steps · load ↓, increment +, store ↑'}
            </div>
          </>
        )}
        <div className="os-state">
          {[0, 1].map((i) => (
            <button
              key={i}
              aria-label={'Step ' + names[i]}
              disabled={!enabled[i]}
              onClick={() => set([...trace, i])}
            >
              {locks ? m.wait[i] >= 0 ? <Lock /> : <LockOpen /> : <Cpu />}
              {names[i]} ·{' '}
              {locks
                ? m.wait[i] >= 0
                  ? 'Waiting'
                  : m.next[i]
                : !enabled[i] && race.pc[i] < 3
                  ? 'Waiting'
                  : ['Load', 'Add', 'Store', 'Done'][race.pc[i]]}
            </button>
          ))}
        </div>
        {events.length > 0 && (
          <Figure
            frame={ribbon(
              'Execution history',
              events,
              locks ? 'A blocked worker retries after release.' : 'Shared value · ' + race.shared,
              [events.length - 1],
            )}
          />
        )}
        <div className="lm-lab-actions">
          <button disabled={!trace.length} onClick={() => set(trace.slice(0, -1))}>
            <Undo2 />
            Undo
          </button>
          <button onClick={() => set([])}>Restart</button>
        </div>
      </section>
      <p>
        {locks
          ? 'Step A, then B, then A and B again. Each wants the other’s lock. Now set Same order and repeat the first two steps. The waiter holds nothing, so the owner can finish. Releasing both locks wakes the waiter.'
          : 'Try A, B, A, B, A, B. Both load zero before either stores. Then restart with the mutex. After A loads, B cannot enter until A stores. Each button executes one indivisible step in this teaching machine.'}
      </p>
    </>
  )
}
function Address() {
  const [address, edit] = useState(19),
    [table, install] = useState(pages),
    [cache, store] = useState<number[]>([]),
    [message, say] = useState('')
  const m = resolve(address, cache, table)
  const bits = address.toString(2).padStart(6, '0')
  function access() {
    if (m.frame < 0) {
      const next = table.slice(),
        free = nums(8).find((i) => !table.includes(i))!
      next[m.page] = free
      install(next)
      say('Fault serviced · installed frame ' + free + '. Retry the instruction.')
      return
    }
    store([m.page, ...cache.filter((n) => n !== m.page)].slice(0, 2))
    say((m.hit ? 'TLB hit' : 'Walked page table') + ' · loaded byte at physical address ' + m.physical)
  }
  return (
    <>
      <Slider
        label="Virtual address"
        max={63}
        value={address}
        change={(x) => {
          edit(x)
          say('')
        }}
      />
      <section className="lm-stage">
        <h2>
          Next access · {m.frame < 0 ? 'Page fault' : m.hit ? 'TLB hit' : 'TLB miss · mapping present'}
        </h2>
        <Figure
          frame={ribbon(
            'Virtual page and offset',
            [bits.slice(0, 3), bits.slice(3)],
            'VPN ' + m.page + ' · offset ' + m.offset + ' · eight bytes per page',
          )}
        />
        <Figure
          frame={tracks(
            'Page|Frame',
            [nums(8).join(' '), table.map((f) => (f < 0 ? '·' : f)).join(' ')],
            'An empty cell denotes an absent page.',
            m.page,
          )}
        />
        <Figure
          frame={ribbon(
            'Translation',
            [
              'Page ' + m.page,
              m.frame < 0 ? 'Absent' : 'Frame ' + m.frame,
              m.physical === null ? 'Fault' : 'Byte ' + m.physical,
            ],
            m.frame < 0
              ? 'Valid region · read page into a free frame'
              : m.frame + ' × 8 + ' + m.offset + ' = ' + m.physical,
            [],
            true,
          )}
        />
        <div className="lm-lab-actions">
          <button className="primary" onClick={access}>
            {m.frame < 0 ? 'Service fault' : 'Read byte'}
          </button>
          <button
            onClick={() => {
              store([])
              say('Translations flushed.')
            }}
          >
            Flush TLB
          </button>
        </div>
        <output aria-live="polite">{message}</output>
      </section>
      <Figure
        frame={ribbon(
          'Two-entry TLB · newest first',
          nums(2).map((i) =>
            cache[i] === undefined ? 'Empty' : 'P' + cache[i] + ' → F' + table[cache[i]],
          ),
          'Least recently used entry leaves on a third distinct translation',
        )}
      />
      <p>
        Start at 19. Service the missing page, retry the load and move one byte within that page. A cached
        translation covers every offset. Flush the TLB to force a walk without removing the page from RAM.
      </p>
    </>
  )
}
function Pager() {
  const [text, edit] = useState('123412512345'),
    [count, size] = useState(3),
    [policy, choose] = useState(0),
    [step, show] = useState(0)
  const refs = Array.from(text, Number),
    history = replace(refs, count, policy),
    m = history[step - 1]
  return (
    <>
      <div className="lm-fields">
        <label>
          Page references
          <input
            type="text"
            maxLength={16}
            value={text}
            onChange={(e) => {
              edit(e.target.value.replace(/[^0-9]/g, ''))
              show(0)
            }}
          />
        </label>
        <Slider
          label="Frames"
          min={2}
          max={5}
          value={count}
          change={(n) => {
            size(n)
            show(0)
          }}
        />
      </div>
      <Switches
        items={strategies}
        index={policy}
        change={(i) => {
          choose(i)
          show(0)
        }}
      />
      {!refs.length ? (
        <p>Enter one digit per page reference to start.</p>
      ) : (
        <>
          <section className="lm-stage">
            <h2>{m ? (m.hit ? 'Hit · page ' + m.page : 'Fault · page ' + m.page) : 'Empty frames'}</h2>
            <Figure
              frame={tracks(
                'Page|' +
                  nums(count)
                    .map((i) => 'F' + i)
                    .join('|') +
                  '|Event',
                [
                  refs.join(' '),
                  ...nums(count).map((i) =>
                    history.map((h, j) => (j >= step || h.slots[i] < 0 ? '·' : h.slots[i])).join(' '),
                  ),
                  history.map((h, j) => (j >= step ? '·' : h.hit ? 'H' : 'F')).join(' '),
                ],
                (m?.faults ?? 0) +
                  (m?.faults === 1 ? ' fault · ' : ' faults · ') +
                  (step - (m?.faults ?? 0)) +
                  (step - (m?.faults ?? 0) === 1 ? ' hit' : ' hits'),
                step - 1,
              )}
            />
            <div className="lm-hint">
              {m?.victim >= 0
                ? 'Evicted ' + m.victim
                : m?.hit
                  ? 'Page already resident'
                  : m
                    ? 'Used free frame'
                    : 'Press Step to access the first page.'}
              {policy === 2 &&
                m &&
                ' · Bits ' +
                  m.bits.join(' ') +
                  ' · next hand F' +
                  m.hand +
                  (m.cleared.length ? ' · cleared frames ' + m.cleared.join(', ') : '')}
            </div>
            <Steps value={step} max={refs.length} change={show} />
            <Slider label="References processed" value={step} max={refs.length} change={show} />
          </section>
          <Figure
            frame={bars(
              strategies,
              strategies.map((_, i) => replace(refs, count, i).at(-1)!.faults),
              'Total faults on this trace · lower is better',
              '',
              refs.length,
            )}
          />
          <p>
            Each digit identifies a page. Try FIFO with three and four frames on the initial trace. LRU
            evicts the least recently used page. Clock clears reference bits on a circular scan. Optimal
            uses future knowledge to provide a lower bound.
          </p>
        </>
      )}
    </>
  )
}
function Pipe() {
  const [events, log] = useState<string[]>([]),
    [dup, toggle] = useState(1),
    [size, capacity] = useState(4)
  const m = pipeState(events, size, !!dup)
  const can = [m.sender === 'Ready', m.reader === 'Ready', m.writer, m.parent]
  return (
    <>
      <Switches
        items={['One writer', 'Parent holds duplicate']}
        index={dup}
        change={(x) => {
          toggle(x)
          log([])
        }}
      />
      <Slider
        label="Pipe capacity"
        min={1}
        max={8}
        value={size}
        change={(x) => {
          capacity(x)
          log([])
        }}
      />
      <section className="lm-stage">
        <h2>Reader · {m.reader}</h2>
        <Figure
          frame={ribbon(
            'Producer → pipe → consumer',
            nums(size).map((i) => m.queue[i] ?? '·'),
            'Writer · ' + m.sender + ' · open write ends · ' + (+m.writer + +m.parent),
            m.queue.length ? [0] : [],
          )}
        />
        <div className="lm-lab-actions">
          {['Send byte', 'Read byte', 'Close writer', 'Close duplicate'].map((op, i) => (
            <button key={i} disabled={!can[i]} onClick={() => log([...events, op])}>
              {op}
            </button>
          ))}
        </div>
        <output>Received · {m.read.slice(-20).join('') || 'Nothing yet'}</output>
        <div className="lm-lab-actions">
          <button disabled={!events.length} onClick={() => log(events.slice(0, -1))}>
            <Undo2 />
            Undo
          </button>
        </div>
      </section>
      <p>
        Fill the pipe until the writer would block. Drain one byte and watch the writer become ready. Then
        close the producer, drain the pipe and close the parent’s copy. This model sends one byte per step
        and keeps the read end open. Changing the configuration starts a new pipe.
      </p>
    </>
  )
}

function Disk() {
  const [head, start] = useState(45),
    [policy, choose] = useState(0),
    [step, go] = useState(0),
    [set, pick] = useState(0)
  const requests = [
    [90, 15, 70, 30, 12, 80],
    [10, 85, 11, 86, 12, 87],
    [50, 62, 82, 94, 51, 63],
  ][set]
  const runs = diskPolicies.map((_, i) => disk(head, requests, i)),
    m = runs[policy]
  return (
    <>
      <Switches
        items={['Mixed queue', 'Two clusters', 'High tracks']}
        index={set}
        change={(x) => {
          pick(x)
          go(0)
        }}
      />
      <Slider
        label="Starting track"
        max={99}
        value={head}
        change={(x) => {
          start(x)
          go(0)
        }}
      />
      <Switches
        items={diskPolicies}
        index={policy}
        change={(x) => {
          choose(x)
          go(0)
        }}
      />
      <section className="lm-stage">
        <h2>
          Head at {m.route[step]} · moved {m.distance[step]} tracks
        </h2>
        <svg
          viewBox="0 0 550 245"
          className="os-svg"
          role="img"
          aria-label={'Head path ' + m.route.slice(0, step + 1).join(' to ')}
        >
          {nums(11).map((i) => (
            <g key={i}>
              <path d={'M' + (25 + 50 * i) + ' 36v190'} stroke="var(--line)" strokeWidth={2} />
              <text
                x={25 + 50 * i}
                y={23}
                fontSize="16"
                textAnchor="middle"
                fontWeight="700"
                fill="var(--soft)"
              >
                {i * 10}
              </text>
            </g>
          ))}
          {requests.map((n) => (
            <circle
              key={n}
              cx={25 + n * 5}
              cy={39}
              r="6"
              fill={m.route.slice(1, step + 1).includes(n) ? '#64dda6' : '#ffbe4b'}
              stroke="#17191a"
              strokeWidth={2}
            />
          ))}
          <polyline
            fill="none"
            stroke="#639afa"
            strokeWidth={4}
            strokeLinejoin="round"
            points={m.route
              .slice(0, step + 1)
              .map((n, i) => [25 + 5 * n, 63 + 26 * i].join(','))
              .join(' ')}
          />
          {m.route.slice(0, step + 1).map((n, i) => (
            <circle
              key={i}
              cx={25 + n * 5}
              cy={63 + 26 * i}
              r={i === step ? 9 : 5}
              fill={i === step ? '#ffca58' : '#76dfa7'}
              stroke="#18191a"
              strokeWidth={2}
            />
          ))}
        </svg>
        <Figure
          frame={ribbon(
            'Queue in arrival order',
            requests.map(String),
            'Served · ' + (m.route.slice(1, step + 1).join(' → ') || 'none'),
            requests.map((n, i) => (m.route.slice(1, step + 1).includes(n) ? i : -1)),
          )}
        />
        <Steps value={step} max={requests.length} change={go} />
      </section>
      <Figure
        frame={bars(
          diskPolicies,
          runs.map((r) => r.distance.at(-1)!),
          'Total head movement · lower is shorter',
        )}
      />
      <p>
        Read the plot from top to bottom. Horizontal position is the track. Nearest chooses the closest
        request, breaking ties by arrival. LOOK continues in one direction to the last request, then
        reverses. All requests are pending at the start. This mechanical disk model ignores rotation and
        transfer time.
      </p>
    </>
  )
}

function Journal() {
  const [mode, choose] = useState(1),
    [point, go] = useState(0),
    [down, power] = useState(false)
  const steps = mode ? stages : ['Start', 'Inode', 'Bitmap'],
    m = crash(point, !!mode)
  function move(n: number) {
    power(false)
    go(n)
  }
  return (
    <>
      <Switches
        items={['Direct writes', 'Redo journal']}
        index={mode}
        change={(n) => {
          choose(n)
          move(0)
        }}
      />
      <section className="lm-stage">
        <h2>
          {down
            ? m.consistent
              ? 'Recovered · consistent'
              : 'Conflict · reachable but free'
            : 'Durable stage · ' + steps[point]}
        </h2>
        <Figure frame={ribbon('Cut power after this stage', steps, 'Log · ' + m.log, [point], true)} />
        <Figure
          frame={tracks(
            'Record|On disk' + (down ? '|Restart' : ''),
            [
              'Inode Bitmap',
              ...[m.before, ...(down ? [m.after] : [])].map(
                ([a, b]) => (a ? 'Points' : 'Empty') + ' ' + (b ? 'Used' : 'Free'),
              ),
            ],
            down
              ? m.replay
                ? 'Replay both committed images'
                : mode
                  ? 'No replay needed'
                  : 'No log to repair the pair'
              : 'One inode pointer and one allocation bit must agree.',
          )}
        />
        <div className="lm-hint">
          {down
            ? m.consistent
              ? m.after[0]
                ? 'The allocation survives. Both records agree.'
                : 'The old state survives. Neither record claims the block.'
              : 'The file points to a block that another allocation could reuse.'
            : mode
              ? [
                  'The block starts free.',
                  'The log holds both after-images.',
                  'The complete redo record is durable.',
                  'Only the inode has reached home.',
                  'Both home writes are durable.',
                  'The log can now be reused.',
                ][point]
              : [
                  'The block starts free.',
                  'The inode now references a free block.',
                  'The bitmap catches up.',
                ][point]}
        </div>
        {!down && <Steps value={point} max={steps.length - 1} change={move} />}
        <div className="lm-lab-actions">
          <button className="primary" onClick={() => power(!down)}>
            <HardDrive />
            {down ? 'Return to timeline' : 'Cut power and recover'}
          </button>
        </div>
      </section>
      <p>
        Try crashing after Inode in both modes. Direct writes expose a partial update. A committed redo
        log can restore both records even if only one has reached its home location. The example assumes
        atomic durable steps, ordered writes and no conflicting transactions. It models metadata
        consistency only.
      </p>
    </>
  )
}
const experiments = [Scheduler, Workers, () => <Workers locks />, Address, Pager, Pipe, Disk, Journal]
export default function OperatingLabs({ index }: { index: number }) {
  const [, title, description] = osLabs[index]
  const Experiment = experiments[index]
  const [revision, reset] = useState(0)
  const next = osLabs[(index + 1) % osLabs.length]
  return (
    <section className="page lm-lab os-panel">
      <div className="lm-lab-nav">
        <button onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <button onClick={() => reset((n) => n + 1)}>
          <RotateCcw />
          Reset lab
        </button>
      </div>
      <h1>{title}</h1>
      <p>{description}</p>
      <Experiment key={revision} />
      <a className="lm-link" href={'#labs/' + next[0]}>
        Next lab · {next[1]}
        <ArrowRight />
      </a>
      <a className="lm-link" href="#operating-systems">
        Back to Operating Systems
      </a>
    </section>
  )
}
