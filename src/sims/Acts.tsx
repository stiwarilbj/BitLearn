import { useState } from 'react'
import { Flame, Hand, Play, Trash2 } from 'lucide-react'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  useClock,
} from './kit'
import {
  burners,
  curves,
  eased,
  find,
  groupsOf,
  knobs,
  presses,
  reach,
  slips,
  speeds,
  waiting,
  wrongBurner,
  type Answer,
  type Guard,
  type Hold,
  type Knobs,
  type Order,
  type Push,
} from './acts'
import type { Sims } from './model'
import './ux.css'

export function AimSim({ set }: { set: Sims['aim'] }) {
  const [size, grow] = useState(set.size ?? 20),
    [far, move] = useState(set.far ?? 240),
    [gap, spread] = useState(set.gap ?? 6),
    [hold, take] = useState<Hold>(set.hold ?? 'thumb'),
    [mine, log] = useState<number[]>([]),
    [side, turn] = useState<'' | 'left' | 'right'>(''),
    [since, mark] = useState(0)
  const dots = presses(size, gap, hold),
    missed = dots.filter((d) => !d.hit).length,
    wrong = dots.filter((d) => d.wrong).length,
    ms = Math.round(reach(far, size, hold))
  const x = 60 + far,
    y = 84
  // The reader's own try: back and forth between two targets, with a real clock
  const own = (at: 'left' | 'right') => {
    const now = performance.now()
    if (side && side !== at) return
    if (side) log([...mine, now - since].slice(-8))
    mark(now)
    turn(at === 'left' ? 'right' : 'left')
  }
  const mean = mine.length ? mine.reduce((a, b) => a + b, 0) / mine.length : 0
  return (
    <>
      <Goal now={{ ms, missed, wrong, size, far, gap }} />
      <Stage
        h={168}
        live
        label={`A target of ${size} pixels, ${far} pixels away. Of 40 presses, ${missed} miss it.`}
      >
        <path className="ux-way" d={`M60 ${y}H${x}`} />
        <Hit label="Left target" run={() => own('left')} on={side === 'left'}>
          <rect
            className={'ux-target ghost' + (side === 'left' ? ' next' : '')}
            x={60 - size / 2}
            y={y - size / 2}
            width={size}
            height={size}
            rx={Math.min(9, size / 4)}
          />
        </Hit>
        {[-1, 1].map((k) => (
          <rect
            key={k}
            className="ux-neighbor"
            x={x + k * (size + gap) - size / 2}
            y={y - size / 2}
            width={size}
            height={size}
            rx={Math.min(9, size / 4)}
          />
        ))}
        <Hit label="Right target" run={() => own('right')} on={side === 'right'}>
          <rect
            className={'ux-target' + (side === 'right' ? ' next' : '')}
            x={x - size / 2}
            y={y - size / 2}
            width={size}
            height={size}
            rx={Math.min(9, size / 4)}
          />
        </Hit>
        <g className="ux-taps">
          {dots.map((d, i) => (
            <circle
              key={i}
              cx={x + d.x}
              cy={y + d.y}
              r="2.6"
              fill={d.hit ? '#15171b' : d.wrong ? '#d2452e' : '#8a5cf5'}
            />
          ))}
        </g>
        <text x="60" y="160" textAnchor="middle" className="small">
          start
        </text>
        <text x={Math.min(x, 330)} y="160" textAnchor="middle" className="small">
          {plural(missed, 'miss', 'misses')} of 40
        </text>
      </Stage>
      <Say>
        One press takes about <b>{ms} ms</b>. {plural(missed, 'press', 'presses')} of 40{' '}
        {missed === 1 ? 'misses' : 'miss'}
        {wrong ? `, and ${wrong} of them hit the neighbor` : ''}.
      </Say>
      <Slide
        label="Target size"
        value={size}
        min={12}
        max={72}
        step={2}
        show={size + ' px'}
        set={grow}
      />
      <Options
        set={set}
        items={[
          [
            'far',
            <Slide
              label="Distance"
              value={far}
              min={60}
              max={270}
              step={10}
              show={far + ' px'}
              set={move}
            />,
          ],
          [
            'gap',
            <Slide label="Space to the neighbor" value={gap} max={40} show={gap + ' px'} set={spread} />,
          ],
          [
            'hold',
            <Pick
              label="Pressed with"
              options={[
                ['mouse', 'A mouse'],
                ['thumb', 'A thumb'],
                ['bus', 'A thumb on the bus'],
              ]}
              value={hold}
              set={take}
            />,
          ],
        ]}
      />
      <p className="ux-own-try">
        <Hand size={18} />
        <span>
          {mine.length < 3 ? (
            <>Your turn: press the two targets back and forth, as fast as you can.</>
          ) : (
            <>
              Your last {mine.length} presses took <b>{Math.round(mean)} ms</b> each. Change the size and
              go again.
            </>
          )}
        </span>
      </p>
    </>
  )
}

