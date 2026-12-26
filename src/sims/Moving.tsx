import { useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Key, Log } from './Rig'
import { Times } from './Frame'
import { dollars } from './Yard'
import type { Sims } from './model'
import * as m from './moving'

// ——— Seven ways to move
const asIs = Object.fromEntries(m.programs.map((p) => [p.key, 'lift' as m.Way]))
export function SevenwaysSim({ set: _ }: { set: Sims['sevenways'] }) {
  const [plan, put] = useState<Record<string, m.Way>>(asIs),
    now = m.move(plan)
  return (
    <>
      <Goal now={{ days: now.days, month: now.month, bad: now.bad.length }} />
      <ul className="mv-moves" aria-label="Five programs in the basement and how each of them moves">
        {now.rows.map((r) => (
          <li key={r.key} className={r.now.bad ? 'bad' : ''}>
            <span>
              <b>{r.name}</b>
              <small>{r.say}</small>
            </span>
            <select
              aria-label={r.name}
              value={r.way}
              onChange={(e) => put({ ...plan, [r.key]: e.target.value as m.Way })}
            >
              {m.ways.map((w) => (
                <option key={w.key} value={w.key}>
                  {w.name}
                </option>
              ))}
            </select>
            <em>{r.now.bad ?? `${plural(r.now.days, 'day')}, then ${dollars(r.now.month)} a month`}</em>
          </li>
        ))}
      </ul>
      <Bars
        label="What’s available and what’s been used"
        rows={[
          {
            name: 'Working days',
            part: now.days / 90,
            limit: 40 / 90,
            say: String(now.days),
            hue: now.days <= 40 ? 'good' : 'bad',
          },
          {
            name: 'Each month',
            part: now.month / 1200,
            limit: 0.5,
            say: dollars(now.month),
            hue: now.month <= 600 ? 'good' : 'bad',
          },
        ]}
      />
      <Row>
        <Reset run={() => put(asIs)} />
      </Row>
      <Say>
        {now.bad.length ? (
          <b>
            {now.bad[0].name}: {now.bad[0].now.bad!.replace(/^./, (c) => c.toLowerCase())}.
          </b>
        ) : now.days > 40 ? (
          <b>Writing things again is tempting. But the basement lease ends in {40} working days.</b>
        ) : now.month > 600 ? (
          <b>
            That works in time. But everything that’s moved as it is keeps its old appetite, and you now
            pay for it by the hour.
          </b>
        ) : (
          <b>
            Five programs, and almost every one goes a different way. That’s normal. One way for
            everything is the mistake.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— A truck full of disks
export function TruckSim({ set: _ }: { set: Sims['truck'] }) {
  const [h, change] = useState<m.Haul>({ tb: 200, line: 500, way: 'line', boxes: 1 }),
    now = m.haul(h),
    set = (x: Partial<m.Haul>) => change({ ...h, ...x }),
    show = (d: number) =>
      d < 1 ? Math.max(1, Math.round(d * 24)) + ' h' : d.toFixed(d < 10 ? 1 : 0) + ' days',
    end = Math.max(10, Math.ceil(Math.max(now.byLine, now.byTruck, now.days) / 10) * 10),
    truck = h.way !== 'line'
  return (
    <>
      <Goal now={{ tb: h.tb, days: now.days, pause: now.pause, fits: +now.ok, cost: now.cost }} />
      <Slide
        label="Photos to move"
        value={h.tb}
        set={(tb) => set({ tb })}
        min={5}
        max={400}
        step={5}
        show={h.tb + ' TB'}
      />
      <Slide
        label="Internet line"
        value={h.line}
        set={(line) => set({ line })}
        min={100}
        max={2000}
        step={100}
        show={h.line.toLocaleString('en-US') + ' Mbit/s'}
      />
      <Pick
        label="How do they get there?"
        options={[
          ['line', 'through the line'],
          ['truck', 'by truck'],
          ['both', 'by truck, and the rest by line'],
        ]}
        value={h.way}
        set={(way) => set({ way })}
      />
      {truck && (
        <Slide
          label="Boxes with 80 TB each"
          value={h.boxes}
          set={(boxes) => set({ boxes })}
          min={1}
          max={6}
        />
      )}
      <Times
        label="Days until everything is on the other side"
        end={end}
        unit="days"
        rows={[
          {
            name: 'By line',
            spans: [{ from: 0, to: now.byLine, look: h.way === 'line' ? 'warm' : 'dim' }],
          },
          {
            name: 'By truck',
            spans: [
              { from: 0, to: now.byTruck, look: truck ? (now.fits ? 'good' : 'bad') : 'dim' },
              ...(h.way === 'both'
                ? [{ from: now.byTruck, to: now.byTruck + now.follow, look: 'cool' as const }]
                : []),
            ],
          },
        ]}
      />
      <Stats
        items={[
          ['There after', now.ok ? show(now.days) : 'too few boxes'],
          [
            'Shop closed for',
            now.pause < 1
              ? Math.max(1, Math.round(now.pause * 60)) + ' min'
              : Math.round(now.pause) + ' h',
          ],
          ['Cost', dollars(now.cost)],
        ]}
      />
      <Say>
        {!now.ok ? (
          <b>
            {plural(h.boxes, 'box', 'boxes')} can hold {h.boxes * 80} TB. {h.tb - h.boxes * 80} TB stay
            on the sidewalk.
          </b>
        ) : h.way === 'line' && now.days > 16 ? (
          <b>
            The line carries {now.perDay.toFixed(1)} TB a day. The truck is slower per picture and still
            there first.
          </b>
        ) : h.way === 'line' ? (
          <b>For this amount, the line is enough. A truck would only just be getting its papers.</b>
        ) : h.way === 'truck' ? (
          <b>
            While the truck was on the road, {Math.round(now.trip * m.fresh)} TB of new photos came in.
            They have to follow, and the shop is closed until then.
          </b>
        ) : (
          <b>
            The truck carries the mountain, the line carries what’s come in since. The shop is only
            closed for the last bit.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Half here, half there
export function HalfhalfSim({ set: _ }: { set: Sims['halfhalf'] }) {
  const [h, change] = useState<m.Halves>({ asks: 40, line: 'web', second: false, cut: false }),
    now = m.halves(h),
    set = (x: Partial<m.Halves>) => change({ ...h, ...x }),
    trips = Math.min(40, h.asks)
  return (
    <>
      <Goal now={{ page: now.page, cost: now.cost, survives: +(h.cut && now.works) }} />
      <Pick
        label="What connects the cloud and the basement?"
        options={[
          ['web', 'a tunnel through the internet'],
          ['own', 'a line of your own'],
        ]}
        value={h.line}
        set={(line) => set({ line })}
      />
      <Slide
        label="Questions for each page"
        value={h.asks}
        set={(asks) => set({ asks })}
        min={1}
        max={40}
      />
      <Toggle on={h.second} set={(second) => set({ second })}>
        A second tunnel, from another provider
      </Toggle>
      <div
        className="mv-half"
        role="img"
        aria-label={`The shop in the cloud asks the database in the basement ${h.asks} times for one page`}
      >
        <section>
          <b>Cloud</b>
          the shop
        </section>
        <div className={now.works ? '' : 'cut'}>
          {Array.from({ length: trips }, (_, i) => (
            <i key={i} />
          ))}
          {h.cut && <span aria-hidden>🚜</span>}
        </div>
        <section>
          <b>Basement</b>
          the database
        </section>
      </div>
      <Row>
        <Do run={() => set({ cut: !h.cut })}>{h.cut ? 'Repair the line' : 'Send an excavator'}</Do>
      </Row>
      <Stats
        items={[
          ['One trip there and back', now.trip + ' ms'],
          ['A page takes', now.works ? now.page.toLocaleString('en-US') + ' ms' : 'forever'],
          ['A month', dollars(now.cost)],
        ]}
      />
      <Say>
        {!now.works ? (
          <b>
            The excavator found the line. Both halves are fine, and still, nothing works, because each
            needs the other.
          </b>
        ) : now.page > 300 && h.line === 'own' ? (
          <b>
            Your own line is three times as fast and costs $650. And {h.asks} trips are still {h.asks}{' '}
            trips.
          </b>
        ) : now.page > 300 ? (
          <b>One trip is quick. But {h.asks} of them, one after another, make a slow page.</b>
        ) : h.cut ? (
          <b>
            The line’s gone, the page is there. The second tunnel took over, and it costs $45 a month.
          </b>
        ) : !h.second ? (
          <b>Quick enough. What happens if somebody digs up the street?</b>
        ) : (
          <b>Fewer trips and two ways. Now try the excavator.</b>
        )}
      </Say>
    </>
  )
}

// ——— How hard is it to leave?
const tie: Record<m.Tie, string> = {
  special: 'the special one',
  adapter: 'with an adapter',
  plain: 'the ordinary one',
}
export function TwocloudsSim({ set: _ }: { set: Sims['twoclouds'] }) {
  const [s, put] = useState<Record<m.Piece, m.Tie>>({
      boxes: 'special',
      data: 'special',
      queue: 'special',
      report: 'special',
      login: 'special',
    }),
    now = m.leave(s),
    all = (t: m.Tie) =>
      put(Object.fromEntries(m.pieces.map((p) => [p.key, t])) as Record<m.Piece, m.Tie>)
  return (
    <>
      <Goal now={{ care: now.care, exit: now.exit }} />
      <ul
        className="mv-ties"
        aria-label="Five parts of the shop and how tightly each is tied to this cloud"
      >
        {now.rows.map((r) => (
          <li key={r.key}>
            <b>{r.name}</b>
            <span role="group" aria-label={r.name}>
              {(Object.keys(tie) as m.Tie[]).map((t) => (
                <button
                  key={t}
                  aria-pressed={r.tie === t}
                  aria-label={`${r.name}: ${tie[t]}`}
                  onClick={() => put({ ...s, [r.key]: t })}
                >
                  {t}
                </button>
              ))}
            </span>
            <em>
              {r.care === 1 ? '1 day' : r.care + ' days'} a month, {r.exit} to leave
            </em>
          </li>
        ))}
      </ul>
      <Row>
        <Do run={() => all('special')}>All special</Do>
        <Do run={() => all('plain')}>All plain</Do>
      </Row>
      <Bars
        label="Work every month and work for leaving"
        rows={[
          {
            name: 'Every month',
            part: now.care / 12,
            limit: 3.5 / 12,
            say: now.care + ' days',
            hue: now.care <= 3.5 ? 'good' : 'bad',
          },
          {
            name: 'To leave',
            part: now.exit / 225,
            limit: 100 / 225,
            say: now.exit + ' days',
            hue: now.exit <= 100 ? 'good' : 'bad',
          },
        ]}
      />
      <Stats items={[['Care within three years', plural(now.three, 'day')]]} />
      <Say>
        {now.exit <= 100 && now.care <= 3.5 ? (
          <b>
            You can leave within a few months, and it hardly costs anything until then. You’re only tied
            down where it’s worth it.
          </b>
        ) : now.exit <= 100 ? (
          <b>
            You could leave quickly. For that, you’re working {now.care} days every month, and maybe
            you’ll never leave at all.
          </b>
        ) : now.care <= 3.5 ? (
          <b>
            It’s comfortable here. If the price doubles next year, you’ll need {now.exit} days to get
            out.
          </b>
        ) : (
          <b>
            Neither comfortable nor free. Look for the parts where being ordinary costs almost nothing.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Close to the camera
const where: Record<m.Spot, string> = { camera: 'camera', box: 'box', cloud: 'cloud' }
export function EdgeofSim({ set: _ }: { set: Sims['edgeof'] }) {
  const [w, change] = useState<m.Workshop>({
      at: { hand: 'cloud', page: 'cloud', learn: 'cloud' },
      few: false,
      cut: false,
    }),
    now = m.workshop(w)
  return (
    <>
      <Goal now={{ ok: now.ok, cut: +w.cut }} />
      <div
        className="mv-path"
        aria-label="Three places: the camera, a box in the workshop and the cloud"
        role="img"
      >
        <span>
          <b>Camera</b>
          tiny, 0 ms away
        </span>
        <span>
          <b>Box in the workshop</b>
          {m.road.box} ms away
        </span>
        <span className={w.cut ? 'off' : ''}>
          <b>Cloud</b>
          {w.cut ? 'can’t be reached' : m.road.cloud + ' ms away, huge'}
        </span>
      </div>
      <ul className="mv-ties" aria-label="Three jobs and where each is done">
        {now.rows.map((r) => (
          <li key={r.key} className={r.ok ? 'good' : 'bad'}>
            <b>{r.name}</b>
            <span role="group" aria-label={r.name}>
              {(Object.keys(where) as m.Spot[]).map((x) => (
                <button
                  key={x}
                  aria-pressed={r.spot === x}
                  aria-label={`${r.name}: ${where[x]}`}
                  onClick={() => change({ ...w, at: { ...w.at, [r.key]: x } })}
                >
                  {where[x]}
                </button>
              ))}
            </span>
            <em>
              {r.say}
              {r.within ? `, allowed: ${r.within} ms` : ''}
            </em>
          </li>
        ))}
      </ul>
      <Toggle on={w.few} set={(few) => change({ ...w, few })}>
        Only send pictures that are unclear (1 in 100)
      </Toggle>
      <Bars
        label="Pictures on their way to the cloud"
        rows={[
          {
            name: 'On the line',
            part: now.sent / 120,
            limit: now.line / 120,
            say: `${now.sent} of ${now.line} Mbit/s`,
            hue: now.jam ? 'bad' : 'good',
          },
        ]}
      />
      <Row>
        <Do run={() => change({ ...w, cut: !w.cut })}>
          {w.cut ? 'Plug the internet back in' : 'Unplug the internet'}
        </Do>
      </Row>
      <Say>
        {now.ok === 3 && w.cut ? (
          <b>
            No internet, and the workshop keeps going. The few unclear pictures are waiting in the box
            until tonight.
          </b>
        ) : now.ok === 3 ? (
          <b>Each job is done where it fits. Now pull the plug and see whether it lasts.</b>
        ) : w.at.hand === 'cloud' ? (
          <b>
            At 90 ms for the trip alone, the knife is long since down. Nobody should have to wait for a
            cloud there.
          </b>
        ) : now.jam ? (
          <b>All pictures together are 100 Mbit/s. The workshop has a line for 40.</b>
        ) : w.at.page === 'camera' ? (
          <b>The camera could do it, too, but it takes almost two seconds for each page.</b>
        ) : (
          <b>One of the three is still in the wrong place. Look at the time that’s allowed.</b>
        )}
      </Say>
    </>
  )
}

// ——— When the wind blows
export function SunnySim({ set: _ }: { set: Sims['sunny'] }) {
  const [p, change] = useState<m.Print>({ town: 'fra', start: 0, tidy: false }),
    now = m.wind(p),
    set = (x: Partial<m.Print>) => change({ ...p, ...x }),
    first = m.wind({ town: 'fra', start: 0, tidy: false }).kg,
    hour = (i: number) => `${(18 + i) % 24}:00${i >= 6 ? (i >= 30 ? ', in two days' : ' tomorrow') : ''}`
  return (
    <>
      <Goal now={{ kg: now.kg, cost: now.cost, ok: +now.ok }} />
      <Pick
        label="Where?"
        options={m.towns.map((t) => [t.key, t.name] as const)}
        value={p.town}
        set={(town) => set({ town })}
      />
      <Slide
        label="Start at"
        value={p.start}
        set={(start) => set({ start })}
        max={27}
        show={hour(p.start)}
      />
      <Toggle on={p.tidy} set={(tidy) => set({ tidy })}>
        Leave out covers that haven’t changed
      </Toggle>
      <svg
        className="mv-air"
        viewBox="0 0 360 150"
        role="img"
        aria-label={`Grams of CO₂ for each kilowatt-hour in the next 36 hours. The work runs from hour ${p.start} to ${now.end}.`}
      >
        {now.list.map((g, i) => (
          <rect
            key={i}
            x={8 + i * 9.6}
            y={126 - g * 0.23}
            width="8.4"
            height={g * 0.23}
            rx="1.5"
            className={
              (g > 300 ? 'dirty' : g > 150 ? 'so' : 'clean') + (i >= p.start && i < now.end ? ' on' : '')
            }
          />
        ))}
        <line x1={8 + 30 * 9.6} x2={8 + 30 * 9.6} y1="4" y2="130" />
        <text x={4 + 30 * 9.6} y="12" textAnchor="end">
          has to be done
        </text>
        {[0, 6, 12, 18, 24, 30].map((i) => (
          <text key={i} x={8 + i * 9.6} y="143">
            {(18 + i) % 24}:00
          </text>
        ))}
      </svg>
      <Key
        items={[
          ['Coal and gas', 'bad'],
          ['Half and half', 'warm'],
          ['Mostly sun, wind and water', 'good'],
        ]}
      />
      <Stats
        items={[
          ['CO₂', now.kg.toLocaleString('en-US') + ' kg'],
          ['Cost', dollars(now.cost)],
          ['Runs for', now.hours + ' h'],
        ]}
      />
      <Say>
        {!now.eu ? (
          <b>
            The customers’ photos have to stay in Europe. And in Virginia, the electricity isn’t any
            cleaner anyway.
          </b>
        ) : !now.ok ? (
          <b>Too late. The covers have to be done by midnight tomorrow.</b>
        ) : now.kg <= 20 ? (
          <b>{Math.round((1 - now.kg / first) * 100)}% less, and the covers look exactly the same.</b>
        ) : p.tidy ? (
          <b>Doing less helps most. When it’s done and where makes up the rest.</b>
        ) : p.start === 0 ? (
          <b>
            At 6 pm, everybody’s cooking, and the sun is gone. There’s no worse moment for seven hours of
            computing.
          </b>
        ) : (
          <b>Better. Do all of these covers really have to be computed again?</b>
        )}
      </Say>
    </>
  )
}

// ——— December
const start: m.Plan = { main: 'fra', second: 'vir', mode: 'copy', size: 10, spare: 6 }
export function DecemberSim({ set: _ }: { set: Sims['december'] }) {
  const [p, change] = useState<m.Plan>(start),
    [out, fall] = useState(false),
    now = m.finale(p, out),
    set = (x: Partial<m.Plan>) => change({ ...p, ...x }),
    city = (k: m.City) => m.cities.find((c) => c.key === k)!.name
  return (
    <>
      <Goal now={{ out: +out, ms: now.ms, turned: now.turned, back: now.back, cost: now.cost }} />
      <Pick
        label="Main city"
        options={m.cities.map((c) => [c.key, c.name] as const)}
        value={p.main}
        set={(main) => set({ main, second: main === p.second ? p.main : p.second })}
      />
      <Pick
        label="Second city"
        options={m.cities.filter((c) => c.key !== p.main).map((c) => [c.key, c.name] as const)}
        value={p.second}
        set={(second) => set({ second })}
      />
      <Pick
        label="What’s in the second city?"
        options={[
          ['copy', 'only a copy of the data'],
          ['warm', 'a shop that waits'],
          ['live', 'a shop that joins in'],
        ]}
        value={p.mode}
        set={(mode) => set({ mode })}
      />
      <Slide
        label={'Machines in ' + city(p.main)}
        value={p.size}
        set={(size) => set({ size })}
        min={6}
        max={20}
      />
      {p.mode !== 'copy' && (
        <Slide
          label={'Machines in ' + city(p.second)}
          value={p.spare}
          set={(spare) => set({ spare })}
          min={2}
          max={20}
        />
      )}
      <Bars
        label="How long visitors wait for a page"
        rows={now.rows.map((r) => ({
          name: r.name,
          part: r.ms / 1200,
          say: `${r.ms} ms, ${city(r.at)}`,
          limit: 0.25,
          hue: r.full > 1 ? ('bad' as const) : r.ms <= 300 ? ('good' as const) : ('warm' as const),
        }))}
      />
      <Row>
        <Do main run={() => fall(!out)}>
          {out ? `Turn ${city(p.main)} back on` : `Turn off ${city(p.main)}`}
        </Do>
        <Reset
          run={() => {
            change(start)
            fall(false)
          }}
        />
      </Row>
      {out && (
        <Log
          label="After the outage"
          items={[
            { at: '8:00', say: `${city(p.main)} is dark`, hue: 'bad' },
            {
              at: p.mode === 'copy' ? '11:10' : p.mode === 'warm' ? '8:12' : '8:02',
              say: `${city(p.second)} answers everybody`,
              hue: now.turned ? 'warm' : 'good',
            },
            {
              say:
                p.mode === 'copy'
                  ? 'Orders from the last hour are missing'
                  : 'Orders from the last 3 seconds are missing',
              hue: p.mode === 'copy' ? 'bad' : 'warm',
            },
          ]}
        />
      )}
      <Stats
        items={[
          [out ? 'Average after the outage' : 'Average now', now.ms + ' ms'],
          ['Turned away', now.turned + '%'],
          ['December costs', dollars(now.cost)],
        ]}
      />
      <Say>
        {!out ? (
          now.turned ? (
            <b>It’s already too tight on a normal December day. Twelve machines have something to do.</b>
          ) : (
            <b>Everything’s running. Now turn off the main city and see what’s left.</b>
          )
        ) : p.mode === 'copy' ? (
          <b>
            The data is safe, but there’s no shop around it. Three hours without orders, in the best week
            of the year.
          </b>
        ) : now.turned ? (
          <b>
            {city(p.second)} is there, but it’s too small: {p.spare} machines for the work of twelve.{' '}
            {now.turned}% are turned away.
          </b>
        ) : now.ms > 300 ? (
          <b>Everybody gets in, but the way is long. Is there a city that’s closer to most of them?</b>
        ) : p.mode === 'warm' ? (
          <b>That holds. The twelve minutes are spent on waking it up and switching over.</b>
        ) : now.cost > 5500 ? (
          <b>Nobody notices the outage. But the budget does.</b>
        ) : (
          <b>
            A whole city is gone, and Ben’s page takes as long as before. For Eva, it’s a blink longer.
            That’s what you’ve been building.
          </b>
        )}
      </Say>
    </>
  )
}
