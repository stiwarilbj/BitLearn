import { useState } from 'react'
import { Dices, Megaphone, PlugZap, RefreshCw, Send, Shuffle, Unplug, Wand2 } from 'lucide-react'
import { Do, Goal, Hit, paint, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats } from './kit'
import { Toggle, useClock } from './kit'
import { Cable, Cross, Device, Memory, n0, Parcel, Under, type Point } from './Gear'
import type { Sims } from './model'
import { reseed } from './goal'
import * as l from './lan'

// ——— Everybody on one cable
const manners = [
  ['talk', 'Just talk'],
  ['listen', 'Listen first'],
  ['stop', 'Listen and stop'],
] as const
export function EtherSim({ set }: { set: Sims['ether'] }) {
  const [people, seat] = useState(set.people ?? 6),
    [load, press] = useState(200),
    [how, teach] = useState<l.Manners>('talk'),
    [seed, roll] = useState(4)
  const { turns, crashes, useful } = l.ether(people, load, how, seed),
    seen = 200,
    from = 600,
    x = (t: number) => 8 + ((t - from) * 384) / seen,
    row = 168 / people
  return (
    <>
      <Goal now={{ people, useful, load }} />
      <Stage
        h={196}
        label={`${people} computers share a cable. ${Math.round(useful)}% of the time is useful.`}
      >
        {range(people).map((i) => (
          <path key={i} className="nw-grid" d={`M8 ${10 + row * (i + 0.5)}H392`} />
        ))}
        {turns
          .filter((t) => t.at + t.long > from && t.at < from + seen)
          .map((t, i) => {
            const a = Math.max(from, t.at),
              b = Math.min(from + seen, t.at + t.long)
            return (
              <rect
                key={i}
                className={'nw-turn ' + (t.ok ? 'ok' : 'crash')}
                x={x(a)}
                y={10 + row * t.who + row * 0.14}
                width={Math.max(2.5, x(b) - x(a))}
                height={row * 0.72}
                rx="3"
              />
            )
          })}
        <text className="nw-ink soft" x="200" y="192">
          time →
        </text>
      </Stage>
      <Say>
        <b>{Math.round(useful)}% of the time carries something that arrives.</b>{' '}
        {how === 'talk'
          ? 'Everybody starts whenever they like, and most of them crash into somebody.'
          : how === 'listen'
            ? 'They wait until it’s quiet. If two begin together, both talk on to the bitter end.'
            : 'If two begin together, they notice, stop at once and wait for a random moment.'}
      </Say>
      <Pick label="Manners" options={manners} value={how} set={teach} />
      <Slide label="Computers on the cable" value={people} min={2} max={12} set={seat} />
      <Slide
        label="How much they’d like to send"
        value={load}
        min={10}
        max={300}
        step={10}
        set={press}
        show={load + '%'}
      />
      <Row>
        <Do main run={() => roll(reseed(seed))}>
          <Dices /> Another moment
        </Do>
      </Row>
      <Under>
        {plural(crashes, 'crash', 'crashes')} in the whole recording. 100% would fill the cable.
      </Under>
    </>
  )
}

