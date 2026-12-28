import { useMemo, useState } from 'react'
import { css } from '../run/gpu/pictures'
import { Wall } from '../read/Stones.tsx'
import { Shifts } from '../read/Strings'
import { Do, Goal, paint, Pick, plural, range, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars } from './Rig'
import * as m from './bowl'
import type { Sims } from './model'
import './mosaic.css'

// Nobody May Shove
const count = (n: number) => Math.round(n).toLocaleString('en-US')

export function TablewaitSim({ set: _ }: { set: Sims['tablewait'] }) {
  const [stop, wait] = useState<m.Stop>('never'),
    [haste, spread] = useState(2)
  const t = m.table(stop, haste)
  return (
    <>
      <Goal now={{ wrong: t.wrong, spread: haste }} />
      <Pick
        label="Where does everybody wait for the others?"
        value={stop}
        set={wait}
        options={[
          ['never', 'Nowhere'],
          ['before', 'Before putting'],
          ['between', 'Between putting and taking'],
          ['after', 'After taking'],
        ]}
      />
      <Slide label="How differently they arrive" value={haste} set={spread} max={3} />
      <Shifts
        rows={t.rows.map((r, i) => ({ name: `Person ${i}`, bars: r.bars }))}
        unit="beats"
        end={18}
        label={`Eight people put a stone on the shelf and take the neighbor’s. ${plural(t.wrong, 'person', 'people')} came too early`}
      />
      <Stats
        items={[
          ['Reached into an empty place', t.wrong],
          ['Done after', `${t.end} beats`],
        ]}
      />
      <Say>
        {stop === 'between'
          ? 'Everybody puts their stone down, then all wait, and only then does anybody take one. This is always right.'
          : t.wrong
            ? stop === 'before'
              ? 'They start together, but not all are equally quick. So some still reach into an empty place.'
              : stop === 'after'
                ? 'Waiting at the end only means that everybody goes home together. The damage has been done by then.'
                : `Red: this person wants the neighbor’s stone, and it isn’t there yet. That’s how it is for ${t.wrong} of 8.`
            : 'It’s gone well this time, by luck. Nothing has made sure of it.'}
      </Say>
    </>
  )
}

export function OnebowlSim({ set: _ }: { set: Sims['onebowl'] }) {
  const [n, put] = useState(1),
    [atomic, set] = useState(false),
    [step, go] = useState(0)
  const bowls = range(8).map((i) => i % n),
    c = m.count(bowls, atomic),
    acts = atomic ? ['add 1, all in one'] : ['read the bowl', 'add 1 in your head', 'write it down']
  return (
    <>
      <Goal now={{ total: c.total, atomic: atomic ? 1 : 0, ran: step >= acts.length ? 1 : 0 }} />
      <Row>
        <Toggle
          on={atomic}
          set={(v) => {
            set(v)
            go(0)
          }}
        >
          Use one command that nobody can split
        </Toggle>
      </Row>
      <Slide
        label="Bowls on the table"
        value={n}
        set={(v) => {
          put(v)
          go(0)
        }}
        min={1}
        max={8}
      />
      <p className="mo-note">Which bowl each of the eight people goes to</p>
      <div className="mo-seats">
        {bowls.map((b, i) => (
          <span key={i} style={{ background: paint(b), color: '#15171b' }}>
            {b}
          </span>
        ))}
      </div>
      <div className="mo-calls">
        {acts.map((a, i) => (
          <button key={a} disabled={step !== i} onClick={() => go(i + 1)}>
            {a}
          </button>
        ))}
      </div>
      <div className="mo-bowls" role="group" aria-label="The bowls">
        {range(n).map((b) => (
          <span key={b} style={{ borderColor: paint(b) }}>
            <small>Bowl {b}</small>
            <b>{step >= acts.length ? c.bowls[b] : 0}</b>
          </span>
        ))}
      </div>
      <Stats
        items={[
          ['Stones brought', 8],
          ['Stones counted', step >= acts.length ? c.total : '–'],
        ]}
      />
      <Row>
        <Reset run={() => go(0)} off={!step} name="Count again" />
      </Row>
      <Say>
        {step < acts.length
          ? step === 1
            ? 'All eight have read their bowl at the same call. Everybody has seen a 0.'
            : step === 2
              ? 'All eight think of a 1 now.'
              : 'All bowls are empty. Give the calls, one after the other.'
          : c.total === 8
            ? atomic
              ? 'The memory takes them one after the other. Nothing is lost, but those at the same bowl have waited.'
              : 'Everybody had their own bowl, so there was nobody to get in each other’s way.'
            : `Everybody at the same bowl has written the same number. ${plural(8 - c.total, 'stone')} ${c.total === 7 ? 'is' : 'are'} gone, and there’s no error message.`}
      </Say>
    </>
  )
}