export function StoveSim({ set }: { set: Sims['stove'] }) {
  const [layout, place] = useState<Knobs>(set.layout ?? 'row'),
    [wires, wire] = useState(set.wires ?? [2, 0, 1, 3]),
    [labels, write] = useState(set.labels ?? false),
    [hot, turn] = useState(-1),
    [picked, pick] = useState(-1)
  const wrong = wrongBurner(layout, wires, labels)
  const press = (k: number) => {
    turn(k === hot ? -1 : k)
    pick(k)
  }
  const swap = () => {
    const other = (picked + 1) % 4
    wire(wires.map((w, i) => (i === picked ? wires[other] : i === other ? wires[picked] : w)))
    turn(-1)
  }
  const spot = ([x, y]: number[]) => [105 + x * 190, 196 + (layout === 'row' ? 0.5 : y) * 54]
  return (
    <>
      <Goal now={{ wrong, labels: +labels, hot: hot < 0 ? 0 : 1 }} />
      <Stage
        h={272}
        live
        label={`A stove with four burners and four knobs. ${wrong} of 100 cooks turn the wrong knob.`}
      >
        <rect x="40" y="6" width="320" height="260" rx="16" className="ux-stove" />
        {burners.map(([x, y], i) => {
          const on = hot >= 0 && wires[hot] === i
          return (
            <g key={i} transform={`translate(${130 + x * 140} ${50 + y * 74})`}>
              <circle r="32" className={'ux-burner' + (on ? ' on' : '')} />
              <circle r="20" className={'ux-burner' + (on ? ' on' : '')} />
              <circle r="8" className={'ux-burner' + (on ? ' on' : '')} />
              {labels && <text className="ux-tag" y="6" textAnchor="middle" children={'ABCD'[i]} />}
            </g>
          )
        })}
        {knobs[layout].map((p, k) => {
          const [x, y] = spot(p)
          return (
            <Hit
              key={k}
              label={'Knob ' + (k + 1)}
              on={hot === k}
              run={() => press(k)}
              at={`translate(${x} ${y})`}
            >
              <circle r="17" className={'ux-knob' + (hot === k ? ' on' : '')} />
              <path d={hot === k ? 'M0 0L11 -9' : 'M0 0V-14'} className="ux-pointer" />
              {labels && <text x="25" y="5" className="ux-tag dark" children={'ABCD'[wires[k]]} />}
            </Hit>
          )
        })}
      </Stage>
      <Say>
        {picked < 0 ? (
          <>Turn a knob and see which burner gets hot. </>
        ) : hot >= 0 ? (
          <>
            <Flame size={16} /> Knob {hot + 1} heats the{' '}
            {['back left', 'back right', 'front left', 'front right'][wires[hot]]} burner.{' '}
          </>
        ) : (
          <>Everything is off. </>
        )}
        <b>{wrong} of 100</b> cooks reach for the wrong knob.
      </Say>
      <Pick
        label="Knobs"
        options={[
          ['row', 'In a row'],
          ['bent', 'On a curve'],
          ['square', 'Like the burners'],
        ]}
        value={layout}
        set={(v) => {
          place(v)
          turn(-1)
        }}
      />
      <Row>
        <Do run={swap} off={picked < 0}>
          Swap the wires of knob {picked < 0 ? '…' : picked + 1} and{' '}
          {picked < 0 ? '…' : ((picked + 1) % 4) + 1}
        </Do>
        <Toggle on={labels} set={write}>
          Letters
        </Toggle>
      </Row>
    </>
  )
}

