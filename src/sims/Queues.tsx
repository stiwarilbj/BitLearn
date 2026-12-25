import { useMemo, useState } from 'react'
import { Pause, Play, Shuffle } from 'lucide-react'
import {
  Do,
  Goal,
  paint,
  Pick,
  plural,
  range,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  useClock,
} from './kit'
import { Device, n0, Share, Under } from './Gear'
import type { Sims } from './model'
import { reseed } from './goal'
import * as q from './queues'

const ms = (n: number) => (n >= 100 ? n0(n) : n >= 1 ? n.toFixed(1) : n.toFixed(2)) + ' ms'
const rate = (m: number) => (m >= 1000 ? m / 1000 + ' Gbit/s' : m + ' Mbit/s')
const poly = (points: (readonly [number, number])[]) =>
  'M' + points.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L')

// ——— Where the time goes
export function DelaysSim({ set: _ }: { set: Sims['delays'] }) {
  const [speed, faster] = useState(0),
    [km, move] = useState(600),
    [bytes, weigh] = useState(1500),
    [line, queue] = useState(2)
  const j = q.journey({ speed: q.speeds[speed], km, bytes, line }),
    x = [44, 148, 252, 356],
    y = (t: number) => 62 + (t / j.all) * 168
  return (
    <>
      <Goal now={{ far: j.far, km, line, all: j.all }} />
      <Stage h={246} label={`A packet crosses three cables. It takes ${ms(j.all)} in all.`}>
        {x.map((a, i) => (
          <path key={i} className="nw-life" d={`M${a} 40V236`} />
        ))}
        {j.legs.map((l, i) => {
          const before = i ? j.legs[i - 1].end : 0
          return (
            <g key={i}>
              {l.from - before > 0 && (
                <path
                  className="nw-hold"
                  d={`M${x[i] - 5} ${y(before)}h10V${y(l.from)}h-10z`}
                  style={{ fill: paint(2) }}
                />
              )}
              <path
                className="nw-slab"
                d={`M${x[i]} ${y(l.from)}L${x[i + 1]} ${y(l.to)}V${y(l.end)}L${x[i]} ${y(l.from + l.end - l.to)}z`}
              />
            </g>
          )
        })}
        {['laptop', 'router', 'router', 'server'].map((kind, i) => (
          <Device key={i} at={[x[i], 24]} kind={kind} r={17} />
        ))}
        <text className="nw-ink soft" x="32" y="244">
          {ms(j.all)}
        </text>
      </Stage>
      <Share
        label="Where the time goes"
        parts={[
          ['Pushing it out', j.parts.send],
          ['Traveling', j.parts.fly],
          ['Standing in line', j.parts.wait],
          ['Looking it up', j.parts.think],
        ]}
        say={ms}
      />
      <Say>
        <b>
          {ms(j.all)} in all, and {Math.round(j.far)}% of it is the distance.
        </b>{' '}
        {j.far >= 90
          ? 'A faster line won’t help anymore. Only moving closer does.'
          : j.parts.wait > j.parts.send
            ? 'Most of the time, the packet stands in line behind others.'
            : j.parts.send > j.parts.fly
              ? 'The line is so slow that the packet is stretched out over it.'
              : 'Distance and line both matter here.'}
      </Say>
      <Slide
        label="Line speed"
        value={speed}
        min={0}
        max={4}
        set={faster}
        show={rate(q.speeds[speed])}
      />
      <Slide
        label="Distance"
        value={km}
        min={30}
        max={18000}
        step={30}
        set={move}
        show={n0(km) + ' km'}
      />
      <Slide
        label="Packet size"
        value={bytes}
        min={100}
        max={9000}
        step={100}
        set={weigh}
        show={n0(bytes) + ' bytes'}
      />
      <Slide label="Packets ahead of it" value={line} min={0} max={20} set={queue} />
    </>
  )
}

