import { useState } from 'react'
import { Do, Goal, paint, Pick, plural, range, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, flip, Picks } from './Rig'
import { Timeline } from './Lift'
import { n0 } from './Plans.tsx'
import * as m from './thousand'
import type { Sims } from './model'
import './night.css'

export function MoveworkSim({ set: _ }: { set: Sims['movework'] }) {
  const [machines, use] = useState(20),
    [near, go] = useState(false),
    [wait, hold] = useState(false),
    t = m.moving({ machines, near, wait }),
    top = Math.max(t.travel, t.work, 20)
  const long = (n: number) => (n < 1 ? `${n0(n * 60)} s` : `${n.toFixed(n < 10 ? 1 : 0)} min`)
  return (
    <>
      <Goal now={{ total: t.total, net: t.net, machines }} />
      <Slide label="Machines" value={machines} set={use} min={5} max={200} step={5} />
      <Toggle on={near} set={go}>
        Start each task where its chunk is
      </Toggle>
      <Toggle on={wait} set={hold}>
        If that machine is busy, wait for a few seconds
      </Toggle>
      <Bars
        label="Where the time goes"
        rows={[
          { name: 'Computing', part: t.work / top, say: long(t.work), hue: 'good' },
          {
            name: 'Moving pictures',
            part: t.travel / top,
            say: long(t.travel),
            hue: t.travel > t.work ? 'bad' : 'cool',
          },
          { name: 'Tasks with their data', part: t.local, say: `${n0(t.local * 100)}%`, hue: 'violet' },
        ]}
      />
      <Stats
        items={[
          ['The night is done in', long(t.total)],
          ['Sent through the network', t.net < 1 ? `${n0(t.net * 1000)} GB` : `${t.net.toFixed(0)} TB`],
        ]}
      />
      <Say>
        {t.travel > t.work
          ? near
            ? 'Better. But if the right machine is busy, the task goes to any other one, and its chunk has to follow.'
            : 'The machines are waiting for pictures. More of them wouldn’t change that.'
          : 'The network is nearly silent. Now each new machine really makes it quicker.'}
      </Say>
    </>
  )
}

const stages = ['The flashes', 'Map', 'Shuffle', 'Reduce']
export function ThreestepsSim({ set: _ }: { set: Sims['threesteps'] }) {
  const [by, choose] = useState<m.Column>(1),
    [combine, join] = useState(false),
    [at, go] = useState(0),
    r = m.mapped(by, combine)
  const tone = (k: string) => paint(r.groups.findIndex((g) => g[0] === k))
  return (
    <>
      <Goal now={{ stage: at, sent: r.sent, by, combine: +combine }} />
      <Pick<m.Column>
        label="Count the flashes by"
        options={[
          [0, 'mountain'],
          [1, 'kind'],
          [2, 'hour'],
        ]}
        value={by}
        set={choose}
      />
      <Toggle on={combine} set={join}>
        Add up at home before anything travels
      </Toggle>
      <div className="nw-stages" role="img" aria-label={`Step ${at}: ${stages[at]}`}>
        {at < 2
          ? r.boxes.map((rows, i) => (
              <section key={i}>
                <b>Machine {i + 1}</b>
                {at === 0
                  ? m.night
                      .filter((n) => n[0] === ['Andes', 'Cape', 'Hilo', 'Palma'][i])
                      .map((n, k) => (
                        <span key={k}>
                          {n[1]}, {n[2]}:00
                        </span>
                      ))
                  : rows.map(([k, v], j) => (
                      <span key={j} style={{ background: tone(k) }} data-on>
                        {k} · {v}
                      </span>
                    ))}
              </section>
            ))
          : r.groups.map(([k, list]) => (
              <section key={k}>
                <b>{k}</b>
                {at === 2 ? (
                  list.map((v, j) => (
                    <span key={j} style={{ background: tone(k) }} data-on>
                      {v}
                    </span>
                  ))
                ) : (
                  <span style={{ background: tone(k) }} data-on>
                    {list.reduce((a, b) => a + b, 0)} flashes
                  </span>
                )}
              </section>
            ))}
      </div>
      <Row>
        <Do main off={at === 3} run={() => go(at + 1)}>
          {['Map', 'Shuffle', 'Reduce', 'Done'][at]}
        </Do>
        <Reset run={() => go(0)} />
      </Row>
      <Stats
        items={[
          ['Step', stages[at]],
          ['Notes that travel', r.sent],
        ]}
      />
      <Say>
        {
          [
            'Four machines, and each one has the flashes of one mountain.',
            combine
              ? 'Each machine has already added up its own notes. There’s less to send.'
              : 'For each flash, a note: a key and a 1. Nobody had to ask another machine.',
            'All notes with the same key are now in the same place. This is the only step that needs the network.',
            'One sum for each key, and that’s the result.',
          ][at]
        }
      </Say>
    </>
  )
}

