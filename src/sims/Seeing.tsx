import { useState } from 'react'
import type { Sims } from './model'
import { Do, Goal, Pick, Reset, Row, Say, Slide, Stats, Toggle, plural } from './kit'
import { Key, Picks, Plot, flip } from './Rig'
import { dollars } from './Yard'
import {
  bill,
  bugs,
  coming,
  darkMs,
  deploy,
  firm,
  firms,
  follow,
  freshDark,
  freshGo,
  hour,
  known,
  may,
  pair,
  plans10,
  prepDays,
  readers,
  rents,
  sample,
  settle,
  spans,
  sunday,
  tools,
  type Firm,
  type Go,
  type Part,
  type Prep,
  type Rent,
  type Sample,
  type Tool,
  type Ver,
} from './seeing'
import './native.css'

// ——— Follow the bouquet
export function FollowbouquetSim({ set: _ }: { set: Sims['followbouquet'] }) {
  const [quick, setQuick] = useState<Part[]>([]),
    [only, setOnly] = useState(false),
    r = follow(quick),
    before = follow([]).total,
    last = spans.find((s) => s.key === quick[quick.length - 1]),
    helped = !!last && follow(quick.slice(0, -1)).total > r.total
  return (
    <>
      <Goal now={{ total: r.total, weeks: quick.length, only: +only }} />
      <Row>
        <Toggle on={only} set={setOnly}>
          Mark the ones the customer waits for
        </Toggle>
      </Row>
      <div className="sg-trace" role="group" aria-label="One order, and everybody who worked on it">
        <p>
          <span>Shop</span>
          <i>
            <b className="shop" style={{ left: 0, width: (100 * r.total) / 950 + '%' }} />
          </i>
          <em>{r.total} ms</em>
        </p>
        {r.rows.map((s) => (
          <button key={s.key} aria-pressed={s.quick} onClick={() => setQuick(flip(quick, s.key))}>
            <span className={s.key === 'fraud' ? 'inner' : ''}>{s.name}</span>
            <i>
              <b
                className={(only ? (s.waits ? 'waits' : 'faint') : '') + (s.quick ? ' quick' : '')}
                style={{ left: (100 * s.from) / 950 + '%', width: (100 * (s.to - s.from)) / 950 + '%' }}
              />
              <u style={{ left: (100 * r.total) / 950 + '%' }} />
            </i>
            <em>{s.to - s.from} ms</em>
          </button>
        ))}
        <small style={{ '--at': r.total / 950 } as React.CSSProperties}>“Thank you, Ana!”</small>
      </div>
      <Stats
        items={[
          ['Ana waits', r.total + ' ms'],
          ['Weeks of work', String(quick.length)],
          ['Services at work', '11'],
        ]}
      />
      <Row>
        <Reset run={() => (setQuick([]), setOnly(false))} off={!quick.length && !only} />
      </Row>
      <Say>
        {!quick.length
          ? 'Tap a service to spend a week on it. After that, it’s twice as fast. Which one is worth it?'
          : r.total === before
            ? `A week of work, and Ana doesn’t notice a thing. ${last!.name} wasn’t the one everybody was waiting for.`
            : helped
              ? `${last!.name} is faster, and Ana notices: ${before - r.total} ms less than before. ${only ? 'Look, somebody else may be the slowest now.' : ''}`
              : `${last!.name} is faster, and Ana still waits for ${r.total} ms. Someone else is slower.`}
      </Say>
    </>
  )
}

