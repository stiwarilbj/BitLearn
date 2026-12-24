import { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Box,
  CircleHelp,
  DoorOpen,
  Eye,
  EyeOff,
  MousePointer2,
  Package,
  Play,
  StepForward,
  UserRound,
  Wrench,
  Zap,
} from 'lucide-react'
import {
  act,
  arriveAt,
  base,
  check,
  door,
  floor,
  isAnswer,
  jobs,
  layout,
  opening,
  projects,
  repeats,
  robot,
  ruleNames,
  script,
  size,
  think,
  toolNames,
  turn as loopTurn,
  use as press,
  type Robot,
  type Run,
  type Rule,
  type Tool,
  type World,
} from './agent.ts'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  Transport,
  plural,
  range,
  useClock,
} from './kit'
import type { Sims } from './model'
import './agents.css'

const cell = 46
const written = script()
export function RobotSim({ set }: { set: Sims['robot'] }) {
  const [rules, order] = useState(() => (set.rules ?? 'charge deliver fetch').split(' ') as Rule[]),
    [low, lower] = useState(set.low ?? 7),
    [fixed, fix] = useState(!!set.fixed)
  const start = (walls?: number[], asRoute = fixed): Robot => ({
    ...robot(),
    ...(walls && { walls }),
    route: asRoute ? written : undefined,
  })
  const [r, go] = useState<Robot>(() => start(undefined, !!set.fixed))
  const step = () => go((o) => act(o, rules, low))
  const [on, turn] = useClock(() => {
    if (r.ended) return false
    step()
  }, 220)
  const again = (walls = r.walls, asRoute = fixed) => {
    turn(false)
    go(start(walls, asRoute))
  }
  const swap = (i: number, by: number) => {
    const next = [...rules]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    order(next)
    again()
  }
  const at = (i: number) => [
    (i % floor.wide) * cell + 6 + cell / 2,
    Math.floor(i / floor.wide) * cell + 6 + cell / 2,
  ]
  const [x, y] = at(r.at)
  const said = {
    done: `All ${r.delivered} parcels delivered in ${r.steps} steps.`,
    stranded: 'The battery is empty. The robot is stuck between two shelves.',
    stuck: fixed
      ? 'The route was written for another floor. The robot can’t tell, so it keeps bumping into the box.'
      : 'There’s no way through.',
    idle: 'No rule applies, so nothing happens.',
    circles: 'It turns back so early that it never gets anywhere.',
  }
  return (
    <>
      <Goal
        now={{
          delivered: r.delivered,
          steps: r.steps,
          stranded: +(r.ended === 'stranded'),
          bumps: r.bumps,
          boxes: r.walls.length - robot().walls.length,
          inway: r.walls.filter((w) => written.includes(w)).length,
          done: +(r.ended === 'done'),
        }}
      />
      <Stage
        w={floor.wide * cell + 12}
        h={floor.high * cell + 12}
        columns={floor.wide}
        live
        label="A warehouse floor seen from above. Choose a free square to put a box there"
      >
        {range(floor.wide * floor.high).map((i) => {
          const [cx, cy] = at(i),
            wall = r.walls.includes(i),
            fixedSpot = i === base || i === door || i === r.at || r.parcels.includes(i)
          return (
            <Hit
              key={i}
              cell={i}
              off={fixedSpot}
              label={wall ? 'Take the box away' : 'Put a box here'}
              run={() =>
                go((o) => ({
                  ...o,
                  ended: undefined,
                  walls: wall ? o.walls.filter((w) => w !== i) : [...o.walls, i],
                }))
              }
            >
              <rect
                x={cx - cell / 2 + 2}
                y={cy - cell / 2 + 2}
                width={cell - 4}
                height={cell - 4}
                rx={8}
                className={'ag-floor' + (wall ? ' wall' : '')}
              />
              {wall && <Box x={cx - 11} y={cy - 11} width={22} height={22} color="#fff" />}
              {i === base && <Zap x={cx - 13} y={cy - 13} width={26} height={26} color="#d99a00" />}
              {i === door && <DoorOpen x={cx - 14} y={cy - 14} width={28} height={28} color="#2f80ed" />}
              {r.parcels.includes(i) && (
                <Package x={cx - 14} y={cy - 14} width={28} height={28} fill="#ffcf4a" color="#15171b" />
              )}
            </Hit>
          )
        })}
        {r.route && (
          <polyline
            className="ag-route"
            points={[r.at, ...r.route].map((i) => at(i).join(',')).join(' ')}
          />
        )}
        <g className="sim-glide" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <circle r={18} fill={r.ended === 'stranded' ? '#b9bdc7' : '#7fe5b4'} className="sim-dot" />
          <Bot x={-12} y={-12} width={24} height={24} color="#15171b" />
          {r.carry && <Package x={4} y={-24} width={20} height={20} fill="#ffcf4a" color="#15171b" />}
        </g>
      </Stage>
      <div className="ag-battery" role="img" aria-label={`Battery: ${r.battery} of ${floor.full}`}>
        <Zap />
        <i
          style={{ width: `${(100 * r.battery) / floor.full}%` }}
          className={r.battery <= low ? 'low' : ''}
        />
      </div>
      <Transport
        on={on}
        turn={turn}
        step={step}
        reset={() => again()}
        done={!!r.ended}
        fresh={!r.steps}
        play="Let it work"
      />
      {!fixed && (
        <ol className="ag-rules" aria-label="Rules, from first to last">
          {rules.map((k, i) => (
            <li key={k} className={r.fired === k && !r.ended ? 'on' : ''}>
              <span>
                <b>{ruleNames[k][0]}</b> {ruleNames[k][1]}
              </span>
              <button
                aria-label={'Move up: ' + ruleNames[k][1]}
                disabled={!i}
                onClick={() => swap(i, -1)}
              >
                <ArrowUp />
              </button>
              <button
                aria-label={'Move down: ' + ruleNames[k][1]}
                disabled={i === rules.length - 1}
                onClick={() => swap(i, 1)}
              >
                <ArrowDown />
              </button>
            </li>
          ))}
        </ol>
      )}
      <Options
        set={set}
        items={[
          [
            'low',
            !fixed && (
              <Slide
                key="low"
                label="Battery counts as low at"
                min={1}
                max={15}
                value={low}
                set={(n) => {
                  lower(n)
                  again()
                }}
              />
            ),
          ],
          [
            'fixed',
            <Pick
              key="fixed"
              label="How it finds its way"
              options={[
                ['look', 'Looks at every step'],
                ['route', 'Follows a written route'],
              ]}
              value={fixed ? 'route' : 'look'}
              set={(v) => {
                fix(v === 'route')
                again(r.walls, v === 'route')
              }}
            />,
          ],
        ]}
      />
      <Say>
        {r.ended
          ? said[r.ended]
          : r.fired
            ? `${ruleNames[r.fired][0]}, so it will ${ruleNames[r.fired][1]}.`
            : 'The first rule that’s true decides about the next step.'}
      </Say>
    </>
  )
}