// ——— Nearly full is too full
const long = 240
export function JamSim({ set }: { set: Sims['jam'] }) {
  const [load, fill] = useState(set.load ?? 95),
    [steady, order] = useState(false),
    [seed, roll] = useState(3),
    [at, go] = useState(60)
  const line = useMemo(() => q.counter(load, seed, steady, long), [load, seed, steady]),
    wait = steady ? 0 : q.wait(load),
    [on, play] = useClock(() => go((t) => (t + 1) % long), 160)
  const top = Math.max(12, ...line),
    x = (t: number) => 30 + (t / (long - 1)) * 350,
    y = (n: number) => 172 - (n / top) * 96,
    cx = (l: number) => 30 + ((l - 30) / 69) * 350,
    cy = (w: number) => 290 - Math.min(1, w / 24) * 86
  return (
    <>
      <Goal now={{ wait, load, steady: +steady }} />
      <Stage
        h={312}
        label={`A router at ${load}% load. On average, a packet waits as long as ${wait.toFixed(1)} others take.`}
      >
        <Device at={[352, 34]} kind="router" r={20} tone={line[at] > 8 ? 'bad' : 'plain'} />
        {range(Math.min(line[at], 17)).map((i) => (
          <rect
            key={i}
            className="nw-pack"
            x={312 - i * 18}
            y="25"
            width="14"
            height="18"
            rx="3"
            style={{ fill: paint(i ? 1 : 0) }}
          />
        ))}
        {line[at] > 17 && (
          <text className="nw-ink" x="16" y="39">
            +{line[at] - 17}
          </text>
        )}
        <text className="nw-ink soft left" x="30" y="70">
          In line, moment by moment
        </text>
        <path
          className="nw-area"
          d={poly([[x(0), 172], ...line.map((n, t) => [x(t), y(n)] as const), [x(long - 1), 172]]) + 'z'}
        />
        <path className="nw-grid" d="M30 172H380" />
        <path className="nw-rule" d={`M${x(at)} 76V172`} />
        <text className="nw-ink soft left" x="30" y="200">
          Average wait at each load
        </text>
        <path className="nw-grid" d="M30 208V290H380" />
        <path
          className="nw-curve"
          d={poly(range(70).map((i) => [cx(30 + i), cy(steady ? 0 : q.wait(30 + i))] as const))}
        />
        <circle className="nw-dot" cx={cx(load)} cy={cy(wait)} r="7" />
        <text className="nw-ink soft" x="42" y="307">
          30%
        </text>
        <text className="nw-ink soft" x="366" y="307">
          100%
        </text>
      </Stage>
      <Say>
        {steady ? (
          <>
            <b>If everything arrives in step, nobody ever waits.</b> Not even at {load}%. It’s chance
            that makes the line.
          </>
        ) : (
          <>
            <b>
              At {load}%, a packet waits as long as {wait < 10 ? wait.toFixed(1) : n0(wait)} others take.
            </b>{' '}
            {load > 88
              ? 'Every small rush needs ages to clear.'
              : load > 70
                ? 'There’s still enough air to catch up after a rush.'
                : 'The line is empty most of the time.'}
          </>
        )}
      </Say>
      <Slide label="Load" value={load} min={30} max={99} set={fill} show={load + '%'} />
      <Row>
        <Do main run={() => play(!on)}>
          {on ? <Pause /> : <Play />} {on ? 'Pause' : 'Watch the line'}
        </Do>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Another hour
        </Do>
        <Toggle on={steady} set={order}>
          Everything arrives in step
        </Toggle>
      </Row>
    </>
  )
}

