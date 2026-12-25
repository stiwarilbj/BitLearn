import { useMemo, useState } from 'react'
import { Clock, Hand, MessageCircle, Phone, PhoneOff, Scissors, Shuffle } from 'lucide-react'
import {
  Do,
  Goal,
  Hit,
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
  Transport,
  useClock,
} from './kit'
import { Cable, Cross, Device, n0, Parcel, Under } from './Gear'
import type { Sims } from './model'
import { reseed } from './goal'
import * as r from './reliable'

const poly = (points: (readonly [number, number])[]) =>
  'M' + points.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L')

// ——— One missing piece
export function RepeatSim({ set: _ }: { set: Sims['repeat'] }) {
  const [mode, mend] = useState<r.Mend>('one'),
    [window, open] = useState(6),
    [lost, lose] = useState<number[]>([2, 5])
  const { rounds, sent, extra } = r.repeat(mode, window, lost),
    count = rounds.length
  return (
    <>
      <Goal now={{ rounds: count, extra, lost: lost.length }} />
      <Pick
        label="What happens after a loss?"
        options={[
          ['one', 'Send one, wait for the receipt'],
          ['back', 'Go back and send all again'],
          ['pick', 'Send only what’s missing'],
        ]}
        value={mode}
        set={mend}
      />
      <div className="nw-pieces" role="group" aria-label="Which pieces get lost on their first journey?">
        <span>Gets lost:</span>
        {range(r.pieces).map((n) => (
          <button
            key={n}
            aria-pressed={lost.includes(n)}
            onClick={() => lose(lost.includes(n) ? lost.filter((x) => x !== n) : [...lost, n])}
          >
            {n + 1}
          </button>
        ))}
      </div>
      <div
        className="nw-rounds"
        role="img"
        aria-label={`${plural(count, 'round')}, ${sent} pieces sent`}
      >
        {rounds.map((row, i) => (
          <p key={i}>
            <span>{i + 1}</span>
            {range(r.pieces).map((n) => {
              const cell = row.find((c) => c.n === n)
              return (
                <i key={n} className={cell?.state}>
                  {cell ? n + 1 : ''}
                </i>
              )
            })}
          </p>
        ))}
      </div>
      <Say>
        <b>
          {plural(count, 'round')}, and {plural(sent, 'piece')} sent for {r.pieces}.
        </b>{' '}
        {mode === 'one'
          ? 'Nothing is wasted except time. On a long line, each round is a journey there and back.'
          : mode === 'back'
            ? extra > lost.length
              ? `${extra - lost.length} of them had arrived safely, but the receiver threw them away.`
              : 'This time, nothing was thrown away.'
            : 'The receiver keeps what it has and says what’s missing.'}
      </Say>
      <Slide
        label="Pieces on their way at once"
        value={window}
        min={2}
        max={12}
        set={open}
        off={mode === 'one'}
      />
      <ul className="nw-key">
        <li>
          <i style={{ background: '#7fe5b4' }} /> Arrived
        </li>
        <li>
          <i style={{ background: '#e4572e' }} /> Lost
        </li>
        <li>
          <i className="waste" /> Arrived, but thrown away
        </li>
      </ul>
    </>
  )
}