const faces = { user: UserRound, call: Wrench, result: Box, model: Bot }
const speakers = {
  user: 'Customer',
  call: 'The model asks for',
  result: 'The tool says',
  model: 'Agent',
}
export function LoopSim({ set }: { set: Sims['loop'] }) {
  const [tools, allow] = useState(() => (set.tools ?? 'find_order live_scan').split(' ') as Tool[]),
    [limit, cap] = useState(set.limit ?? 6),
    [w, change] = useState<World>({ hits: set.hits ?? 1, scan: set.scan ?? 'delivered' }),
    [r, go] = useState<Run>(opening)
  const step = () => go((o) => loopTurn(o, tools, limit, w))
  const [on, turn] = useClock(() => {
    if (r.ended) return false
    step()
  }, 800)
  const again = () => {
    turn(false)
    go(opening)
  }
  const visible = r.notes.filter((n) => !n.hidden)
  const kinds = Object.keys(toolNames) as Tool[]
  return (
    <>
      <Goal
        now={{
          steps: r.steps,
          sent: r.sent,
          proof: +(r.ended === 'proof'),
          person: +(r.ended === 'person'),
          unsure: +(r.ended === 'unsure'),
          limit: +(r.ended === 'limit'),
          repeats: repeats(r),
          tools: tools.length,
          asked: +r.notes.some((n) => n.tool === 'ask_customer'),
        }}
      />
      <div className="ag-kit" role="group" aria-label="Tools">
        {kinds.map((t) => (
          <Toggle
            key={t}
            on={tools.includes(t)}
            set={(yes) => {
              allow(
                yes ? kinds.filter((k) => k === t || tools.includes(k)) : tools.filter((k) => k !== t),
              )
              again()
            }}
          >
            <code>{t}</code>
          </Toggle>
        ))}
      </div>
      <ol className="ag-thread" aria-label="Messages">
        {r.notes.map((n, i) => {
          const Face = faces[n.by]
          return (
            <li key={i} className={n.by + (n.hidden ? ' hidden' : '')}>
              <i>
                <Face />
              </i>
              <div>
                <small>{speakers[n.by]}</small>
                {n.by === 'call' || n.by === 'result' ? <code>{n.text}</code> : <span>{n.text}</span>}
              </div>
              {n.by === 'result' && (
                <button
                  aria-label={(n.hidden ? 'Show result ' : 'Hide result ') + (i + 1)}
                  title={n.hidden ? 'Put it back' : 'Make the model forget it'}
                  onClick={() =>
                    go({
                      ...r,
                      ended: undefined,
                      notes: r.notes
                        .slice(0, r.ended ? -1 : undefined)
                        .map((x, k) => (k === i ? { ...x, hidden: !x.hidden } : x)),
                    })
                  }
                >
                  {n.hidden ? <EyeOff /> : <Eye />}
                </button>
              )}
            </li>
          )
        })}
      </ol>
      <Transport
        on={on}
        turn={turn}
        step={step}
        reset={again}
        done={!!r.ended}
        fresh={!r.steps}
        play="Run the loop"
      />
      <Stats
        items={[
          ['Steps', `${r.steps} of ${limit}`],
          [
            'The model sees',
            plural(
              visible.reduce((s, n) => s + size(n), 0),
              'token',
            ),
          ],
          ['Sent so far', plural(r.sent, 'token')],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            'hits',
            <Pick
              key="hits"
              label="Orders under this name"
              options={[
                [1, 'One'],
                [2, 'Two'],
              ]}
              value={w.hits}
              set={(hits) => {
                change({ ...w, hits })
                again()
              }}
            />,
          ],
          [
            'scan',
            <Pick
              key="scan"
              label="The scanner answers"
              options={[
                ['delivered', 'Delivered'],
                ['in a van', 'In a van'],
                ['error', 'Not at all'],
              ]}
              value={w.scan}
              set={(scan) => {
                change({ ...w, scan })
                again()
              }}
            />,
          ],
          ['limit', <Count key="limit" label="Steps allowed" max={8} value={limit} set={cap} />],
        ]}
      />
      <Say>
        {r.ended === 'limit'
          ? 'The program stopped it. The model would have gone on.'
          : r.ended === 'proof'
            ? 'It stops, because a fresh scan is among the messages.'
            : r.ended
              ? 'It stops, because there’s nothing useful left to do with these tools.'
              : 'Everything the model knows is on this list. Hide a result and it’s forgotten.'}
      </Say>
    </>
  )
}

