import { useMemo, useState } from 'react'
import { Crosshair, Megaphone, Shuffle } from 'lucide-react'
import {
  Do,
  Goal,
  paint,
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
} from './kit'
import { Cable, Cross, Device, n0, Under } from './Gear'
import type { Sims } from './model'
import { reseed } from './goal'
import * as s from './sockets'

const poly = (points: (readonly [number, number])[]) =>
  'M' + points.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L')

// ——— A file that answers
export function SocketSim({ set: _ }: { set: Sims['socket'] }) {
  const [now, go] = useState(s.shop),
    stuck = s.serverWaits(now)
  const code = (lines: readonly string[], at: number, wait: boolean, bad = false) => (
    <ol>
      {lines.map((l, i) => (
        <li
          key={l}
          className={i === at ? (bad ? 'bad' : wait ? 'waits' : 'on') : i < at ? 'past' : undefined}
        >
          {l}
        </li>
      ))}
    </ol>
  )
  return (
    <>
      <Goal now={{ served: now.served, refused: now.refused }} />
      <div className="nw-code">
        <div className="nw-server">
          <b>The server</b>
          {code(s.serverLines, now.line, stuck)}
          <Do main run={() => go(s.serverStep(now))} off={now.served === 2}>
            Next line
          </Do>
        </div>
        {now.guests.map((g, i) => (
          <div key={i}>
            <b>{s.names[i]}</b>
            {code(s.guestLines, g.line, s.guestWaits(now, i), g.state === 'refused' && g.line === 1)}
            <Do run={() => go(s.guestStep(now, i))} off={g.state === 'done'}>
              {s.names[i]}’s next line
            </Do>
          </div>
        ))}
      </div>
      <div className="nw-kernel" role="group" aria-label="What the operating system knows">
        <span>Port 8000</span>
        <i className={now.open ? 'yes' : ''}>
          {now.open ? 'listening' : now.line > 1 ? 'taken' : 'free'}
        </i>
        <span>In line</span>
        <i>{now.queue.length ? now.queue.map((q) => s.names[q]).join(', ') : 'nobody'}</i>
        <span>Talking to</span>
        <i>{now.now === null ? 'nobody' : s.names[now.now]}</i>
      </div>
      <Say>
        {now.said ? (
          <b>{now.said}</b>
        ) : (
          <>Three programs, and you decide whose line runs next. The highlighted line is the next one.</>
        )}
      </Say>
      <Row>
        <Reset run={() => go(s.shop())} off={!now.said} />
      </Row>
    </>
  )
}

// ——— A stream has no messages
export function ChunksSim({ set: _ }: { set: Sims['chunks'] }) {
  const [frame, mark] = useState<s.Frame>('none'),
    [odd, twist] = useState(false),
    [big, join] = useState(false),
    [seed, roll] = useState(3)
  const text = s.wrap(frame, odd),
    reads = s.slices(text, seed, big),
    got = s.unwrap(frame, reads),
    want = s.letters.map((m, i) => (odd && i === 1 ? s.tricky : m)),
    right = got.length === want.length && got.every((g, i) => g === want[i])
  const show = (t: string) => t.replace(/\n/g, '↵')
  return (
    <>
      <Goal now={{ right: +right, tricky: +odd, cuts: reads.length }} />
      <div className="nw-stream">
        <p>
          <span>Sent</span>
          {want.map((m, i) => (
            <b key={i} style={{ background: paint(i) }}>
              {show(m)}
            </b>
          ))}
        </p>
        <p className="tape">
          <span>In the stream</span>
          {reads.map((r, i) => (
            <u key={i}>
              {[...r].map((c, k) => (
                <i
                  key={k}
                  className={
                    (frame === 'line' && c === '\n') || (frame === 'length' && c === ':')
                      ? 'mark'
                      : undefined
                  }
                >
                  {c === ' ' ? '·' : show(c)}
                </i>
              ))}
            </u>
          ))}
        </p>
        <p>
          <span>Understood</span>
          {got.map((m, i) => (
            <b key={i} className={m === want[i] ? 'ok' : 'bad'}>
              {show(m)}
            </b>
          ))}
        </p>
      </div>
      <Say>
        {right ? (
          <>
            <b>All three messages arrive as they were sent.</b>{' '}
            {frame === 'none'
              ? 'But only by luck. The network cuts as it likes.'
              : frame === 'line'
                ? 'The end of a line marks the end of a message.'
                : 'Each message says first how long it is. What’s inside doesn’t matter.'}
          </>
        ) : frame === 'none' ? (
          <>
            <b>The receiver takes each piece for a message.</b> But the pieces come from the network, not
            from the sender.
          </>
        ) : (
          <>
            <b>The line break inside the message was taken for its end.</b> Now there are four messages,
            and two of them are wrong.
          </>
        )}
      </Say>
      <Pick
        label="How does the receiver know where a message ends?"
        options={[
          ['none', 'It doesn’t'],
          ['line', 'A line break'],
          ['length', 'The length comes first'],
        ]}
        value={frame}
        set={mark}
      />
      <Row>
        <Toggle on={odd} set={twist}>
          The second message contains a line break
        </Toggle>
        <Toggle on={big} set={join}>
          Everything arrives in one piece
        </Toggle>
        <Do run={() => roll(reseed(seed))} off={big}>
          <Shuffle /> Cut elsewhere
        </Do>
      </Row>
    </>
  )
}