// ——— The buffer that was too kind
const buffers = [16, 32, 64, 128, 256, 512, 1024, 2048]
export function BloatSim({ set: _ }: { set: Sims['bloat'] }) {
  const [size, grow] = useState(6),
    [clever, think] = useState(false),
    [fast, plug] = useState<'10' | '100'>('10')
  const room = buffers[size],
    both = [10, 100].map((r) => q.upload(r, room, clever)),
    now = both[fast === '10' ? 0 : 1],
    top = Math.max(200, ...now.points.map((p) => p.ping)),
    y = (p: number) => 186 - (p / top) * 150
  const pts = now.points.filter((p) => p.t < 12000)
  return (
    <>
      <Goal
        now={{ ping: Math.max(both[0].ping, both[1].ping), use: Math.min(both[0].use, both[1].use) }}
      />
      <Pick
        label="Your line for uploads"
        options={[
          ['10', '10 Mbit/s'],
          ['100', '100 Mbit/s'],
        ]}
        value={fast}
        set={plug}
      />
      <Stage h={212} label={`The ping during an upload: about ${n0(now.ping)} ms.`}>
        <path className="nw-grid" d="M44 30V186H388" />
        <path className="nw-rule" d={`M44 ${y(150)}H388`} />
        <text className="nw-ink soft right" x="40" y={y(150) + 4}>
          150
        </text>
        <text className="nw-ink soft right" x="40" y={y(40) + 4}>
          40
        </text>
        <text className="nw-ink soft left" x="50" y="20">
          Ping in ms while a video uploads. Above 150, calls get annoying.
        </text>
        <path
          className={'nw-curve' + (now.ping > 150 ? ' bad' : '')}
          d={poly(pts.map((p) => [44 + (p.t / 12000) * 344, y(p.ping)] as const))}
        />
        <text className="nw-ink soft" x="216" y="206">
          12 seconds →
        </text>
      </Stage>
      <Say>
        {now.ping > 150 ? (
          <>
            <b>{n0(now.ping)} ms. While the video uploads, calls are hopeless.</b> Nothing gets lost, so
            the sender sees no reason to slow down.
          </>
        ) : now.use < 95 ? (
          <>
            <b>The ping is fine, but {Math.round(100 - now.use)}% of the line stays unused.</b> The
            buffer runs dry each time the sender slows down.
          </>
        ) : (
          <>
            <b>
              {n0(now.ping)} ms, and the line is {Math.round(now.use)}% used.
            </b>{' '}
            {clever ? 'The router watches the waiting time, not the size.' : 'Now try the other line.'}
          </>
        )}
      </Say>
      <Stats
        items={[
          ['10 Mbit/s', `${n0(both[0].ping)} ms, ${Math.round(both[0].use)}% used`],
          ['100 Mbit/s', `${n0(both[1].ping)} ms, ${Math.round(both[1].use)}% used`],
        ]}
      />
      <Slide
        label="Buffer in the router"
        value={size}
        min={0}
        max={7}
        set={grow}
        show={n0(room) + ' KB'}
      />
      <Row>
        <Toggle on={clever} set={think}>
          Drop one when the wait gets long
        </Toggle>
      </Row>
    </>
  )
}

// ——— Who goes first?
export function ServeSim({ set: _ }: { set: Sims['serve'] }) {
  const [rule, pick] = useState<q.Rule>('line'),
    [cheat, lie] = useState(true)
  const { sent, worst, share } = useMemo(() => q.serve(rule, cheat), [rule, cheat]),
    x = (t: number) => 74 + (t / 100) * 318
  return (
    <>
      <Goal now={{ call: worst[0], video: worst[1], share, cheat: +cheat }} />
      <Pick
        label="Who goes next?"
        options={[
          ['line', 'Who came first'],
          ['first', 'Who’s most important'],
          ['turns', 'Everybody in turn'],
        ]}
        value={rule}
        set={pick}
      />
      <Stage h={206} label={`The call waits up to ${ms(worst[0])}, the video up to ${ms(worst[1])}.`}>
        {q.flows.map((f, i) => (
          <g key={f}>
            <text className="nw-ink left" x="4" y={34 + i * 42}>
              {f}
            </text>
            <path className="nw-grid" d={`M74 ${44 + i * 42}H392`} />
            {sent
              .filter((s) => s.flow === i)
              .map((s, k) => (
                <g key={k}>
                  {i < 2 && (
                    <path
                      className="nw-late"
                      d={`M${x(s.at)} ${30 + i * 42}H${x(Math.min(100, s.start))}`}
                    />
                  )}
                  {i < 2 && <path className="nw-came" d={`M${x(s.at)} ${22 + i * 42}v16`} />}
                  <rect
                    className="nw-pack"
                    x={x(s.start)}
                    y={20 + i * 42}
                    width={Math.max(2.6, x(s.end) - x(s.start))}
                    height="20"
                    style={{ fill: paint(i) }}
                  />
                </g>
              ))}
          </g>
        ))}
        <text className="nw-ink left" x="4" y="164">
          Line
        </text>
        {sent.map((s, k) => (
          <rect
            key={k}
            x={x(s.start)}
            y="146"
            width={Math.max(1.4, x(Math.min(100, s.end)) - x(s.start))}
            height="28"
            style={{ fill: paint(s.flow) }}
          />
        ))}
        <rect className="nw-frame" x="74" y="146" width="318" height="28" rx="3" />
        <text className="nw-ink soft" x="233" y="197">
          a tenth of a second →
        </text>
      </Stage>
      <Say>
        <b>The call waits up to {ms(worst[0])}.</b>{' '}
        {rule === 'line'
          ? 'It’s tiny, but it stands behind sixteen fat packets of the download.'
          : rule === 'first'
            ? cheat
              ? 'The download claims to be important, too. And the video doesn’t get through at all.'
              : 'Works well, as long as everybody is honest.'
            : 'Nobody has to claim anything. A small flow is through quickly, because it needs little.'}
      </Say>
      <Stats
        items={[
          ['Call, longest wait', ms(worst[0])],
          ['Video, longest wait', worst[1] > 60 ? 'never sent' : ms(worst[1])],
          ['Download gets', Math.round(share) + '% of the line'],
        ]}
      />
      <Row>
        <Toggle on={cheat} set={lie}>
          The download calls itself important
        </Toggle>
      </Row>
    </>
  )
}