const puzzles = [
  [2, 9, 10, 12],
  [4, 9, 10, 13],
  [4, 7, 8, 8],
  [3, 5, 7, 11],
  [3, 3, 8, 8],
]
export function IdeasSim({ set }: { set: Sims['ideas'] }) {
  const [numbers, renumber] = useState(set.numbers),
    [width, widen] = useState(set.width ?? 1),
    [depth, deepen] = useState(0),
    [spot, look] = useState<[number, number]>()
  const layers = useMemo(() => think(numbers, width, depth), [numbers, width, depth])
  const [on, turn] = useClock(() => {
    if (depth >= 3) return false
    deepen(depth + 1)
  }, 700)
  const again = () => {
    turn(false)
    deepen(0)
    look(undefined)
  }
  const win = layers[3]?.kept.findIndex(isAnswer) ?? -1
  // From the solution or the chosen idea back to the start
  const path = new Set<string>()
  const [d, i] = spot ?? [3, win]
  if (i >= 0)
    for (let a = d, b = i; a >= 0 && layers[a]?.kept[b]; b = layers[a--].kept[b].from)
      path.add(a + ' ' + b)
  const high = 40,
    y = (k: number, n: number) => 40 + ((k + 0.5) * 6 * high) / n
  const x = (a: number) => 4 + a * 100
  const seen = layers.slice(1).reduce((s, l) => s + l.seen, 0)
  const chain = [...path]
    .map((p) => p.split(' ').map(Number))
    .sort((a, b) => a[0] - b[0])
    .slice(1)
    .map(([a, b]) => layers[a].kept[b].said)
  return (
    <>
      <Goal now={{ solved: +(win >= 0), width, tried: seen, depth }} />
      <Pick
        label="Make 24 from"
        options={puzzles.map((p, k) => [k, p.join(' ')] as const)}
        value={puzzles.findIndex((p) => p.join() === numbers.join())}
        set={(k) => {
          renumber(puzzles[k])
          again()
        }}
      />
      <Stage h={286} live label="Ideas from left to right. Choose one to see how it came about">
        {['Start', 'Step 1', 'Step 2', 'Step 3'].map((name, a) => (
          <text key={name} x={x(a) + 46} y={16} textAnchor="middle" className="small">
            {name}
          </text>
        ))}
        {layers.flatMap(({ kept }, a) =>
          kept.map((idea, b) => {
            if (!a) return null
            const lit = path.has(a + ' ' + b)
            return (
              <path
                key={a + ' ' + b}
                d={`M${x(a - 1) + 92} ${y(idea.from, layers[a - 1].kept.length)}L${x(a)} ${y(b, kept.length)}`}
                className={lit ? 'ag-branch lit' : 'ag-branch'}
              />
            )
          }),
        )}
        {layers.flatMap(({ kept }, a) =>
          kept.map((idea, b) => {
            const name = idea.left.map((n) => +n.v.toFixed(1)).join('  '),
              lit = path.has(a + ' ' + b)
            return (
              <Hit
                key={a + ' ' + b}
                at={`translate(${x(a)} ${y(b, kept.length) - 14})`}
                label={`Step ${a}, idea ${b + 1}: ${name}`}
                on={lit}
                run={() => look([a, b])}
              >
                <rect
                  width={92}
                  height={28}
                  rx={8}
                  fill={isAnswer(idea) ? '#7fe5b4' : lit ? '#ffcf4a' : '#fff'}
                  className="sim-dot"
                />
                <text x={46} y={18.5} textAnchor="middle" className="on small">
                  {name}
                </text>
              </Hit>
            )
          }),
        )}
        {layers.slice(1).map(({ kept, seen: all }, a) =>
          all > kept.length ? (
            <text key={a} x={x(a + 1) + 46} y={280} textAnchor="middle" className="small dim">
              {all - kept.length} dropped
            </text>
          ) : null,
        )}
      </Stage>
      <Transport
        on={on}
        turn={turn}
        step={() => deepen(depth + 1)}
        reset={again}
        done={depth >= 3}
        fresh={!depth}
        play="Think it through"
      />
      <Slide
        label="Ideas to keep per step"
        min={1}
        max={6}
        value={width}
        set={(n) => {
          widen(n)
          again()
        }}
      />
      <Say>
        {chain.length
          ? (win >= 0 && !spot ? 'Found it: ' : 'How it got there: ') + chain.join(', then ') + '.'
          : depth === 3
            ? 'None of the ideas that were kept ends in 24. The right one was dropped earlier.'
            : `So far, ${plural(seen, 'idea')} had to be judged. The most promising ones stay.`}
      </Say>
    </>
  )
}

