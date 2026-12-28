import { useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { flip, Grid, Picks, Plot } from './Rig'
import { n0 } from './Plans.tsx'
import * as m from './remodel'
import type { Sims } from './model'
import './night.css'

export function TwoversionsSim({ set: _ }: { set: Sims['twoversions'] }) {
  const [t, go] = useState(m.seats),
    [both, teach] = useState(false),
    act = (next: Partial<m.Table>) =>
      go(m.hour({ ...t, ...next, best: Math.max(t.best, next.fresh ?? t.fresh) }, both))
  return (
    <>
      <Goal now={{ fresh: t.fresh, format: +t.format, broken: t.broken }} />
      <Toggle
        on={both}
        set={(on) => {
          teach(on)
          go(m.seats())
        }}
      >
        The new version can still read the old format
      </Toggle>
      <div className="nw-seats" role="img" aria-label={`${t.fresh} of 10 servers have the new version`}>
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} data-new={i < t.fresh || undefined}>
            {i < t.fresh ? 'new' : 'old'}
            <small>{i < t.fresh && t.format ? 'sends new' : 'sends old'}</small>
          </i>
        ))}
      </div>
      <Row>
        <Do main off={t.fresh > 9} run={() => act({ fresh: t.fresh + 1 })}>
          One more server
        </Do>
        <Do off={!t.fresh} run={() => act({ format: !t.format })} label="Switch the format">
          {t.format ? 'Send the old format again' : 'New ones send the new format'}
        </Do>
        <Do off={!t.fresh} run={() => act({ fresh: t.fresh - 1 })}>
          Take one back
        </Do>
        <Reset run={() => go(m.seats())} />
      </Row>
      <Stats
        items={[
          ['New version', `${t.fresh} of 10`],
          ['Messages', n0(t.sent)],
          ['Not understood', n0(t.broken)],
        ]}
      />
      <Say>
        {t.broken
          ? !both
            ? 'Old and new are sitting at one table, and they don’t understand each other. That’s going to last for the whole upgrade.'
            : 'The new format was switched on while there were still old ones around. They couldn’t read it.'
          : t.fresh === 10
            ? t.format
              ? 'All new, new format, and not a single message was lost. It took two steps, not one.'
              : 'Everyone can read the new format now. Only now is it time to use it.'
            : t.fresh
              ? 'Mixed company, and still nobody notices. Keep going.'
              : 'Ten servers are talking to each other. You can only replace one at a time.'}
      </Say>
    </>
  )
}

export function FieldnumbersSim({ set: _ }: { set: Sims['fieldnumbers'] }) {
  const [no, give] = useState(3),
    [must, force] = useState(true),
    s = m.shelves({ no, must }),
    side = (title: string, sub: string, rows: { name: string; say: string; bad: boolean }[]) => (
      <div>
        <b>{title}</b>
        <small>{sub}</small>
        {rows.map((r) => (
          <span key={r.name} data-how={r.bad ? 'bad' : undefined}>
            <small>{r.name}</small>
            {r.say}
          </span>
        ))}
      </div>
    )
  return (
    <>
      <Goal now={{ wrong: s.wrong, no }} />
      <Slide
        label="“color” is gone. The new field “sky” gets number"
        value={no}
        set={give}
        min={1}
        max={7}
      />
      <Toggle on={must} set={force}>
        “sky” is required
      </Toggle>
      <div className="nw-notes two">
        {side('The new program', 'reads an old message: 1=Mira 2=9.1 3=red 4=Pilar', s.newReads)}
        {side('The old program', `reads a new message: 1=Mira 2=9.1 4=Pilar ${no}=clear`, s.oldReads)}
      </div>
      <Stats items={[['Misunderstandings', s.wrong]]} />
      <Say>
        {no === 3
          ? 'Number 3 used to be the color. Now the sky is “red”, and the star has the color “clear”. And nobody reports an error.'
          : no < 5
            ? 'This number is already taken. Two fields in one place.'
            : must
              ? 'A fresh number, good. But old messages don’t have a “sky” yet, and now they’re all refused.'
              : 'A fresh number, and it may be missing. Both sides ignore what they don’t know.'}
      </Say>
    </>
  )
}

