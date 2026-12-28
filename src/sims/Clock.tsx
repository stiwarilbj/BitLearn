import { useState } from 'react'
import { Roof } from '../read/Stones.tsx'
import { Shifts } from '../read/Strings'
import { Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, flip, Picks } from './Rig'
import * as m from './clock'
import type { Sims } from './model'
import './mosaic.css'

// Where Does the Time Go?
const count = (n: number) => Math.round(n).toLocaleString('en-US')
const percent = (n: number) => `${Math.round(n * 100)}%`
const tall = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} trillion` : `${count(n)} billion`)

export function RoofwalkSim({ set: _ }: { set: Sims['roofwalk'] }) {
  const [card, take] = useState<m.Card>('gaming'),
    [log, sum] = useState(1),
    [bytes, load] = useState(8)
  const sums = 2 ** log,
    r = m.under(card, sums, bytes),
    near = Math.min(r.per / r.corner, r.corner / r.per)
  return (
    <>
      <Goal now={{ sums: r.sums, road: r.road }} />
      <Pick
        label="The workshop"
        value={card}
        set={take}
        options={[
          ['laptop', 'A laptop'],
          ['gaming', 'RTX 4090'],
          ['hall', 'H100'],
        ]}
      />
      <Slide label="Sums for each stone" value={log} set={sum} max={10} show={count(sums)} />
      <Slide label="Bytes for each stone" value={bytes} set={load} min={4} max={32} step={4} />
      <Roof
        peak={r.peak}
        wide={r.wide}
        dots={[{ name: 'Your kernel', per: Math.min(200, Math.max(0.07, r.per)), hot: true }]}
        label={`Your kernel needs ${r.per.toFixed(2)} sums per byte and gets ${tall(r.got)} sums per second`}
      />
      <Bars
        label="How busy both of them are"
        rows={[
          { name: 'The crews', part: r.sums, say: percent(r.sums), hue: r.sums > 0.8 ? 'good' : 'warm' },
          { name: 'The road', part: r.road, say: percent(r.road), hue: r.road > 0.8 ? 'good' : 'warm' },
        ]}
      />
      <Stats
        items={[
          ['Sums per byte', r.per < 1 ? r.per.toFixed(2) : r.per.toFixed(1)],
          ['Sums per second', tall(r.got)],
        ]}
      />
      <Say>
        {near > 0.8
          ? 'That’s the corner. The crews and the road are both busy, and there’s nothing left to gain.'
          : r.per < r.corner
            ? 'You’re under the sloping part. The crews wait for trolleys, so faster sums wouldn’t help at all.'
            : 'You’re under the flat part. There are enough trolleys, and only fewer sums would help.'}
      </Say>
    </>
  )
}

export function LabelreadSim({ set: _ }: { set: Sims['labelread'] }) {
  const [on, turn] = useState<string[]>([]),
    [per, need] = useState(60)
  const set = new Set(on),
    l = m.label(set, per)
  return (
    <>
      <Goal now={{ got: l.got, reasons: on.length }} />
      <Picks
        label="What’s true for your kernel?"
        items={m.reasons.map((r) => ({ key: r.key, name: r.name, cost: `× ${r.say}` }))}
        on={on}
        flip={(k) => turn(flip(on, k))}
      />
      <Slide label="Sums per byte" value={per} set={need} min={1} max={100} />
      <Bars
        label="From the box to your kernel"
        rows={l.steps.map((s, i) => ({
          name: s.name,
          part: Math.sqrt(s.now / m.box),
          say: `${s.now.toFixed(1)} trillion`,
          hue: i === l.steps.length - 1 ? 'warm' : 'dim',
        }))}
      />
      <Stats
        items={[
          ['Sums per second', `${l.got.toFixed(1)} trillion`],
          ['Of the number on the box', percent(l.got / m.box)],
        ]}
      />
      <Say>
        {l.steps[l.steps.length - 1].name.startsWith('The trolleys')
          ? on.length
            ? 'The road is the brake now. As long as that’s so, the things you’ve checked don’t even matter.'
            : 'The road is the brake. The crews could do more, if only somebody brought them stones.'
          : on.length
            ? 'Each of them takes its share, and they multiply.'
            : 'That’s the number on the box: every seat busy, in every call, with a multiplication and an addition in one.'}
      </Say>
    </>
  )
}

export function StopclockSim({ set: _ }: { set: Sims['stopclock'] }) {
  const [wait, hold] = useState(false),
    [skip, drop] = useState(0),
    [how, pick] = useState<m.Middle>('average'),
    [many, take] = useState(3)
  const r = m.measure(wait, skip, how, many),
    show = (v: number) => (v < 0.1 ? `${(v * 1000).toFixed(0)} µs` : `${v.toFixed(v > 100 ? 0 : 1)} ms`)
  return (
    <>
      <Goal now={{ off: r.off * 100, runs: many }} />
      <Row>
        <Toggle on={wait} set={hold}>
          Wait until the GPU is done
        </Toggle>
      </Row>
      <Slide label="Runs to throw away first" value={skip} set={drop} max={2} />
      <Slide label="Runs to measure" value={many} set={take} min={1} max={7} />
      <Pick
        label="What you write down"
        value={how}
        set={pick}
        options={[
          ['average', 'The average'],
          ['median', 'The one in the middle'],
          ['best', 'The best one'],
        ]}
      />
      <Shifts
        rows={[
          {
            name: 'Office',
            bars: [
              { from: 0, to: 1, say: 'slip' },
              ...(wait ? [{ from: 1, to: 9, say: 'waits', kind: 'wait' as const }] : []),
            ],
          },
          { name: 'Hall', bars: [{ from: 1, to: 9, say: 'lays stones, 8 ms', kind: 'hot' }] },
        ]}
        unit="ms"
        end={10}
        mark={{ at: wait ? 9 : 1, say: 'the clock stops' }}
        label={
          wait
            ? 'The clock stops when the hall is done'
            : 'The clock stops while the hall is still at work'
        }
      />
      <div className="mo-times" aria-label="What the clock says for each run">
        {range(skip).map((i) => (
          <s key={i}>{i ? '8.1 ms' : 'first'}</s>
        ))}
        {r.seen.map((v, i) => (
          <span key={i} className={v > 10 ? 'bad' : ''}>
            {show(v)}
          </span>
        ))}
      </div>
      <Stats
        items={[
          ['You write down', show(r.value)],
          ['The kernel really takes', '8.0 ms'],
        ]}
      />
      <Say>
        {!wait
          ? 'The office hands over the slip and goes on. Your clock has only seen the slip.'
          : skip < 1 && how === 'average'
            ? 'The first run also sets up the hall, and that takes 200 ms. It ruins every average.'
            : r.off > 0.02
              ? how === 'best'
                ? 'The best run isn’t what usually happens. It’s fine for comparing two versions, but say so.'
                : 'One run was disturbed: somebody else was using the card. A single bad one can pull an average up.'
              : 'You’ve waited, warmed up, and measured several times. You can trust this number.'}
      </Say>
    </>
  )
}

export function FewdigitsSim({ set: _ }: { set: Sims['fewdigits'] }) {
  const [f, take] = useState<m.Format>('float'),
    [job, pick] = useState<m.Job>('light')
  const s = m.squeeze(f, job),
    top = m.jobs[job].top,
    paint = (v: number) =>
      Number.isFinite(v)
        ? `color-mix(in oklab, #ffcf4a ${Math.min(100, (100 * v) / top).toFixed(1)}%, #17213d)`
        : '#e2583c',
    fits = s.off <= m.jobs[job].limit
  return (
    <>
      <Goal now={{ bits: s.bits, off: s.off * 100, prices: job === 'count' ? 1 : 0 }} />
      <Pick
        label="What’s stored"
        value={job}
        set={pick}
        options={[
          ['light', m.jobs.light.name],
          ['count', m.jobs.count.name],
        ]}
      />
      <Pick
        label="How it’s stored"
        value={f}
        set={take}
        options={(Object.keys(m.formats) as m.Format[]).map((k) => [k, m.formats[k].name])}
      />
      <div className="mo-fade" role="img" aria-label={`The largest mistake is ${percent(s.off)}`}>
        <small>Before</small>
        <p>
          {s.real.map((v, i) => (
            <i key={i} style={{ background: paint(v) }} />
          ))}
        </p>
        <small>After</small>
        <p>
          {s.kept.map((v, i) => (
            <i key={i} style={{ background: paint(v) }} />
          ))}
        </p>
      </div>
      <Bars
        label="What it costs to bring 32 stones"
        rows={[{ name: 'Trays', part: s.bits / 32, say: `${s.bits / 8} of 4`, hue: 'cool' }]}
      />
      <Stats
        items={[
          ['Stored as', m.formats[f].say],
          ['Largest mistake', Number.isFinite(s.off) ? `${(s.off * 100).toFixed(2)}%` : 'infinite'],
        ]}
      />
      <Say>
        {!Number.isFinite(s.off)
          ? 'The normal 16 bits end at 65,504. Everything above turns into “infinity”, painted red here, and the sum is ruined.'
          : f === 'brain'
            ? 'These 16 bits reach as far as 32 bits do, but they only keep about three digits.'
            : fits
              ? f === 'float'
                ? 'Seven digits, and room for huge numbers. The question is whether anybody needs that.'
                : `You can’t see a difference, and it’s ${plural(32 / s.bits, 'time')} as many stones per trolley.`
              : 'Now you can see steps in the picture. That’s fine for some jobs, and a disaster for others.'}
      </Say>
    </>
  )
}