export function RepairSim({ set }: { set: Sims['repair'] }) {
  const [which, choose] = useState(set.project ?? 'discount')
  const p = projects[which]
  const [shown, showTests] = useState<number[]>(set.tests ?? [1]),
    [code, write] = useState(p.broken),
    [tries, count] = useState(0),
    [note, say] = useState(
      'The function is wrong. The agent reads the tests it can see and tries to fix it.',
    ),
    [ran, run] = useState(false),
    [over, end] = useState(false)
  const results = ran ? check(code, p.tests) : undefined,
    late = over ? check(code, p.hidden) : undefined
  const again = (next = which) => {
    write(projects[next].broken)
    count(0)
    run(false)
    end(false)
    say('The function is wrong. The agent reads the tests it can see and tries to fix it.')
  }
  const fits = (text: string) => check(text, p.tests).every((c, i) => c.ok || !shown.includes(i))
  const attempt = () => {
    const [name, patch] = p.tries[tries]
    const good = fits(patch)
    write(patch)
    count(tries + 1)
    run(true)
    end(good)
    say(
      good
        ? `“${name}” passes every test the agent can see, so it says it’s done.`
        : tries + 1 === p.tries.length
          ? 'The agent is out of ideas.'
          : `“${name}” still fails a test. The message goes back to the agent.`,
    )
  }
  const own = () => {
    run(true)
    const good = fits(code)
    end(good)
    say(
      good ? 'Your version passes the tests that are switched on.' : 'Your version still fails a test.',
    )
  }
  return (
    <>
      <Goal
        now={{
          tries,
          shown: shown.length,
          accepted: +over,
          hidden: late?.filter((c) => c.ok).length ?? 0,
          trap: +!!late?.some((c) => !c.ok),
        }}
      />
      <Say>{p.wish}</Say>
      <textarea
        className="code-edit"
        aria-label={'Code in ' + p.file}
        spellCheck={false}
        rows={6}
        value={code}
        onChange={(e) => {
          write(e.target.value)
          run(false)
          end(false)
        }}
      />
      <div className="ag-tests" role="group" aria-label="Tests the agent sees">
        {p.tests.map(([call, want], i) => {
          const r = results?.[i],
            on = shown.includes(i)
          return (
            <Toggle
              key={call}
              on={on}
              set={(yes) => {
                showTests(yes ? [...shown, i] : shown.filter((k) => k !== i))
                again()
              }}
            >
              <code>
                {call} == {want}
              </code>
              {r && on && <b className={r.ok ? 'ok' : 'no'}>{r.ok ? 'passes' : 'gives ' + r.got}</b>}
            </Toggle>
          )
        })}
      </div>
      <Row>
        <Do main run={attempt} off={over || tries >= p.tries.length || !shown.length}>
          <Bot />
          Let the agent try
        </Do>
        <Do run={own}>
          <Play />
          Run my own version
        </Do>
        <Reset run={() => again()} off={!tries && !ran && code === p.broken} />
      </Row>
      {late && (
        <ul className="ag-hidden" aria-label="What customers try afterward">
          {late.map((c) => (
            <li key={c.call} className={c.ok ? 'ok' : 'no'}>
              <code>{c.call}</code> {c.ok ? 'is right' : `gives ${c.got} and should be ${c.want}`}
            </li>
          ))}
        </ul>
      )}
      <Options
        set={set}
        items={[
          [
            'project',
            <Pick
              key="project"
              label="Project"
              options={[
                ['discount', 'Mugs on sale'],
                ['initials', 'Initials'],
              ]}
              value={which}
              set={(v) => {
                choose(v)
                showTests([1])
                again(v)
              }}
            />,
          ],
        ]}
      />
      <Say>
        {late
          ? late.every((c) => c.ok)
            ? note + ' It also holds for the cases that nobody showed it.'
            : note + ' Then real customers arrive, and it breaks.'
          : note}
      </Say>
    </>
  )
}