// ——— What’s in a frame?
export function DissectSim({ set: _ }: { set: Sims['dissect'] }) {
  const [to, aim] = useState<keyof typeof l.cards>('ben'),
    [kind, fill] = useState<l.Kind>('ip'),
    [size, grow] = useState(20),
    [tag, mark] = useState(false),
    [open, look] = useState('to')
  const { fields, frame, wire, extra } = l.dissect(to, kind, size, tag),
    now = fields.find((f) => f.key === open) ?? fields[0]
  return (
    <>
      <Goal now={{ all: +(to === 'all'), extra, size }} />
      <div className="nw-frame" role="group" aria-label="The bytes of the frame">
        {fields.map((f, i) => (
          <button
            key={f.key}
            aria-pressed={f.key === now.key}
            style={{ background: paint(i) }}
            onClick={() => look(f.key)}
          >
            <span>{f.name}</span>
            <code>{f.bytes.join(' ')}</code>
            {!!f.more && <small>and {n0(f.more)} more</small>}
          </button>
        ))}
      </div>
      <Say>
        <b>{now.name}.</b> {now.about}
      </Say>
      <Pick
        label="Send it to"
        options={[
          ['ben', 'Ben'],
          ['ana', 'Ana'],
          ['all', 'Everybody'],
        ]}
        value={to}
        set={(v) => {
          aim(v)
          look('to')
        }}
      />
      <Pick
        label="Contents"
        options={[
          ['ip', 'IPv4'],
          ['six', 'IPv6'],
          ['arp', 'A question'],
        ]}
        value={kind}
        set={(v) => {
          fill(v)
          look('type')
        }}
      />
      <Slide
        label="Bytes to send"
        value={size}
        min={1}
        max={1500}
        set={(n) => {
          grow(n)
          look(n < 46 ? 'pad' : 'data')
        }}
        show={n0(size)}
      />
      <Row>
        <Toggle
          on={tag}
          set={(on) => {
            mark(on)
            look(on ? 'tag' : 'type')
          }}
        >
          Mark it for network 20
        </Toggle>
      </Row>
      <Stats
        items={[
          ['The frame', n0(frame) + ' bytes'],
          ['With pauses', n0(wire) + ' bytes'],
          ['Extra', extra < 10 ? extra.toFixed(1) + '%' : Math.round(extra) + '%'],
        ]}
      />
    </>
  )
}

// ——— A box that learns
const crew: [string, string][] = [
  ['Ana', 'laptop'],
  ['Ben', 'laptop'],
  ['Printer', 'printer'],
  ['Camera', 'camera'],
  ['Server', 'server'],
]
const socket = (p: number): Point => [40 + (p - 1) * 64, p % 2 ? 40 : 176]
export function BridgeSim({ set: _ }: { set: Sims['bridge'] }) {
  const fresh: l.Bridge = {
    at: Object.fromEntries(crew.map(([n], i) => [n, i + 1])),
    table: {},
  }
  const [net, wire] = useState(fresh),
    [from, start] = useState('Ana'),
    [to, aim] = useState('Printer'),
    [last, show] = useState<(ReturnType<typeof l.pass> & { from: string; to: string }) | null>(null),
    [lost, miss] = useState(0),
    [moved, move] = useState(0)
  const send = () => {
    const r = l.pass(net, from, to, 6)
    wire({ ...net, table: r.table })
    show({ ...r, from, to })
    if (!r.got) miss(lost + 1)
  }
  const swap = () => {
    // The laptop goes to the free socket. The switch doesn't notice.
    const free = range(6)
      .map((i) => i + 1)
      .find((p) => !Object.values(net.at).includes(p))!
    wire({ ...net, at: { ...net.at, Ana: free } })
    show(null)
    move(moved + 1)
  }
  const box = (p: number): Point => [92 + (p - 1) * 43, 108]
  return (
    <>
      <Goal
        now={{
          copies: last?.out.length ?? 0,
          lost,
          moved,
          got: +!!last?.got,
          known: Object.keys(net.table).length,
        }}
      />
      <Stage h={222} live label="A switch with six sockets. Tap a device to choose who sends.">
        {range(6).map((i) => {
          if (!Object.values(net.at).includes(i + 1)) return null
          const hot = last && (last.out.includes(i + 1) || net.at[last.from] === i + 1)
          return <Cable key={i} a={socket(i + 1)} b={box(i + 1)} tone={hot ? 'hot' : 'plain'} />
        })}
        <rect className="nw-box" x="66" y="86" width="268" height="44" rx="11" />
        {range(6).map((i) => (
          <text key={i} className="nw-ink dark" x={box(i + 1)[0]} y="113">
            {i + 1}
          </text>
        ))}
        {crew.map(([name, kind]) => {
          const p = net.at[name],
            got = last?.out.includes(p)
          return (
            <Hit key={name} label={`${name}, socket ${p}`} on={from === name} run={() => start(name)}>
              <Device
                at={socket(p)}
                kind={kind}
                name={name}
                tone={from === name ? 'lit' : got ? (last!.to === name ? 'good' : 'bad') : 'plain'}
              />
            </Hit>
          )
        })}
      </Stage>
      <Say>
        {!last ? (
          moved ? (
            <>
              <b>Ana’s laptop is in socket {net.at.Ana} now.</b> The switch hasn’t heard from it there.
            </>
          ) : (
            <>The switch has just been turned on. It knows nobody.</>
          )
        ) : !last.got ? (
          <>
            <b>Lost.</b> The switch sent it to socket {last.out[0] ?? net.at[last.from]}, where {last.to}{' '}
            used to be.
          </>
        ) : last.known ? (
          <>
            <b>Straight to socket {last.out[0]}.</b> Nobody else sees it.
          </>
        ) : (
          <>
            <b>It doesn’t know {last.to} yet, so the frame goes out everywhere.</b> But it has noted
            where {last.from} is.
          </>
        )}
      </Say>
      <Pick label="From" options={crew.map(([n]) => [n, n] as const)} value={from} set={start} />
      <Pick label="To" options={crew.map(([n]) => [n, n] as const)} value={to} set={aim} />
      <Row>
        <Do main run={send} off={from === to}>
          <Send /> Send a frame
        </Do>
        <Do run={swap}>
          <Shuffle /> Move Ana’s cable
        </Do>
        <Reset
          name="Restart the switch"
          run={() => {
            wire({ ...net, table: {} })
            show(null)
          }}
        />
      </Row>
      <Memory
        title="What the switch has learned"
        head={['Device', 'Socket']}
        rows={Object.entries(net.table).map(([n, p]) => ({
          key: n,
          cells: [n, p],
          tone: net.at[n] !== p ? 'bad' : last?.from === n && last.fresh ? 'new' : undefined,
        }))}
      />
    </>
  )
}