export function LinebowlSim({ set: _ }: { set: Sims['linebowl'] }) {
  const [log, put] = useState(0)
  const n = 2 ** log,
    l = m.lines(n),
    most = m.crowd
  return (
    <>
      <Goal now={{ beats: l.beats }} />
      <Slide label="Bowls for the same color" value={log} set={put} max={10} show={count(n)} />
      <div
        className="mo-queues"
        aria-label={`${count(n)} bowls with a line of ${count(l.queue)} people each`}
      >
        {range(Math.min(n, 32)).map((b) => (
          <span key={b}>
            <i style={{ height: `${Math.max(3, 100 * Math.sqrt(l.queue / most))}%` }} />
            <b />
          </span>
        ))}
      </div>
      <Bars
        label="Where the time goes"
        rows={[
          {
            name: 'Standing in line',
            part: Math.sqrt(l.queue / most),
            say: `${count(l.queue)} beats`,
            hue: 'bad',
          },
          {
            name: 'Adding up the bowls',
            part: Math.sqrt(l.merge / most),
            say: `${count(l.merge)} beats`,
            hue: 'cool',
          },
        ]}
      />
      <Stats items={[['Beats in all', count(l.beats)]]} />
      <Say>
        {n === 1
          ? '65,536 people stand in line at one bowl. It’s correct, and it’s hopeless.'
          : l.queue > l.merge * 1.5
            ? 'The lines get shorter. Most of the time still goes into standing around.'
            : l.merge > l.queue * 1.5
              ? 'Nobody waits anymore, but now somebody has to add up all these bowls.'
              : 'This is about the best point: waiting and adding up take equally long.'}
      </Say>
    </>
  )
}