// ——— Keep the strange ones
export function StrangeonesSim({ set: _ }: { set: Sims['strangeones'] }) {
  const start: Sample = { when: 'start', share: 5, errors: false, slow: false, wait: 3 },
    [s, setS] = useState(start),
    r = sample(s),
    late = s.when === 'end',
    all = r.errors === 4 && r.slow === 5
  return (
    <>
      <Goal now={{ errors: r.errors, slow: r.slow, share: r.share, usual: r.usual, memory: r.memory }} />
      <Pick
        label="When do you decide whether to keep an order’s story?"
        options={[
          ['start', 'at the start, by dice'],
          ['end', 'at the end'],
        ]}
        value={s.when}
        set={(when) => setS({ ...s, when: when as Sample['when'] })}
      />
      <Slide
        label="Keep at random"
        value={s.share}
        min={0}
        max={30}
        set={(share) => setS({ ...s, share })}
        show={s.share + '%'}
      />
      {late && (
        <Row>
          <Toggle on={s.errors} set={(errors) => setS({ ...s, errors })}>
            Also: everything with an error
          </Toggle>
          <Toggle on={s.slow} set={(slow) => setS({ ...s, slow })}>
            Also: everything over 2 seconds
          </Toggle>
        </Row>
      )}
      <Slide
        label="Wait for the end, up to"
        value={s.wait}
        min={1}
        max={20}
        off={!late}
        set={(wait) => setS({ ...s, wait })}
        show={late ? s.wait + ' s' : 'not at all'}
      />
      <div
        className="sg-dots"
        role="img"
        aria-label={`240 orders, ${r.list.filter((t) => t.keep).length} of them kept`}
      >
        {r.list.map((t) => (
          <i
            key={t.i}
            className={(t.error ? 'error' : t.slow ? 'slow' : 'usual') + (t.keep ? ' keep' : '')}
          />
        ))}
      </div>
      <Key
        items={[
          ['an error', 'bad'],
          ['slow', 'warm'],
          ['nothing special', 'cool'],
        ]}
      />
      <Stats
        items={[
          ['Kept', r.share + '%'],
          ['Errors kept', `${r.errors} of 4`],
          ['Slow ones kept', `${r.slow} of 5`],
          ['Memory for waiting', late ? r.memory + ' MB' : 'none'],
        ]}
      />
      <Say>
        {!late
          ? r.errors
            ? 'With a lot of storage and some luck, you’ve caught an error. The dice don’t know what they’re looking for.'
            : 'Cheap and simple. But the four orders that you’ll be asked about tomorrow aren’t there.'
          : all
            ? r.memory > 30
              ? 'All the strange ones are there. But nobody takes 20 seconds. You could stop waiting sooner.'
              : r.usual
                ? 'Everything strange, and a few normal ones to compare with. You throw away more than nine out of ten, and miss nothing.'
                : 'Everything strange is there. But what does a normal order look like? Keep a few of those, too.'
            : (s.errors || s.slow) && s.wait < 8
              ? `Orders with an error often take 6 to 8 seconds. After ${plural(s.wait, 'second')}, they still look perfectly normal.`
              : 'Now you know how each story ends. Say which ones are interesting.'}
      </Say>
    </>
  )
}

// ——— Rehearse in the dark
export function RehearseSim({ set: _ }: { set: Sims['rehearse'] }) {
  const [d, setD] = useState(freshDark),
    [last, setLast] = useState(''),
    open = bugs.filter((b) => d.seen[b.key] && !d.done.includes(b.key)),
    ms = darkMs(d.share)
  return (
    <>
      <Goal
        now={{ calm: open.length ? 0 : d.calm, twice: d.twice, slow: d.slow, done: d.done.length }}
      />
      <Slide
        label="Copies of orders for the new one"
        value={d.share}
        min={0}
        max={100}
        step={10}
        set={(share) => setD({ ...d, share })}
        show={d.share + '%'}
      />
      <Row>
        <Toggle on={d.sandbox} set={(sandbox) => setD({ ...d, sandbox })}>
          The new one may not send or save anything
        </Toggle>
      </Row>
      <div className="sg-dark" role="group" aria-label="Two price services">
        <section>
          <b>Old price service</b>
          <small>Its answer goes to the customer.</small>
        </section>
        <section className="new">
          <b>New price service</b>
          <small>Its answer goes into a notebook.</small>
        </section>
      </div>
      <Row>
        <Do main run={() => (setD(hour(d)), setLast('hour'))}>
          Let an hour go by
        </Do>
        <Reset run={() => (setD(freshDark), setLast(''))} off={d === freshDark} />
      </Row>
      <ul className="sg-odd" aria-label="Different answers">
        {open.map((b) => (
          <li key={b.key} aria-label={b.name}>
            <b>
              {b.name} <em>{plural(d.seen[b.key], 'time')}</em>
            </b>
            <span>
              old {b.old} · new {b.new}
            </span>
            <small>{b.why}</small>
            <div>
              <button
                onClick={() => (
                  setD(settle(d, b.key, 'old')),
                  setLast(b.right === 'old' ? 'good' : 'bad')
                )}
              >
                Repair the new one
              </button>
              <button
                onClick={() => (
                  setD(settle(d, b.key, 'new')),
                  setLast(b.right === 'new' ? 'keep' : 'bad')
                )}
              >
                The old one was wrong
              </button>
            </div>
          </li>
        ))}
        {!open.length && (
          <li className="none">{d.hours ? 'No open differences' : 'Nothing compared yet'}</li>
        )}
      </ul>
      <Stats
        items={[
          ['Compared since the last change', d.calm.toLocaleString('en-US')],
          ['Mails and orders sent twice', d.twice.toLocaleString('en-US')],
          ['A real customer waits', ms + ' ms'],
        ]}
      />
      <Say>
        {d.twice && !d.sandbox
          ? 'Careful! The new one is doing real work. It sends mails and orders flowers, and everything arrives twice.'
          : last === 'bad'
            ? 'Look at the calculation again. That would carry the mistake over into the new version.'
            : ms > 45
              ? 'Both of them ask the same table now, and real customers have to wait for it. A rehearsal must not disturb the show.'
              : last === 'keep'
                ? 'A mistake that’s been there for years. Now you know about it, and can decide what to do. The count starts again.'
                : last === 'good'
                  ? 'Repaired. Of course, it’s a new version now, so the count starts again.'
                  : open.length
                    ? 'The customers haven’t noticed any of this. They’ve got the old answer every time.'
                    : d.calm >= 10000
                      ? 'More than 10,000 real orders, and both say the same. No test you could think of is this good.'
                      : d.hours
                        ? 'All the same so far. But some things only happen once in 5,000 orders.'
                        : 'Send the new service a copy of what the old one gets, and compare.'}
      </Say>
    </>
  )
}