const entries =
  'Account,Archive,Backup,Billing,Calendar,Contacts,Downloads,Drafts,Export,Filters,Folders,Fonts,Groups,Help,History,Import,Keyboard,Labels,Language,Layout,Mail,Media,Members,Network,Notes,Orders,Payment,Plugins,Print,Privacy,Profile,Reports,Search,Security,Sharing,Sounds,Storage,Tags,Tasks,Theme'.split(
    ',',
  )
const mixed = entries.map((_, i) => (i * 17 + 5) % 40)
export function MenuSim({ set }: { set: Sims['menu'] }) {
  const [n, count] = useState(set.n ?? 24),
    [order, sort] = useState<Order>(set.order ?? 'mixed'),
    [step, go] = useState(-1)
  const seconds = find(n, order),
    groups = groupsOf(n)
  const picked = mixed.slice(0, n).map((i) => entries[i])
  const want = picked[Math.floor(n * 0.6)]
  const list =
    order === 'mixed'
      ? picked
      : order === 'often'
        ? [want, ...picked.filter((e) => e !== want).sort()]
        : [...picked].sort()
  const at = list.indexOf(want)
  // The places the eye visits, one after the other
  const visits: number[] = []
  if (order === 'mixed') for (let i = 0; i <= at; i++) visits.push(i)
  else if (order === 'often') visits.push(0)
  else {
    let low = 0,
      high = n - 1
    while (low <= high) {
      const mid = Math.floor((low + high) / 2)
      visits.push(mid)
      if (mid === at) break
      if (mid < at) low = mid + 1
      else high = mid - 1
    }
  }
  const [on, turn] = useClock(() => {
    if (step >= visits.length - 1) return false
    go(step + 1)
  }, 130)
  const change = (f: () => void) => {
    f()
    go(-1)
    turn(false)
  }
  const rows = Math.ceil(n / 4)
  return (
    <>
      <Goal now={{ n, tenths: Math.round(10 * seconds), looks: visits.length, groups }} />
      <Stage
        h={Math.max(3, rows) * 25 + 22}
        label={`A menu with ${n} entries. Finding ${want} takes ${seconds.toFixed(1)} seconds.`}
      >
        {list.map((name, i) => {
          const x = 6 + Math.floor(i / rows) * 98,
            y = 6 + (i % rows) * 25,
            now = visits.indexOf(i)
          const block = order === 'groups' ? Math.floor((i * groups) / n) : -1
          return (
            <g key={name} transform={`translate(${x} ${y})`}>
              <rect
                width="93"
                height="21"
                rx="5"
                className={
                  'ux-entry' +
                  (now >= 0 && now <= step ? ' seen' : '') +
                  (now === step && step >= 0 ? ' now' : '') +
                  (i === at && step >= visits.length - 1 ? ' found' : '')
                }
                style={
                  block >= 0
                    ? {
                        stroke: ['#3f7de8', '#e0702f', '#12a66a', '#a35be0', '#d9a514', '#e0528b'][
                          block % 6
                        ],
                        strokeWidth: 2,
                      }
                    : undefined
                }
              />
              <text className="small" x="8" y="15" children={name} />
            </g>
          )
        })}
      </Stage>
      <Row>
        <Do
          main
          off={on}
          run={() => {
            go(0)
            turn(true)
          }}
        >
          <Play />
          Look for “{want}”
        </Do>
      </Row>
      <Say>
        Finding one entry takes about <b>{seconds.toFixed(1)} seconds</b>.{' '}
        {order === 'mixed'
          ? 'There’s no order to rely on, so all you can do is read.'
          : order === 'abc'
            ? 'You can jump to the middle, as long as you know the exact word.'
            : order === 'groups'
              ? `First you choose one of ${groups} groups, then you read a short list.`
              : 'Four of five times, people want what’s at the top.'}
      </Say>
      <Slide label="Entries" value={n} min={4} max={40} set={(v) => change(() => count(v))} />
      <Pick
        label="Order"
        options={[
          ['mixed', 'As they came'],
          ['abc', 'A to Z'],
          ['groups', 'In groups'],
          ['often', 'Most used first'],
        ]}
        value={order}
        set={(v) => change(() => sort(v))}
      />
    </>
  )
}