// ——— Who has this address?
const place: Record<string, Point> = {
  Ana: [58, 58],
  Switch: [200, 104],
  Printer: [342, 58],
  Ben: [58, 170],
  Stranger: [342, 170],
}
export function ArpSim({ set }: { set: Sims['arp'] }) {
  const [liar, invite] = useState(!!set.liar),
    [guard, post] = useState(false),
    [step, go] = useState(0)
  const steps = [
    { who: 'Ana', to: ['Printer', 'Ben', 'Stranger'], say: 'Who has 10.0.0.7?' },
    { who: 'Printer', to: ['Ana'], say: 'I do: 9a:40' },
    ...(liar ? [{ who: 'Stranger', to: guard ? [] : ['Ana'], say: 'No, I do: 66:66' }] : []),
    { who: 'Ana', to: [liar && !guard ? 'Stranger' : 'Printer'], say: 'My document' },
  ]
  const now = steps[step - 1],
    fooled = liar && !guard && step >= 3,
    done = step === steps.length,
    change = (f: () => void) => {
      f()
      go(0)
    }
  const entry = step < 2 ? null : fooled ? '66:66' : '9a:40'
  return (
    <>
      <Goal now={{ liar: +liar, done: +done, right: +(done && !fooled), fooled: +(done && fooled) }} />
      <Stage h={226} label="Five devices around a switch, with the message of this step.">
        {Object.entries(place)
          .filter(([n]) => n !== 'Switch')
          .map(([n, p]) => (
            <Cable
              key={n}
              a={p}
              b={place.Switch}
              tone={now && (now.who === n || now.to.includes(n)) ? 'hot' : 'plain'}
            />
          ))}
        <Device at={place.Switch} kind="switch" name="Switch" />
        <Device
          at={place.Ana}
          kind="laptop"
          name="Ana"
          under="10.0.0.5"
          tone={now?.who === 'Ana' ? 'lit' : 'plain'}
        />
        <Device at={place.Ben} kind="laptop" name="Ben" under="10.0.0.6" />
        <Device
          at={place.Printer}
          kind="printer"
          name="Printer"
          under="10.0.0.7"
          tone={now?.who === 'Printer' ? 'lit' : done && !fooled ? 'good' : 'plain'}
        />
        <Device
          at={place.Stranger}
          kind="person"
          name="Stranger"
          under="10.0.0.66"
          tone={liar ? 'bad' : 'plain'}
        />
        {now && !now.to.length && <Cross at={[262, 135]} />}
        {now && (
          <g className="nw-word">
            <rect
              x={200 - now.say.length * 4.1 - 9}
              y="8"
              width={now.say.length * 8.2 + 18}
              height="26"
              rx="9"
            />
            <text x="200" y="26">
              {now.say}
            </text>
          </g>
        )}
      </Stage>
      <Say>
        {!now
          ? 'Ana wants to print. The laptop knows the printer’s IP address, but no card address to put on the frame.'
          : [
              'The question goes to everybody, because nobody knows yet who it’s for.',
              'Only the printer answers, and only to Ana, whose laptop writes the answer down.',
              ...(liar
                ? [
                    guard
                      ? 'The switch knows that this address belongs to another socket. It throws the false answer away.'
                      : 'The false answer comes later, and Ana’s laptop believes the latest one. Nobody checks.',
                  ]
                : []),
              fooled
                ? 'The document goes to the stranger, who can read it and pass it on. Ana notices nothing.'
                : 'The document goes straight to the printer.',
            ][step - 1]}
      </Say>
      <Memory
        title="Ana’s list"
        head={['Address', 'Card']}
        rows={
          entry
            ? [
                {
                  key: entry,
                  cells: [<code key="a">10.0.0.7</code>, <code key="b">{entry}</code>],
                  tone: fooled ? 'bad' : step === 2 ? 'new' : undefined,
                },
              ]
            : []
        }
      />
      <Row>
        <Do main run={() => go(step + 1)} off={done}>
          <Send /> Next message
        </Do>
        <Reset run={() => go(0)} off={!step} />
      </Row>
      <Row>
        <Toggle on={liar} set={(on) => change(() => invite(on))}>
          Somebody lies
        </Toggle>
        <Toggle on={guard} set={(on) => change(() => post(on))}>
          The switch checks answers
        </Toggle>
      </Row>
    </>
  )
}