// ——— May I go now?
export function MaygoSim({ set: _ }: { set: Sims['maygo'] }) {
  const [g, setG] = useState<Go>(freshGo),
    [say, setSay] = useState(''),
    names: (keyof Ver)[] = ['Stock', 'Shop', 'App'],
    most = { Stock: 3, Shop: 2, App: 2 }
  const go = (who: keyof Ver) => {
    const next = deploy(g, who)
    setSay(
      next.broken > g.broken
        ? `${who} ${g.live[who] + 1} went live, and somebody couldn’t read its answers. It was taken back after eleven minutes.`
        : `${who} ${g.live[who] + 1} is live, and nobody noticed.`,
    )
    setG(next)
  }
  return (
    <>
      <Goal now={{ stock: g.live.Stock, broken: g.broken, shop: g.live.Shop, app: g.live.App }} />
      <div className="sg-live" role="group" aria-label="What’s live now">
        {names.map((n) => {
          const done = g.live[n] === most[n],
            is = done ? 'yes' : may(g, n).is
          return (
            <section key={n} aria-label={n}>
              <small>live now</small>
              <b>
                {n} {g.live[n]}
              </b>
              {done ? (
                <span className="done">newest one</span>
              ) : (
                <>
                  <span className={is}>
                    {is === 'yes' ? 'You may go' : is === 'no' ? 'No, it’d break' : 'Nobody knows'}
                  </span>
                  <button onClick={() => go(n)}>
                    Send {n} {g.live[n] + 1}
                  </button>
                </>
              )}
            </section>
          )
        })}
      </div>
      <table className="sg-pairs" aria-label="Who understands whom">
        <thead>
          <tr>
            <td />
            {[1, 2, 3].map((s) => (
              <th key={s} scope="col" className={g.live.Stock === s ? 'live' : ''}>
                Stock {s}
                <small>{['price', 'price, cents', 'cents'][s - 1]}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {readers.flatMap((who) =>
            ([1, 2] as const).map((v) => (
              <tr key={who + v}>
                <th scope="row" className={g.live[who] === v ? 'live' : ''}>
                  {who} {v}
                  <small>reads {v === 1 ? 'price' : 'cents'}</small>
                </th>
                {([1, 2, 3] as const).map((s) => {
                  const is = known(g, who, v, s),
                    name = pair(who, v, s)
                  return (
                    <td key={s} className={is}>
                      {is === 'open' ? (
                        <button
                          aria-label={'Test ' + name}
                          onClick={() => (setG({ ...g, tested: [...g.tested, name] }), setSay(''))}
                        >
                          Test
                        </button>
                      ) : is === 'yes' ? (
                        '✓'
                      ) : (
                        '✗'
                      )}
                    </td>
                  )
                })}
              </tr>
            )),
          )}
        </tbody>
      </table>
      <Stats
        items={[
          ['Outages', String(g.broken)],
          ['Sent', plural(g.moves, 'version')],
        ]}
      />
      <Row>
        <Reset run={() => (setG(freshGo), setSay(''))} off={g === freshGo} />
      </Row>
      <Say>
        {g.live.Stock === 3
          ? g.broken
            ? 'You’re there, but not everybody enjoyed the trip. The table would’ve told you.'
            : 'The old field is gone. Four small releases, in the only order that works, and no meeting was needed.'
          : say ||
            'Stock wants to get rid of the field “price”. The table knows who can live with that, as far as it’s been tested.'}
      </Say>
    </>
  )
}

// ——— What does one bouquet cost?
const asked = () => Object.fromEntries(rents.map((r) => [r.key, r.asks])) as Record<Rent, number>
export function OnebouquetSim({ set: _ }: { set: Sims['onebouquet'] }) {
  const [asks, setAsks] = useState(asked),
    r = bill(asks),
    changed = rents.some((x) => asks[x.key] !== x.asks),
    tight = rents.filter((x) => asks[x.key] < x.most)
  return (
    <>
      <Goal now={{ cents: r.cents, tight: r.tight, trial: asks.trial }} />
      <div className="sg-rents">
        {rents.map((x) => (
          <section key={x.key} aria-label={x.name}>
            <i aria-hidden>
              <b
                style={{ width: asks[x.key] / 2 + '%' }}
                className={asks[x.key] < x.most ? 'tight' : ''}
              />
              <em style={{ width: x.usual / 2 + '%' }} />
              <u style={{ left: x.most / 2 + '%' }} />
            </i>
            <Slide
              label={x.name}
              value={asks[x.key]}
              min={0}
              max={200}
              step={5}
              set={(n) => setAsks({ ...asks, [x.key]: n })}
              show={asks[x.key] + ' cores'}
            />
          </section>
        ))}
      </div>
      <Key
        items={[
          ['reserved, and paid for', 'warm'],
          ['used on a normal day', 'cool'],
          ['line: the busiest hour of the month', 'dim'],
        ]}
      />
      <Stats
        items={[
          ['The bill', dollars(r.dollars) + ' a month'],
          ['One bouquet', r.cents.toFixed(1) + ' cents'],
          ['Used of what’s paid for', r.used + '%'],
        ]}
      />
      <Row>
        <Reset run={() => setAsks(asked())} off={!changed} />
      </Row>
      <Say>
        {tight.length
          ? `${tight.map((x) => x.name).join(' and ')} would be out of room in the busiest hour. That’s the wrong place to save.`
          : asks.trial
            ? changed
              ? 'Better. And what about the trial from last spring? Its last visitor came in May.'
              : 'The bill says $21,000, and nobody in the room can say whether that’s a lot. Per bouquet, it’s 35 cents. And 14% of the machines are at work.'
            : r.cents <= 17
              ? 'Less than half, and in the busiest hour, there’s still room for everybody. No program got faster for it. You only gave back what nobody needed.'
              : 'The trial is gone, and nobody’s called. What else has been reserved just in case?'}
      </Say>
    </>
  )
}

// ——— Do you need any of this?
export function NeedanySim({ set: _ }: { set: Sims['needany'] }) {
  const none = { flower: [], start: [], posy: [] } as Record<Firm, Tool[]>,
    [at, setAt] = useState<Firm>('flower'),
    [on, setOn] = useState(none),
    r = firm(at, on[at]),
    f = firms.find((x) => x.key === at)!,
    part = (n: number) => (100 * n) / r.hours,
    round = (n: number) => (n < 10 ? n.toFixed(1).replace('.0', '') : String(Math.round(n)))
  return (
    <>
      <Goal
        now={{
          flower: firm('flower', on.flower).left,
          posy: firm('posy', on.posy).left,
          start: firm('start', on.start).left,
        }}
      />
      <Pick
        label="Who are you?"
        options={firms.map((x) => [x.key, x.name] as const)}
        value={at}
        set={setAt}
      />
      <Picks
        label={`What do you want? (${f.say})`}
        items={tools.map((t) => {
          const x = r.list.find((y) => y.key === t.key)!
          return {
            key: t.key,
            name: t.name,
            say: `costs ${round(x.care)} hours a week, saves ${round(x.saves)}`,
          }
        })}
        on={on[at]}
        flip={(k: Tool) => setOn({ ...on, [at]: flip(on[at], k) })}
      />
      <div
        className="sg-week"
        role="img"
        aria-label={`${Math.max(0, r.left)}% of the week is left for flowers`}
      >
        {r.left > 0 && <i className="left" style={{ width: r.left + '%' }} />}
        <i className="care" style={{ width: Math.min(100, part(r.care)) + '%' }} />
        <i className="trouble" style={{ width: Math.min(100, part(r.trouble)) + '%' }} />
      </div>
      <Key
        items={[
          ['for the flowers', 'good'],
          ['looking after the tools', 'violet'],
          ['waiting and repairing', 'bad'],
        ]}
      />
      <Stats
        items={firms.map(
          (x) =>
            [
              x.name,
              on[x.key].length || x.key === at ? firm(x.key, on[x.key]).left + '%' : '?',
            ] as const,
        )}
      />
      <Say>
        {r.left < 0
          ? `This takes ${plural(Math.ceil(-(r.hours - r.care - r.trouble) / 35), 'more person', 'more people')} than you have. And who’s selling the flowers?`
          : at === 'flower'
            ? r.left >= 90
              ? 'Tests that run by themselves, and somebody else who looks after the database. The rest of the day is for flowers.'
              : r.care > 10
                ? 'All of these are good tools. They were made for people who have a different problem.'
                : 'With one person, there’s nobody to wait for. So most of these don’t save anything.'
            : at === 'posy'
              ? r.left >= 94
                ? 'With 180 people, waiting for each other costs more than anything else. Now the tools are worth their care.'
                : 'Look at the red part. That’s 180 people who are waiting for each other.'
              : r.left >= 96
                ? 'Hardly more than the flower shop has. For eight people, that’s plenty.'
                : 'Eight people can still just talk to each other. What do they really need?'}
      </Say>
    </>
  )
}

// ——— Mother’s Day
export function MothersdaySim({ set: _ }: { set: Sims['mothersday'] }) {
  const [on, setOn] = useState<Prep[]>([]),
    [freeze, setFreeze] = useState(false),
    [open, setOpen] = useState(false),
    r = sunday(on, freeze),
    over = Math.max(0, r.days - prepDays),
    change = () => setOpen(false)
  return (
    <>
      <Goal
        now={{
          share: open ? r.share : 0,
          twice: open ? r.twice * 1000 : 9999,
          days: r.days,
          open: +open,
        }}
      />
      <Picks
        label="How do you spend the ten days before?"
        items={plans10.map((p) => ({ key: p.key, name: p.name, cost: plural(p.days, 'day') }))}
        on={on}
        flip={(k: Prep) => (setOn(flip(on, k)), change())}
      />
      <Row>
        <Toggle on={freeze} set={(x) => (setFreeze(x), change())}>
          No changes on Sunday, not even small ones
        </Toggle>
      </Row>
      <Row>
        <Do main run={() => setOpen(true)} off={open || !!over}>
          Open the shop on Sunday
        </Do>
        <Reset
          run={() => (setOn([]), setFreeze(false), setOpen(false))}
          off={!on.length && !freeze && !open}
        />
      </Row>
      <Plot
        label="Orders per hour, from seven in the morning"
        rows={[
          { name: 'orders coming in', at: coming, hue: 'warm' },
          ...(open
            ? [{ name: 'orders done', at: r.hours.map((h) => h.now), hue: 'good' as const, fill: true }]
            : []),
        ]}
        top={13}
        from="7 am"
        to="4 pm"
        unit="k"
        h={150}
      />
      {open && (
        <ul className="sg-news" aria-label="What happened">
          {r.news.map((x) => (
            <li key={x.say + x.from}>
              <b>
                {x.from}:00 to {x.to}:00
              </b>
              {x.say}
            </li>
          ))}
          {!r.news.length && (
            <li className="fine">
              <b>All day</b>
              nothing worth writing down
            </li>
          )}
        </ul>
      )}
      <Stats
        items={[
          ['Days used', `${r.days} of ${prepDays}`],
          ['Orders done', open ? r.share + '%' : '?'],
          ['Bouquets sent twice', open ? (r.twice * 1000).toLocaleString('en-US') : '?'],
        ]}
      />
      <Say>
        {over
          ? `That’s ${plural(over, 'day')} too many. Mother’s Day won’t wait.`
          : !open
            ? on.length || freeze
              ? 'Is that everything? Then open the shop, and see how the day goes.'
              : '50,000 orders in one day, and twelve times as many at ten as at seven. What do you do with your ten days?'
            : r.share >= 99 && !r.twice
              ? 'A boring Sunday. That’s the nicest thing anybody can say about a day like this.'
              : r.twice && r.share >= 99
                ? 'Everybody got a bouquet, and 1,200 people got two. Something should’ve noticed that it had seen these numbers before.'
                : `${Math.round(r.lost * 1000).toLocaleString('en-US')} orders didn’t make it. Read the list from the top: the first trouble usually causes the next.`}
      </Say>
    </>
  )
}