export function OnetripSim({ set: _ }: { set: Sims['onetrip'] }) {
  const [cut, set] = useState([true, true, true, true])
  const t = m.trips(cut)
  return (
    <>
      <Goal now={{ kernels: t.groups.length, right: t.right ? 1 : 0 }} />
      <div className="mo-chain">
        {m.steps.map((s, i) => (
          <span key={s.name}>
            <b className={s.near ? 'near' : ''}>
              {s.name}
              <small>{plural(s.sums, 'sum')}</small>
            </b>
            {i < 4 && (
              <button
                aria-pressed={cut[i]}
                aria-label={`Between ${s.name} and ${m.steps[i + 1].name}`}
                onClick={() => set(cut.map((c, k) => (k === i ? !c : c)))}
              >
                {cut[i] ? 'To the warehouse and back' : 'Stays in the pocket'}
              </button>
            )}
          </span>
        ))}
      </div>
      <Bars
        label="Time"
        rows={[
          {
            name: 'All together',
            part: t.time / 1100,
            say: `${count(t.time)} beats`,
            hue: t.right ? 'cool' : 'bad',
          },
          { name: 'Only the sums', part: t.sums / 1100, say: `${count(t.sums)} beats`, hue: 'dim' },
        ]}
      />
      <Stats
        items={[
          ['Kernels', t.groups.length],
          ['Walks to the warehouse', t.walks],
          ['The picture', t.right ? 'is right' : 'is wrong'],
        ]}
      />
      <Say>
        {!t.right
          ? 'Blur looks at the neighbors. If it’s in the same kernel as the step before it, the neighbors may not be tinted yet.'
          : t.groups.length === 5
            ? 'Five kernels, ten walks. The sums are done in no time, and the rest is walking.'
            : t.groups.length === 2
              ? 'Only two walks there and two back. That’s all you can save without breaking the blur.'
              : 'Every joint that you close saves a walk there and a walk back.'}
      </Say>
    </>
  )
}