export function LastoneSim({ set: _ }: { set: Sims['lastone'] }) {
  const [k, cut] = useState(0),
    [slow, limp] = useState(5),
    [backup, again] = useState(false),
    tasks = [8, 16, 32, 64, 120][k],
    r = m.lastone({ tasks, slow, backup })
  return (
    <>
      <Goal now={{ end: r.end, extra: r.extra, slow, tasks }} />
      <Slide
        label="Cut the work into"
        value={k}
        set={cut}
        min={0}
        max={4}
        show={plural(tasks, 'task')}
      />
      <Slide label="Machine 5 is slower by" value={slow} set={limp} min={1} max={10} show={`${slow}×`} />
      <Toggle on={backup} set={again}>
        At the end, start the last tasks a second time
      </Toggle>
      <Timeline
        label="Eight machines"
        span={Math.max(240, Math.ceil(r.end / 60) * 60)}
        unit="min"
        limit={r.end}
        rows={r.rows.map((row, i) => ({
          name: `Machine ${i + 1}`,
          bars: row.map((s) => ({
            from: s.from,
            to: s.to,
            name: s.how === 'twice' ? 'again' : '',
            tone: s.how === 'lost' ? '' : s.how === 'twice' ? 'warm' : i === 4 ? 'bad' : 'blue',
          })),
        }))}
      />
      <Stats
        items={[
          ['Everything’s done after', `${n0(r.end)} min`],
          ['Work done twice', `${r.extra.toFixed(r.extra ? 1 : 0)}%`],
        ]}
      />
      <Say>
        {slow === 1
          ? 'With eight equal machines, it would take two hours.'
          : r.end > 200
            ? 'Seven machines are finished and waiting for one.'
            : backup && r.extra
              ? 'Somebody idle did the last tasks again, and whoever was first won.'
              : 'With small tasks, the slow machine simply takes fewer of them.'}
      </Say>
    </>
  )
}

export function HeavykeySim({ set: _ }: { set: Sims['heavykey'] }) {
  const [pots, use] = useState(8),
    [many, take] = useState(0),
    [cut, split] = useState(1),
    r = m.shared({ pots, cut, many }),
    top = Math.max(...r.load)
  return (
    <>
      <Goal now={{ worst: r.worst, steps: r.steps, pots }} />
      <Slide label="Machines that add up" value={pots} set={use} min={2} max={12} />
      <Slide label="Heavy keys that get split" value={many} set={take} min={0} max={4} />
      <Slide
        label="Split each into"
        value={cut}
        set={split}
        min={1}
        max={12}
        show={plural(cut, 'part')}
        off={!many}
      />
      <div className="nw-pots" role="img" aria-label="The load of each machine">
        {r.pots.map((p, i) => (
          <i key={i}>
            <span>
              {p.map((x, k) => (
                <b
                  key={k}
                  title={x.key}
                  style={{
                    height: `${(x.n / top) * 100}%`,
                    background: paint(m.heavy.findIndex((h) => h[0] === x.key)),
                  }}
                />
              ))}
            </span>
            <small>{i + 1}</small>
          </i>
        ))}
      </div>
      <Stats
        items={[
          ['The fullest machine has', `${r.worst.toFixed(1)}× its share`],
          ['Done after', `${n0(r.minutes)} min`],
          ['Extra sums at the end', r.steps],
        ]}
      />
      <Say>
        {!r.steps
          ? pots > 8
            ? 'More machines don’t help. The Milky Way is one key, and it stays in one piece.'
            : 'The yellow block is the Milky Way. All its flashes land on one machine, and the others wait.'
          : r.worst > 1.6
            ? 'Already better. The rest is still uneven.'
            : 'The Milky Way is now “Milky Way 1, 2, 3 …”. At the end, its parts are added up once more.'}
      </Say>
    </>
  )
}