// ——— How long is too long?
export function RtoSim({ set: _ }: { set: Sims['rto'] }) {
  const [mode, pick] = useState<r.Timer>('fixed'),
    [fixed, turn] = useState(150),
    [seed, roll] = useState(3)
  const list = useMemo(() => r.answers(seed), [seed]),
    { rows, early, idle } = r.timer(mode, fixed, list),
    x = (i: number) => 34 + i * 3.96,
    y = (t: number) => 186 - (Math.min(t, 420) / 420) * 156
  return (
    <>
      <Goal now={{ early, idle, learned: +(mode !== 'fixed') }} />
      <Pick
        label="How does the sender choose its limit?"
        options={[
          ['fixed', 'Always the same'],
          ['double', 'Twice the average'],
          ['learn', 'Average plus wobble'],
        ]}
        value={mode}
        set={pick}
      />
      <Stage
        h={212}
        label={`${plural(early, 'packet')} sent again for nothing. After a loss, ${n0(idle)} ms of idle waiting.`}
      >
        <path className="nw-grid" d="M34 26V186H392" />
        {rows.map((p, i) =>
          p.lost ? (
            <path key={i} className="nw-gap" d={`M${x(i)} 186V${y(p.limit)}`} />
          ) : (
            <circle
              key={i}
              cx={x(i)}
              cy={y(p.time)}
              r={p.early ? 4.6 : 2.9}
              style={{ fill: p.early ? '#e4572e' : '#3f7de8' }}
            />
          ),
        )}
        <path
          className="nw-curve"
          style={{ stroke: '#ffb400' }}
          d={poly(rows.map((p, i) => [x(i), y(p.limit)] as const))}
        />
        <text className="nw-ink soft left" x="40" y="20">
          Answers (dots) and the limit (line), in ms
        </text>
        <text className="nw-ink soft right" x="30" y={y(200) + 4}>
          200
        </text>
        <text className="nw-ink soft" x="212" y="206">
          a walk through the city →
        </text>
      </Stage>
      <Say>
        {early > 8 ? (
          <>
            <b>{early} packets are sent again, although their answers were on the way.</b> Impatience
            creates traffic.
          </>
        ) : idle > 110 ? (
          <>
            <b>
              Hardly any false alarms, but after a real loss, {n0(idle)} ms pass with nothing happening.
            </b>
          </>
        ) : (
          <>
            <b>The limit follows the road.</b>{' '}
            {early ? `Only ${plural(early, 'false alarm')}, ` : 'No false alarm, '}
            and a loss is noticed after {n0(idle)} ms extra.
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Sent again for nothing', String(early)],
          ['Idle after a real loss', n0(idle) + ' ms'],
        ]}
      />
      {mode === 'fixed' && (
        <Slide
          label="Limit"
          value={fixed}
          min={40}
          max={420}
          step={10}
          set={turn}
          show={fixed + ' ms'}
        />
      )}
      <Row>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Another walk
        </Do>
      </Row>
      <Under>A red dot came after the limit. A dotted bar is a packet that really got lost.</Under>
    </>
  )
}