export function BusylightSim({ set: _ }: { set: Sims['busylight'] }) {
  const [rooms, open] = useState(12),
    [crews, send] = useState(4),
    [seats, fill] = useState(16),
    [gap, rest] = useState(40),
    [seen, note] = useState(false)
  const b = m.busy(rooms, crews, seats, gap),
    fooled = seen || (b.display > 0.995 && b.real < 0.01),
    turn = (set: (n: number) => void) => (n: number) => {
      note(fooled)
      set(n)
    }
  return (
    <>
      <Goal now={{ fooled: fooled ? 1 : 0, real: b.real * 100 }} />
      <Slide label="Rooms in use" value={rooms} set={turn(open)} min={1} max={m.hall.rooms} />
      <Slide label="Crews in each room" value={crews} set={turn(send)} min={1} max={m.hall.crews} />
      <Slide label="People at work in each crew" value={seats} set={turn(fill)} min={1} max={32} />
      <Slide
        label="Pause between two kernels"
        value={gap}
        set={turn(rest)}
        max={90}
        step={10}
        show={`${gap}%`}
      />
      <div className="mo-hall" role="img" aria-label={`${rooms} of 24 rooms are in use`}>
        {range(m.hall.rooms).map((i) => (
          <span key={i} style={{ opacity: i < rooms ? 1 : 0.35 }}>
            {range(m.hall.crews).map((k) => (
              <i
                key={k}
                style={
                  i < rooms && k < crews
                    ? { background: '#3f7de8', opacity: 0.25 + (0.75 * seats) / 32 }
                    : {}
                }
              />
            ))}
          </span>
        ))}
      </div>
      <Bars
        label="Two numbers for the same hall"
        rows={[
          { name: 'The display', part: b.display, say: percent(b.display), hue: 'warm' },
          {
            name: 'Really at work',
            part: b.real,
            say: b.real < 0.01 ? `${(b.real * 100).toFixed(3)}%` : percent(b.real),
            hue: b.real > 0.8 ? 'good' : 'bad',
          },
        ]}
      />
      <Say>
        {b.display > 0.995 && b.real < 0.01
          ? 'The display says 100%, and hardly anybody is there. It only asks one thing: is any kernel running?'
          : b.real > 0.8
            ? 'Now the hall is really full. The display says the same as before.'
            : 'The display only notices the pauses. It doesn’t see empty rooms, missing crews or empty seats.'}
      </Say>
    </>
  )
}