// ——— Ten thousand guests, one waiter
const steps = [2, 10, 50, 200, 1000, 5000, 10000, 20000]
const time = (ms: number) =>
  ms >= 60000
    ? n0(ms / 60000) + ' min'
    : ms >= 1000
      ? n0(ms / 1000) + ' s'
      : ms.toFixed(ms < 10 ? 1 : 0) + ' ms'
export function WaiterSim({ set: _ }: { set: Sims['waiter'] }) {
  const [staff, hire] = useState<s.Staff>('one'),
    [size, grow] = useState(3),
    [feast, want] = useState(true)
  const guests = steps[size],
    r = s.restaurant(staff, guests, feast),
    shown = Math.min(120, guests),
    per = guests / shown
  return (
    <>
      <Goal now={{ guests, memory: r.memory, wait: r.wait, feast: +feast }} />
      <Pick
        label="How are the guests served?"
        options={[
          ['one', 'One waiter, table after table'],
          ['each', 'A waiter for each table'],
          ['loop', 'One waiter, wherever somebody waves'],
          ['helpers', 'The same, plus cooks'],
        ]}
        value={staff}
        set={hire}
      />
      <div
        className="nw-tables"
        role="img"
        aria-label={`${n0(guests)} guests, ${n0(r.waiters)} waiters`}
      >
        {range(shown).map((i) => {
          const waves = i % 23 === 4,
            served = staff === 'each' || (staff === 'one' ? i === 0 : i === 4)
          return (
            <i key={i} className={waves ? 'waves' : undefined}>
              {served && <u />}
            </i>
          )
        })}
      </div>
      <Under>
        {per > 1 ? `Each table stands for ${n0(per)} guests. ` : ''}Yellow tables want something. Dots
        are waiters.
      </Under>
      <Say>
        {staff === 'one' ? (
          <>
            <b>The last guest waits {time(r.wait)}.</b> The waiter stays with each table until it’s done,
            even while the guest is only reading the menu.
          </>
        ) : staff === 'each' ? (
          <>
            <b>
              {n0(r.waiters)} waiters need{' '}
              {r.memory > 1000 ? (r.memory / 1000).toFixed(1) + ' GB' : n0(r.memory) + ' MB'} of memory.
            </b>{' '}
            {guests > 1000
              ? 'Most of them stand around, and they get in each other’s way.'
              : 'With a few guests, that’s perfectly fine.'}
          </>
        ) : r.wait > 100 ? (
          <>
            <b>One guest wants a feast, and everybody waits {time(r.wait)}.</b> The waiter is cooking, so
            nobody answers the others.
          </>
        ) : (
          <>
            <b>
              {time(r.wait)} for each of {n0(guests)} guests, with one waiter.
            </b>{' '}
            {staff === 'helpers'
              ? 'Long jobs go to the kitchen.'
              : 'Most guests don’t want anything at the moment.'}
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Memory', r.memory > 1000 ? (r.memory / 1000).toFixed(1) + ' GB' : n0(r.memory) + ' MB'],
          ['Wait', time(r.wait)],
        ]}
      />
      <Slide label="Guests at the same time" value={size} min={0} max={7} set={grow} show={n0(guests)} />
      <Row>
        <Toggle on={feast} set={want}>
          One guest wants a long calculation
        </Toggle>
      </Row>
    </>
  )
}

