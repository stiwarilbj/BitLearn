import { useState } from 'react'
import { Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, flip, Grid, Key, Picks, type Hue } from './Rig'
import { Times } from './Frame'
import { Cards, Garden } from './Garden'
import type { Sims } from './model'
import * as m from './talking'
import './native.css'

// ——— A promise in writing
export function ThreereadersSim({ set: _ }: { set: Sims['threereaders'] }) {
  const [on, put] = useState<m.Edit[]>([]),
    [strict, tighten] = useState(true),
    before = m.message([]),
    msg = m.message(on),
    list = m.readers(msg, strict),
    broken = list.filter((r) => !r.ok).length
  const keys = [...new Set([...Object.keys(before), ...Object.keys(msg)])]
  return (
    <>
      <Goal now={{ made: on.length, broken }} />
      <Picks
        label="Change the florists’ answer"
        items={m.edits}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Row>
        <Toggle on={!strict} set={(v) => tighten(!v)}>
          The app skips fields that it doesn’t know
        </Toggle>
      </Row>
      <ul className="tk-msg" aria-label="The answer that the florists’ program sends">
        {keys.map((k) => {
          const [was, is] = [JSON.stringify(before[k]), JSON.stringify(msg[k])]
          return (
            <li
              key={k}
              className={
                is === undefined ? 'gone' : was === undefined ? 'new' : was !== is ? 'other' : ''
              }
            >
              <b>{k}</b>
              <span>{is ?? was}</span>
            </li>
          )
        })}
      </ul>
      <Cards
        label="Three programs that read this answer"
        wide={150}
        list={list.map((r) => ({
          key: r.key,
          name: r.name,
          hue: r.ok ? 'good' : 'bad',
          children: <p className="tk-shows">{r.shows}</p>,
        }))}
      />
      <Stats
        items={[
          ['Changes made', on.length],
          ['Readers that broke', broken + ' of 3'],
        ]}
      />
      <Row>
        <Reset run={() => (put([]), tighten(true))} off={!on.length && strict} />
      </Row>
      <Say>
        {!on.length ? (
          <>All three readers are happy. Now change the answer, and see who notices.</>
        ) : !broken ? (
          on.length > 3 ? (
            <b>
              {on.length} changes, and nobody had to do anything. Adding is easy, and so is taking away
              what nobody reads.
            </b>
          ) : (
            <>Nobody noticed. That’s the best thing you can say about a change.</>
          )
        ) : strict && on.some((e) => e === 'note' || e === 'both') ? (
          <>The app stumbles over a field it doesn’t even need. Can it learn to look past that?</>
        ) : (
          <>The program that sends this is still green. The readers find out, in front of a customer.</>
        )}
      </Say>
    </>
  )
}