// ——— A bucket of tokens
export function BucketSim({ set: _ }: { set: Sims['bucket'] }) {
  const [rateIn, fill] = useState(10),
    [size, grow] = useState(1),
    [late, wait] = useState(true),
    [who, watch] = useState<'photo' | 'hog'>('photo')
  const p = q.promise(rateIn, size, late),
    { rows, lost } = q.bucket(rateIn, size, late, who === 'hog'),
    top = who === 'hog' ? 5 : 8,
    x = (i: number) => 96 + i * 4.9
  return (
    <>
      <Goal now={{ photo: p.photo, broken: +p.broken, hog: p.hog }} />
      <Pick
        label="Who’s using the line?"
        options={[
          ['photo', 'Somebody sending a photo'],
          ['hog', 'Somebody who never stops'],
        ]}
        value={who}
        set={watch}
      />
      <Stage h={206} label={`A bucket with room for ${size} megabits, refilled at ${rateIn} a second.`}>
        <path className="nw-pail" d="M16 74h56l-7 104h-42z" />
        <clipPath id="nw-pail">
          <path d="M16 74h56l-7 104h-42z" />
        </clipPath>
        <rect
          clipPath="url(#nw-pail)"
          x="10"
          width="70"
          y={178 - 104 * (size / 24) * (rows[59].level / size)}
          height="110"
          style={{ fill: '#ffcf4a' }}
        />
        <path className="nw-rule" d={`M12 ${178 - 104 * (size / 24)}H76`} />
        <text className="nw-ink soft" x="44" y="26">
          +{rateIn} a second
        </text>
        <path className="nw-drip" d="M44 34v26" style={{ strokeWidth: 1.5 + rateIn / 5 }} />
        <text className="nw-ink soft" x="44" y="197">
          tokens
        </text>
        <text className="nw-ink soft left" x="96" y="20">
          Wants to send
        </text>
        <text className="nw-ink soft left" x="96" y="118">
          Gets through
        </text>
        {rows.map((r, i) => (
          <g key={i}>
            <rect
              x={x(i)}
              y={92 - (r.come / top) * 62}
              width="4"
              height={(r.come / top) * 62}
              style={{ fill: paint(1) }}
            />
            <rect
              x={x(i)}
              y={190 - (r.out / top) * 62}
              width="4"
              height={(r.out / top) * 62}
              style={{ fill: paint(2) }}
            />
          </g>
        ))}
        <path className="nw-grid" d="M94 92H392M94 190H392" />
      </Stage>
      <Say>
        {who === 'photo' ? (
          p.broken ? (
            <>
              <b>Half of the photo is thrown away.</b> The bucket is too small for a burst.
            </>
          ) : p.photo <= 0.2 ? (
            <>
              <b>The photo is through at once.</b> The tokens had been collecting while nobody needed
              them.
            </>
          ) : (
            <>
              <b>The photo takes {p.photo.toFixed(1)} seconds,</b> although the line would be fast enough
              for it.
            </>
          )
        ) : (
          <>
            <b>Over ten seconds, that makes {p.hog.toFixed(1)} Mbit/s.</b> After a short burst, the
            bucket is empty, and only the refill counts{lost > 1 ? '. The rest is dropped' : ''}.
          </>
        )}
      </Say>
      <Slide label="Refill" value={rateIn} min={2} max={40} set={fill} show={rateIn + ' Mbit/s'} />
      <Slide label="Size of the bucket" value={size} min={1} max={24} set={grow} show={size + ' Mbit'} />
      <Row>
        <Toggle on={late} set={wait}>
          Let packets wait instead of dropping them
        </Toggle>
      </Row>
    </>
  )
}