const answers: [Answer, string][] = [
  ['none', 'Nothing'],
  ['press', 'Button turns gray'],
  ['spin', 'Spinner'],
  ['bones', 'Gray outlines'],
  ['bar', 'Bar with steps'],
  ['now', 'Show it as done'],
]
export function WaitSim({ set }: { set: Sims['wait'] }) {
  const [tenths, slow] = useState(Math.round((set.seconds ?? 5) * 10)),
    [answer, show] = useState<Answer>(set.answer ?? 'none'),
    [time, run] = useState(-1)
  const seconds = tenths / 10,
    { again, left } = waiting(seconds, answer)
  // Long waits are shown faster, so that nobody has to sit through them.
  const pace = Math.max(1, seconds / 4)
  const [on, turn] = useClock(() => {
    const next = Math.min(seconds, time + 0.1 * pace)
    run(next)
    if (next >= seconds) return false
  }, 100)
  const busy = time >= 0 && time < seconds,
    done = time >= seconds || (answer === 'now' && time >= 0)
  return (
    <>
      <Goal
        now={{
          left,
          again,
          seconds,
          answer: answers.findIndex((a) => a[0] === answer),
          stay: 100 - left,
        }}
      />
      <Stage
        h={176}
        label={`After a press on Pay, the screen shows: ${answers.find((a) => a[0] === answer)![1]}`}
      >
        <rect x="100" y="4" width="200" height="168" rx="16" className="ux-paper" />
        {done ? (
          <g>
            <circle cx="200" cy="66" r="25" fill="#7fe5b4" stroke="#15171b" strokeWidth="2.5" />
            <path d="M188 67L197 76L213 57" fill="none" stroke="#15171b" strokeWidth="3.5" />
            <text className="ux-own" x="200" y="116" textAnchor="middle">
              {answer === 'now' && busy ? 'Paid. Sending it now.' : 'Paid. Thank you!'}
            </text>
          </g>
        ) : busy && answer === 'bones' ? (
          [30, 52, 74, 96, 118].map((y, i) => (
            <rect
              key={y}
              className="ux-bone"
              x="120"
              y={y}
              width={i % 2 ? 100 : 158}
              height="13"
              rx="6"
            />
          ))
        ) : (
          <g>
            <text className="ux-own" x="200" y="42" textAnchor="middle">
              2 tickets, $24.00
            </text>
            <rect
              x="130"
              y="62"
              width="140"
              height="34"
              rx="8"
              fill={busy && answer !== 'none' ? '#9aa2b0' : '#2457d6'}
            />
            <text className="ux-own white" x="200" y="84" textAnchor="middle">
              {busy && answer !== 'none' ? 'Paying…' : 'Pay'}
            </text>
            {busy && answer === 'spin' && (
              <circle
                className="ux-spin"
                cx="200"
                cy="126"
                r="13"
                pathLength="100"
                style={{ transform: `rotate(${time * 260}deg)` }}
              />
            )}
            {busy && answer === 'bar' && (
              <g>
                <rect x="130" y="116" width="140" height="8" rx="4" fill="#dfe4ec" />
                <rect x="130" y="116" width={(140 * time) / seconds} height="8" rx="4" fill="#2457d6" />
                <text className="ux-own soft" x="200" y="146" textAnchor="middle">
                  {time < seconds / 2 ? 'Asking your bank' : 'Printing the tickets'}
                </text>
              </g>
            )}
          </g>
        )}
        {time >= 0 && (
          <text x="344" y="92" textAnchor="middle" children={Math.max(0, time).toFixed(1) + ' s'} />
        )}
      </Stage>
      <Row>
        <Do
          main
          off={on}
          run={() => {
            run(0)
            turn(true)
          }}
        >
          <Play />
          Press “Pay”
        </Do>
      </Row>
      <div className="ux-hundred" role="img" aria-label={`${again} press again, ${left} leave`}>
        {range(100).map((i) => (
          <i key={i} className={i < left ? 'gone' : i < left + again ? 'twice' : ''} />
        ))}
      </div>
      <Say>
        Of 100 people, <b>{left} give up</b> and <b>{Math.min(again, 100 - left)} press again</b>.{' '}
        {seconds <= 0.1
          ? 'It feels as if they did it with their own hands.'
          : seconds <= 1
            ? 'They notice the wait, but don’t lose their train of thought.'
            : seconds < 10
              ? 'They’re waiting now, and want to see that something’s going on.'
              : 'After ten seconds, their mind is somewhere else.'}
      </Say>
      <Slide
        label="The answer takes"
        value={tenths}
        min={1}
        max={150}
        show={seconds.toFixed(1) + ' s'}
        set={(v) => {
          slow(v)
          run(-1)
          turn(false)
        }}
      />
      <Pick
        label="Meanwhile"
        options={answers}
        value={answer}
        set={(v) => {
          show(v)
          run(-1)
          turn(false)
        }}
      />
    </>
  )
}