// ——— The receiver says stop
export function BrimSim({ set: _ }: { set: Sims['brim'] }) {
  const [d, put] = useState(r.desk),
    [pace, read] = useState(1),
    [heed, listen] = useState(false)
  const done = d.read + d.lost >= r.letter,
    next = () => put((x) => r.deliver(x, pace, heed)),
    [on, play] = useClock(() => {
      next()
      return !done
    }, 420)
  const last = d.log[d.log.length - 1],
    room = r.shelf - d.stored
  return (
    <>
      <Goal now={{ stops: d.stops, read: d.read, lost: d.lost }} />
      <Stage
        h={196}
        label={`${d.stored} of ${r.shelf} places are taken. ${d.read} pieces read, ${d.lost} lost.`}
      >
        <Cable
          a={[52, 66]}
          b={[196, 66]}
          tone={last?.sent ? 'hot' : 'plain'}
          wide={last?.sent ? 5 : 3}
        />
        <Device at={[40, 66]} kind="server" name="Sender" under={`${r.letter - d.sent} left`} />
        {!!last?.sent && <Parcel a={[60, 66]} b={[190, 66]} part={0.5} text={'×' + last.sent} />}
        <rect className="nw-tray" x="200" y="26" width="118" height="82" rx="9" />
        {range(r.shelf).map((i) => (
          <rect
            key={i}
            className={'nw-place' + (i < d.stored ? ' on' : '')}
            x={208 + (i % 4) * 26.5}
            y={34 + Math.floor(i / 4) * 23.5}
            width="22"
            height="18"
            rx="4"
          />
        ))}
        <text className="nw-ink soft" x="259" y="126">
          Buffer
        </text>
        <Device at={[364, 66]} kind="laptop" name="Program" under={`reads ${pace}`} />
        <path className="nw-back" d="M250 148H58" />
        <text className={'nw-ink' + (room ? '' : ' wrong')} x="154" y="169">
          “I have room for {room} more.”
        </text>
        {!!d.lost && (
          <>
            <Cross at={[210, 18]} r={7} />
            <text className="nw-ink wrong left" x="222" y="22">
              {d.lost} fell off
            </text>
          </>
        )}
      </Stage>
      <div className="nw-trace" role="img" aria-label="How much was sent in each step">
        {range(26).map((i) => {
          const s = d.log[i]
          return (
            <i key={i}>
              {s && (
                <u
                  style={{ height: 6 + s.sent * 11 + 'px', background: s.sent ? paint(1) : '#e4572e' }}
                />
              )}
            </i>
          )
        })}
      </div>
      <Say>
        {done ? (
          d.lost ? (
            <>
              <b>{d.lost} of 40 pieces fell off the table.</b> The network did its job. The receiver had
              no room.
            </>
          ) : (
            <>
              <b>All 40 pieces are read, and nothing was lost.</b>{' '}
              {d.stops ? `The sender paused ${plural(d.stops, 'time')}.` : ''}
            </>
          )
        ) : !d.log.length ? (
          <>The program reads slowly. The sender could send 4 pieces per step.</>
        ) : last?.sent === 0 ? (
          <>
            <b>No room, no packets.</b> The sender waits and asks now and then whether something has
            changed.
          </>
        ) : (
          <>Each answer says how much room is left.</>
        )}
      </Say>
      <Transport
        on={on}
        turn={play}
        step={next}
        reset={() => {
          play(false)
          put(r.desk())
        }}
        done={done}
        fresh={!d.log.length}
      />
      <Slide label="Pieces read per step" value={pace} min={0} max={6} set={read} />
      <Row>
        <Toggle
          on={heed}
          set={(v) => {
            listen(v)
            put(r.desk())
          }}
        >
          The sender listens to the receiver
        </Toggle>
      </Row>
    </>
  )
}

// ——— A saw with soft teeth
export function SawtoothSim({ set: _ }: { set: Sims['sawtooth'] }) {
  const [up, rise] = useState<r.Up>('add'),
    [down, fall] = useState<r.Down>('take'),
    [keep, cut] = useState(50),
    [at, go] = useState(220)
  const { path, use, fair } = r.pair(up, down, keep / 100),
    [on, play] = useClock(() => {
      go((t) => Math.min(220, t + 2))
      return at < 218
    }, 40)
  const seen = path.slice(0, at + 1),
    now = seen[seen.length - 1],
    px = (v: number) => 34 + v * 1.5,
    py = (v: number) => 186 - v * 1.5,
    tx = (i: number) => 226 + (i / 220) * 166,
    ty = (v: number) => 186 - v * 1.5
  return (
    <>
      <Goal now={{ use, fair }} />
      <Pick
        label="If there’s room"
        options={[
          ['add', 'Add a little'],
          ['times', 'Grow by a few percent'],
        ]}
        value={up}
        set={rise}
      />
      <Pick
        label="If something’s lost"
        options={[
          ['take', 'Both give up the same amount'],
          ['cut', 'Both give up the same share'],
        ]}
        value={down}
        set={fall}
      />
      <Stage h={214} label={`Ana sends ${Math.round(now.a)}, Ben ${Math.round(now.b)} of 100.`}>
        <path className="nw-grid" d="M34 28V186H190" />
        <path className="nw-rule bad" d={`M${px(0)} ${py(100)}L${px(100)} ${py(0)}`} />
        <path className="nw-rule" d={`M${px(0)} ${py(0)}L${px(100)} ${py(100)}`} />
        <path className="nw-curve thin" d={poly(seen.map((p) => [px(p.a), py(p.b)] as const))} />
        <circle className="nw-dot" cx={px(now.a)} cy={py(now.b)} r="6" />
        <text className="nw-ink soft" x="112" y="204">
          Ana →
        </text>
        <text className="nw-ink soft left" x="24" y="21">
          Ben ↑
        </text>
        <text className="nw-ink soft right" x="196" y="40">
          fair
        </text>
        <path className="nw-grid" d="M226 28V186H392" />
        {(['a', 'b'] as const).map((k, i) => (
          <path
            key={k}
            className="nw-curve thin"
            style={{ stroke: i ? '#1fa772' : '#ffb400' }}
            d={poly(seen.map((p, t) => [tx(t), ty(p[k])] as const))}
          />
        ))}
        <text className="nw-ink soft" x="309" y="204">
          time →
        </text>
        <text className="nw-ink soft left" x="232" y="21">
          Ana and Ben
        </text>
      </Stage>
      <Say>
        <b>
          The smaller one gets {Math.round(fair)}% of what the bigger one gets, and {Math.round(use)}% of
          the line is used.
        </b>{' '}
        {fair > 90
          ? 'Nobody arranged this. It follows from the rule.'
          : 'The rule keeps the difference alive, so the first one stays ahead.'}
      </Say>
      <Slide
        label="After a loss, keep"
        value={keep}
        min={30}
        max={95}
        step={5}
        set={cut}
        show={keep + '%'}
      />
      <Row>
        <Do
          main
          run={() => {
            go(0)
            play(true)
          }}
          off={on}
        >
          Watch it from the start
        </Do>
      </Row>
      <Under>On the left, each point shows what both send. Beyond the red line, it’s too much.</Under>
    </>
  )
}