// ——— Say it early
export function EarlySim({ set: _ }: { set: Sims['early'] }) {
  const [voice, say] = useState<q.Voice>('full'),
    [from, begin] = useState(50),
    [seed, roll] = useState(2)
  const c = useMemo(() => q.crowd(voice, from, seed), [voice, from, seed]),
    x = (i: number) => 36 + (i / (c.line.length - 1)) * 352,
    y = (n: number) => 172 - (n / 120) * 130
  return (
    <>
      <Goal now={{ lost: c.lost, wait: c.wait, use: c.use }} />
      <Pick
        label="How do the senders find out that it’s full?"
        options={[
          ['full', 'When nothing fits, it’s thrown away'],
          ['drop', 'Throw one away early'],
          ['mark', 'Mark one early'],
        ]}
        value={voice}
        set={say}
      />
      <Stage h={196} label={`Packets in line over time. On average, they wait ${ms(c.wait)}.`}>
        <path
          className="nw-area"
          d={poly([[x(0), 172], ...c.line.map((n, i) => [x(i), y(n)] as const), [388, 172]]) + 'z'}
        />
        <path className="nw-grid" d="M36 34V172H388" />
        <path className="nw-rule bad" d="M36 42H388" />
        <text className="nw-ink soft left" x="40" y="34">
          full
        </text>
        {voice !== 'full' && (
          <>
            <path className="nw-rule" d={`M36 ${y(from * 1.2)}H388`} />
            <text className="nw-ink soft right" x="386" y={y(from * 1.2) - 5}>
              from here on
            </text>
          </>
        )}
        <text className="nw-ink soft" x="212" y="190">
          time →
        </text>
      </Stage>
      <Say>
        {voice === 'full' ? (
          <>
            <b>Everybody finds out too late, and all at once.</b> They all slow down together, then speed
            up together.
          </>
        ) : voice === 'drop' ? (
          <>
            <b>A few are told early, so the line stays shorter.</b> But being told costs a packet each
            time.
          </>
        ) : (
          <>
            <b>A mark says the same as a loss, and nothing has to be sent again.</b>
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Average wait', ms(c.wait)],
          ['Lost', c.lost.toFixed(1) + '%'],
          ['Line used', Math.round(c.use) + '%'],
        ]}
      />
      {voice !== 'full' && (
        <Slide
          label="Begin when it’s"
          value={from}
          min={5}
          max={90}
          step={5}
          set={begin}
          show={from + '% full'}
        />
      )}
      <Row>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Other senders
        </Do>
      </Row>
    </>
  )
}

// ——— Smooth it out
export function SmoothSim({ set }: { set: Sims['smooth'] }) {
  const [spare, hold] = useState(10),
    [shake, stir] = useState(set.shake ?? 20),
    [seed, roll] = useState(1)
  const packets = useMemo(() => q.call(shake, seed), [shake, seed]),
    gone = q.missed(packets, spare),
    late = (100 * gone.filter(Boolean).length) / packets.length,
    total = q.base + spare,
    shown = packets.slice(0, 26),
    end = 26 * 20 + 210,
    x = (t: number) => 62 + (t / end) * 330
  return (
    <>
      <Goal now={{ late, total, shake }} />
      <Stage
        h={214}
        label={`${Math.round(late)}% of the words arrive too late. The other side hears you after ${total} ms.`}
      >
        {['Said', 'Arrives', 'Heard'].map((n, i) => (
          <g key={n}>
            <text className="nw-ink left" x="4" y={34 + i * 74}>
              {n}
            </text>
            <path className="nw-grid" d={`M62 ${30 + i * 74}H392`} />
          </g>
        ))}
        {shown.map((p, i) => {
          const heard = p.send + total
          return (
            <g key={i} className={gone[i] ? 'nw-gone' : undefined}>
              <path
                className="nw-slip"
                d={`M${x(p.send)} 30L${x(p.came)} 104L${x(gone[i] ? p.came : heard)} ${gone[i] ? 128 : 178}`}
              />
              <circle className="nw-word" cx={x(p.send)} cy="30" r="5" style={{ fill: paint(i) }} />
              <circle
                className="nw-word"
                cx={x(p.came)}
                cy="104"
                r="5"
                style={{ fill: gone[i] ? '#e4572e' : paint(i) }}
              />
              {gone[i] ? (
                <path className="nw-hole" d={`M${x(heard) - 5} 178h10`} />
              ) : (
                <circle className="nw-word" cx={x(heard)} cy="178" r="5" style={{ fill: paint(i) }} />
              )}
            </g>
          )
        })}
      </Stage>
      <Say>
        <b>
          {late ? `${late < 1 ? 1 : Math.round(late)}% of the words are missing` : 'Every word is there'}
          , and you’re heard after {total} ms.
        </b>{' '}
        {total > 150
          ? 'Now you both start talking at the same time.'
          : late > 1
            ? 'They arrive, but their moment has passed.'
            : 'Nobody notices the short wait.'}
      </Say>
      <Slide
        label="Hold everything back for"
        value={spare}
        min={0}
        max={250}
        step={5}
        set={hold}
        show={spare + ' ms'}
      />
      <Slide
        label="How shaky is the network?"
        value={shake}
        min={2}
        max={60}
        set={stir}
        show={'±' + shake + ' ms'}
      />
      <Row>
        <Do run={() => roll(reseed(seed))}>
          <Shuffle /> Another call
        </Do>
      </Row>
    </>
  )
}