const pushes: [Push, string][] = [
  ['even', 'Even'],
  ['in', 'Slow start'],
  ['out', 'Slow end'],
  ['both', 'Slow at both ends'],
  ['spring', 'A little too far'],
]
export function EaseSim({ set }: { set: Sims['ease'] }) {
  const [push, pick] = useState<Push>(set.push ?? 'even'),
    [ms, last] = useState(set.ms ?? 900),
    [calm, rest] = useState(set.calm ?? false),
    [time, run] = useState(-1)
  const c = curves[push],
    s = speeds(c)
  const [on, turn] = useClock(() => {
    const next = Math.min(ms, time + 20)
    run(next)
    if (next >= ms) return false
  }, 20)
  const part = time < 0 ? 0 : time / ms,
    at = eased(c, part)
  const again = (f: () => void) => {
    f()
    run(-1)
    turn(false)
  }
  return (
    <>
      <Goal now={{ ms, starts: s.starts, lands: s.lands, over: s.over, calm: +calm }} />
      <Stage
        w={420}
        h={190}
        label={`A card slides in from the right in ${ms} milliseconds. The curve shows where it is at each moment.`}
      >
        <path className="ux-axis" d="M24 16V164H172" />
        <path
          className="ux-curve"
          d={
            'M' +
            range(41)
              .map((i) => `${24 + i * 3.7} ${(164 - 128 * eased(c, i / 40)).toFixed(1)}`)
              .join('L')
          }
        />
        <circle cx={24 + part * 148} cy={164 - 128 * at} r="6.5" fill="#d6336c" />
        <text className="small" x="98" y="182" textAnchor="middle">
          time
        </text>
        <text className="small" x="14" y="92" textAnchor="middle" transform="rotate(-90 14 92)">
          way
        </text>
        <rect x="212" y="10" width="200" height="160" rx="14" className="ux-paper" />
        <svg x="212" y="10" width="200" height="160">
          <rect x="14" y="16" width="110" height="10" rx="5" fill="#cfd6e2" />
          <rect x="14" y="34" width="70" height="10" rx="5" fill="#cfd6e2" />
          {!calm &&
            range(8).map((i) => (
              <rect
                key={i}
                className="ux-trace"
                x={200 - 172 * eased(c, i / 8)}
                y="60"
                width="158"
                height="84"
                rx="10"
              />
            ))}
          <g
            transform={`translate(${calm ? 28 : 200 - 172 * (time < 0 ? 1 : at)} 60)`}
            opacity={calm && time >= 0 ? part : 1}
          >
            <rect width="158" height="84" rx="10" fill="#9fc3ff" stroke="#15171b" strokeWidth="2" />
            <text className="ux-own" x="14" y="32">
              In your cart
            </text>
            <text className="ux-own" x="14" y="56">
              1 rain jacket
            </text>
          </g>
        </svg>
      </Stage>
      <Row>
        <Do
          main
          off={on}
          run={() => {
            run(0)
            turn(true)
          }}
        >
          <Play />
          Add to cart
        </Do>
        <Toggle on={calm} set={(v) => again(() => rest(v))}>
          Less motion
        </Toggle>
      </Row>
      <Slide
        label="Duration"
        value={ms}
        min={60}
        max={1200}
        step={20}
        show={ms + ' ms'}
        set={(v) => again(() => last(v))}
      />
      <Pick label="Speed" options={pushes} value={push} set={(v) => again(() => pick(v))} />
      <Say>
        {calm
          ? 'The card fades in and nothing flies. Some people get dizzy from big movements and ask their device for this.'
          : ms < 100
            ? 'Too quick to follow. It might as well jump.'
            : ms > 500
              ? 'Nice the first time. The tenth time, you’re waiting for it.'
              : s.lands < 20
                ? 'It answers at once and settles gently. That’s how things in the real world stop.'
                : s.lands > 300
                  ? 'It dawdles, then slams into place.'
                  : 'It works, though it stops as if it hit a wall.'}
      </Say>
      <code className="ux-css">
        transition: {calm ? 'opacity' : 'transform'} {ms}ms cubic-bezier({c.join(', ')});
      </code>
    </>
  )
}