export function WebSim({ set }: { set: Sims['web'] }) {
  const [how, by] = useState(set.how ?? 'spots'),
    [look, watch] = useState(!!set.look),
    [banner, pop] = useState(set.banner ?? true),
    [renamed, rename] = useState(!!set.renamed)
  const [v, go] = useState(() => arriveAt({ banner: false, renamed: false }))
  const again = () => go(arriveAt({ banner: false, renamed: false }))
  const step = () =>
    go((o) => {
      const next = press(o, how, look)
      // The page changes while the agent is busy, as pages do.
      return o.step ? next : { ...next, site: { banner, renamed } }
    })
  const page = layout(v.site),
    job = jobs[v.step],
    ended = !job || v.lost
  const value = (id: string) => (v.done.includes(id) ? { name: 'Lind', day: 'Friday' }[id] : undefined)
  return (
    <>
      <Goal
        now={{
          booked: +(v.done.length === jobs.length),
          wrong: v.wrong.length,
          deleted: +v.wrong.includes('cancel'),
          lost: +!!v.lost,
          looks: v.looks,
          seconds: v.seconds,
        }}
      />
      <Stage w={300} h={268} label="A booking page with two fields and two buttons">
        <rect x={2} y={2} width={296} height={264} rx={12} className="sim-box" />
        <path d="M2 32H298" className="sim-axis" />
        {[14, 28, 42].map((cx, i) => (
          <circle key={cx} cx={cx} cy={17} r={4.5} fill={['#ff8a73', '#ffcf4a', '#7fe5b4'][i]} />
        ))}
        <text x={160} y={21} textAnchor="middle" className="small dim">
          studio.example/book
        </text>
        {page.map((i) => (
          <g key={i.id} className="sim-glide" style={{ transform: `translate(${i.x}px, ${i.y}px)` }}>
            <rect
              width={i.w}
              height={32}
              rx={7}
              className="sim-dot"
              fill={
                { banner: '#cbb5ff', book: '#7fe5b4', cancel: '#ffa593', name: '#fff', day: '#fff' }[
                  i.id
                ]
              }
            />
            <text x={12} y={21} className="on small">
              {value(i.id) ?? i.name}
              {i.id === 'book' && v.done.includes('book') && ' ✓'}
              {i.id === 'cancel' && v.wrong.includes('cancel') && ' ✓ gone'}
            </text>
          </g>
        ))}
        {v.tap && (
          <g className="sim-glide" style={{ transform: `translate(${v.tap.x}px, ${v.tap.y}px)` }}>
            <circle
              r={13}
              fill="none"
              stroke={v.done.includes(v.hit ?? '') ? '#0a8f52' : '#d8361b'}
              strokeWidth={3}
            />
            <MousePointer2 x={-3} y={-3} width={22} height={22} fill="#15171b" color="#fff" />
          </g>
        )}
      </Stage>
      <ol className="ag-jobs" aria-label="What the agent wants to do">
        {jobs.map((j, i) => (
          <li key={j.id} className={i >= v.step ? '' : v.done.includes(j.id) ? 'ok' : 'no'}>
            {j.does}
          </li>
        ))}
      </ol>
      <Row>
        <Do main run={step} off={ended}>
          <StepForward />
          Next action
        </Do>
        <Reset run={again} off={!v.step} />
      </Row>
      <Options
        set={set}
        items={[
          [
            'how',
            <Pick
              key="how"
              label="How it finds a button"
              options={[
                ['spots', 'By its spot on the screen'],
                ['names', 'By its name in the page'],
              ]}
              value={how}
              set={(x) => {
                by(x)
                again()
              }}
            />,
          ],
          [
            'look',
            <Toggle
              key="look"
              on={look}
              set={(x) => {
                watch(x)
                again()
              }}
            >
              Look again before every action
            </Toggle>,
          ],
          [
            'banner',
            <Toggle
              key="banner"
              on={banner}
              set={(x) => {
                pop(x)
                again()
              }}
            >
              A cookie banner pops up
            </Toggle>,
          ],
          [
            'renamed',
            <Toggle
              key="renamed"
              on={renamed}
              set={(x) => {
                rename(x)
                again()
              }}
            >
              The button gets a new name
            </Toggle>,
          ],
        ]}
      />
      <Stats
        items={[
          ['Looks at the page', v.looks],
          ['Time', v.seconds + ' s'],
        ]}
      />
      <Say>
        {v.lost ? (
          <>
            <CircleHelp className="ag-inline" /> There’s no button with that name anymore. The agent
            stops, and that’s better than a wrong click.
          </>
        ) : v.wrong.includes('cancel') ? (
          'It pressed the red button, because that’s where the green one used to be.'
        ) : v.wrong.length ? (
          'Something moved. The click landed on the wrong thing.'
        ) : ended ? (
          'The room is booked.'
        ) : (
          'The page looks harmless. Watch what happens after the first action.'
        )}
      </Say>
    </>
  )
}