// ——— The backup and the meeting
const clock = (h: number) => `${Math.floor(h) % 24}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`
export function RushhourSim({ set: _ }: { set: Sims['rushhour'] }) {
  const [start, begin] = useState(9),
    [cap, limit] = useState(100),
    [first, prefer] = useState(false)
  const d = q.day({ start, cap, first }),
    x = (h: number) => 30 + ((h - 8) / 24) * 362,
    y = (n: number) => 170 - n * 1.28,
    w = 362 / 144 + 0.3
  const worst = Math.min(...d.clear)
  return (
    <>
      <Goal now={{ clear: worst, late: +d.late, start }} />
      <Stage
        h={208}
        label={`A day on the office line. The backup is done at ${d.late ? 'no time before eight' : clock(d.done)}.`}
      >
        {q.meetings.map((m) => (
          <text key={m.at} className="nw-ink soft" x={x(m.at < 8 ? m.at + 24.5 : m.at + 0.5)} y="22">
            {m.name}
          </text>
        ))}
        {d.rows.map((r, i) => {
          const layers = [r.talk, r.work, r.backup]
          let sum = 0
          return (
            <g key={i}>
              {layers.map((n, k) => {
                sum += n
                return n > 0 ? (
                  <rect
                    key={k}
                    x={x(r.hour)}
                    y={y(sum)}
                    width={w}
                    height={n * 1.28}
                    style={{ fill: paint([3, 1, 0][k]) }}
                  />
                ) : null
              })}
              {r.need > r.talk + 0.5 && (
                <rect x={x(r.hour)} y="30" width={w} height="8" style={{ fill: '#e4572e' }} />
              )}
            </g>
          )
        })}
        <path className="nw-rule" d={`M30 ${y(100)}H392`} />
        <path className="nw-grid" d="M30 170H392" />
        {[8, 12, 18, 24, 32].map((h) => (
          <text key={h} className="nw-ink soft" x={x(h)} y="188">
            {h % 24}
          </text>
        ))}
        <text className="nw-ink soft" x="212" y="205">
          o’clock →
        </text>
      </Stage>
      <ul className="nw-key">
        {['Backup', 'Everyday work', '', 'Meetings'].map(
          (n, i) =>
            n && (
              <li key={n}>
                <i style={{ background: paint(i) }} /> {n}
              </li>
            ),
        )}
      </ul>
      <Say>
        {worst < 99 ? (
          <>
            <b>
              The meeting {d.clear[0] < 99 ? 'at 10' : 'with Tokyo at 23'} gets only {Math.round(worst)}%
              of what it needs.
            </b>{' '}
            Pictures freeze, and voices break up.
          </>
        ) : d.late ? (
          <>
            <b>Both meetings are fine, but the backup isn’t done at 8.</b> It needs a bit more than 8
            hours at full speed.
          </>
        ) : (
          <>
            <b>Both meetings are clear, and the backup is done at {clock(d.done)}.</b>{' '}
            {first && start < 18 && 'It even runs during the day, because it steps aside for everybody.'}
          </>
        )}
      </Say>
      <Slide label="Backup starts at" value={start} min={0} max={23} set={begin} show={start + ':00'} />
      <Slide
        label="It may use up to"
        value={cap}
        min={10}
        max={100}
        step={5}
        set={limit}
        show={cap + ' Mbit/s'}
      />
      <Row>
        <Toggle on={first} set={prefer}>
          The backup lets everybody else go first
        </Toggle>
      </Row>
      <Under>The line carries 100 Mbit/s. The backup is {plural(350, 'gigabyte')} in size.</Under>
    </>
  )
}