// ——— Loss or delay?
const losses = [0, 0.01, 0.1, 1] // percent
export function CubicSim({ set }: { set: Sims['cubic'] }) {
  const [who, choose] = useState<'0' | '1' | '2'>('0'),
    [trip, move] = useState(set.trip ?? 100),
    [bad, spoil] = useState(set.bad ?? 1),
    [seed, roll] = useState(2)
  const all = useMemo(
      () => [0, 1, 2].map((w) => r.minute(w, trip, losses[bad], seed)),
      [trip, bad, seed],
    ),
    now = all[+who],
    x = (t: number) => 36 + (t / 60000) * 354,
    y = (s: number) => 184 - Math.min(2.1, s) * 74
  return (
    <>
      <Goal now={{ use: now.use, wait: now.wait, trip, bad }} />
      <Pick
        label="Who’s driving?"
        options={r.drivers.map((d, i) => [String(i) as '0', d] as const)}
        value={who}
        set={choose}
      />
      <Stage h={212} label={`${r.drivers[+who]} uses ${Math.round(now.use)}% of the line.`}>
        <path className="nw-grid" d="M36 24V184H392" />
        <path className="nw-rule" d={`M36 ${y(1)}H392`} />
        <path className="nw-rule bad" d={`M36 ${y(2)}H392`} />
        {all.map((m, i) => (
          <path
            key={i}
            className="nw-curve thin"
            style={{ stroke: ['#e4572e', '#3f7de8', '#1fa772'][i], opacity: i === +who ? 1 : 0.22 }}
            d={poly(m.line.map((p) => [x(p.t), y(p.size)] as const))}
          />
        ))}
        <text className="nw-ink soft back right" x="388" y={y(1) + 34}>
          line full
        </text>
        <text className="nw-ink soft back right" x="388" y={y(2) - 6}>
          buffer full
        </text>
        <text className="nw-ink soft" x="212" y="204">
          one minute →
        </text>
      </Stage>
      <Say>
        <b>
          {r.drivers[+who]} uses {now.use < 10 ? now.use.toFixed(1) : Math.round(now.use)}% of the line
          and makes packets wait {Math.round(now.wait)} ms.
        </b>{' '}
        {who === '2'
          ? 'It measures speed and delay, and a stray loss doesn’t bother it.'
          : now.use < 50
            ? 'It takes each lost packet for a jam, even if it was only a bad cable.'
            : now.wait > 20
              ? 'It fills the buffer until something drops.'
              : 'On short, clean lines, that’s good enough.'}
      </Say>
      <Slide
        label="There and back"
        value={trip}
        min={10}
        max={250}
        step={10}
        set={move}
        show={trip + ' ms'}
      />
      <Slide
        label="Lost by accident"
        value={bad}
        min={0}
        max={3}
        set={spoil}
        show={['none', '1 in 10,000', '1 in 1,000', '1 in 100'][bad]}
      />
      <Row>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Another minute
        </Do>
      </Row>
    </>
  )
}