export function WhisperSim({ set: _ }: { set: Sims['whisper'] }) {
  const first = [3, 1, 4, 1, 5, 9, 2, 6],
    [said, say] = useState<number[]>([])
  const rounds = said.reduce<number[][]>(
      (all, k) => [...all, m.listen(all[all.length - 1], k)],
      [first],
    ),
    now = rounds[rounds.length - 1],
    goal = m.total(first),
    done = now.every((v) => v === goal),
    last = said[said.length - 1]
  return (
    <>
      <Goal now={{ done: done ? 1 : 0, calls: said.length }} />
      <div className="mo-rounds" role="status" aria-label="What each of the eight people knows">
        {rounds.map((r, k) => (
          <div key={k} className="mo-seats">
            {r.map((v, i) => (
              <span key={i} className={v === goal ? 'good' : k === rounds.length - 1 ? 'now' : ''}>
                {v}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mo-calls">
        {[1, 2, 3, 4].map((k) => (
          <button key={k} disabled={said.length > 4} onClick={() => say([...said, k])}>
            Add the number {k} to the right
          </button>
        ))}
      </div>
      <Row>
        <Do run={() => say(said.slice(0, -1))} off={!said.length}>
          Take back the last call
        </Do>
        <Reset run={() => say([])} off={!said.length} />
      </Row>
      <Say>
        {done
          ? `Everybody knows the total, ${goal}, after ${plural(said.length, 'call')}. Nobody has touched the shelf.`
          : !said.length
            ? `Everybody knows one number. Together, that’s ${goal}. After the last seat, it goes on with the first.`
            : now[0] > goal
              ? `Person 0 now has ${now[0]}, which is more than all the numbers together. Something has been counted twice.`
              : `Person 0 has heard the one ${last} to the right and now knows ${now[0]}. ${last === 3 ? '3 is an awkward step.' : 'Each call can double what you know.'}`}
      </Say>
    </>
  )
}

export function NokeySim({ set: _ }: { set: Sims['nokey'] }) {
  const [way, pick] = useState<m.Lock>('old')
  const d = m.keyDay(way)
  return (
    <>
      <Goal now={{ calls: d.stuck ? 999 : d.calls, stuck: d.stuck ? 1 : 0 }} />
      <Pick
        label="How do four people get their stones into the bowl?"
        value={way}
        set={pick}
        options={[
          ['old', 'With a key, on an old card'],
          ['new', 'With a key, on a new card'],
          ['atomic', 'With one atomic command'],
          ['own', 'Everybody has a bowl'],
        ]}
      />
      <ol className="mo-day">
        {d.rows.map((r, i) => (
          <li key={i} className={r.kind}>
            <b>{i + 1}</b>
            <span aria-hidden="true">
              {range(4).map((k) => (
                <i key={k} className={r.on.includes(k) ? 'on' : ''} />
              ))}
            </span>
            {r.say}
          </li>
        ))}
      </ol>
      <Stats items={[['Calls', d.stuck ? 'never done' : d.calls]]} />
      <Say>
        {way === 'old'
          ? 'The caller stays with those who are trying. The one with the key is never called, so the key never comes back. That’s a deadlock with only one lock.'
          : way === 'new'
            ? 'Since 2017, the caller switches between the groups, so it works. But everybody goes through the door alone.'
            : way === 'atomic'
              ? 'No key at all. The memory puts them in a line, and that costs one beat for each, not four calls.'
              : 'Everybody works at the same time, and two whispers later, the total is there.'}
      </Say>
    </>
  )
}

export function NochatSim({ set: _ }: { set: Sims['nochat'] }) {
  const [n, build] = useState(3),
    [need, ask] = useState<m.Need>('none'),
    [two, split] = useState(false),
    [seen, note] = useState(false)
  const r = m.rooms(n, need, two),
    met = seen || r.stuck
  const turn =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      note(met)
      set(v)
    }
  return (
    <>
      <Goal now={{ stuck: met ? 1 : 0, solved: two && need === 'last' ? 1 : 0 }} />
      <Slide label="Rooms in the hall" value={n} set={turn(build)} min={1} max={6} />
      <Pick
        label="After the first half, each block waits for"
        value={need}
        set={turn(ask)}
        options={[
          ['none', 'nobody'],
          ['next', 'the block after it'],
          ['last', 'the very last block'],
        ]}
      />
      <Row>
        <Toggle on={two} set={turn(split)}>
          Make two kernels out of it
        </Toggle>
      </Row>
      <Shifts
        rows={r.rows.map((bars, k) => ({ name: `Room ${k + 1}`, bars }))}
        unit=""
        end={Math.max(18, r.end)}
        label={
          r.stuck
            ? 'The blocks wait for each other forever'
            : `All six blocks are done after ${r.end} beats`
        }
      />
      <Say>
        {r.stuck
          ? `All ${plural(n, 'room')} ${n === 1 ? 'is' : 'are'} full of blocks that wait. The one they need is still outside, and nobody goes out to make room.`
          : two
            ? 'First kernel A for everybody, then kernel B. Between two kernels, everything from the first one is finished for sure.'
            : need === 'none'
              ? 'Six blocks, and each goes into the next free room. That always works, with one room or with six.'
              : `With ${plural(n, 'room')}, it’s gone well. On a smaller chip, the same program would hang.`}
      </Say>
    </>
  )
}

export function OthersumSim({ set: _ }: { set: Sims['othersum'] }) {
  const [order, pick] = useState<m.Order>('list'),
    [seed, mix] = useState(2),
    [seen, note] = useState<number[]>([])
  const a = m.add(order, seed),
    all = [...new Set([...seen, a.sum])]
  return (
    <>
      <Goal now={{ sums: all.length, off: a.off }} />
      <Row>
        {(
          [
            ['list', 'From left to right'],
            ['mixed', 'Shuffle'],
            ['pairs', 'In pairs'],
            ['small', 'Small ones first'],
          ] as const
        ).map(([key, name]) => (
          <button
            key={key}
            className="mo-tab"
            aria-pressed={order === key}
            onClick={() => {
              note(all)
              if (key === 'mixed') mix(seed + 1)
              pick(key)
            }}
          >
            {name}
          </button>
        ))}
      </Row>
      <div className="mo-sums" aria-label="The numbers and what comes out along the way">
        {a.rounds.map((r, k) => (
          <p key={k} className={k ? 'sum' : ''}>
            {r.map((v, i) => (
              <span key={i}>{v}</span>
            ))}
          </p>
        ))}
      </div>
      <Stats
        items={[
          ['This order gives', a.sum.toLocaleString('en-US')],
          ['Exactly, it’s', a.exact.toLocaleString('en-US')],
          ['Results so far', all.sort((x, y) => x - y).join(', ')],
        ]}
      />
      <Say>
        {order === 'list'
          ? 'Only four digits fit into a number here. 5,000 + 0.4 is 5,000 again, so the small ones vanish one by one.'
          : order === 'small'
            ? 'The small ones become a large one first, and then they count.'
            : order === 'pairs'
              ? 'Like in a tournament. Small ones often meet small ones, so less is lost, and a crew can do it at the same time.'
              : 'The same 16 numbers in another order. On a GPU, nobody promises which one it’s going to be.'}
      </Say>
    </>
  )
}

const shades = m.palette.map(css),
  words = ['Blue', 'Dark blue', 'Coral', 'Red', 'Yellow', 'Sand']
export function ColorcountSim({ set: _ }: { set: Sims['colorcount'] }) {
  const [motif, show] = useState<'fish' | 'sun' | 'bird'>('fish'),
    [way, pick] = useState<m.Tally>('plain'),
    [block, cut] = useState(256)
  const t = useMemo(() => m.tally(motif, way, block), [motif, way, block]),
    right = t.counts.every((c, i) => c === t.real[i]),
    most = Math.max(...t.real)
  return (
    <>
      <Goal now={{ right: right ? 1 : 0, beats: t.beats }} />
      <Pick
        label="The wall"
        value={motif}
        set={show}
        options={[
          ['fish', 'Fish'],
          ['sun', 'Sun'],
          ['bird', 'Bird'],
        ]}
      />
      <Pick
        label="How the crew counts"
        value={way}
        set={pick}
        options={[
          ['plain', 'bowl[color]++'],
          ['yard', 'Atomic, one set of bowls for all'],
          ['shelf', 'Atomic, a set of bowls in each room'],
        ]}
      />
      <Pick
        label="Threads in a block"
        value={block}
        set={cut}
        options={[
          [64, '64'],
          [256, '256'],
          [1024, '1,024'],
        ]}
      />
      <Wall
        g={{ wide: 64, high: 32, cells: t.kinds.map((k) => shades[k]) }}
        label="The wall in six colors"
      />
      <Bars
        label="Stones of each color"
        rows={words.map((name, i) => ({
          name,
          part: t.counts[i] / most,
          limit: t.real[i] / most,
          say: `${count(t.counts[i])}${t.counts[i] === t.real[i] ? '' : ` of ${count(t.real[i])}`}`,
          hue: t.counts[i] === t.real[i] ? 'good' : 'bad',
        }))}
      />
      <Stats
        items={[
          ['Beats', count(t.beats)],
          ['Counted', `${count(m.total(t.counts))} of 2,048`],
        ]}
      />
      <Say>
        {way === 'plain'
          ? 'In each crew, everybody with the same color writes the same number. So only one stone per color and crew is counted.'
          : way === 'yard'
            ? 'All right now. But everybody with a blue stone stands in the same line, and the bowls are far away.'
            : 'Each room counts on its own shelf. At the end, every block only goes across the yard once, with six numbers.'}
      </Say>
    </>
  )
}