export function AskplanSim({ set: _ }: { set: Sims['askplan'] }) {
  const [on, put] = useState<m.Trick[]>([]),
    p = m.planned(on),
    steps = on.includes('early')
      ? [p.steps[0], ['Keep the brightest', 0.0001] as const, p.steps[1]]
      : p.steps
  const show = (gb: number) =>
    gb >= 1
      ? `${gb.toFixed(gb < 10 ? 1 : 0)} GB`
      : gb >= 0.0015
        ? `${n0(gb * 1000)} MB`
        : 'hardly anything'
  return (
    <>
      <Goal now={{ seconds: p.seconds, moved: p.moved, read: p.read, tricks: on.length }} />
      <Picks<m.Trick>
        label="What the planner may do"
        items={[
          {
            key: 'early',
            name: 'Throw away early',
            say: 'Only 1 of 100 flashes is bright. Drop the others first',
          },
          { key: 'columns', name: 'Read three columns of fifty', say: 'Nobody asked for the other 47' },
          { key: 'small', name: 'Send the small table to everyone', say: '48 rows, a few KB' },
        ]}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Bars
        label="What each step has to carry"
        rows={steps.map(([name, gb]) => ({
          name,
          part: gb / 20,
          say: show(gb),
          hue: gb > 5 ? 'bad' : gb > 0.5 ? 'warm' : 'good',
        }))}
      />
      <Stats
        items={[
          ['The answer comes after', `${p.seconds.toFixed(1)} s`],
          ['Sent between machines', show(p.moved)],
        ]}
      />
      <Say>
        {on.length === 0
          ? 'Exactly as you wrote it down: read everything, join everything, then throw nearly all of it away.'
          : on.length === 3
            ? 'Same question, same answer. Only the way there is a different one, and you didn’t have to write it.'
            : p.moved < 0.1 && p.read < 1
              ? 'There’s hardly anything left to carry. That’s enough.'
              : 'Better. There’s still something that could be avoided.'}
      </Say>
    </>
  )
}