// ——— Try again, but not all at once
export function BackoffSim({ set: _ }: { set: Sims['backoff'] }) {
  const [rule, follow] = useState<s.Again>('second'),
    [seed, roll] = useState(1)
  const c = useMemo(() => s.comeback(rule, seed), [rule, seed]),
    x = (i: number) => 40 + (i / c.slots.length) * 350,
    y = (n: number) => 180 - Math.sqrt(Math.min(1000, n)) * 4.6
  return (
    <>
      <Goal now={{ last: Math.min(99, c.last), peak: c.peak }} />
      <Pick
        label="When does a phone try again?"
        options={[
          ['now', 'At once'],
          ['second', 'Every second'],
          ['double', 'After 0.5, 1, 2, 4 … seconds'],
          ['dice', 'The same, times a dice roll'],
        ]}
        value={rule}
        set={follow}
      />
      <Stage
        h={212}
        label={`After the server is back, up to ${n0(c.peak)} requests come in per second.`}
      >
        <rect className="nw-dead" x={x(0)} y="28" width={x(40) - x(0)} height="152" />
        <text className="nw-ink" x={(x(0) + x(40)) / 2} y="22">
          gone
        </text>
        {c.slots.map(
          (n, i) =>
            n > 0 && (
              <rect
                key={i}
                x={x(i)}
                y={y(n * 5)}
                width="1.5"
                height={180 - y(n * 5)}
                style={{ fill: n * 5 > s.canDo * 2 ? '#e4572e' : '#1fa772' }}
              />
            ),
        )}
        <path className="nw-rule" d={`M40 ${y(s.canDo)}H390`} />
        <path className="nw-grid" d="M40 28V180H390" />
        {[30, 250, 1000].map((n) => (
          <text key={n} className="nw-ink soft right" x="36" y={y(n) + 4}>
            {n}
          </text>
        ))}
        <text className="nw-ink soft" x="215" y="202">
          one minute →
        </text>
      </Stage>
      <Say>
        {c.last === Infinity ? (
          <>
            <b>The server is back, and it goes under again.</b>{' '}
            {rule === 'double'
              ? 'The pauses get longer, but all phones take the same pauses.'
              : 'All 200 phones knock at the same moment, again and again.'}
          </>
        ) : rule === 'dice' ? (
          <>
            <b>After {Math.round(c.last)} seconds, all 200 phones are served.</b> The dice spread them
            out, so nobody has to knock in vain for long.
          </>
        ) : (
          <>
            <b>They all get in after {Math.round(c.last)} seconds, but only by brute force.</b> That took{' '}
            {n0(c.total)} requests.
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Requests in all', n0(c.total)],
          ['Peak after the comeback', n0(c.peak) + ' per second'],
        ]}
      />
      <Row>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Other phones
        </Do>
      </Row>
      <Under>The dashed line is what the server can handle, 30 requests per second.</Under>
    </>
  )
}