// ——— Numbers instead of names
const tints: Hue[] = ['warm', 'cool', 'good', 'violet', 'bad', 'dim', 'good']
const hex = (n: number) => n.toString(16).padStart(2, '0')
export function WirebytesSim({ set: _ }: { set: Sims['wirebytes'] }) {
  const start: m.Wire = { low: false, list: false, weight: 'no' },
    [w, change] = useState(start),
    [at, look] = useState(0),
    now = m.wire(w),
    set = (x: Partial<m.Wire>) => (change({ ...w, ...x }), look(0)),
    b = now.bytes[Math.min(at, now.bytes.length - 1)],
    slot = now.slots[b.slot]
  return (
    <>
      <Goal now={{ bytes: now.bytes.length, wrong: now.wrong, new: +(w.weight !== 'no') }} />
      <Pick
        label="The fields have the numbers"
        options={[
          ['high', '16 to 21'],
          ['low', '1 to 6'],
        ]}
        value={w.low ? 'low' : 'high'}
        set={(v) => set({ low: v === 'low' })}
      />
      <Pick
        label="The flower is"
        options={[
          ['text', 'written out'],
          ['list', 'number 3 on a list'],
        ]}
        value={w.list ? 'list' : 'text'}
        set={(v) => set({ list: v === 'list' })}
      />
      <Pick
        label="In the next version, the weight in grams gets"
        options={[
          ['no', 'nothing yet'],
          ['three', 'the old number of stems'],
          ['seven', 'a new number'],
        ]}
        value={w.weight}
        set={(weight) => set({ weight })}
      />
      <div className="tk-wire">
        <h4>With names: {m.json.length} bytes</h4>
        <p className="tk-json">{m.json}</p>
        <h4>With numbers: {now.bytes.length} bytes</h4>
        <div role="group" aria-label="The same order, byte by byte">
          {now.bytes.map((x, i) => (
            <button
              key={i}
              className={`${tints[x.slot]} ${x.job}`}
              aria-pressed={i === Math.min(at, now.bytes.length - 1)}
              aria-label={`Byte ${i + 1}: ${x.job} of ${now.slots[x.slot].key}`}
              onClick={() => look(i)}
            >
              {hex(x.n)}
            </button>
          ))}
        </div>
        <p>
          Byte {Math.min(at, now.bytes.length - 1) + 1} belongs to <code>{slot.key}</code>.{' '}
          {b.job === 'label' ? (
            <>
              It says: here comes field number {slot.no}, and it’s a{' '}
              {typeof slot.value === 'string' ? 'text' : 'number'}.
              {slot.no > 15 && ' From 16 on, that takes two bytes.'}
            </>
          ) : b.job === 'size' ? (
            <>It says: the text has {String(slot.value).length} letters.</>
          ) : typeof slot.value === 'string' ? (
            <>It’s the letter {String.fromCharCode(b.n)}.</>
          ) : (
            <>
              It’s {Number(slot.value) > 127 ? 'a part of' : ''} the value {slot.value}.
            </>
          )}
        </p>
      </div>
      <Cards
        label="What an old program reads"
        wide={260}
        list={[
          {
            key: 'old',
            name: 'A florist’s old program reads',
            hue: now.wrong ? 'bad' : 'good',
            big: `Coral Charm, ${now.old} stems`,
          },
        ]}
      />
      <Say>
        {now.wrong ? (
          <b>
            900 stems for one bouquet! The number used to mean something else, and nobody told the old
            program. A number that was in use is burned forever.
          </b>
        ) : w.weight === 'seven' && now.bytes.length <= 14 ? (
          <b>One more field, and the old program didn’t even notice. It just skips number 7.</b>
        ) : (
          <>Tap a byte. The names are gone, because both sides have the same list of numbers.</>
        )}
      </Say>
    </>
  )
}

// ——— One call that never ends
export function LongcallSim({ set: _ }: { set: Sims['longcall'] }) {
  const start: m.Long = { way: 'once', copies: 3, callers: 4, every: 2 },
    [l, change] = useState(start),
    now = m.longCall(l),
    set = (x: Partial<m.Long>) => change({ ...l, ...x }),
    cost = m.ways.find((w) => w.key === l.way)!.ms,
    [w, step] = [400, 34]
  return (
    <>
      <Goal now={{ most: now.most, idle: now.idle, copies: l.copies, ms: cost }} />
      <Pick
        label="The shop’s calls to Prices go"
        options={m.ways.map((x) => [x.key, x.name] as const)}
        value={l.way}
        set={(way) => set({ way })}
      />
      <Slide
        label="Copies of Prices"
        value={l.copies}
        set={(copies) => set({ copies })}
        min={3}
        max={6}
      />
      <Slide
        label="Copies of the shop"
        value={l.callers}
        set={(callers) => set({ callers })}
        min={1}
        max={12}
      />
      {l.way === 'renew' && (
        <Slide
          label="Hang up every"
          value={l.every}
          set={(every) => set({ every })}
          min={1}
          max={6}
          show={l.every + ' min'}
        />
      )}
      <figure className="tk-load">
        <svg
          viewBox={`0 0 ${w} ${l.copies * step + 22}`}
          role="img"
          aria-label="How many calls each copy gets, minute by minute"
        >
          {now.share.map((_x, i) => (
            <g key={i}>
              <text x="2" y={i * step + 22}>
                Copy {i + 1}
              </text>
              {now.load.map((min, t) => {
                const part = min[i] / 600,
                  here = i < 3 || t >= 4
                return (
                  <g key={t}>
                    <circle
                      className={here ? 'seat' : 'none'}
                      cx={76 + t * 28}
                      cy={i * step + 18}
                      r="4"
                    />
                    {part > 0 && (
                      <circle
                        className={part > 0.45 ? 'bad' : part > 0.3 ? 'warm' : 'good'}
                        cx={76 + t * 28}
                        cy={i * step + 18}
                        r={4 + 12 * Math.sqrt(part)}
                      />
                    )}
                  </g>
                )
              })}
            </g>
          ))}
          <text className="soft" x="76" y={l.copies * step + 17} textAnchor="middle">
            minute 1
          </text>
          <text className="soft" x={76 + 11 * 28} y={l.copies * step + 17} textAnchor="middle">
            12
          </text>
        </svg>
      </figure>
      <Stats
        items={[
          ['The busiest copy carries', Math.round(now.most) + '%'],
          ['Copies without any work', now.idle],
          ['Extra time per call', cost ? cost + ' ms' : 'none'],
        ]}
      />
      <Say>
        {now.idle ? (
          <b>
            {now.idle === 1 ? 'One copy is' : now.idle + ' copies are'} running, and nobody calls. The
            shop is still on the phone with somebody else.
          </b>
        ) : now.most <= 20 ? (
          <b>Everyone gets the same share, and new copies are busy within a minute.</b>
        ) : l.way === 'renew' ? (
          <>
            Hanging up helps the new ones to get a call at all. But who picks up is still down to luck.
          </>
        ) : (
          <>The bigger a circle, the more calls. Start more copies of Prices and see who takes over.</>
        )}
      </Say>
    </>
  )
}