const words: Record<m.Move, [string, string]> = {
  both: ['Write to both', 'Everything new goes into the old and the new house'],
  copy: ['Copy the old things', '40 million rows, for three days'],
  compare: ['Compare', 'Row by row, and repair what’s different'],
  read: ['Read from the new one', 'Turn the sign'],
  stop: ['Stop writing to the old one', 'From here on, there’s no way back'],
}
export function MovinghouseSim({ set: _ }: { set: Sims['movinghouse'] }) {
  const [order, put] = useState<m.Move[]>([]),
    h = m.house(order)
  return (
    <>
      <Goal now={{ missing: h.missing, odd: h.odd, stale: h.stale, done: +h.done }} />
      <Picks<m.Move>
        label="Tap the steps in the order in which you’d do them"
        items={(['read', 'copy', 'stop', 'both', 'compare'] as const).map((k) => ({
          key: k,
          name: `${order.includes(k) ? order.indexOf(k) + 1 + '. ' : ''}${words[k][0]}`,
          say: words[k][1],
        }))}
        on={order}
        flip={(k) => put(order.includes(k) ? order.filter((x) => x !== k) : [...order, k])}
      />
      <Stats
        items={[
          ['Rows missing', n0(h.missing)],
          ['Rows that are different', h.odd],
          ['Readers who see something old', n0(h.stale)],
        ]}
      />
      <Say>
        {!order.length
          ? 'Forty million rows have to move, and all the while, people are reading and writing.'
          : h.missing > 1e6
            ? 'The sign was turned before the furniture was there. Visitors are standing in an empty house.'
            : h.missing
              ? 'You copied first. What was written during these three days is only in the old house.'
              : h.stale
                ? 'The old house gets nothing new anymore, but people are still reading there.'
                : h.odd
                  ? '37 rows came out differently, and the first one to notice was a visitor.'
                  : h.early
                    ? 'You compared before anything was copied. In an empty house, there’s nothing to compare.'
                    : h.done
                      ? 'Five steps, and not one second closed. Until the last one, you could have gone back at any time.'
                      : 'Good so far. What’s next?'}
      </Say>
    </>
  )
}

const shares = [0, 1, 5, 10, 25, 50, 100]
export function DarkcompareSim({ set: _ }: { set: Sims['darkcompare'] }) {
  const [i, put] = useState(1),
    [hours, wait] = useState(1),
    [same, tidy] = useState(false),
    d = m.dark({ share: shares[i], hours, same })
  return (
    <>
      <Goal now={{ found: d.found, noise: d.noise, load: d.load }} />
      <Slide
        label="Also ask the new one for"
        value={i}
        set={put}
        min={0}
        max={6}
        show={`${shares[i]} of 100`}
      />
      <Slide
        label="Keep going for"
        value={hours}
        set={wait}
        min={1}
        max={72}
        show={plural(hours, 'hour')}
      />
      <Toggle on={same} set={tidy}>
        Sort both answers and ignore the time stamp before comparing
      </Toggle>
      <Grid
        label="Where the two answers were different"
        head={['What', 'How often']}
        rows={[
          {
            key: 'noise',
            hue: d.noise ? 'dim' : 'good',
            cells: ['Same stars, only in a different order', n0(d.noise)],
          },
          ...d.real.map((r) => ({
            key: r.say,
            hue: r.times ? ('bad' as const) : ('dim' as const),
            cells: [r.times ? r.say : 'not seen yet', n0(r.times)],
          })),
        ]}
      />
      <Stats
        items={[
          ['Compared', d.asked > 1e6 ? `${n0(d.asked / 1e6)} million` : n0(d.asked)],
          ['Real mistakes found', `${d.found} of 3`],
          ['Extra work for the machines', `${d.load}%`],
        ]}
      />
      <Say>
        {!shares[i]
          ? 'Nobody asks the new one. So you’ll only learn what it does wrong when it’s in use.'
          : d.noise
            ? 'So many differences, and nearly all of them are harmless. Nobody will find the real ones in there.'
            : d.found < 3
              ? 'What’s common is found within minutes. What’s rare needs more questions: more of them, or for longer.'
              : 'Three mistakes found, and no visitor ever saw one of them. They only got the old answer.'}
      </Say>
    </>
  )
}

