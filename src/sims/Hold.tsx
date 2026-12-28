import { useMemo, useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { flip, Grid, Picks, Plot } from './Rig'
import { n0 } from './Plans.tsx'
import * as m from './hold'
import type { Sims } from './model'
import './night.css'

const ways: Record<m.Way, string> = {
  look: 'Look, then book',
  key: 'With a key',
  lease: 'With a key that runs out',
  fence: 'And old keys are refused',
  once: 'Both in one step',
}
export function EverystateSim({ set: _ }: { set: Sims['everystate'] }) {
  const [way, take] = useState<m.Way>('look'),
    [people, more] = useState(2),
    [crash, allow] = useState(false),
    e = useMemo(() => m.everything({ way, people, crash }), [way, people, crash]),
    story = e.twice ?? e.stuck,
    top = Math.max(...e.layers)
  return (
    <>
      <Goal now={{ people, crash: +crash, broken: +!!e.twice + +!!e.stuck }} />
      <Pick<m.Way>
        label="How do they book 22:00?"
        options={(Object.keys(ways) as m.Way[]).map((k) => [k, ways[k]] as const)}
        value={way}
        set={take}
      />
      <Slide label="People who want it" value={people} set={more} min={2} max={4} />
      <Toggle on={crash} set={allow}>
        One of them may lose the connection
      </Toggle>
      <div
        className="nw-states"
        role="img"
        aria-label={`${e.states} different situations in ${e.layers.length} steps`}
      >
        {e.layers.map((n, i) => (
          <i key={i} style={{ height: `${8 + (Math.log(n + 1) / Math.log(top + 1)) * 72}px` }} />
        ))}
      </div>
      <Stats
        items={[
          ['Situations', n0(e.states)],
          ['Never booked twice', e.twice ? 'broken' : 'holds'],
          ['Nobody waits forever', e.stuck ? 'broken' : 'holds'],
        ]}
      />
      {story && (
        <ol className="nw-diary" aria-label="The shortest story that breaks it">
          {story.map((s, i) => (
            <li key={i} data-how={i === story.length - 1 ? 'bad' : 'done'}>
              {s}
            </li>
          ))}
        </ol>
      )}
      <Say>
        {e.twice
          ? `There it is, the shortest way to two bookings, in ${e.twice.length} steps. No test would have had this idea.`
          : e.stuck
            ? 'Never two bookings. But now the key is with someone who’s gone, and all the others wait forever.'
            : `Tried from all ${n0(e.states)} situations: both promises hold. That’s not “we haven’t seen it”. It can’t happen.`}
      </Say>
    </>
  )
}

const counts = [10, 30, 100, 300, 1000],
  troubles = [0.002, 0.005, 0.01, 0.02, 0.05]
export function ThousandnightsSim({ set: _ }: { set: Sims['thousandnights'] }) {
  const [c, many] = useState(0),
    [t, rough] = useState(0),
    [r, rule] = useState<m.Rules>({ again: false, number: false, first: false }),
    [open, look] = useState(0),
    all = useMemo(
      () => Array.from({ length: counts[c] }, (_, i) => m.night(i + 1, troubles[t], r).bad),
      [c, t, r],
    ),
    bad = all.filter(Boolean).length,
    first = all.indexOf(true) + 1,
    shown = open && open <= counts[c] ? open : first,
    one = shown ? m.night(shown, troubles[t], r) : null
  return (
    <>
      <Goal now={{ nights: counts[c], bad, trouble: troubles[t] * 100 }} />
      <Slide label="Nights" value={c} set={many} min={0} max={4} show={n0(counts[c])} />
      <Slide
        label="How rough is it?"
        value={t}
        set={rough}
        min={0}
        max={4}
        show={`${troubles[t] * 100}% go wrong`}
      />
      <Picks<keyof m.Rules>
        label="What the program does"
        items={[
          { key: 'again', name: 'Send it again if there’s no answer', say: 'Up to six times' },
          {
            key: 'number',
            name: 'Skip numbers that are already there',
            say: 'So that nothing’s stored twice',
          },
          { key: 'first', name: 'Store it first, then say “thanks”', say: 'Not the other way around' },
        ]}
        on={(Object.keys(r) as (keyof m.Rules)[]).filter((k) => r[k])}
        flip={(k) => rule({ ...r, [k]: !r[k] })}
      />
      <div
        className="nw-dots"
        role="img"
        aria-label={`${bad} of ${counts[c]} nights went wrong`}
        data-many={c > 2 || undefined}
      >
        {all.map((b, i) => (
          <i key={i} data-bad={b || undefined} data-on={i + 1 === shown || undefined} />
        ))}
      </div>
      <Row>
        <Do
          off={!bad}
          run={() => {
            const next = all.findIndex((b, i) => b && i + 1 > (shown || 0)) + 1
            look(next || first)
          }}
        >
          Next bad night
        </Do>
      </Row>
      <Stats
        items={[
          ['Bad nights', `${n0(bad)} of ${n0(counts[c])}`],
          ['One in', bad ? n0(counts[c] / bad) : '–'],
          ['Shown', shown ? `night ${shown}` : '–'],
        ]}
      />
      {one && (
        <ol className="nw-diary" aria-label={`What happened in night ${shown}`}>
          {one.notes.slice(0, 5).map((s, i) => (
            <li key={i} data-how="done">
              {s}
            </li>
          ))}
          <li data-how="bad">
            {[
              one.missing.length ? `missing: alert ${one.missing.join(', ')}` : '',
              one.twice.length ? `stored twice: alert ${one.twice.join(', ')}` : '',
            ]
              .filter(Boolean)
              .join('; ')}
          </li>
        </ol>
      )}
      <Say>
        {bad
          ? `Night ${shown} will go exactly like this every time you play it. That’s how you can look for the reason in peace.`
          : counts[c] < 1000 || troubles[t] < 0.02
            ? 'Everything’s green. But have you looked for long enough, and was it rough enough?'
            : 'A thousand rough nights, and not a single bad one. It took a moment, and not three years.'}
      </Say>
    </>
  )
}

const values = ['6.2', '9.1', '9.4'] as const
export function AnystorySim({ set: _ }: { set: Sims['anystory'] }) {
  const [kai, readKai] = useState<string>('9.1'),
    [thabo, readThabo] = useState<string>('9.4'),
    [end, ends] = useState(8),
    ops: m.Op[] = [
      { who: 'Pilar', from: 0.4, to: 3, writes: '9.1' },
      { who: 'Elin', from: 4, to: end, writes: '9.4' },
      { who: 'Kai', from: 5, to: 7, reads: kai },
      { who: 'Thabo', from: 9, to: 11.4, reads: thabo },
    ],
    order = m.fits(ops, '6.2'),
    at = order && m.moments(ops, order),
    menu = values.map((v) => [v, v] as const)
  return (
    <>
      <Goal now={{ fits: +!!order, old: +(kai === '6.2' || thabo === '6.2') }} />
      <Pick label="Kai saw" options={menu} value={kai} set={readKai} />
      <Pick label="Thabo saw" options={menu} value={thabo} set={readThabo} />
      <Slide label="Elin’s write is confirmed at second" value={end} set={ends} min={5} max={12} />
      <div className="nw-tale" role="group" aria-label="What everybody saw, over twelve seconds">
        {ops.map((o, i) => (
          <div key={o.who}>
            <b>
              {o.who} {o.writes ? 'writes' : 'reads'}
            </b>
            <span>
              <i
                style={{ left: `${(o.from / 12) * 100}%`, width: `${((o.to - o.from) / 12) * 100}%` }}
                data-how={o.writes ? 'write' : 'read'}
              >
                {o.writes ?? o.reads}
              </i>
              {at && (
                <em style={{ left: `${(at[i] / 12) * 100}%` }} title={`number ${order.indexOf(i) + 1}`}>
                  {order.indexOf(i) + 1}
                </em>
              )}
            </span>
          </div>
        ))}
      </div>
      <Stats
        items={[
          ['Before that, it said', '6.2'],
          ['A story that fits', order ? order.map((i) => ops[i].who).join(', ') : 'there is none'],
        ]}
      />
      <Say>
        {order
          ? 'Each one could have happened at its yellow point, one after the other. So the store may say: “I behave like a single copy.”'
          : kai === '6.2' || thabo === '6.2'
            ? 'Pilar’s write was confirmed long ago, and still somebody saw the old value. No order in the world explains that.'
            : 'Every single value was right at some time. But there’s no order in which all of them fit together. Somebody went back in time.'}
      </Say>
    </>
  )
}

export function EmptycellarSim({ set: _ }: { set: Sims['emptycellar'] }) {
  const [visitors, come] = useState(3000),
    [tries, again] = useState(3),
    [gate, open] = useState(0),
    [away, send] = useState(0),
    c = m.cellar({ visitors, tries, gate, away })
  return (
    <>
      <Goal now={{ back: c.back, visitors, away }} />
      <Slide
        label="Questions per second"
        value={visitors}
        set={come}
        min={500}
        max={5000}
        step={500}
        show={n0(visitors)}
      />
      <Slide
        label="Whoever gets no answer asks"
        value={tries}
        set={again}
        min={1}
        max={4}
        show={plural(tries, 'time')}
      />
      <Slide
        label="Let through to the database at most"
        value={gate}
        set={open}
        min={0}
        max={1500}
        step={100}
        show={gate ? `${n0(gate)}/s` : 'everyone'}
      />
      <Slide
        label="Or: from second 60 to 80, turn away"
        value={away}
        set={send}
        min={0}
        max={90}
        step={10}
        show={`${away}%`}
      />
      <Plot
        label="Two minutes. At second 20, the cache is empty for a moment"
        rows={[
          { name: 'get an answer', at: c.ok, hue: c.back < 100 ? 'good' : 'bad', fill: true },
          { name: 'cache is full', at: c.cache, hue: 'cool' },
        ]}
        top={105}
        unit="%"
        from="0 s"
        to="120 s"
        marks={[{ x: 1 / 6, say: 'empty' }]}
      />
      <Stats
        items={[
          ['The database can do', '1,000/s'],
          ['It’s asked, at the end', `${n0(c.asked[120])}/s`],
          ['Well again after', c.back === Infinity ? 'never' : `${c.back} s`],
        ]}
      />
      <Say>
        {c.back === Infinity
          ? away
            ? 'It got better for a moment, and then it tipped over again. The cache wasn’t full enough yet, or too many were still asking.'
            : 'The cause was gone after one second. But an overloaded database answers too late, so nothing gets into the cache, so it’s overloaded.'
          : gate && !away
            ? 'The door only lets in as many as can be served. Each of them fills the cache a little, and then the door isn’t needed anymore.'
            : visitors <= 1000
              ? 'With so few questions, the database manages without a cache as well. That’s the only reason why it recovers.'
              : 'It helped, but somebody had to be awake, and the system had to go far below its usual load first.'}
      </Say>
    </>
  )
}

export function OnelessSim({ set: _ }: { set: Sims['oneless'] }) {
  const [places, spread] = useState(3),
    [each, put] = useState(20),
    [order, auto] = useState(true),
    [desk, down] = useState(true),
    s = m.spare({ places, each, order, desk })
  return (
    <>
      <Goal now={{ missing: s.missing, cost: s.cost, desk: +desk }} />
      <Slide label="Places" value={places} set={spread} min={2} max={6} />
      <Slide label="Machines in each" value={each} set={put} min={10} max={60} />
      <Toggle on={order} set={auto}>
        Order new ones automatically
      </Toggle>
      <Toggle on={desk} set={down}>
        The order desk is down tonight as well
      </Toggle>
      <div
        className="nw-seats six"
        role="img"
        aria-label={`${places} places with ${each} machines each, one is dark`}
      >
        {Array.from({ length: places }, (_, i) => (
          <i key={i} data-bad={!i || undefined} data-new={i ? true : undefined}>
            {each}
            <small>{i ? 'on' : 'dark'}</small>
          </i>
        ))}
      </div>
      <Plot
        label="Running machines, over half an hour"
        rows={[{ name: 'running', at: s.have, hue: s.missing ? 'bad' : 'good', fill: true }]}
        top={Math.max(80, s.cost * 1.1)}
        unit=""
        from="0"
        to="30 min"
        marks={[{ x: 5 / 30, say: 'one goes dark' }]}
      />
      <Stats
        items={[
          ['Needed tonight', '60 machines'],
          ['Paid for', `${s.cost}, so ${Math.round((s.cost / 60 - 1) * 100)}% more`],
          ['Flashes nobody looked at', n0(s.lost * 60)],
        ]}
      />
      <Say>
        {s.missing
          ? order && desk
            ? 'The order has gone out, but nobody’s taking orders tonight. Everybody else is ordering as well.'
            : order
              ? 'Help is on its way. But for six minutes, there are too few.'
              : 'One place is missing, and the others can’t carry its share.'
          : s.cost > 80
            ? 'It holds, and nobody had to do anything. But it’s expensive. Try more places with fewer machines in each.'
            : 'One place is gone, and nothing has to happen. Whatever’s needed was already there.'}
      </Say>
    </>
  )
}

const hows = { good: 'done', lost: 'bad', late: 'off' } as const
export function FiveminutesSim({ set: _ }: { set: Sims['fiveminutes'] }) {
  const [order, say] = useState<m.Bit[]>([]),
    t = m.talk(order)
  return (
    <>
      <Goal now={{ clear: t.clear, lost: t.lost, time: t.time }} />
      <Picks<m.Bit>
        label="What do you say, and in which order? You have five minutes"
        items={(Object.keys(m.bits) as m.Bit[]).map((k) => ({
          key: k,
          name: `${order.includes(k) ? order.indexOf(k) + 1 + '. ' : ''}${m.bits[k].name}`,
          say: `${m.bits[k].say}, ${m.bits[k].time} s`,
        }))}
        on={order}
        flip={(k) => say(order.includes(k) ? order.filter((x) => x !== k) : [...order, k])}
      />
      <div className="nw-talk" role="img" aria-label={`${t.time} of 300 seconds used`}>
        {t.got.map((g) => (
          <i key={g.key} data-how={hows[g.how]} style={{ flexGrow: m.bits[g.key].time }}>
            {t.got.findIndex((x) => x.key === g.key) + 1}
          </i>
        ))}
        {t.time < 300 && <i data-how="none" style={{ flexGrow: 300 - t.time }} />}
      </div>
      <Row>
        <Reset run={() => say([])} />
      </Row>
      <Stats
        items={[
          ['Time', `${t.time} of 300 s`],
          ['Understood', plural(t.clear, 'thing')],
          ['Got lost at', t.lost ? plural(t.lost, 'place') : 'nothing'],
        ]}
      />
      <Say>
        {!order.length
          ? 'Somebody’s sitting in front of you who’s never heard of Night Watch. Begin.'
          : t.lost
            ? `“${m.bits[t.got.find((g) => g.how === 'lost')!.key].name}”: your listener is nodding politely. Something that it needs hasn’t come up yet, or it’s too much at once.`
            : t.time > 300
              ? 'The five minutes are over, and you’re in the middle of a sentence.'
              : t.clear > 5
                ? 'Purpose, numbers, picture, one flash, one bad night, one decision. Now they could explain it to somebody else.'
                : 'That’s clear so far. And then?'}
      </Say>
    </>
  )
}

export function FirstlightSim({ set: _ }: { set: Sims['firstlight'] }) {
  const [on, put] = useState<m.Guard[]>([]),
    [open, start] = useState(false),
    f = m.firstlight(on)
  return (
    <>
      <Goal now={{ hurt: open ? f.lost + f.late + f.twice : 99, cost: f.cost }} />
      <Picks<m.Guard>
        label="What do you build in before the night? You have 14 weeks"
        items={(Object.keys(m.guards) as m.Guard[]).map((k) => ({
          key: k,
          name: m.guards[k].name,
          say: `${m.guards[k].say}. ${plural(m.guards[k].cost, 'week')}`,
        }))}
        on={on}
        flip={(k) => {
          put(flip(on, k))
          start(false)
        }}
      />
      <Row>
        <Do main off={open} run={() => start(true)}>
          Open the domes
        </Do>
      </Row>
      {open && (
        <Grid
          label="The night"
          head={['', 'What happens', 'And then']}
          rows={f.rows.map((r) => ({
            key: r.at,
            hue: r.ok ? 'good' : 'bad',
            cells: [r.at, r.what, r.say],
          }))}
        />
      )}
      <Stats
        items={[
          ['Weeks of work', `${f.cost} of 14`],
          ['Lost', open ? f.lost : '?'],
          ['Too late', open ? f.late : '?'],
          ['Alarm given twice', open ? f.twice : '?'],
        ]}
      />
      <Say>
        {!open
          ? f.cost > 14
            ? 'You won’t finish this before the night. What can you leave out?'
            : 'Everything that you build in costs weeks. Then open the domes.'
          : f.lost + f.late + f.twice
            ? 'Seven things went wrong tonight, as in every night. Read the red lines, and try again tomorrow.'
            : f.cost > 14
              ? 'It holds, but the night was over before you were finished.'
              : 'Seven things went wrong, and outside, nobody noticed. The sun’s coming up over Alice.'}
      </Say>
    </>
  )
}