// ——— Who’s where right now?
export function LeasesSim({ set: _ }: { set: Sims['leases'] }) {
  const start: m.Book = { beat: 30, miss: 3, keep: 30 },
    [b, change] = useState(start),
    now = m.book(b),
    set = (x: Partial<m.Book>) => change({ ...b, ...x })
  return (
    <>
      <Goal now={{ wrong: now.wrong, kicked: now.kicked, asks: now.asks }} />
      <Slide
        label="A copy says “I’m here” every"
        value={b.beat}
        set={(beat) => set({ beat })}
        min={2}
        max={30}
        show={b.beat + ' s'}
      />
      <Slide
        label="Struck off the list after"
        value={b.miss}
        set={(miss) => set({ miss })}
        min={1}
        max={5}
        show={plural(b.miss, 'silence')}
      />
      <Slide
        label="Callers look at the list every"
        value={b.keep}
        set={(keep) => set({ keep })}
        min={5}
        max={60}
        step={5}
        show={b.keep + ' s'}
      />
      <Times
        label="Four addresses over ten minutes"
        end={600}
        unit="s"
        rows={now.rows.map((r) => ({
          name: r.name,
          spans: [
            ...r.listed.map(([from, to]) => ({ from, to: Math.min(to, r.to), look: 'good' as const })),
            ...(r.wrong ? [{ from: r.to, to: r.believed, look: 'bad' as const }] : []),
          ],
        }))}
      />
      <Key
        items={[
          ['on the list and alive', 'good'],
          ['gone, but still called', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['Calls into nowhere for', now.wrong + ' s'],
          ['Healthy ones struck off', now.kicked],
          ['Questions a minute', now.asks],
        ]}
      />
      <Say>
        {now.kicked ? (
          <b>
            10.0.3.7 was only busy for twelve seconds, and got struck off. Give it a little more
            patience.
          </b>
        ) : now.wrong > 60 ? (
          <>10.0.2.9 died after three minutes. For {now.wrong} seconds, callers still believe in it.</>
        ) : now.wrong <= 25 ? (
          <b>
            The list is never quite right. But now it’s only wrong for as long as a cup takes to fill.
          </b>
        ) : (
          <>Better. The rest is made up of missed signs of life, and of lists that callers keep.</>
        )}
      </Say>
    </>
  )
}

// ——— How are you, really?
export function HowareyouSim({ set: _ }: { set: Sims['howareyou'] }) {
  const start: m.Doctor = { ask: 'alive', misses: 1, trust: false },
    [d, change] = useState(start),
    now = m.doctor(d),
    set = (x: Partial<m.Doctor>) => change({ ...d, ...x })
  return (
    <>
      <Goal now={{ lost: now.lost }} />
      <Pick
        label="Every ten seconds, each copy is asked"
        options={m.depths.map((x) => [x.key, x.name] as const)}
        value={d.ask}
        set={(ask) => set({ ask })}
      />
      <Slide
        label="Sent away after"
        value={d.misses}
        set={(misses) => set({ misses })}
        min={1}
        max={10}
        show={plural(d.misses, 'bad answer')}
      />
      <Row>
        <Toggle on={d.trust} set={(trust) => set({ trust })}>
          If more than half of them look ill, ask everyone anyway
        </Toggle>
      </Row>
      <Cards
        label="Three bad quarters of an hour"
        wide={150}
        list={now.list.map((e) => ({
          key: e.name,
          name: e.name,
          hue: e.lost > 5 ? 'bad' : e.lost > 1 ? 'warm' : 'good',
          big: e.lost < 0.05 ? 'nothing lost' : `${e.lost.toFixed(1)}% lost`,
          children: (
            <>
              <svg
                className="tk-faces"
                viewBox="0 0 120 34"
                role="img"
                aria-label={`${e.inn.length} of 4 copies get visitors`}
              >
                {[0, 1, 2, 3].map((i) => {
                  const [ill, inn, x] = [e.ill.includes(i), e.inn.includes(i), 15 + i * 30]
                  return (
                    <g key={i} className={(ill ? 'ill' : 'well') + (inn ? '' : ' out')}>
                      <circle cx={x} cy="17" r="12" />
                      <path d={ill ? `M${x - 5} 22q5 -5 10 0` : `M${x - 5} 19q5 5 10 0`} />
                      <path d={`M${x - 4} 13v1.5M${x + 4} 13v1.5`} />
                    </g>
                  )
                })}
              </svg>
              <p>{e.say}</p>
            </>
          ),
        }))}
      />
      <Key
        items={[
          ['gets visitors', 'good'],
          ['ill', 'bad'],
          ['sent away', 'dim'],
        ]}
      />
      <Say>
        {now.list[1].lost > 5 ? (
          <b>
            The photos are down, and all four copies say “not well”. So nobody gets visitors, although
            every one of them could sell roses.
          </b>
        ) : now.list[0].lost > 5 ? (
          <>
            “I’m running!” says the copy that hangs, and it’s even true. A quarter of all visitors get no
            answer.
          </>
        ) : now.list[2].lost > 5 ? (
          <>One late answer, and everybody was sent home at once. Ask a second and a third time.</>
        ) : now.lost <= 1 ? (
          <b>
            Whoever hangs is out within half a minute. And no single friend of theirs can close the shop.
          </b>
        ) : (
          <>That works. A stuck copy just keeps its visitors a little too long.</>
        )}
      </Say>
    </>
  )
}

// ——— An assistant for every program
export function AssistantsSim({ set: _ }: { set: Sims['assistants'] }) {
  const start: m.Mesh = { home: 'code', services: 20, hops: 4, smart: false },
    [s, change] = useState(start),
    now = m.mesh(s),
    set = (x: Partial<m.Mesh>) => change({ ...s, ...x }),
    gb = now.mb / 1000
  return (
    <>
      <Goal
        now={{ mb: now.mb, days: now.days, retries: +now.retries, services: s.services, ms: now.ms }}
      />
      <Pick
        label="Retries, encryption and measuring live"
        options={m.homes.map((x) => [x.key, x.name] as const)}
        value={s.home}
        set={(home) => set({ home })}
      />
      {s.home === 'node' && (
        <Row>
          <Toggle on={s.smart} set={(smart) => set({ smart })}>
            Plus two that can read each call, for retries
          </Toggle>
        </Row>
      )}
      <Slide
        label="Services"
        value={s.services}
        set={(services) => set({ services })}
        min={4}
        max={60}
      />
      <Slide
        label="Calls in a row for one order"
        value={s.hops}
        set={(hops) => set({ hops })}
        min={1}
        max={8}
      />
      <svg
        className="tk-yard"
        viewBox="0 0 400 132"
        role="img"
        aria-label={`Three of ${plural(now.machines, 'machine')}, with their programs and assistants`}
      >
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${6 + k * 131} 4)`}>
            <rect className="host" width="126" height="122" rx="12" />
            {Array.from({ length: 6 }, (_, i) => {
              const n = k * 6 + i,
                [x, y] = [10 + (i % 3) * 37, 10 + Math.floor(i / 3) * 38]
              if (n >= now.copies) return null
              return (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <rect className={'program ' + ['a', 'b', 'c'][n % 3]} width="31" height="30" rx="7" />
                  {s.home === 'code' && <path className="inside" d="M7 9h17M7 15h17M7 21h11" />}
                  {s.home === 'side' && <circle className="helper" cx="29" cy="27" r="7.5" />}
                </g>
              )
            })}
            {s.home === 'node' && (
              <rect className="helper" x="10" y="92" width="106" height="20" rx="10" />
            )}
          </g>
        ))}
      </svg>
      <Bars
        label="What it costs"
        rows={[
          {
            name: 'A new version',
            part: now.days / 30,
            say: plural(+now.days.toFixed(1), 'day'),
            hue: now.days <= 2 ? 'good' : now.days < 6 ? 'warm' : 'bad',
          },
          {
            name: 'Memory',
            part: gb / 11,
            say: gb >= 1 ? gb.toFixed(1) + ' GB' : now.mb + ' MB',
            hue: gb < 1 ? 'good' : gb < 4 ? 'warm' : 'bad',
          },
          {
            name: 'Slower by',
            part: now.ms / 5.2,
            say: now.ms.toFixed(1) + ' ms',
            hue: now.ms < 3 ? 'good' : 'warm',
          },
        ]}
      />
      <Say>
        {s.home === 'code' ? (
          <>
            Nothing is quicker than your own code. But the next version of it has to go into {s.services}{' '}
            programs, in three languages.
          </>
        ) : s.home === 'side' ? (
          <>
            No program knows about its assistant. There are {now.copies} of them, though, and each one
            wants its 60 megabytes.
          </>
        ) : s.smart ? (
          <b>
            One per machine for locks and counting, and two that also understand the calls. That’s most
            of it, for a fraction of the memory.
          </b>
        ) : (
          <>
            One per machine locks every line and counts bytes. But it doesn’t read what’s inside, so it
            can’t repeat a call that failed.
          </>
        )}
      </Say>
    </>
  )
}

// ——— The clock travels along
export function TravelclockSim({ set: _ }: { set: Sims['travelclock'] }) {
  const start: m.Relay = { pass: false, spare: false, patience: 800, slow: 80, tries: 2 },
    [r, change] = useState(start),
    now = m.relay(r),
    set = (x: Partial<m.Relay>) => change({ ...r, ...x }),
    end = Math.max(1000, ...now.spans.map((s) => s.to), now.done)
  return (
    <>
      <Goal now={{ wasted: now.wasted, happy: +now.happy, slow: r.slow }} />
      <Slide
        label="Stock needs"
        value={r.slow}
        set={(slow) => set({ slow })}
        min={80}
        max={2480}
        step={300}
        show={(r.slow / 1000).toFixed(1) + ' s'}
      />
      <Slide
        label="The customer waits"
        value={r.patience}
        set={(patience) => set({ patience })}
        min={600}
        max={2000}
        step={200}
        show={(r.patience / 1000).toFixed(1) + ' s'}
      />
      <Row>
        <Toggle on={r.pass} set={(pass) => set({ pass })}>
          Each call says how much time is left
        </Toggle>
      </Row>
      <Row>
        <Toggle on={r.spare} set={(spare) => set({ spare })}>
          Florists have a plan B: yesterday’s numbers
        </Toggle>
      </Row>
      <Times
        label="Who works when"
        end={Math.ceil(end / 1000) * 1000}
        rows={m.chain.map((c, i) => ({
          name: c.name,
          spans: now.spans
            .filter((s) => s.at === i)
            .flatMap((s) => [
              ...(s.from < r.patience
                ? [{ from: s.from, to: Math.min(s.to, r.patience), look: 'good' as const }]
                : []),
              ...(s.to > r.patience
                ? [{ from: Math.max(s.from, r.patience), to: s.to, look: 'bad' as const }]
                : []),
            ]),
        }))}
        marks={[
          { at: r.patience, say: 'the customer leaves', show: (r.patience / 1000).toFixed(1) + ' s' },
        ]}
      />
      <Stats
        items={[
          ['The customer sees', now.happy ? (now.guess ? 'about 40 roses' : '38 roses') : 'an error'],
          ['After', (Math.min(now.done, r.patience) / 1000).toFixed(2) + ' s'],
          ['Worked for nobody', (now.wasted / 1000).toFixed(1) + ' s'],
        ]}
      />
      <Say>
        {now.wasted ? (
          <b>
            The red part is work for someone who has already left.{' '}
            {now.wasted > 2500 && 'Florists even asked a second time. '}
            Nobody back there knows.
          </b>
        ) : now.guess ? (
          <b>
            Florists knew when to stop hoping. The customer gets an answer in time, and it’s good enough.
          </b>
        ) : !now.happy ? (
          <>Nobody works in vain anymore. But the customer still leaves without an answer.</>
        ) : (
          <>Everything’s quick today. Now make Stock slower.</>
        )}
      </Say>
    </>
  )
}

// ——— Put it together: one screen, six kitchens
const serves = [
  ['need', 'wait for it'],
  ['maybe', 'if it’s quick'],
  ['later', 'load it later'],
] as const
export function OnescreenSim({ set: _ }: { set: Sims['onescreen'] }) {
  const start: m.Table = {
      plan: {
        catalog: 'need',
        prices: 'need',
        delivery: 'need',
        friends: 'need',
        reviews: 'need',
        points: 'need',
      },
      together: false,
      cap: 300,
    },
    [t, change] = useState(start),
    now = m.dinner(t),
    set = (x: Partial<m.Table>) => change({ ...t, ...x }),
    fresh = JSON.stringify(t) === JSON.stringify(start)
  return (
    <>
      <Goal
        now={{
          slow: now.slow,
          broken: now.broken,
          parts: now.parts,
          jumps: now.jumps,
          empty: now.empty,
        }}
      />
      <div className="tk-home">
        <div className="tk-phone" role="img" aria-label="The home screen of the app">
          {m.dishes.map((d, i) => (
            <span
              key={d.key}
              className={`${d.key} ${t.plan[d.key]}`}
              style={{ opacity: 0.35 + 0.65 * now.there[i] }}
            >
              {d.name}
            </span>
          ))}
        </div>
        <div>
          {m.dishes.map((d, i) => (
            <p key={d.key} role="group" aria-label={d.name}>
              <b>
                {d.name} <small>{d.ms} ms</small>
              </b>
              <span>
                {serves.map(([v, name]) => (
                  <button
                    key={v}
                    aria-pressed={t.plan[d.key] === v}
                    onClick={() => set({ plan: { ...t.plan, [d.key]: v } })}
                  >
                    {name}
                  </button>
                ))}
              </span>
              <em>{Math.round(100 * now.there[i])}%</em>
            </p>
          ))}
        </div>
      </div>
      <Pick
        label="Ask the six services"
        options={[
          ['one', 'one after the other'],
          ['all', 'all at once'],
        ]}
        value={t.together ? 'all' : 'one'}
        set={(v) => set({ together: v === 'all' })}
      />
      <Slide
        label="“Quick” means within"
        value={t.cap}
        set={(cap) => set({ cap })}
        min={50}
        max={600}
        step={25}
        show={t.cap + ' ms'}
      />
      <Grid
        label="4,000 people open the app"
        head={['4,000 visits', 'now', 'limit']}
        rows={[
          { key: 'half', cells: ['Half are ready after', Math.round(now.typical) + ' ms', '–'] },
          {
            key: 'slow',
            cells: ['One in 20 waits longer than', Math.round(now.slow) + ' ms', '250 ms'],
            hue: now.slow <= 250 ? 'good' : 'bad',
          },
          {
            key: 'broken',
            cells: ['See an error', now.broken.toFixed(1) + '%', '0.5%'],
            hue: now.broken <= 0.5 ? 'good' : 'bad',
          },
          {
            key: 'parts',
            cells: ['Parts that arrive', now.parts.toFixed(1), '5.7 of 6'],
            hue: now.parts >= 5.7 ? 'good' : 'bad',
          },
        ]}
      />
      <Row>
        <Reset run={() => change(start)} off={fresh} />
      </Row>
      <Say>
        {now.empty ? (
          <>Without bouquets and prices, there’s nothing to sell. Those two are worth waiting for.</>
        ) : now.jumps > 1 ? (
          <>
            {now.jumps} parts come in later, and each one pushes the screen around while somebody wants
            to tap. One is all right.
          </>
        ) : !t.together ? (
          <>The six questions stand in line, although none of them needs the answer of another.</>
        ) : now.broken > 0.5 ? (
          <b>
            If all six are needed, the screen fails whenever one of them does. Even if it’s only the
            points.
          </b>
        ) : now.slow <= 250 && now.parts >= 5.7 ? (
          <b>The bouquets are always there, and the rest comes as well as it can.</b>
        ) : now.slow > 250 ? (
          <>One slow kitchen, and everybody waits at the table. Who may be missing for once?</>
        ) : (
          <>Quick, but too often something’s missing. Be a little more patient.</>
        )}
      </Say>
    </>
  )
}