// ——— Tiny packets
export function NagleSim({ set: _ }: { set: Sims['nagle'] }) {
  const [split, cut] = useState(true),
    [collect, gather] = useState(true),
    [lazy, rest] = useState(true)
  const q = r.request({ split, collect, lazy }),
    t = r.typing(collect),
    y = (ms: number) => 44 + ms * 2.55
  return (
    <>
      <Goal now={{ time: q.time, packets: q.packets, collect: +collect }} />
      <Stage h={216} label={`The answer is back after ${q.time} ms.`}>
        <path className="nw-life" d="M96 40V206M304 40V206" />
        <Device at={[96, 22]} kind="laptop" r={16} />
        <Device at={[304, 22]} kind="server" r={16} />
        {q.posts.map((p, i) => {
          const [a, b] = p.from ? [304, 96] : [96, 304]
          return (
            <g key={i} className={p.soft ? 'nw-soft' : undefined}>
              <path className="nw-shot" d={`M${a} ${y(p.at)}L${b} ${y(p.to)}`} />
              <circle className="nw-tip" cx={b} cy={y(p.to)} r="4" />
              <text
                className={'nw-ink' + (p.from ? ' left' : ' right')}
                x={p.from ? 314 : 86}
                y={y(p.at) + 4 + (p.say === 'Body' && p.at < 1 ? 12 : 0)}
              >
                {p.say}
              </text>
            </g>
          )
        })}
        {q.time > 30 && (
          <text className="nw-ink wrong" x="200" y="112">
            40 ms of politeness
          </text>
        )}
      </Stage>
      <Say>
        <b>
          {q.time.toFixed(0)} ms, with {plural(q.packets, 'packet')} for the request.
        </b>{' '}
        {q.time > 30
          ? 'One side waits for a receipt, and the other side waits to have something to say with it.'
          : split
            ? collect
              ? 'It works, but one round is still wasted.'
              : 'Quick, but at the price of many tiny packets everywhere else.'
            : 'Written in one go, there’s nothing to wait for. No setting had to be touched.'}
      </Say>
      <Row>
        <Toggle on={split} set={cut}>
          The program writes head and body separately
        </Toggle>
        <Toggle on={collect} set={gather}>
          Collect small bits before sending (Nagle)
        </Toggle>
        <Toggle on={lazy} set={rest}>
          Wait a moment with the receipt
        </Toggle>
      </Row>
      <div className="nw-typed">
        <span>
          Meanwhile, somebody types 24 letters over a satellite. <b>{plural(t.packets, 'packet')}</b>,{' '}
          {t.bytes} bytes for 24 letters:
        </span>
        <p>
          {t.sizes.map((n, i) => (
            <i key={i} style={{ width: 8 + n * 11 + 'px', background: paint(n > 1 ? 2 : 3) }}>
              {n > 1 ? n : ''}
            </i>
          ))}
        </p>
      </div>
    </>
  )
}

// ——— Hello, goodbye and silence
const anaSays = {
    closed: 'No connection yet',
    asking: 'Asking',
    open: 'Connected',
    leaving: 'Said goodbye, no answer',
    half: 'Only listening now',
    resting: 'Waiting a minute, just in case',
    gone: 'Forgotten',
  } as const,
  serverSays = {
    listening: 'Waiting for guests',
    asked: 'Asked',
    open: 'Connected',
    told: 'Ana is done, am I?',
    last: 'Saying goodbye',
    closed: 'Forgotten',
  } as const,
  formal = {
    half: 'FIN-WAIT-2',
    resting: 'TIME-WAIT',
    open: 'ESTABLISHED',
    told: 'CLOSE-WAIT',
    leaving: 'FIN-WAIT-1',
    listening: 'LISTEN',
  } as Record<string, string>