// ——— A circle is a trap
const corners: Point[] = [
  [200, 30],
  [334, 92],
  [284, 186],
  [116, 186],
  [66, 92],
]
export function SpanningSim({ set: _ }: { set: Sims['spanning'] }) {
  const [guard, turn] = useState(false),
    [cut, snip] = useState<number[]>([]),
    [root, crown] = useState(0),
    [copies, fly] = useState<l.Copy[]>([]),
    [step, go] = useState(0),
    [peak, top] = useState(0)
  const whole = l.ring.filter((_, i) => !cut.includes(i)),
    plan = l.tree(whole, root),
    used = guard ? plan.open : whole,
    total = copies.reduce((n, c) => n + c.n, 0)
  const advance = () => {
    const next = step ? l.onward(used, copies) : l.shout(used, 0)
    fly(next)
    go(step + 1)
    top(
      Math.max(
        peak,
        next.reduce((n, c) => n + c.n, 0),
      ),
    )
    if (!next.length || step > 60) return false
  }
  const [on, play] = useClock(advance, 420)
  const calm = () => {
    play(false)
    fly([])
    go(0)
    top(0)
  }
  const ended = step > 0 && !copies.length
  return (
    <>
      <Goal
        now={{
          guard: +guard,
          cut: cut.length,
          reached: plan.reached,
          storm: total,
          quiet: +ended,
          peak,
        }}
      />
      <Stage h={222} live label={`Five switches with ${whole.length} cables between them.`}>
        {l.ring.map(([a, b], i) => {
          const gone = cut.includes(i),
            shut = guard && !gone && !plan.open.includes(l.ring[i])
          return (
            <Hit
              key={i}
              label={`Cable between ${a + 1} and ${b + 1}${gone ? ', cut' : shut ? ', blocked' : ''}`}
              run={() => {
                snip(gone ? cut.filter((c) => c !== i) : [...cut, i])
                calm()
              }}
            >
              <Cable
                a={corners[a]}
                b={corners[b]}
                tone={gone ? 'bad' : shut ? 'idle' : guard ? 'good' : 'plain'}
                say={gone ? 'cut' : shut ? 'blocked' : undefined}
              />
              <path className="nw-catch" d={`M${corners[a]}L${corners[b]}`} />
            </Hit>
          )
        })}
        {copies.map((c) => (
          <Parcel
            key={c.from + '>' + c.to}
            a={corners[c.from]}
            b={corners[c.to]}
            part={0.38}
            text={c.n > 1 ? (c.n > 9999 ? '9999+' : String(c.n)) : undefined}
          />
        ))}
        {corners.map((p, i) => (
          <Hit
            key={i}
            label={`Switch ${i + 1}${guard && root === i ? ', the root' : ''}`}
            run={() => {
              crown(i)
              calm()
            }}
          >
            <Device at={p} kind="switch" tone={guard && root === i ? 'lit' : 'plain'} />
            <text className="nw-ink" x={p[0]} y={p[1] + 33}>
              {i + 1}
            </text>
          </Hit>
        ))}
      </Stage>
      <Say>
        {plan.reached < 5 ? (
          <>
            <b>Part of the network is cut off.</b> There’s no way left to it.
          </>
        ) : !step ? (
          guard ? (
            <>
              <b>The switches have agreed on a tree.</b> The dashed cables stay closed, in reserve.
            </>
          ) : (
            <>One shout to everybody is about to start at switch 1.</>
          )
        ) : ended ? (
          <>
            <b>It’s quiet again.</b> Everybody has heard the shout once, and it’s over.
          </>
        ) : (
          <>
            <b>{total === 1 ? 'One copy is' : `${n0(total)} copies are`} on the way</b> after {step}{' '}
            {step === 1 ? 'hop' : 'hops'}.
            {step > 8 && ' That took a ten-thousandth of a second, and it won’t stop by itself.'}
          </>
        )}
      </Say>
      <Row>
        <Do main run={advance} off={on || ended}>
          <Megaphone /> {step ? 'One hop further' : 'Shout once'}
        </Do>
        <Do run={() => play(!on)} off={ended}>
          {on ? 'Pause' : 'Let it run'}
        </Do>
        <Reset run={calm} off={!step} name="Silence" />
      </Row>
      <Row>
        <Toggle
          on={guard}
          set={(v) => {
            turn(v)
            calm()
          }}
        >
          Agree on a tree
        </Toggle>
      </Row>
      <Under>Tap a cable to cut or repair it. Tap a switch to make it the root of the tree.</Under>
    </>
  )
}