// ——— Which end first?
export function EndianSim({ set: _ }: { set: Sims['endian'] }) {
  const [amount, count] = useState(300),
    [out, turn] = useState(false),
    [back, unturn] = useState(false),
    [mine, build] = useState<s.Order>('little'),
    [yours, equip] = useState<s.Order>('big')
  const memory = s.bytes(amount, 4, mine),
    wire = out ? s.bytes(amount, 4, 'big') : memory,
    read = back ? s.number(wire, 'big') : s.number(wire, yours)
  const cells = (list: number[]) => (
    <p className="nw-cells">
      {list.map((b, i) => (
        <i key={i} style={{ background: b ? paint(memory.indexOf(b)) : undefined }}>
          {b}
        </i>
      ))}
    </p>
  )
  const both = (['little', 'big'] as const).every((m) =>
    (['little', 'big'] as const).every((o) => {
      const w = out ? s.bytes(amount, 4, 'big') : s.bytes(amount, 4, m)
      return s.number(w, back ? 'big' : o) === amount
    }),
  )
  return (
    <>
      <Goal now={{ right: +(read === amount), always: +both, amount }} />
      <div className="nw-ends">
        <div>
          <b>Ana’s memory</b>
          {cells(memory)}
          <Pick
            label="Ana’s computer stores"
            options={[
              ['little', 'the small end first'],
              ['big', 'the big end first'],
            ]}
            value={mine}
            set={build}
          />
        </div>
        <div>
          <b>On the wire</b>
          {cells(wire)}
        </div>
        <div>
          <b>Ben reads</b>
          <p className={'nw-read' + (read === amount ? ' ok' : ' bad')}>{n0(read)}</p>
          <Pick
            label="Ben’s computer reads"
            options={[
              ['little', 'the small end first '],
              ['big', 'the big end first '],
            ]}
            value={yours}
            set={equip}
          />
        </div>
      </div>
      <Say>
        {read === amount ? (
          both ? (
            <>
              <b>
                {n0(amount)} stays {n0(amount)}, no matter who talks to whom.
              </b>{' '}
              The wire has one order, and each side translates.
            </>
          ) : (
            <>
              <b>It fits, but only for this pair.</b> Change one of the two computers and see.
            </>
          )
        ) : (
          <>
            <b>
              Ana sends {n0(amount)}, and Ben gets {n0(read)}.
            </b>{' '}
            Every bit arrived. They only read it from different ends.
          </>
        )}
      </Say>
      <Slide
        label="Ana sends the number"
        value={amount}
        min={1}
        max={70000}
        step={1}
        set={count}
        show={n0(amount)}
      />
      <Row>
        <Toggle on={out} set={turn}>
          Ana writes in network order
        </Toggle>
        <Toggle on={back} set={unturn}>
          Ben reads in network order
        </Toggle>
      </Row>
    </>
  )
}

// ——— Is there a printer here?
const kinds = [
  'laptop',
  'phone',
  'tv',
  'lamp',
  'phone',
  'camera',
  'laptop',
  'lamp',
  'speaker',
  'watch',
  'phone',
  'lamp',
  'laptop',
  'phone',
  'camera',
  'tablet',
  'lamp',
  'printer',
  'phone',
  'lamp',
  'watch',
  'laptop',
  'lamp',
  'phone',
]
export function DiscoverSim({ set: _ }: { set: Sims['discover'] }) {
  const [ask, choose] = useState<s.Ask>('all'),
    [away, split] = useState(true),
    [relay, pass] = useState(false),
    [asked, shout] = useState(false)
  const q = s.search(ask, away, relay, true),
    spot = (i: number) =>
      [28 + (i % 6) * 29.6 + (Math.floor(i / 12) ? 196 : 0), 36 + Math.floor((i % 12) / 6) * 54] as const
  const change =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v)
      shout(false)
    }
  return (
    <>
      <Goal
        now={{
          found: +(asked && q.found),
          woken: asked ? q.woken : 99,
          away: +away,
          list: +(ask === 'list'),
        }}
      />
      <Pick
        label="How does the laptop ask?"
        options={[
          ['all', 'Everybody'],
          ['group', 'Only those who joined the group'],
          ['list', 'It looks in a list'],
        ]}
        value={ask}
        set={change(choose)}
      />
      <Stage
        h={134}
        label={
          asked
            ? `${plural(q.woken, 'device')} had to wake up. The printer was ${q.found ? '' : 'not '}found.`
            : 'Twenty-four devices in the house.'
        }
      >
        <rect className="nw-house" x="10" y="10" width="184" height="106" rx="12" />
        <rect
          className={'nw-house' + (away ? ' other' : '')}
          x="206"
          y="10"
          width="184"
          height="106"
          rx="12"
        />
        {!away && <path className="nw-join" d="M188 63h24" />}
        {range(s.devices).map((i) => (
          <Device
            key={i}
            at={spot(i)}
            kind={kinds[i]}
            r={13}
            tone={
              i === 0
                ? 'lit'
                : asked && i === s.printer && q.found
                  ? 'good'
                  : asked && q.awake[i]
                    ? 'hot'
                    : asked && q.heard[i]
                      ? 'plain'
                      : 'idle'
            }
          />
        ))}
        <text className="nw-ink soft" x="102" y="130">
          {away ? 'Family network' : 'One network'}
        </text>
        <text className="nw-ink soft" x="298" y="130">
          {away ? 'Network for devices' : ''}
        </text>
      </Stage>
      <Say>
        {!asked ? (
          <>The laptop at the top left is looking for the printer. It doesn’t know its address.</>
        ) : q.found ? (
          <>
            <b>Found. {q.woken === 1 ? 'One device' : `${q.woken} devices`} had to wake up for it.</b>{' '}
            {ask === 'all'
              ? 'Each lamp and each watch had to read the question.'
              : ask === 'list'
                ? 'But somebody has to keep the list up to date.'
                : 'Only devices that have something to offer listen in this group.'}
          </>
        ) : (
          <>
            <b>No answer.</b> The question stops at the router. The printer is in the other network, five
            meters away.
          </>
        )}
      </Say>
      <Row>
        <Do main run={() => shout(true)} off={asked}>
          <Megaphone /> Is there a printer here?
        </Do>
      </Row>
      <Row>
        <Toggle on={away} set={change(split)}>
          Devices have their own network
        </Toggle>
        <Toggle on={relay} set={change(pass)}>
          The router passes on questions to the group
        </Toggle>
      </Row>
    </>
  )
}