export function PackitSim({ set: _ }: { set: Sims['packit'] }) {
  const [seat, put] = useState<m.Seat>({}),
    [hand, take] = useState<string>(m.wishes[0].name),
    [by, note] = useState('you'),
    in_ = m.wishes.filter((w) => seat[w.name] !== undefined),
    count = new Set(in_.map((w) => seat[w.name])).size
  const drop = (machine: number) => {
    const next = { ...seat, [hand]: machine }
    put(next)
    note('you')
    const rest = m.wishes.find((w) => next[w.name] === undefined)
    if (rest) take(rest.name)
  }
  const all = in_.length === m.wishes.length
  return (
    <>
      <Goal now={{ placed: in_.length, machines: count, you: +(by === 'you') }} />
      <div className="nw-jobs" role="group" aria-label="The jobs">
        {m.wishes.map((w, i) => (
          <button
            key={w.name}
            aria-pressed={hand === w.name}
            data-in={seat[w.name] !== undefined || undefined}
            style={{ background: paint(i) }}
            onClick={() => take(w.name)}
          >
            <b>{w.name}</b>
            <small>
              {w.cores} cores, {w.gb} GB
            </small>
          </button>
        ))}
      </div>
      <div className="nw-machines">
        {range(4).map((k) => {
          const u = m.used(seat, k),
            here = m.wishes.filter((w) => seat[w.name] === k)
          return (
            <section key={k}>
              <b>Machine {k + 1}</b>
              {(['cores', 'gb'] as const).map((what) => (
                <div key={what}>
                  <i>
                    {here.map((w) => (
                      <u
                        key={w.name}
                        title={w.name}
                        style={{
                          width: `${(w[what] / (what === 'cores' ? m.cores : m.memory)) * 100}%`,
                          background: paint(m.wishes.indexOf(w)),
                        }}
                      />
                    ))}
                  </i>
                  <small>
                    {what === 'cores' ? `${u.cores} of ${m.cores} cores` : `${u.gb} of ${m.memory} GB`}
                  </small>
                </div>
              ))}
              <Do
                label={`Put it on machine ${k + 1}`}
                off={seat[hand] === k || !m.fits(seat, hand, k)}
                run={() => drop(k)}
              >
                Put it here
              </Do>
            </section>
          )
        })}
      </div>
      <Row>
        <Do run={() => (put(m.packed('come')), note('come'))}>In the order they came</Do>
        <Do run={() => (put(m.packed('big')), note('big'))}>The largest first</Do>
        <Reset name="Empty all" run={() => (put({}), take(m.wishes[0].name), note('you'))} />
      </Row>
      <Say>
        {all
          ? count === 3
            ? 'Three machines are full to the last core and the last gigabyte. The fourth can go home.'
            : `Everything has a place, on ${count} machines. On each of them, a bit of room is left that nobody can use.`
          : by === 'you'
            ? `Tap a job, then a machine. ${m.wishes.length - in_.length} still need a place.`
            : `${plural(m.wishes.length - in_.length, 'job')} found no room.`}
      </Say>
    </>
  )
}

export function WholeskySim({ set: _ }: { set: Sims['wholesky'] }) {
  const [machines, use] = useState(100),
    [cheap, save] = useState(0),
    [k, cut] = useState(5),
    [backup, again] = useState(false),
    minutes = [1, 5, 10, 30, 120, 480][k],
    w = m.weekend({ machines, cheap, minutes, backup })
  return (
    <>
      <Goal now={{ hours: w.hours, cost: w.cost, machines }} />
      <Slide label="Machines with 64 cores" value={machines} set={use} min={50} max={400} step={10} />
      <Slide
        label="Cheap ones that can be taken away"
        value={cheap}
        set={save}
        min={0}
        max={100}
        step={10}
        show={`${cheap}%`}
      />
      <Slide
        label="One task takes"
        value={k}
        set={cut}
        min={0}
        max={5}
        show={minutes < 60 ? plural(minutes, 'minute') : plural(minutes / 60, 'hour')}
      />
      <Toggle on={backup} set={again}>
        Start the last tasks a second time
      </Toggle>
      <Bars
        label="Time and money"
        rows={[
          {
            name: 'Friday 18:00 to Monday 06:00',
            part: w.hours / 120,
            say: `${n0(w.hours)} of 60 h`,
            hue: w.hours > 60 ? 'bad' : 'good',
            limit: 0.5,
          },
          {
            name: 'Budget',
            part: w.cost / 20000,
            say: `$${n0(w.cost)}`,
            hue: w.cost > 10000 ? 'bad' : 'good',
            limit: 0.5,
          },
          {
            name: 'Work that’s lost',
            part: w.lost / 40,
            say: `${w.lost.toFixed(w.lost < 1 ? 1 : 0)}%`,
            hue: 'warm',
          },
        ]}
      />
      <Say>
        {w.hours > 60
          ? 'On Monday at 06:00, it’s still running.'
          : w.cost > 10000
            ? 'In time, but too expensive. There are cheaper machines, if you can cope with losing one now and then.'
            : `${n0(w.tasks / 1e6) === '0' ? n0(w.tasks) : `${+(w.tasks / 1e6).toFixed(1)} million`} small tasks, and it doesn’t matter if one of them disappears.`}
      </Say>
    </>
  )
}