export function WarmhallSim({ set: _ }: { set: Sims['warmhall'] }) {
  const [work, pick] = useState<m.Work>('sums'),
    [clock, turn] = useState(2000)
  const p = m.power(work, clock),
    full = m.power(work, 2000)
  return (
    <>
      <Goal
        now={{
          saved: work === 'walks' ? (1 - p.energy / full.energy) * 100 : 0,
          longer: work === 'walks' ? (p.time / full.time - 1) * 100 : 99,
        }}
      />
      <Pick
        label="What the kernel does"
        value={work}
        set={pick}
        options={[
          ['sums', 'Mostly sums'],
          ['walks', 'Mostly fetching'],
        ]}
      />
      <Slide
        label="Beats per second"
        value={clock}
        set={turn}
        min={600}
        max={2000}
        step={100}
        show={`${(clock / 1000).toFixed(1)} billion`}
      />
      <Bars
        label="Compared with full speed"
        rows={[
          {
            name: 'Time',
            part: p.time / 340,
            limit: full.time / 340,
            say: `${count(p.time)} s`,
            hue: 'cool',
          },
          {
            name: 'Power',
            part: p.watts / 700,
            limit: full.watts / 700,
            say: `${count(p.watts)} watts`,
            hue: 'warm',
          },
          {
            name: 'Energy',
            part: p.energy / 90,
            limit: full.energy / 90,
            say: `${p.energy.toFixed(0)} kilojoules`,
            hue: p.energy < full.energy * 0.8 ? 'good' : 'violet',
          },
        ]}
      />
      <Say>
        {work === 'walks'
          ? p.time > full.time * 1.02
            ? 'Now it’s so slow that the sums are the brake, and everything takes longer.'
            : clock === 2000
              ? 'The crews mostly wait for trolleys, and they do it at full speed. That warms the hall for nothing.'
              : 'The time stays the same, because the road is just as fast as before. Only the bill gets smaller.'
          : clock === 2000
            ? 'Full speed. The marks show time, power and energy at this setting.'
            : 'Less power, but it takes longer, so the bill hardly gets smaller. This kernel really uses the speed.'}
      </Say>
    </>
  )
}

export function FindbrakeSim({ set: _ }: { set: Sims['findbrake'] }) {
  const [fixed, repair] = useState<string[]>([])
  const b = m.brake(new Set(fixed)),
    worst = [...b.parts].sort((x, y) => y.now - x.now)[0]
  return (
    <>
      <Goal now={{ faster: b.faster, repairs: fixed.length }} />
      <Bars
        label="Where the time goes"
        rows={b.parts.map((p) => ({
          name: p.name,
          part: p.now / 62,
          say: `${p.now} ms`,
          hue: fixed.includes(p.key) ? 'good' : p === worst ? 'bad' : 'warm',
        }))}
      />
      <Row>
        {m.suspects.map((s) => (
          <Do key={s.key} run={() => repair([...fixed, s.key])} off={fixed.includes(s.key)}>
            {
              {
                truck: 'Leave the wall in the hall',
                trolley: 'Put neighbors side by side',
                crew: 'Sort by path',
                blocks: 'Make the blocks larger',
              }[s.key]
            }
          </Do>
        ))}
        <Reset run={() => repair([])} off={!fixed.length} />
      </Row>
      <Stats
        items={[
          ['Time for one picture', `${b.time} ms`],
          ['Faster', `${b.faster.toFixed(1)} times`],
          ['Repairs', fixed.length],
        ]}
      />
      <Say>
        {!fixed.length
          ? 'The table of the profiler, as bars. Every repair costs you a day, so start where it hurts most.'
          : fixed.length === 4
            ? 'All four are done. The last one has cost a day, just like the first one.'
            : `Next would be “${worst.name}”, with ${percent(worst.now / b.time)} of what’s left. The rest has become smaller, so the shares have changed.`}
      </Say>
    </>
  )
}