// ——— One switch, three networks
const spot = (p: l.Port, i: number): Point => [56 + (i % 3) * 144, p.floor ? 206 : 44]
const plug = (p: l.Port, i: number): Point => [120 + (i % 3) * 80, p.floor ? 152 : 98]
export function VlanSim({ set: _ }: { set: Sims['vlan'] }) {
  const [ports, wire] = useState(l.plugs),
    [trunk, load] = useState([true, false, false]),
    [who, shout] = useState<number | null>(null)
  const { mixed, apart } = l.rated(ports, trunk)
  return (
    <>
      <Goal now={{ mixed, apart }} />
      <Stage h={252} live label="Two switches on two floors with three devices each.">
        <Cable a={[200, 98]} b={[200, 152]} wide={9} />
        {ports.map((p, i) => (
          <path
            key={i}
            className="nw-lead"
            style={{ stroke: paint(p.net) }}
            d={`M${spot(p, i)}L${plug(p, i)}`}
          />
        ))}
        {[98, 152].map((y) => (
          <rect key={y} className="nw-box" x="84" y={y - 17} width="232" height="34" rx="9" />
        ))}
        {ports.map((p, i) => {
          const [x, y] = plug(p, i),
            heard = who !== null && l.hears(ports, trunk, who, i)
          return (
            <g key={p.name}>
              <Hit
                label={`Socket of ${p.name}: ${l.jobs[p.net]}`}
                run={() => wire(ports.map((q, k) => (k === i ? { ...q, net: (q.net + 1) % 3 } : q)))}
              >
                <rect
                  x={x - 15}
                  y={y - 11}
                  width="30"
                  height="22"
                  rx="5"
                  style={{ fill: paint(p.net), stroke: '#15171b', strokeWidth: 2 }}
                />
                <text className="nw-ink dark" x={x} y={y + 5}>
                  {p.net + 1}
                </text>
              </Hit>
              <Hit label={`${p.name} shouts`} on={who === i} run={() => shout(who === i ? null : i)}>
                <Device
                  at={spot(p, i)}
                  kind={p.kind}
                  name={p.name}
                  tone={
                    who === i ? 'lit' : heard ? (ports[who!].job === p.job ? 'good' : 'bad') : 'plain'
                  }
                />
              </Hit>
            </g>
          )
        })}
      </Stage>
      <Say>
        {who !== null ? (
          (() => {
            const names = ports.filter((_, i) => l.hears(ports, trunk, who, i)).map((p) => p.name)
            return (
              <>
                {ports[who].name} shouts, and{' '}
                <b>{names.length ? names.join(', ') + ' can hear it' : 'nobody can hear it'}.</b>
              </>
            )
          })()
        ) : mixed ? (
          <>
            <b>{plural(mixed, 'pair')} that shouldn’t meet can hear each other.</b> Tap a device to let
            it shout.
          </>
        ) : apart ? (
          <>
            <b>Well separated, but too much so.</b> {plural(apart, 'pair')} that belong together can’t
            reach each other.
          </>
        ) : (
          <>
            <b>Two boxes, three networks.</b> Each group reaches its own people on both floors, and
            nobody else.
          </>
        )}
      </Say>
      <Row>
        {l.jobs.map((j, i) => (
          <Toggle key={j} on={trunk[i]} set={(on) => load(trunk.map((t, k) => (k === i ? on : t)))}>
            Uplink carries {i + 1}: {j}
          </Toggle>
        ))}
      </Row>
      <Row>
        <Reset
          run={() => {
            wire(l.plugs)
            load([true, false, false])
            shout(null)
          }}
        />
      </Row>
      <Under>Tap a numbered socket to move it to the next network: 1 Office, 2 Guests, 3 Tills.</Under>
    </>
  )
}