// ——— One address, many machines
export function BalancerSim({ set: _ }: { set: Sims['balancer'] }) {
  const [deal, choose] = useState<s.Deal>('turn'),
    [fault, breakIt] = useState<s.Fault>('slow'),
    [check, ask] = useState(false),
    [seed, roll] = useState(1)
  const now = s.balance(deal, fault, check, seed),
    worst = (['slow', 'broken'] as const).map((f) => s.balance(deal, f, check, seed)),
    top = Math.max(...now.got),
    y = [34, 86, 138, 190]
  return (
    <>
      <Goal
        now={{
          failed: Math.max(...worst.map((w) => w.failed)),
          wait: Math.max(...worst.map((w) => w.wait)),
        }}
      />
      <Pick
        label="Who gets the next guest?"
        options={[
          ['turn', 'Each in turn'],
          ['least', 'The least busy one'],
          ['hash', 'Always the same one per guest'],
        ]}
        value={deal}
        set={choose}
      />
      <Stage h={222} label={`Four servers got ${now.got.join(', ')} of 600 requests.`}>
        <Cable a={[44, 112]} b={[136, 112]} wide={9} tone="hot" />
        {y.map((b, i) => (
          <Cable
            key={i}
            a={[136, 112]}
            b={[262, b]}
            wide={1.5 + (now.got[i] / 600) * 26}
            tone={fault === 'broken' && i === 2 ? 'bad' : fault === 'slow' && i === 1 ? 'lit' : 'good'}
          />
        ))}
        <Device at={[44, 112]} kind="phone" name="Guests" />
        <Device at={[136, 112]} kind="balancer" />
        <text className="nw-ink" x="128" y="82">
          203.0.113.80
        </text>
        {y.map((b, i) => (
          <g key={i}>
            <Device
              at={[262, b]}
              kind="server"
              r={17}
              tone={
                fault === 'broken' && i === 2 ? 'bad' : fault === 'slow' && i === 1 ? 'lit' : 'plain'
              }
            />
            <rect className="nw-frame" x="288" y={b - 9} width="74" height="18" rx="4" />
            <rect
              x="289"
              y={b - 8}
              width={(72 * now.got[i]) / top}
              height="16"
              rx="3"
              style={{ fill: paint(i) }}
            />
            <text className="nw-ink left" x="367" y={b + 5}>
              {now.got[i]}
            </text>
            {((fault === 'broken' && i === 2) || (fault === 'slow' && i === 1)) && (
              <text className="nw-ink soft left" x="290" y={b + 24}>
                {fault === 'broken' ? 'only errors' : '5 times slower'}
              </text>
            )}
          </g>
        ))}
      </Stage>
      <Say>
        {now.failed > 2 ? (
          <>
            <b>{Math.round(now.failed)}% of the guests get an error.</b>{' '}
            {deal === 'least'
              ? 'The broken one is done in a flash with each guest. So it always looks the least busy.'
              : 'Nobody has noticed that one server is broken.'}
          </>
        ) : now.wait > 60 ? (
          <>
            <b>The unlucky ones wait {time(now.wait)}.</b>{' '}
            {deal === 'hash'
              ? 'Some guests come far more often than others, and they all land on the same machine.'
              : 'The slow one gets as much work as all the others.'}
          </>
        ) : (
          <>
            <b>Hardly any errors, and nobody waits longer than {time(Math.max(1, now.wait))}.</b>
          </>
        )}
      </Say>
      <Pick
        label="What’s wrong today?"
        options={[
          ['none', 'Nothing'],
          ['slow', 'One is slow'],
          ['broken', 'One only sends errors'],
        ]}
        value={fault}
        set={breakIt}
      />
      <Row>
        <Toggle on={check} set={ask}>
          Ask each server regularly if it’s well
        </Toggle>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Another hour
        </Do>
      </Row>
    </>
  )
}

