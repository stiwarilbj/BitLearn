import { useState } from 'react'
import {
  Count,
  Do,
  Goal,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Bars, flip, Head, Key, Log, Mono, type Hue } from './Rig'
import { Field, Times, type Look } from './Frame'
import { Racks, Units } from './Yard'
import type { Sims } from './model'
import * as m from './boxes'

const mb = (n: number) => (n >= 1000 ? +(n / 1000).toFixed(2) + ' GB' : Math.round(n) + ' MB')
// A machine with places for boxes. Each box can be pressed.
type Cube = { key: number | string; hue: Hue; say: string; label?: string; run?: () => void }
function Hosts(p: {
  label: string
  list: { name: string; cubes: Cube[]; places?: number; off?: boolean; flip?: () => void }[]
}) {
  return (
    <div className="bx-hosts" role="group" aria-label={p.label}>
      {p.list.map((h) => (
        <section key={h.name} className={h.off ? 'off' : ''}>
          <h4>{h.name}</h4>
          <div>
            {h.cubes.map((c) =>
              c.run ? (
                <button key={c.key} className={c.hue} aria-label={c.label} onClick={c.run}>
                  {c.say}
                </button>
              ) : (
                <span key={c.key} className={c.hue}>
                  {c.say}
                </span>
              ),
            )}
            {range((h.places ?? 0) - h.cubes.length).map((i) => (
              <i key={i} />
            ))}
          </div>
          {h.flip && (
            <button className="switch" onClick={h.flip}>
              {h.off ? 'Switch on' : 'Pull the plug'}
            </button>
          )}
        </section>
      ))}
    </div>
  )
}

// ——— Pack it in layers
export function LayercakeSim({ set: _ }: { set: Sims['layercake'] }) {
  const [order, sort] = useState<readonly m.Line[]>(['base', 'tools', 'code', 'list', 'libs', 'start']),
    [changed, change] = useState<m.Changed>('code'),
    [slim, diet] = useState(false),
    [two, split] = useState(false),
    now = m.bake(order, changed, slim, two)
  const up = (i: number) => {
    const next = [...order]
    next.splice(i - 1, 2, order[i], order[i - 1])
    sort(next)
  }
  return (
    <>
      <Goal now={{ ok: +now.ok, secs: changed === 'code' ? now.secs : 999, mb: now.mb }} />
      <Pick
        label="Since the last time, you’ve changed"
        options={[
          ['code', 'a line of code'],
          ['list', 'the list of libraries'],
        ]}
        value={changed}
        set={change}
      />
      <ol className="bx-cake" aria-label="The recipe, line by line. Each line makes a layer.">
        {now.rows.map((r, i) => (
          <li key={r.k} className={r.fresh ? 'warm' : 'good'}>
            <button
              aria-label={'Move up: ' + r.say}
              disabled={i < 2 || i === order.length - 1}
              onClick={() => up(i)}
            >
              ↑
            </button>
            <code>{r.say}</code>
            <span>{r.fresh ? (r.secs ? r.secs + ' s' : 'again') : 'kept'}</span>
            <small>{r.mb ? mb(r.mb) : '–'}</small>
          </li>
        ))}
      </ol>
      <Key
        items={[
          ['Taken from last time', 'good'],
          ['Built again', 'warm'],
        ]}
      />
      <Toggle on={slim} set={diet}>
        Start from the slim version of Python
      </Toggle>
      <Toggle on={two} set={split}>
        Leave the compiler behind when it’s done
      </Toggle>
      <Stats
        items={[
          ['Build again', now.secs + ' s'],
          ['Size of the image', mb(now.mb)],
        ]}
      />
      <Say>
        {!now.ok ? (
          <b>
            That doesn’t work: the libraries are installed before their list or the compiler is there.
          </b>
        ) : changed === 'code' && now.secs > 10 ? (
          <b>
            One changed line of code, and everything below it is built again, even 90 seconds of
            libraries.
          </b>
        ) : changed === 'code' ? (
          <b>The libraries come from last time. Only the last lines are new.</b>
        ) : (
          <b>A new library is rare. It may take a minute and a half.</b>
        )}
      </Say>
    </>
  )
}