export function StatesSim({ set: _ }: { set: Sims['states'] }) {
  const [l, live] = useState(r.birth),
    [probe, ask] = useState(false)
  const act = (a: r.Act) => () => live(r.live(l, a, probe)),
    over = l.opened && l.ana === 'gone' && l.server === 'closed',
    ghost = l.opened && l.ana === 'gone' && l.server === 'open'
  return (
    <>
      <Goal now={{ clean: +(over && l.cable), over: +over, ghost: +ghost }} />
      <Stage h={222} label={`Ana: ${anaSays[l.ana]}. Server: ${serverSays[l.server]}.`}>
        <Cable
          a={[76, 30]}
          b={[324, 30]}
          tone={l.cable ? (l.ana === 'open' ? 'good' : 'plain') : 'bad'}
        />
        {!l.cable && <Cross at={[200, 30]} />}
        <Device
          at={[76, 30]}
          kind="laptop"
          tone={l.ana === 'gone' || l.ana === 'closed' ? 'idle' : 'lit'}
        />
        <Device
          at={[324, 30]}
          kind="server"
          tone={l.server === 'open' || l.server === 'told' ? 'lit' : 'plain'}
        />
        {[
          [76, anaSays[l.ana], formal[l.ana] ?? 'CLOSED'],
          [324, serverSays[l.server], formal[l.server] ?? 'CLOSED'],
        ].map(([x, say, code], i) => (
          <g key={i}>
            <text className="nw-ink" x={x} y="72" style={{ fontWeight: 700 }}>
              {say}
            </text>
            <text className="nw-ink soft mono" x={x} y="90" style={{ fontSize: 11.5 }}>
              {code}
            </text>
          </g>
        ))}
        <path className="nw-life" d="M116 102V218M284 102V218" />
        {l.log.map((m, i) => {
          const y = 114 + i * 15
          return (
            <g key={i}>
              <path
                className={'nw-shot' + (m.lost ? ' lost' : '')}
                d={m.from ? `M284 ${y}H${m.lost ? 200 : 124}` : `M116 ${y}H${m.lost ? 200 : 276}`}
              />
              {!m.lost && <circle className="nw-tip" cx={m.from ? 120 : 280} cy={y} r="3.4" />}
              <text className="nw-ink back" x="200" y={y + 4} style={{ fontSize: 11.5 }}>
                {m.say}
              </text>
            </g>
          )
        })}
      </Stage>
      <Say>
        {ghost ? (
          <>
            <b>The server still believes that Ana is there.</b> Nobody told it otherwise. Silence looks
            like a guest who isn’t saying anything.
          </>
        ) : over ? (
          <>
            <b>Both have forgotten each other.</b>{' '}
            {l.cable ? 'That’s a clean ending.' : 'The server asked twice, heard nothing and gave up.'}
          </>
        ) : l.server === 'told' ? (
          <>
            <b>Ana is done, but the server may still talk.</b> If its program forgets to hang up, this
            stays open forever.
          </>
        ) : l.ana === 'resting' ? (
          <>
            <b>Ana waits a while.</b> If the last receipt got lost, the server will ask again.
          </>
        ) : l.ana === 'open' && !l.cable ? (
          <>
            <b>The cable is gone, and nobody notices.</b> As long as no one sends anything, nothing is
            missing.
          </>
        ) : l.ana === 'open' ? (
          <>
            <b>Three messages, and both know that the other one is there.</b>
          </>
        ) : l.ana === 'leaving' ? (
          <>
            <b>Ana’s goodbye never arrives.</b> They’ll try a few times and then give up.
          </>
        ) : (
          <>Nothing connects the two yet. Let Ana call.</>
        )}
      </Say>
      <Row>
        <Do main run={act('call')} off={l.ana !== 'closed'}>
          <Phone /> Ana calls
        </Do>
        <Do run={act('talk')} off={l.ana !== 'open'}>
          <MessageCircle /> Say something
        </Do>
        <Do run={act('bye')} off={l.ana !== 'open'}>
          <Hand /> Ana hangs up
        </Do>
        <Do run={act('byeToo')} off={l.server !== 'told'}>
          <PhoneOff /> The server hangs up
        </Do>
        <Do run={act('cut')} off={!l.cable || l.ana !== 'open'}>
          <Scissors /> Cut the cable
        </Do>
        <Do run={act('wait')} off={!l.opened || over}>
          <Clock /> Time passes
        </Do>
        <Reset run={() => live(r.birth())} off={!l.opened} />
      </Row>
      <Row>
        <Toggle on={probe} set={ask}>
          The server asks now and then: “Still there?”
        </Toggle>
      </Row>
    </>
  )
}

