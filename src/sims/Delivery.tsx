import { createElement, useState } from 'react'
import { Database, FileText, Image, KeyRound, Music, Printer, Store, Wrench } from 'lucide-react'
import {
  Count,
  Do,
  Goal,
  Options,
  paint,
  Pick,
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
import { Ladder, type Mail } from './Nets'
import {
  chunk,
  concert,
  crowd,
  files,
  first,
  flow,
  greetings,
  knock,
  levels,
  line,
  list,
  ports,
  race,
  replies,
  safe,
  ship,
  tickMs,
  track,
  weave,
  windows,
  type Doors,
  type Greeting,
  type Habit,
  type Port,
  type Rule,
  type Mend,
} from './delivery'
import type { Sims } from './model'

const doorFace = { 443: Store, 22: KeyRound, 5432: Database, 631: Printer, 8080: Wrench }
const start: Doors = {
  443: { runs: true, rule: 'none' },
  22: { runs: true, rule: 'all' },
  5432: { runs: true, rule: 'all' },
  631: { runs: true, rule: 'all' },
  8080: { runs: false, rule: 'all' },
}
const heard = { open: 'opens', refused: '“nobody here”', silent: 'silence' }
export function DoorsSim({ set }: { set: Sims['doors'] }) {
  const [all, change] = useState<Doors>({ ...start, ...set.doors }),
    [from, stand] = useState<'stranger' | 'office'>('stranger')
  const s = safe(all)
  const seen = list.filter((p) => knock(all[p], from) !== 'silent').length
  return (
    <>
      <Goal
        now={{
          shop: +s.shop,
          login: +s.login,
          leaks: s.leaks,
          base: +s.base,
          seen: from === 'stranger' ? seen : 9,
        }}
      />
      <Pick
        label="Knock at every door as"
        options={[
          ['stranger', 'somebody on the internet'],
          ['office', 'your own office'],
        ]}
        value={from}
        set={stand}
      />
      <div className="nt-doors">
        {list.map((p) => {
          const Face = doorFace[p],
            k = knock(all[p], from),
            d = all[p]
          return (
            <div key={p} className={k}>
              <header>
                <b>{p}</b>
                <Face aria-hidden />
              </header>
              <strong>{ports[p]}</strong>
              <em>{heard[k]}</em>
              <button
                aria-pressed={d.runs}
                aria-label={`${ports[p]} is ${d.runs ? 'running' : 'off'}`}
                onClick={() => change({ ...all, [p]: { ...d, runs: !d.runs } })}
              >
                {d.runs ? 'runs' : 'is off'}
              </button>
              <select
                aria-label={`Who may use door ${p}`}
                value={d.rule}
                onChange={(e) => change({ ...all, [p as Port]: { ...d, rule: e.target.value as Rule } })}
              >
                <option value="all">for all</option>
                <option value="office">office only</option>
                <option value="none">for nobody</option>
              </select>
            </div>
          )
        })}
      </div>
      <Say>
        {!s.shop
          ? 'Customers can’t get into the shop.'
          : s.leaks
            ? `The shop is open, and so ${s.leaks === 1 ? 'is one door' : `are ${s.leaks} doors`} that strangers shouldn’t find.`
            : s.login
              ? 'Strangers find the shop and nothing else, and you can still log in from the office.'
              : 'Strangers find only the shop. But now you’ve locked yourself out, too.'}
      </Say>
      <Row>
        <Reset run={() => change({ ...start, ...set.doors })} />
      </Row>
    </>
  )
}

export function ShakeSim({ set }: { set: Sims['shake'] }) {
  const [kind, choose] = useState<Greeting>(set.kind ?? 'old'),
    [ms, travel] = useState(set.rtt ?? 80),
    [lost, lose] = useState(false),
    [now, go] = useState(Infinity)
  const says = greetings[kind][1],
    total = first(kind, ms, lost),
    late = lost ? 1000 : 0,
    end = Math.max(total, 4 * ms) * 1.04
  const [on, turn] = useClock(() => {
    const next = now + end / 45
    go(next)
    if (next >= total) return false
  }, 50)
  const mails: Mail[] = says.flatMap((text, i): Mail[] => {
    const at = late + i * ms
    const last = i === says.length - 1
    return [
      { from: 0, to: 1, at, till: at + ms / 2, text, tone: last ? 'data' : 'ask' },
      {
        from: 1,
        to: 0,
        at: at + ms / 2,
        till: at + ms,
        text: replies[text],
        tone: last ? 'data' : 'back',
      },
    ]
  })
  if (lost) mails.unshift({ from: 0, to: 1, at: 0, till: ms / 2, text: '', tone: 'lost' })
  const fresh = () => {
    turn(false)
    go(Infinity)
  }
  return (
    <>
      <Goal now={{ rtt: ms, first: total, lost: +lost }} />
      <Ladder
        names={['Browser', 'Server']}
        mails={mails}
        end={end}
        now={now}
        h={270}
        label={`The first answer arrives after ${total} milliseconds and ${says.length} round trips`}
        marks={[{ at: Math.min(now, total), lane: 0, text: Math.round(Math.min(now, total)) + ' ms' }]}
      />
      <Say>
        <b>{says.length === 1 ? 'One round trip' : says.length + ' round trips'}</b> of {ms} ms
        {lost ? ', and a full second of waiting because the first packet got lost' : ''}. The page starts
        to arrive after <b>{total.toLocaleString('en-US')} ms</b>.
      </Say>
      <Pick
        label="The visit"
        options={(Object.keys(greetings) as Greeting[]).map((k) => [k, greetings[k][0]] as const)}
        value={kind}
        set={(v) => (choose(v), fresh())}
      />
      <Slide
        label="Round trip to the server"
        value={ms}
        min={10}
        max={300}
        step={10}
        set={(v) => (travel(v), fresh())}
        show={ms + ' ms'}
      />
      <Row>
        <Do
          main
          run={() => {
            go(0)
            turn(true)
          }}
          off={on}
        >
          Watch it in slow motion
        </Do>
        <Toggle on={lost} set={(v) => (lose(v), fresh())}>
          Lose the first hello
        </Toggle>
      </Row>
    </>
  )
}

export function ResendSim({ set }: { set: Sims['resend'] }) {
  const [lost, lose] = useState<number[]>(set.lost ?? [2]),
    [now, go] = useState(Infinity)
  const r = ship(lost),
    end = Math.max(420, r.done + 20)
  const [on, turn] = useClock(() => {
    const next = now + 6
    go(next)
    if (next >= r.done + 10) return false
  }, 50)
  const swap = (n: number) => {
    turn(false)
    go(Infinity)
    lose(lost.includes(n) ? lost.filter((x) => x !== n) : [...lost, n].slice(-3))
  }
  const mails: Mail[] = [
    ...r.sent.map((p): Mail => ({
      from: 0,
      to: 1,
      at: p.at,
      till: p.till,
      tone: p.lost ? 'lost' : p.again ? 'data' : 'ask',
      text: p.again ? `${p.n + 1} again` : undefined,
    })),
    ...r.receipts.map((q): Mail => ({
      from: 1,
      to: 0,
      at: q.at,
      till: q.till,
      tone: q.dup ? 'late' : 'back',
    })),
  ]
  const at = Math.min(now, r.done)
  return (
    <>
      <Goal now={{ lost: lost.length, late: r.late, done: r.done }} />
      <div className="nt-boxes" role="group" aria-label="Packets. Tap one to lose it.">
        {range(8).map((n) => (
          <button
            key={n}
            aria-pressed={lost.includes(n)}
            aria-label={`Packet ${n + 1}, ${lost.includes(n) ? 'gets lost' : 'arrives'}`}
            onClick={() => swap(n)}
          >
            {n + 1}
          </button>
        ))}
      </div>
      <Ladder
        names={['Sender', 'Receiver']}
        mails={mails}
        end={end}
        now={now}
        h={290}
        label={`Eight packets and their receipts. Everything has arrived after ${r.done} milliseconds.`}
      />
      <div className="nt-tray">
        <span>In the hands of the program</span>
        <div>
          {range(8).map((n) => {
            const state = r.handed[n] <= at ? 'read' : r.came[n] <= at ? 'held' : 'none'
            return (
              <i key={n} className={state}>
                {state === 'none' ? '' : n + 1}
              </i>
            )
          })}
        </div>
      </div>
      <p className="nt-key">
        <span>
          <i style={{ background: '#7fe5b4' }} /> handed over
        </span>
        <span>
          <i style={{ background: '#ffcf4a' }} /> here, but something before it is missing
        </span>
      </p>
      <Say>
        {!lost.length ? (
          <>Everything arrives. Each packet is answered with a receipt.</>
        ) : r.late >= 250 ? (
          <>
            Nothing, or too little, came after the gap, so nobody complained. The sender waited for a
            receipt until its patience ran out. <b>{Math.round(r.late)} ms lost.</b>
          </>
        ) : (
          <>
            The receiver repeats: “I’m still waiting for number {Math.min(...lost) + 1}.” After three
            such receipts, it’s sent again. <b>{Math.round(r.late)} ms lost.</b>
          </>
        )}
      </Say>
      <Row>
        <Do
          main
          run={() => {
            go(0)
            turn(true)
          }}
          off={on}
        >
          Send them slowly
        </Do>
        <Do run={() => lose([])} off={!lost.length}>
          Lose nothing
        </Do>
      </Row>
    </>
  )
}

const size = (kb: number) => (kb < 1000 ? kb + ' KB' : kb / 1000 + ' MB')
export function ConvoySim({ set }: { set: Sims['convoy'] }) {
  const [w, open] = useState(set.window ?? 1),
    [ms, travel] = useState(set.rtt ?? 200),
    [t, go] = useState(0)
  const kb = windows[w],
    speed = 100,
    f = flow(kb, ms, speed)
  const [on, turn] = useClock(() => go((x) => x + 1), 60)
  // One round trip is one lap: out on the upper lane, and the receipts come back below.
  const laps = 100,
    share = Math.min(1, f.fill / 100),
    dots = 40
  const phase = (t % laps) / laps
  return (
    <>
      <Goal now={{ rtt: ms, fill: Math.round(f.fill), window: kb, rate: Math.round(f.rate) }} />
      <Stage h={138} label={`The line is ${Math.round(f.fill)} percent full`}>
        <rect className="nt-pipe" x="52" y="34" width="296" height="26" rx="13" />
        <rect className="nt-pipe thin" x="52" y="82" width="296" height="12" rx="6" />
        {range(dots).map((i) => {
          const at = i / dots
          if (at >= share) return null
          const p = (phase + 1 - at) % 1
          return p < 0.5 ? (
            <rect
              key={i}
              className="nt-load"
              x={54 + p * 2 * 284}
              y="38"
              width="8"
              height="18"
              rx="2.5"
              fill="#ffcf4a"
            />
          ) : (
            <circle key={i} cx={346 - (p - 0.5) * 2 * 290} cy="88" r="3.4" fill="#23a56f" />
          )
        })}
        <text x="6" y="66">
          You
        </text>
        <text x="354" y="66">
          Shop
        </text>
        <text className="small" x="200" y="24" textAnchor="middle">
          data, {size(kb)} without a receipt
        </text>
        <text className="small" x="200" y="112" textAnchor="middle">
          receipts
        </text>
      </Stage>
      <div className="nt-gauge">
        <i style={{ width: f.fill + '%' }} />
        <b>
          {f.rate < 10 ? f.rate.toFixed(1) : Math.round(f.rate)} of {speed} megabits per second
        </b>
      </div>
      <Say>
        {f.fill > 99 ? (
          <>The line is full. More on the way wouldn’t make it faster, it would only wait in a queue.</>
        ) : (
          <>
            The sender has to stop and wait for receipts. To fill this line,{' '}
            <b>{size(Math.round(f.need))}</b> would have to be on the way.
          </>
        )}
      </Say>
      <Slide label="May be on the way" value={w} max={windows.length - 1} set={open} show={size(kb)} />
      <Slide label="Round trip" value={ms} min={10} max={300} step={10} set={travel} show={ms + ' ms'} />
      <Row>
        <Do main run={() => turn(!on)}>
          {on ? 'Pause' : 'Let it flow'}
        </Do>
      </Row>
    </>
  )
}

export function CrowdSim({ set }: { set: Sims['crowd'] }) {
  const [n, invite] = useState(set.senders ?? 3),
    [habit, choose] = useState<Habit>(set.habit ?? 'polite'),
    [fair, sort] = useState(set.fair ?? false),
    [at, go] = useState(160)
  const r = crowd(n, habit, fair)
  const [on, turn] = useClock(() => {
    go(Math.min(160, at + 2))
    if (at >= 158) return false
  }, 50)
  const x = (t: number) => 36 + (t / 160) * 356,
    y = (v: number) => 170 - Math.min(110, v) * 1.35
  return (
    <>
      <Goal
        now={{
          fair: r.fair,
          greedy: +(habit === 'greedy'),
          senders: n,
          loss: +r.loss.toFixed(1),
          used: r.used,
        }}
      />
      <Stage h={196} label={`The speed of ${n} downloads over time. Fairness ${r.fair} percent.`}>
        <path className="sim-axis" d={`M36 ${y(0)}H392M36 24V${y(0)}`} />
        <path className="nt-limit" d={`M36 ${y(100)}H392`} />
        <text className="small" x="40" y={y(100) - 5}>
          room on the line
        </text>
        {range(n).map((i) => (
          <path
            key={i}
            className="nt-rate"
            stroke={['#e4572e', '#3f7de8', '#23a56f', '#8a5cf0'][i]}
            d={
              'M' +
              range(at)
                .map((t) => `${x(t).toFixed(1)} ${y(r.kept[t][i]).toFixed(1)}`)
                .join('L')
            }
          />
        ))}
        {r.drops
          .filter((t) => t < at)
          .slice(0, 90)
          .map((t) => (
            <circle key={t} cx={x(t)} cy="180" r="2.2" fill="#e4572e" />
          ))}
        <text className="small" x="36" y="194">
          Dots mark lost packets
        </text>
      </Stage>
      <div className="nt-shares">
        {r.mean.map((m, i) => (
          <i
            key={i}
            style={{
              width: Math.max(3, m) + '%',
              background: ['#ffa593', '#9fc3ff', '#7fe5b4', '#cbb5ff'][i],
            }}
          >
            {m > 9 ? Math.round(m) : ''}
          </i>
        ))}
      </div>
      <Say>
        {n === 1 ? (
          <>
            Alone on the line, a download speeds up until something gets lost. Then it halves its speed.
          </>
        ) : habit === 'greedy' && !fair ? (
          <>
            Download 1 ignores every loss.{' '}
            <b>The others keep backing off until nothing is left for them.</b>
          </>
        ) : habit === 'greedy' ? (
          <>The router gives everybody a queue of their own. The greedy one only hurts itself.</>
        ) : (
          <>
            Each one speeds up slowly and halves its speed after a loss. That alone brings them to{' '}
            <b>equal shares</b>.
          </>
        )}
      </Say>
      <Count label="Downloads" value={n} max={4} set={invite} />
      <Pick
        label="Download 1 is"
        options={[
          ['polite', 'polite like the others'],
          ['greedy', 'greedy'],
        ]}
        value={habit}
        set={choose}
      />
      <Row>
        <Toggle on={fair} set={sort}>
          The router keeps one queue for each
        </Toggle>
        <Do
          run={() => {
            go(1)
            turn(true)
          }}
          off={on}
        >
          Watch it develop
        </Do>
      </Row>
      <Stats
        items={[
          ['Fairness', r.fair + '%'],
          ['Line in use', r.used + '%'],
          ['Lost', r.loss.toFixed(1) + '%'],
        ]}
      />
    </>
  )
}

export function LateSim({ set }: { set: Sims['late'] }) {
  const [way, choose] = useState<Mend>(set.way ?? 'wait'),
    [loss, lose] = useState(set.loss ?? 10),
    [ping, travel] = useState(100),
    [t, go] = useState(900)
  const r = race(way, loss, ping)
  const [on, turn] = useClock(() => {
    go(t + 25 >= r.end ? 0 : t + 25)
  }, 50)
  const old = r.age(t),
    real = track(t),
    seen = track(Math.max(0, t - old))
  const road =
    'M' +
    range(141)
      .map((i) =>
        track(i * 25)
          .map((v) => v.toFixed(1))
          .join(' '),
      )
      .join('L')
  return (
    <>
      <Goal now={{ worst: r.worst, loss, mean: r.mean, skip: +(way === 'skip') }} />
      <Stage
        h={196}
        label={`The other car is shown ${Math.round(old)} milliseconds behind its real place`}
      >
        <path className="nt-road" d={road} />
        <path className="nt-road line" d={road} />
        <circle className="nt-ghost" cx={real[0]} cy={real[1]} r="11" />
        <rect
          className="nt-car"
          x="-14"
          y="-9"
          width="28"
          height="18"
          rx="6"
          transform={`translate(${seen})`}
        />
        {range(60).map((i) => {
          const m = r.marks[i],
            here = r.shown[i] <= t
          return (
            <rect
              key={i}
              x={20 + i * 6}
              y={m.gone ? 160 : 152}
              width="4.4"
              height={m.gone ? 14 : 22}
              rx="1.5"
              fill={m.gone ? '#e4572e' : here ? '#23a56f' : 'none'}
              stroke={here || m.gone ? 'none' : 'var(--soft)'}
            />
          )
        })}
        <path className="nt-now" d={`M${20 + (t / tickMs) * 6} 147V179`} />
        <text className="small" x="20" y="192">
          Positions that were sent. Red ones got lost.
        </text>
      </Stage>
      <Say>
        The car on your screen is <b>{Math.round(old)} ms</b> behind the real one, which is drawn as a
        circle.
        {old > 260 ? ' It stands still and waits for one old position.' : ''}
      </Say>
      <Pick
        label="When a position is missing"
        options={[
          ['wait', 'wait for it, like TCP'],
          ['skip', 'skip it, like UDP'],
        ]}
        value={way}
        set={choose}
      />
      <Slide label="Packets that get lost" value={loss} max={25} step={1} set={lose} show={loss + '%'} />
      <Options
        set={set}
        items={[
          [
            'ping',
            <Slide
              key="p"
              label="Round trip"
              value={ping}
              min={20}
              max={200}
              step={10}
              set={travel}
              show={ping + ' ms'}
            />,
          ],
        ]}
      />
      <Row>
        <Do main run={() => turn(!on)}>
          {on ? 'Pause' : 'Drive'}
        </Do>
      </Row>
      <Stats
        items={[
          ['Behind on average', r.mean + ' ms'],
          ['At its worst', r.worst + ' ms'],
        ]}
      />
    </>
  )
}

export function QuicSim({ set }: { set: Sims['quic'] }) {
  const [road, choose] = useState<'tcp' | 'quic'>(set.road ?? 'tcp'),
    [lost, lose] = useState<number[]>(set.lost ?? [3]),
    [move, walk] = useState(set.move ?? false)
  const r = weave(lost, road, move),
    end = 480
  const x = (t: number) => 64 + (t / end) * 326
  return (
    <>
      <Goal
        now={{ lost: lost.length, blocked: r.blocked, waits: r.waits, move: +move, total: r.total }}
      />
      <div className="nt-boxes mixed" role="group" aria-label="Packets on the way. Tap one to lose it.">
        {r.packets.map((p) => (
          <button
            key={p.i}
            aria-pressed={p.lost}
            aria-label={`Packet ${p.i + 1}, part of the ${files[p.file].toLowerCase()}, ${p.lost ? 'gets lost' : 'arrives'}`}
            style={{ background: paint(p.file) }}
            onClick={() => lose(p.lost ? lost.filter((n) => n !== p.i) : [...lost, p.i].slice(-2))}
          >
            {createElement([FileText, Image, Music][p.file], { 'aria-hidden': true })}
          </button>
        ))}
      </div>
      <Stage h={196} label={`Three files. ${r.blocked} of them have to wait for a lost packet.`}>
        {files.map((f, i) => (
          <g key={f}>
            <text x="6" y={38 + i * 54}>
              {f}
            </text>
            <rect className="nt-track" x="64" y={16 + i * 54} width="326" height="32" rx="7" />
            {r.packets
              .filter((p) => p.file === i)
              .map((p) => (
                <g key={p.i}>
                  {r.ready[p.i] > p.came && (
                    <rect
                      className="nt-held"
                      x={x(p.came)}
                      y={27 + i * 54}
                      width={x(r.ready[p.i]) - x(p.came)}
                      height="10"
                    />
                  )}
                  <circle
                    cx={x(p.came)}
                    cy={32 + i * 54}
                    r="7"
                    fill={p.lost ? '#e4572e' : paint(i)}
                    stroke="#15171b"
                    strokeWidth="1.8"
                  />
                </g>
              ))}
            <path className="nt-end" d={`M${x(r.done[i])} ${12 + i * 54}v40`} />
          </g>
        ))}
        <text className="small" x="64" y="186">
          0 ms
        </text>
        <text className="small" x="390" y="186" textAnchor="end">
          {end} ms
        </text>
        <text className="small halo" x={Math.min(350, x(r.total))} y="174" textAnchor="middle">
          all there at {r.total} ms
        </text>
      </Stage>
      <p className="nt-key">
        <span>
          <i style={{ background: '#e4572e' }} /> lost once, sent again
        </span>
        <span>
          <i className="stripes" /> has arrived, and has to wait
        </span>
      </p>
      <Say>
        {road === 'tcp' ? (
          <>
            TCP sees <b>one long row</b>. If a piece of the photo is missing, the page and the song wait,
            too.
          </>
        ) : (
          <>
            QUIC knows <b>which file a packet belongs to</b>. Only that file waits.
          </>
        )}
        {move &&
          (road === 'tcp'
            ? ' On the new network, it has to greet and lock all over again.'
            : ' On the new network, it shows its connection number and goes on.')}
      </Say>
      <Pick
        label="The road"
        options={[
          ['tcp', 'TCP'],
          ['quic', 'QUIC'],
        ]}
        value={road}
        set={choose}
      />
      <Row>
        <Toggle on={move} set={walk}>
          Leave the house halfway, from Wi-Fi to the phone network
        </Toggle>
        <Do run={() => lose([])} off={!lost.length}>
          Lose nothing
        </Do>
      </Row>
    </>
  )
}

export function LiveSim({ set }: { set: Sims['live'] }) {
  const [wise, trust] = useState(set.wise ?? false),
    [level, choose] = useState(set.level ?? 2),
    [ahead, wait] = useState(set.ahead ?? 4)
  const r = concert({ level, wise, ahead })
  const x = (t: number) => 34 + (t / 120) * 356,
    y = (v: number) => 128 - (v / 11) * 108,
    b = (v: number) => 196 - (Math.min(20, v) / 20) * 44
  return (
    <>
      <Goal
        now={{
          stalls: r.stalls.length,
          behind: Math.round(r.behind),
          quality: +r.quality.toFixed(2),
          wise: +wise,
        }}
      />
      <Stage
        h={216}
        label={`${r.stalls.length} stalls, ${Math.round(r.behind)} seconds behind the concert`}
      >
        {r.picks.map((p, i) => (
          <rect
            key={i}
            x={x(i * chunk) + 0.5}
            y={y(levels[p])}
            width={(chunk / 120) * 356 - 1}
            height={y(0) - y(levels[p])}
            fill={['#ffa593', '#ffcf4a', '#9fc3ff', '#7fe5b4'][p]}
          />
        ))}
        <path
          className="nt-curve"
          d={
            'M' +
            range(121)
              .map((t) => `${x(t).toFixed(1)} ${y(line(t)).toFixed(1)}`)
              .join('L')
          }
        />
        <path className="sim-axis" d={`M34 ${y(0)}H390`} />
        <text className="small halo" x="40" y="16">
          What the line gives
        </text>
        <text className="small halo" x={x(41)} y="34">
          a download starts
        </text>
        <path
          className="nt-area"
          d={`M34 ${b(0)}L${r.stock.map((v, i) => `${x(i * chunk).toFixed(1)} ${b(v).toFixed(1)}`).join('L')}L390 ${b(0)}Z`}
        />
        <path className="sim-axis" d={`M34 ${b(0)}H390`} />
        {r.stalls.map((t, i) => (
          <path key={i} className="nt-stall" d={`M${x(Math.min(119, t))} ${b(0) - 44}V${b(0)}`} />
        ))}
        <text className="small halo" x="40" y={b(0) - 34}>
          Seconds on the shelf
        </text>
        <text className="small" x="34" y="211">
          start
        </text>
        <text className="small" x="390" y="211" textAnchor="end">
          2 minutes
        </text>
      </Stage>
      <Say>
        {r.stalls.length ? (
          <>
            The picture freezes <b>{r.stalls.length === 1 ? 'once' : r.stalls.length + ' times'}</b>, for{' '}
            {Math.round(r.stalled)} seconds in all.
          </>
        ) : (
          <>The concert runs through without a stop.</>
        )}{' '}
        You hear the applause {Math.round(r.behind)} seconds late.
      </Say>
      <Slide
        label="Seconds in reserve"
        value={ahead}
        min={2}
        max={30}
        step={1}
        set={wait}
        show={ahead + ' s'}
      />
      <Row>
        <Toggle on={wise} set={trust}>
          Choose the quality anew for every piece
        </Toggle>
      </Row>
      <Pick
        label={wise ? 'Quality, if you’d fix it' : 'Quality, fixed'}
        options={[
          [0, 'tiny'],
          [1, 'small'],
          [2, 'good'],
          [3, 'great'],
        ]}
        value={level}
        set={(v) => (choose(v), trust(false))}
      />
      <Stats
        items={[
          ['Freezes', r.stalls.length],
          ['Behind the concert', Math.round(r.behind) + ' s'],
          ['Average quality', r.quality.toFixed(1) + ' Mbit/s'],
        ]}
      />
    </>
  )
}