// ——— Walls or curtains?
export function DensitySim({ set: _ }: { set: Sims['density'] }) {
  const [kind, build] = useState(0),
    [wanted, invite] = useState(20),
    [hole, tear] = useState(false),
    now = m.fill(kind, wanted),
    hit = hole ? now.hits : 0
  return (
    <>
      <Goal now={{ n: now.n, hole: +hole, hit }} />
      <Pick
        label="How are they kept apart?"
        options={m.walls.map((w, i) => [i, w.name] as const)}
        value={kind}
        set={(k) => {
          build(k)
          tear(false)
        }}
      />
      <Slide
        label="Programs that want in"
        value={wanted}
        set={(n) => {
          invite(n)
          tear(false)
        }}
        min={4}
        max={160}
        step={4}
      />
      <div
        className={'bx-walls wall' + kind}
        role="img"
        aria-label={`${now.n} programs on one host, ${hit} hit.`}
      >
        {range(now.n).map((i) => (
          <i key={i} className={hole && (now.hit === 'all' || i === 0) ? 'hit' : ''} />
        ))}
      </div>
      <Racks
        label="The memory of the host"
        wide={300}
        list={[
          {
            name: 'Host with 64 GB',
            rows: [
              {
                say: `Programs ${mb(now.apps)}, systems ${mb(now.extra)}`,
                parts: [
                  { part: now.apps / m.host, hue: 'good' },
                  { part: now.extra / m.host, hue: 'warm' },
                ],
              },
            ],
          },
        ]}
      />
      <Row>
        <Do main run={() => tear(true)} off={hole}>
          One program breaks through the kernel
        </Do>
      </Row>
      <Stats
        items={[
          ['On this host', now.n],
          ['No room for', now.turned],
          ['A new one starts in', now.start + ' s'],
        ]}
      />
      <Say>
        {hole && now.hit === 'all' ? (
          <b>They all shared that kernel. Now {hit} programs are open, and some belong to strangers.</b>
        ) : hole ? (
          <b>Behind the broken wall, there’s only its own room. The others haven’t noticed anything.</b>
        ) : (
          <>
            {now.name}: {now.say}.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Say what you want
export function ReconcileSim({ set: _ }: { set: Sims['reconcile'] }) {
  const [f, put] = useState(m.fleet),
    [want, wish] = useState(4),
    [lost, count] = useState(0),
    [byHand, help] = useState(0),
    [duty, hire] = useClock(() => put((x) => m.watch(x, want)), 1100)
  const have = f.pods.length
  return (
    <>
      <Goal now={{ lost, dark: f.dark.length, gap: Math.abs(want - have), hands: byHand, want }} />
      <Slide label="I want this many" value={want} set={wish} max={10} />
      <Toggle on={duty} set={hire}>
        Somebody keeps comparing, once a second
      </Toggle>
      <Hosts
        label="Three machines with boxes. Press a box to stop it."
        list={range(3).map((h) => ({
          name: 'Machine ' + (h + 1),
          off: f.dark.includes(h),
          places: m.slots,
          cubes: f.pods
            .filter((p) => p.on === h)
            .map((p) => ({
              key: p.id,
              hue: p.age < 2 ? ('warm' as const) : ('good' as const),
              say: String(p.id + 1),
              label: 'Stop box ' + (p.id + 1),
              run: () => {
                put({ ...f, pods: f.pods.filter((q) => q.id !== p.id) })
                count(lost + 1)
              },
            })),
          flip: () => {
            const on = f.pods.filter((p) => p.on === h).length
            put({ ...f, dark: flip(f.dark, h), pods: f.pods.filter((p) => p.on !== h) })
            count(lost + on)
          },
        }))}
      />
      <Row>
        <Do
          run={() => {
            const next = m.watch(f, have + 1)
            put({ ...next, log: f.log })
            help(byHand + 1)
          }}
          off={duty}
        >
          Start one by hand
        </Do>
        <Reset
          run={() => {
            put(m.fleet())
            count(0)
            help(0)
          }}
        />
      </Row>
      <Stats
        items={[
          ['Wanted', want],
          ['There', have],
          ['Lost so far', lost],
        ]}
      />
      {!!f.log.length && (
        <Log label="What the watcher did" items={f.log.slice(0, 3).map((say) => ({ say }))} />
      )}
      <Say>
        {!duty && have !== want ? (
          <b>
            {have} instead of {want}. Nobody’s looking. You’d have to notice it yourself, also at 3 am.
          </b>
        ) : duty && have === want ? (
          <b>Wanted and there are the same. Break something.</b>
        ) : duty ? (
          <b>There’s a difference. It’s being repaired, wherever there’s room.</b>
        ) : (
          'Stop a few boxes or pull a plug, and see what happens.'
        )}
      </Say>
    </>
  )
}

// ——— How much room do you need?
export function RequestsSim({ set: _ }: { set: Sims['requests'] }) {
  const [a, ask] = useState<m.Ask>({ mem: 1500, most: 600, cpu: 0.5, fast: 0.5, machines: 2 }),
    now = m.room(a),
    set = (x: Partial<m.Ask>) => ask({ ...a, ...x })
  return (
    <>
      <Goal
        now={{
          placed: now.placed,
          killed: now.killed,
          slow: now.slow,
          machines: a.machines,
          booked: now.booked,
        }}
      />
      <Head>For each of the twelve boxes</Head>
      <Slide
        label="Reserve memory"
        value={a.mem}
        set={(mem) => set({ mem, most: Math.max(a.most, mem) })}
        min={300}
        max={2000}
        step={50}
        show={a.mem + ' MB'}
      />
      <Slide
        label="Stop it above"
        value={a.most}
        set={(most) => set({ most: Math.max(most, a.mem) })}
        min={300}
        max={2000}
        step={50}
        show={a.most + ' MB'}
      />
      <Slide
        label="Reserve cores"
        value={Math.round(a.cpu * 20)}
        set={(n) => set({ cpu: n / 20, fast: Math.max(a.fast, n / 20) })}
        min={2}
        max={30}
        show={a.cpu.toFixed(2)}
      />
      <Slide
        label="Slow it down above"
        value={Math.round(a.fast * 20)}
        set={(n) => set({ fast: Math.max(n / 20, a.cpu) })}
        min={2}
        max={40}
        show={a.fast.toFixed(2)}
      />
      <Count
        label="Machines, 8 GB and 4 cores each"
        value={a.machines}
        set={(machines) => set({ machines })}
        min={1}
        max={4}
      />
      <Hosts
        label="The machines with their boxes"
        list={now.on.map((n, h) => ({
          name: 'Machine ' + (h + 1),
          cubes: range(n).map((i) => {
            const busy = (h * now.per + i) % 3 === 0,
              dead = busy && a.most < m.need.peak
            return {
              key: i,
              hue: dead ? 'bad' : busy ? 'warm' : 'good',
              say: dead ? '✕' : busy ? '●' : '',
            }
          }),
          places: Math.min(12, now.per),
        }))}
      />
      <Bars
        label="What’s booked and what’s used"
        rows={[
          {
            name: 'Memory booked',
            part: now.booked,
            say: Math.round(now.booked * 100) + '%',
            hue: 'cool',
          },
          { name: 'Memory used', part: now.used, say: Math.round(now.used * 100) + '%', hue: 'good' },
        ]}
      />
      <Stats
        items={[
          ['Running', now.placed],
          ['Waiting for room', now.waiting],
          ['Killed when busy', now.killed],
          ['Busy ones take', +now.slow.toFixed(1) + ' × as long'],
        ]}
      />
      <Say>
        {now.killed ? (
          <b>
            A busy box needs {m.need.peak} MB. At {a.most}, it’s stopped in the middle of its work.
          </b>
        ) : now.waiting ? (
          <b>There’d be room, but it’s booked. Reserved and unused is as good as full.</b>
        ) : now.slow > 1 ? (
          <b>Nobody’s killed for wanting more cores. It just takes longer.</b>
        ) : a.machines > 1 && now.used < 0.6 ? (
          <b>All of them run well. Do you really need {plural(a.machines, 'machine')} for this?</b>
        ) : (
          <b>Reserve what’s normal, and allow what’s needed when it’s busy.</b>
        )}
      </Say>
    </>
  )
}

// ——— Alive, but not ready
const looks: Record<string, Look> = { start: 'warm', ok: 'good', db: 'violet', hang: 'bad' }
export function ProbesSim({ set: _ }: { set: Sims['probes'] }) {
  const [c, ask] = useState<m.Checks>({ ready: false, alive: 'none', wait: 0 }),
    now = m.live(c),
    program = m.spans(now.steps.map((s) => s.look)),
    door = m.spans(now.steps.map((s) => (s.error ? 'error' : s.serves ? 'fine' : 'out')))
  return (
    <>
      <Goal now={{ errors: now.errors, restarts: now.restarts.length, good: now.good }} />
      <Toggle on={c.ready} set={(ready) => ask({ ...c, ready })}>
        “Are you ready?” Visitors only come after a yes
      </Toggle>
      <Pick
        label="“Are you alive?” Three times no means restart"
        options={[
          ['none', 'don’t ask'],
          ['self', 'does the program answer?'],
          ['deep', 'does its database answer, too?'],
        ]}
        value={c.alive}
        set={(alive) => ask({ ...c, alive })}
      />
      {c.alive !== 'none' && (
        <Slide
          label="Leave it alone after a start for"
          value={c.wait}
          set={(wait) => ask({ ...c, wait })}
          max={60}
          step={5}
          show={c.wait + ' s'}
        />
      )}
      <Times
        label="Four minutes in the life of one box"
        end={m.life.end}
        unit="s"
        rows={[
          {
            name: 'Program',
            spans: program.map((s) => ({ from: s.from, to: s.to, look: looks[s.look] })),
          },
          {
            name: 'Visitors',
            spans: door
              .filter((s) => s.look !== 'out')
              .map((s) => ({
                from: s.from,
                to: s.to,
                look: s.look === 'error' ? ('bad' as const) : ('good' as const),
              })),
          },
        ]}
        marks={now.restarts.slice(0, 5).map((at) => ({ at, say: 's: restart' }))}
      />
      <Key
        items={[
          ['Starting', 'warm'],
          ['Working', 'good'],
          ['Database is slow', 'violet'],
          ['Hangs, or an error', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['Seconds with errors', now.errors],
          ['Seconds of good work', now.good],
          ['Restarts', now.restarts.length],
        ]}
      />
      <Say>
        {now.restarts.length > 3 ? (
          <b>
            It needs 30 seconds to start and is asked too early. So it’s restarted before it can ever say
            yes.
          </b>
        ) : c.alive === 'deep' ? (
          <b>
            The database was slow for 20 seconds, and for that, a healthy program was restarted. That
            helped nobody.
          </b>
        ) : c.alive === 'none' ? (
          <b>From second 130 on, it hangs, and it’ll hang forever.</b>
        ) : !c.ready ? (
          <b>
            It’s restarted when it hangs. But people are sent to it while it’s still getting dressed.
          </b>
        ) : (
          <b>Two different questions, two different answers: no visitors for now, or start over.</b>
        )}
      </Say>
    </>
  )
}

// ——— One in, one out
export function RollingSim({ set: _ }: { set: Sims['rolling'] }) {
  const [surge, more] = useState(2),
    [away, less] = useState(2),
    [broken, spoil] = useState(false),
    [r, put] = useState(m.rolled),
    [low, note] = useState<{ good: number; bad: number }>({ good: -1, bad: -1 }),
    stuck = broken && r.warm > 0 && m.roll(r, surge, away, true).old === r.old,
    done = r.fresh === m.copies || (stuck && r.steps > 1)
  const clean = () => put(m.rolled())
  const step = () => {
    const next = m.roll(r, surge, away, broken),
      end = broken ? next.old === r.old && next.warm === r.warm && r.steps > 0 : next.fresh === m.copies
    put(next)
    if (end) note({ ...low, [broken ? 'bad' : 'good']: next.low })
    return !end
  }
  const [on, play] = useClock(step, 700)
  return (
    <>
      <Goal now={{ good: low.good, bad: low.bad }} />
      <Count
        label="More than eight, for a while"
        value={surge}
        set={(n) => {
          if (n + away) more(n)
          clean()
        }}
        min={0}
        max={8}
      />
      <Count
        label="Fewer than eight, for a while"
        value={away}
        set={(n) => {
          if (n + surge) less(n)
          clean()
        }}
        min={0}
        max={8}
      />
      <Pick
        label="The new version"
        options={[
          ['good', 'works'],
          ['bad', 'crashes at the start'],
        ]}
        value={broken ? 'bad' : 'good'}
        set={(v) => {
          spoil(v === 'bad')
          clean()
        }}
      />
      <Units
        label="The boxes, old and new"
        wide={70}
        items={[
          ...range(r.old).map((i) => ({ key: 'o' + i, say: 'v1', sub: 'serves', hue: 'cool' as const })),
          ...range(r.fresh).map((i) => ({
            key: 'n' + i,
            say: 'v2',
            sub: 'serves',
            hue: 'good' as const,
          })),
          ...range(r.warm).map((i) => ({
            key: 'w' + i,
            say: 'v2',
            sub: broken && r.steps > 1 ? 'crashes' : 'starts',
            hue: broken && r.steps > 1 ? ('bad' as const) : ('warm' as const),
          })),
        ]}
      />
      <Bars
        label="Boxes that serve visitors"
        rows={[
          {
            name: 'At work',
            part: (r.old + r.fresh) / 16,
            limit: 0.5,
            say: `${r.old + r.fresh} of 8`,
            hue: r.old + r.fresh < 8 ? 'bad' : 'good',
          },
          {
            name: 'Paid for',
            part: (r.old + r.fresh + r.warm) / 16,
            limit: 0.5,
            say: String(r.old + r.fresh + r.warm),
            hue: 'cool',
          },
        ]}
      />
      <Transport on={on} turn={play} step={step} reset={clean} done={done} fresh={!r.steps} />
      <Stats
        items={[
          ['Steps', r.steps],
          ['Fewest at work', r.low],
          ['Good version, fewest', low.good < 0 ? '–' : low.good],
          ['Broken one, fewest', low.bad < 0 ? '–' : low.bad],
        ]}
      />
      <Say>
        {done && broken && r.old < 8 ? (
          <b>
            Stuck. The new ones never get ready, so no more old ones are stopped. {r.old} of 8 have to
            carry everything.
          </b>
        ) : done && broken ? (
          <b>Stuck, and nobody outside has noticed. All eight old ones are still at work.</b>
        ) : done ? (
          <b>All eight are new. At the lowest point, {r.low} were at work.</b>
        ) : (
          'An old box may only leave when enough others are ready.'
        )}
      </Say>
    </>
  )
}

// ——— Look for the label
export function LabelsSim({ set: _ }: { set: Sims['labels'] }) {
  const [pods, put] = useState<m.Tag[]>(m.herd),
    [door, look] = useState('app=shop'),
    [at, hold] = useState(2),
    here = pods.find((p) => p.id === at) ?? pods[0],
    inside = pods.filter((p) => m.hits(p.text, door)),
    sick = pods.find((p) => p.sick),
    errors = inside.some((p) => p.sick) ? 100 / inside.length : 0,
    ones = pods.filter((p) => m.hits(p.text, 'app=shop,version=1')).length
  return (
    <>
      <Goal now={{ inside: inside.length, errors, kept: +!!sick, ones }} />
      <Field label="The door sends visitors to all boxes with" value={door} set={look} />
      <div
        className="bx-tags"
        role="group"
        aria-label="Boxes with their labels. Press one to change its label."
      >
        {pods.map((p) => (
          <button
            key={p.id}
            aria-pressed={p.id === at}
            aria-label={`Box ${p.id + 1}${p.sick ? ', sick' : ''}`}
            className={(inside.includes(p) ? 'in' : 'out') + (p.sick ? ' sick' : '')}
            onClick={() => hold(p.id)}
          >
            <b>
              Box {p.id + 1} {p.sick ? '🤒' : ''}
            </b>
            {p.text.split(',').map((t) => (
              <small key={t}>{t}</small>
            ))}
          </button>
        ))}
      </div>
      <Key
        items={[
          ['Gets visitors', 'good'],
          ['Gets none', 'dim'],
          ['Answers with errors', 'bad'],
        ]}
      />
      <Field
        label={`The label on box ${here.id + 1}`}
        value={here.text}
        set={(text) => put(pods.map((p) => (p.id === here.id ? { ...p, text } : p)))}
      />
      <Row>
        <Do main run={() => put(m.count(pods))} off={ones >= 5}>
          Keep five of version 1
        </Do>
        <Reset
          run={() => {
            put(m.herd())
            look('app=shop')
            hold(2)
          }}
        />
      </Row>
      <Stats
        items={[
          ['Boxes behind the door', inside.length],
          ['Requests that fail', Math.round(errors) + '%'],
          ['Version 1 is on', plural(ones, 'box', 'boxes')],
        ]}
      />
      <Say>
        {!inside.length ? (
          <b>No box has this label. The door leads nowhere, and nothing reports an error.</b>
        ) : errors ? (
          <b>One of {inside.length} is sick, and gets its share of the visitors all the same.</b>
        ) : sick && ones >= 5 ? (
          <b>
            A new box has stepped in, and the sick one sits apart, still running. Now you can examine it
            in peace.
          </b>
        ) : (
          <b>Nobody reaches the sick box anymore. There’s one too few now, so somebody should count.</b>
        )}
      </Say>
    </>
  )
}

// ——— Five boxes in trouble
const names: Record<string, string> = {
  image: 'image',
  port: 'port to ask',
  DATABASE: 'setting DATABASE',
  memory: 'memory limit in MB',
  cores: 'reserved cores',
}
export function FixpodsSim({ set: _ }: { set: Sims['fixpods'] }) {
  const [wishes, wish] = useState<m.Wish[]>(m.troubles.map((t) => ({ ...t.wish }))),
    [at, open] = useState(0),
    [tab, turn] = useState<'events' | 'log'>('events'),
    state = m.troubles.map((t, i) => t.state(wishes[i])),
    fine = state.filter((s) => !s).length,
    t = m.troubles[at]
  return (
    <>
      <Goal now={{ fine }} />
      <Units
        label="Five programs and how they’re doing. Press one to look inside."
        wide={118}
        items={m.troubles.map((x, i) => ({
          key: x.name,
          say: x.name + (i === at ? ' ◂' : ''),
          sub: state[i] || 'Running',
          hue: state[i] ? 'bad' : 'good',
          run: () => open(i),
          label: `Open ${x.name}, ${state[i] || 'Running'}`,
        }))}
      />
      <Pick
        label={'What do you want to know about ' + t.name + '?'}
        options={[
          ['events', 'What happened to it'],
          ['log', 'What it said itself'],
        ]}
        value={tab}
        set={turn}
      />
      <Mono hue={state[at] ? 'bad' : 'good'}>
        {!state[at]
          ? 'Running and ready. Visitors are coming in.'
          : tab === 'log'
            ? t.log
            : t.events(wishes[at])}
      </Mono>
      <Head>{'What you wish for ' + t.name}</Head>
      {Object.keys(wishes[at]).map((k) => (
        <Field
          key={t.name + k}
          label={names[k]}
          value={wishes[at][k]}
          set={(v) => wish(wishes.map((w, i) => (i === at ? { ...w, [k]: v.trim() } : w)))}
        />
      ))}
      <Stats items={[['Running', `${fine} of 5`]]} />
      <Say>
        {fine === 5 ? (
          <b>All five are green. Each time, the answer was already written down somewhere.</b>
        ) : !state[at] ? (
          <b>That one’s fine. Go on with the next.</b>
        ) : (
          'First the word, then what happened to it, then what it said itself. The answer is in one of them.'
        )}
      </Say>
    </>
  )
}