// ——— Did the ball hit?
export function LagSim({ set }: { set: Sims['lag'] }) {
  const [ping, move] = useState(set.ping ?? 80),
    [speed, tick] = useState(0),
    [rewind, turn] = useState(false),
    [limit, cap] = useState(200)
  const ticks = [20, 30, 64, 128][speed],
    r = s.shot({ ping, ticks, rewind, limit }),
    x = (m: number) => 90 + m * 118,
    old = 0,
    real = (r.behind / 1000) * s.pace,
    then = (r.old / 1000) * s.pace,
    judged = then - (r.back / 1000) * s.pace
  const runner = (m: number, kind: string) => (
    <g className={'nw-runner ' + kind} transform={`translate(${x(m)} 0)`}>
      <circle cy="62" r="13" />
      <path d="M-24 82q24 -12 48 0v46h-48z" />
    </g>
  )
  return (
    <>
      <Goal now={{ hit: +r.hit, ping, unfair: r.unfair }} />
      <Stage h={206} label={`The shot is ${r.hit ? 'a hit' : 'a miss'}.`}>
        <path className="nw-grid" d="M10 130H392" />
        {runner(old, 'seen')}
        {then > 0.1 && runner(then, 'late')}
        {rewind && runner(judged, 'judged')}
        <g transform={`translate(${x(old)} 100)`} className="nw-scope">
          <circle r="15" />
          <path d="M0 -21V21M-21 0H21" />
        </g>
        <text className="nw-ink" x={x(old)} y="38">
          On your screen
        </text>
        {then > 0.72 && (
          <text className="nw-ink" x={x(then)} y="38">
            On the server
          </text>
        )}
        <path className="nw-back" d={`M${x(old)} 148H${x(then)}`} />
        <text className="nw-ink soft" x={(x(old) + x(then)) / 2} y="168">
          {r.off.toFixed(2)} m, {Math.round(r.old)} ms old
        </text>
        {!r.hit && <Cross at={[x(judged), 100]} r={9} />}
        <text className="nw-ink soft" x={x(real)} y="196">
          {real > 0.05 ? '▲ really here when you fired' : ''}
        </text>
      </Stage>
      <Say>
        {r.hit ? (
          rewind ? (
            <>
              <b>
                Hit. The server goes back {Math.round(r.back)} ms and looks at your picture of the world.
              </b>{' '}
              {r.unfair > 130
                ? 'But the runner may have been behind a wall for that long.'
                : 'For the runner, that’s hardly noticeable.'}
            </>
          ) : (
            <>
              <b>Hit. The delay is so short that the runner hasn’t left their place yet.</b>
            </>
          )
        ) : (
          <>
            <b>Miss, although your crosshair was right on the target.</b> On the server, the runner is{' '}
            {r.miss.toFixed(1)} m further on.
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Your picture is old', Math.round(r.old) + ' ms'],
          ['Hit after taking cover', r.unfair ? 'up to ' + Math.round(r.unfair) + ' ms' : 'never'],
        ]}
      />
      <Slide label="Your ping" value={ping} min={5} max={250} step={5} set={move} show={ping + ' ms'} />
      <Slide label="Updates per second" value={speed} min={0} max={3} set={tick} show={String(ticks)} />
      <Row>
        <Toggle on={rewind} set={turn}>
          <Crosshair /> The server turns back time
        </Toggle>
      </Row>
      {rewind && (
        <Slide
          label="At most"
          value={limit}
          min={50}
          max={400}
          step={10}
          set={cap}
          show={limit + ' ms'}
        />
      )}
    </>
  )
}