const guards: [Guard, string][] = [
  ['none', 'Nothing'],
  ['ask', '“Are you sure?”'],
  ['undo', 'Undo for 10 seconds'],
  ['bin', 'Trash for 30 days'],
]
export function OopsSim({ set }: { set: Sims['oops'] }) {
  const [guard, pick] = useState<Guard>(set.guard ?? 'none'),
    [each, more] = useState(set.each ?? 20),
    [day, go] = useState(0)
  const days = 100,
    all = slips(guard, each, days),
    now = slips(guard, each, day)
  const [on, turn] = useClock(() => {
    if (day >= days) return false
    go(Math.min(days, day + 4))
  }, 90)
  const again = (f: () => void) => {
    f()
    go(0)
    turn(false)
  }
  return (
    <>
      <Goal now={{ day, lost: day < days ? 999 : all.lost, clicks: all.clicks, each }} />
      <Stage h={170} label={`After ${day} days, ${now.lost} letters are lost for good.`}>
        <path className="ux-axis" d="M40 12V132H390" />
        <text className="small" x="215" y="156" textAnchor="middle">
          100 days
        </text>
        {guard === 'ask' ? (
          <>
            <path
              className="ux-curve warm"
              d={
                'M' +
                all.reads
                  .slice(0, Math.max(1, day))
                  .map((r, i) => `${40 + i * 3.5} ${132 - r * 112}`)
                  .join('L')
              }
            />
            <text className="small" x="384" y="26" textAnchor="end">
              share of people who still read the question
            </text>
          </>
        ) : (
          <>
            {range(now.all).map((i) => (
              <g key={i} transform={`translate(${52 + (i % 20) * 17} ${28 + Math.floor(i / 20) * 26})`}>
                <rect
                  width="13"
                  height="10"
                  y="-5"
                  rx="1.5"
                  className={i < now.lost ? 'ux-letter lost' : 'ux-letter'}
                />
              </g>
            ))}
          </>
        )}
      </Stage>
      <Row>
        <Do main off={on || day >= days} run={() => turn(true)}>
          <Trash2 />
          Let 100 days pass
        </Do>
        <Reset run={() => again(() => {})} off={!day} />
      </Row>
      <Pick label="Protection" options={guards} value={guard} set={(v) => again(() => pick(v))} />
      <Say>
        {day < days ? (
          <>
            This person deletes {each} letters a day and slips with 3 of 100. Let the days pass and see
            what’s gone.
          </>
        ) : (
          <>
            <b>
              {all.lost} of {all.all}
            </b>{' '}
            wrongly deleted letters are gone for good, for {all.clicks.toLocaleString('en-US')} extra
            clicks.{' '}
            {guard === 'ask'
              ? 'After a week, the hand presses “Yes” before the eyes have read it.'
              : guard === 'undo'
                ? 'Nobody was asked anything. Those who slipped took it back.'
                : guard === 'bin'
                  ? 'Hardly anything gets lost. You just have to know where the trash is.'
                  : 'Every slip is final.'}
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Slips so far', now.all],
          ['Lost for good', now.lost],
          ['Extra clicks', now.clicks],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            'each',
            <Row>
              <Count
                label="Letters a day"
                value={each}
                min={5}
                max={30}
                set={(v) => again(() => more(v))}
              />
            </Row>,
          ],
        ]}
      />
    </>
  )
}