// ——— You can’t hear them
export function HiddenSim({ set }: { set: Sims['hidden'] }) {
  const [gap, spread] = useState(set.gap ?? 6),
    [wall, build] = useState(false),
    [ask, teach] = useState(false),
    [seed, roll] = useState(3)
  const reach = 13,
    hidden = wall || 2 * gap > reach,
    off = gap > reach,
    { says, useful } = l.air(hidden, ask, seed),
    px = (m: number) => m * 13.4
  const [a, b]: Point[] = [
    [200 - px(gap), 78],
    [200 + px(gap), 78],
  ]
  const seen = 150,
    from = 300,
    x = (t: number) => 62 + ((t - from) * 330) / seen
  return (
    <>
      <Goal now={{ hidden: +hidden, useful: off ? 0 : useful }} />
      <Stage h={258} label={`Two laptops around a router, ${2 * gap} meters apart.`}>
        <clipPath id="nw-air">
          <rect width="400" height="152" />
        </clipPath>
        <g clipPath="url(#nw-air)">
          {[a, b].map(([cx], i) => (
            <circle
              key={i}
              className="nw-range"
              style={{ fill: paint(i) }}
              cx={cx}
              cy="78"
              r={px(reach)}
            />
          ))}
        </g>
        {wall && <rect className="nw-wall" x="194" y="2" width="12" height="46" />}
        <Device at={[200, 78]} kind="router" name="Router" tone="lit" />
        <Device at={a} kind="laptop" name="Ana" />
        <Device at={b} kind="laptop" name="Ben" />
        {['Ana', 'Ben', 'Router'].map((n, i) => (
          <g key={n}>
            <text className="nw-ink left" x="2" y={181 + i * 30}>
              {n}
            </text>
            <path className="nw-grid" d={`M62 ${177 + i * 30}H394`} />
          </g>
        ))}
        {says
          .filter((s) => s.at + s.long > from && s.at < from + seen)
          .map((s, i) => {
            const p = Math.max(from, s.at),
              q = Math.min(from + seen, s.at + s.long)
            return (
              <rect
                key={i}
                className={
                  'nw-turn ' + (s.kind === 'data' ? (s.ok ? 'ok' : 'crash') : s.ok ? 'ask' : 'crash')
                }
                x={x(p)}
                y={166 + s.who * 30}
                width={Math.max(3, x(q) - x(p))}
                height="21"
                rx="3"
              />
            )
          })}
      </Stage>
      <Say>
        <b>
          {hidden ? 'They can’t hear each other.' : 'They hear each other.'} {Math.round(useful)}% of the
          air is useful.
        </b>{' '}
        {hidden
          ? ask
            ? 'So each one asks first, in purple. The router’s answer reaches both, and the other one keeps quiet.'
            : 'Each believes that the air is free, and at the router, both arrive at once.'
          : ask
            ? 'The questions aren’t needed here and cost a little time.'
            : 'Whoever comes second waits.'}
      </Say>
      <Slide
        label="Each one’s distance to the router"
        value={gap}
        min={3}
        max={13}
        set={spread}
        show={gap + ' m'}
      />
      <Row>
        <Toggle on={wall} set={build}>
          A wall between them
        </Toggle>
        <Toggle on={ask} set={teach}>
          Ask before talking
        </Toggle>
        <Do run={() => roll(reseed(seed))}>
          <Dices /> Another moment
        </Do>
      </Row>
    </>
  )
}