export function OnemountainSim({ set: _ }: { set: Sims['onemountain'] }) {
  const [first, size] = useState(5),
    [wait, pause] = useState(1),
    [flaw, put] = useState<m.Flaw>('crash'),
    w = m.waves({ first, wait: wait / 2, flaw }),
    all = (['crash', 'leak', 'month'] as const).map(
      (f) => m.waves({ first, wait: wait / 2, flaw: f }).hit,
    ),
    names = ['Andes', 'Cape', 'Hilo', 'Palma', 'Alice']
  return (
    <>
      <Goal now={{ worst: Math.max(...all), days: w.days }} />
      <Slide label="Mountains in the first wave" value={first} set={size} min={1} max={5} />
      <Slide
        label="Wait after each wave"
        value={wait}
        set={pause}
        min={0}
        max={10}
        show={wait ? `${wait / 2} days` : 'not at all'}
      />
      <Pick<m.Flaw>
        label="Today, the new version has a flaw. It"
        options={(['crash', 'leak', 'month'] as const).map((f) => [f, m.flaws[f].say] as const)}
        value={flaw}
        set={put}
      />
      <div className="nw-seats five" role="img" aria-label={`${w.hit} of 5 mountains are affected`}>
        {names.map((n, i) => {
          const day = w.at.find((x) => x.n > i)!.day
          return (
            <i key={n} data-bad={i < w.hit || undefined}>
              {n}
              <small>{i < w.hit ? `had it on day ${day}` : 'never got it'}</small>
            </i>
          )
        })}
      </div>
      <Stats
        items={[
          ['Affected this time', `${w.hit} of 5`],
          ['Worst of the three flaws', `${Math.max(...all)} of 5`],
          ['A good version is everywhere after', plural(w.days, 'day')],
        ]}
      />
      <Say>
        {w.hit === 5
          ? 'By the time you notice, it’s everywhere. Tonight, there’s no sky.'
          : w.hit > 1
            ? 'The flaw needed longer to show itself than you waited.'
            : Math.max(...all) > 1
              ? 'Only one mountain this time. Now try the other two flaws. Some take their time.'
              : 'Whatever it is, it only hits one mountain. The other four take over its work for tonight.'}
      </Say>
    </>
  )
}

const closes = [50_000, 5000, 500, 50, 5]
export function SplitfullSim({ set: _ }: { set: Sims['splitfull'] }) {
  const [copy, fast] = useState(40),
    [write, busy] = useState(50),
    [c, near] = useState(0),
    s = m.splitting({ copy, write, close: closes[c] })
  return (
    <>
      <Goal now={{ hours: s.hours, pause: s.pause, slow: s.slow, write }} />
      <Slide
        label="New things are written at"
        value={write}
        set={busy}
        min={10}
        max={100}
        step={10}
        show={`${write} MB/s`}
      />
      <Slide
        label="Copy at"
        value={copy}
        set={fast}
        min={20}
        max={300}
        step={20}
        show={`${copy} MB/s`}
      />
      <Slide
        label="Stop writing for a moment when what’s left is"
        value={c}
        set={near}
        min={0}
        max={4}
        show={closes[c] < 1000 ? `${closes[c]} MB` : `${closes[c] / 1000} GB`}
      />
      <Plot
        label="How far the new half is behind, over 12 hours"
        rows={[{ name: 'behind', at: s.line, hue: s.hours > 12 ? 'bad' : 'good', fill: true }]}
        top={270}
        unit=" GB"
        from="now"
        to="12 h"
        marks={s.hours <= 12 ? [{ x: s.hours / 12, say: 'cut' }] : []}
      />
      <Stats
        items={[
          ['Ready after', s.hours === Infinity ? 'never' : `${s.hours.toFixed(1)} h`],
          [
            'Nobody can write for',
            s.pause ? (s.pause > 1000 ? `${n0(s.pause / 1000)} s` : `${n0(s.pause)} ms`) : '–',
          ],
          ['Meanwhile, everything is slower by', `${n0(s.slow)}%`],
        ]}
      />
      <Say>
        {s.hours === Infinity
          ? 'More comes in than you can carry away. This copy will never catch up.'
          : s.slow > 10
            ? 'Quickly done. But the disk is so busy with copying that all the others have to wait.'
            : s.pause > 1000
              ? 'It would work, but during the last bit, the range is closed for a noticeable time.'
              : 'Hours of quiet copying, and then a pause that’s shorter than a blink.'}
      </Say>
    </>
  )
}