// ——— Ten gigabits, and nobody gets them
const size = (kb: number) => (kb >= 1024 ? kb / 1024 + ' MB' : kb + ' KB')
const fast = (m: number) =>
  m === Infinity
    ? 'no limit'
    : m >= 1000
      ? (m / 1000).toFixed(1) + ' Gbit/s'
      : m.toFixed(m < 10 ? 1 : 0) + ' Mbit/s'
export function LongfatSim({ set }: { set: Sims['longfat'] }) {
  const [trip, move] = useState(set.trip ?? 150),
    [window, open] = useState(0),
    [bad, clean] = useState(2),
    [many, split] = useState(1),
    [smart, drive] = useState(false),
    [disk, buy] = useState(500)
  const loss = [0, 0.0001, 0.001, 0.01][bad],
    { parts, speed, limit } = r.haul({ trip, window: r.windows[window], loss, many, smart, disk }),
    hours = (5e12 * 8) / (speed * 1e6) / 3600,
    names = {
      line: 'The line',
      disk: 'The disks',
      window: 'The window',
      loss: 'Fear of losses',
    } as const
  const long = (m: number) =>
    Math.min(100, Math.max(2, (100 * (Math.log10(Math.min(m, 30000)) - 0.3)) / 4.2))
  return (
    <>
      <Goal now={{ speed, many, trip }} />
      <div
        className="nw-limits"
        role="img"
        aria-label={`The transfer runs at ${fast(speed)}, limited by ${names[limit]}`}
      >
        {(Object.keys(names) as (keyof typeof names)[]).map((k) => (
          <p key={k} className={k === limit ? 'low' : undefined}>
            <span>{names[k]}</span>
            <i>
              <u style={{ width: long(parts[k]) + '%' }} />
            </i>
            <b>{fast(parts[k])}</b>
          </p>
        ))}
      </div>
      <Say>
        <b>
          {fast(speed)}. For 5 terabytes, that takes{' '}
          {hours > 48
            ? plural(Math.round(hours / 24), 'day')
            : hours < 1.95
              ? n0(hours * 60) + ' minutes'
              : hours.toFixed(1) + ' hours'}
          .
        </b>{' '}
        {
          {
            line: 'Now the line itself is the limit. That’s what you’ve paid for.',
            disk: 'The network could do more, but the disks can’t deliver it.',
            window: 'The sender may only have this much on its way, and then has to wait for receipts.',
            loss: 'Each lost packet cuts the speed, and on a long way, it takes minutes to recover.',
          }[limit]
        }
      </Say>
      <Slide label="Window" value={window} min={0} max={6} set={open} show={size(r.windows[window])} />
      <Slide
        label="Disks"
        value={disk}
        min={100}
        max={3000}
        step={100}
        set={buy}
        show={n0(disk) + ' MB/s'}
      />
      <Slide label="Connections at once" value={many} min={1} max={32} set={split} />
      <Slide label="There and back" value={trip} min={1} max={300} set={move} show={trip + ' ms'} />
      <Slide
        label="Lost by accident"
        value={bad}
        min={0}
        max={3}
        set={clean}
        show={['none', '1 in a million', '1 in 100,000', '1 in 10,000'][bad]}
      />
      <Row>
        <Toggle on={smart} set={drive}>
          A driver that measures instead of panicking (BBR)
        </Toggle>
      </Row>
      <Under>Each step to the right in the bars means ten times as much.</Under>
    </>
  )
}