// ——— The office goes quiet
export function SilentSim({ set }: { set: Sims['silent'] }) {
  const [round, next] = useState(set.round ?? 0),
    [all, wire] = useState(() => l.office(l.troubles[set.round ?? 0])),
    [at, look] = useState(3),
    [pulls, count] = useState(0),
    [fixed, tick] = useState(0),
    [won, win] = useState(false)
  const ports = l.health(all),
    voices = l.calls(all),
    p = ports[at],
    calm = !voices.length
  const act = (more: Partial<l.Socket>) => {
    const now = all.map((s, i) => (i === at ? { ...s, ...more } : s))
    wire(now)
    count(pulls + 1)
    if (!l.calls(now).length && !won) {
      win(true)
      tick(fixed + 1)
    }
  }
  const morning = () => {
    const n = (round + 1) % l.troubles.length
    next(n)
    wire(l.office(l.troubles[n]))
    count(0)
    win(false)
  }
  return (
    <>
      <Goal now={{ fixed, pulls }} />
      <div className="nw-calls" aria-live="polite">
        {calm ? (
          <p className="good">The office is working. Nobody is calling.</p>
        ) : (
          voices.map((v) => <p key={v}>{v}</p>)
        )}
      </div>
      <div className="nw-front" role="group" aria-label="The front of the switch">
        {ports.map((s, i) => (
          <button
            key={i}
            aria-pressed={i === at}
            aria-label={`Socket ${i + 1}, ${s.name}`}
            onClick={() => look(i)}
          >
            <i
              className={
                !s.up
                  ? 'dark'
                  : s.broken
                    ? 'amber'
                    : s.frames > 1e5
                      ? 'storm'
                      : s.frames
                        ? 'green'
                        : 'dark'
              }
            />
            <b>{i + 1}</b>
            <span>{s.name}</span>
          </button>
        ))}
      </div>
      <Memory
        title={`Socket ${at + 1}: ${p.name}`}
        head={['Counter', 'Now']}
        rows={[
          {
            key: 'f',
            cells: ['Frames per second', n0(p.frames)],
            tone: p.frames > 1e5 ? 'bad' : undefined,
          },
          {
            key: 's',
            cells: ['of these to everybody', n0(p.shouts)],
            tone: p.shouts > 1000 ? 'bad' : undefined,
          },
          { key: 'b', cells: ['Damaged per second', n0(p.broken)], tone: p.broken ? 'bad' : undefined },
          { key: 'n', cells: ['Network', p.net] },
          { key: 'a', cells: ['Address', p.address ? <code>{p.address}</code> : 'none'] },
        ]}
      />
      <Row>
        <Do main run={() => act({ up: !p.up })}>
          {p.up ? <Unplug /> : <PlugZap />} {p.up ? 'Unplug' : 'Plug in'} {at + 1}
        </Do>
        <Do run={() => act({ worn: false })}>
          <Wand2 /> New cable
        </Do>
        <Do run={() => act({ net: p.net === 'Office' ? 'Guests' : 'Office' })}>
          <RefreshCw /> Other network
        </Do>
      </Row>
      <Say>
        {calm ? (
          <>
            <b>Fixed after {plural(pulls, 'change')}.</b> The next morning, something else will be wrong.
          </>
        ) : (
          <>Look at the counters of each socket before you change anything.</>
        )}
      </Say>
      <Row>
        <Do run={morning} off={!calm}>
          The next morning
        </Do>
        <Reset
          name="Undo everything"
          run={() => {
            wire(l.office(l.troubles[round]))
            count(0)
          }}
          off={!pulls || won}
        />
      </Row>
    </>
  )
}