export function SwitchoffSim({ set: _ }: { set: Sims['switchoff'] }) {
  const [on, put] = useState<m.Step[]>([]),
    [months, wait] = useState(1),
    g = m.goodbye({ on, months })
  return (
    <>
      <Goal now={{ left: g.left, months, known: +g.known }} />
      <Slide
        label="Switch the old way off in"
        value={months}
        set={wait}
        min={1}
        max={12}
        show={plural(months, 'month')}
      />
      <Picks<m.Step>
        label="Before that"
        items={[
          { key: 'count', name: 'Count who’s still using it', say: 'By their key, every day' },
          {
            key: 'write',
            name: 'Write to these people personally',
            say: 'With their name and their number of calls',
          },
          {
            key: 'help',
            name: 'Offer a ready-made example',
            say: 'So that it takes an hour, not a week',
          },
          {
            key: 'pause',
            name: 'Switch it off for an hour, announced',
            say: 'As a rehearsal, after three months',
          },
        ]}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <div className="nw-asked" role="img" aria-label={`${g.left} of 48 still use it on the last day`}>
        {Array.from({ length: 48 }, (_, i) => (
          <i key={i} data-how={i < g.left ? 'all' : 'row'} />
        ))}
      </div>
      <Stats
        items={[
          [
            'Still using it on the last day',
            on.includes('count') ? `${g.left} of 48` : 'you don’t know',
          ],
          ['Who’ll be calling', g.left ? plural(g.left, 'university', 'universities') : 'nobody'],
        ]}
      />
      <Say>
        {!g.known
          ? 'You’ve announced it, but you don’t know who’s listening. The red ones will be surprised.'
          : g.left > 5
            ? 'Now you can see them. Seeing isn’t enough, though. Somebody has to talk to them.'
            : g.left
              ? 'Nearly all of them. The rest never reads any mail, and you’ll only reach them if something stops working.'
              : 'On the last day, nobody’s using it anymore. That’s how you switch something off.'}
      </Say>
    </>
  )
}

export function SpringcatalogSim({ set: _ }: { set: Sims['springcatalog'] }) {
  const [f, first] = useState(4),
    [g, grow] = useState(0),
    [stop, look] = useState(false),
    sizes = [1, 10, 100, 1000, 8000],
    c = m.catalogue({ first: sizes[f], grow: [1, 1.5, 2, 3][g], stop })
  let seen = 0
  const cells = Array.from({ length: 160 }, (_, i) => {
    const upto = (i + 1) * 50
    let wave = 0
    seen = 0
    while (wave < c.sizes.length && seen < upto) seen += c.sizes[wave++]
    return wave
  })
  return (
    <>
      <Goal now={{ weeks: c.weeks, hurt: c.hurt }} />
      <Slide
        label="Ranges in the first wave"
        value={f}
        set={first}
        min={0}
        max={4}
        show={n0(sizes[f])}
      />
      <Slide
        label="Each wave is larger than the last one"
        value={g}
        set={grow}
        min={0}
        max={3}
        show={['always the same', '1.5 times', '2 times', '3 times'][g]}
      />
      <Toggle on={stop} set={look}>
        Compare after each wave, and stop at the first difference
      </Toggle>
      <div className="nw-waves" role="img" aria-label={`${c.waves} waves`}>
        {cells.map((w, i) => (
          <i key={i} style={{ background: `hsl(${(w * 47) % 360} 75% 72%)` }} />
        ))}
      </div>
      <Stats
        items={[
          ['Waves', c.waves > 399 ? 'very many' : c.waves],
          ['Finished after', c.weeks > 190 ? 'years' : plural(c.weeks, 'week')],
          ['Ranges that went wrong', c.hurt],
        ]}
      />
      <Say>
        {c.hurt > 50
          ? 'One in forty ranges has an old peculiarity. Nobody knew, and now 200 of them are broken at once.'
          : c.weeks > 12
            ? 'Very careful. But spring comes in twelve weeks.'
            : c.hurt > 2
              ? 'Noticed, but the wave was already large.'
              : 'Small first, compare, then larger and larger. The peculiarity turned up while it was still cheap.'}
      </Say>
    </>
  )
}
