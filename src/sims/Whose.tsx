import { useState } from 'react'
import {
  Do,
  Goal,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { flip, Key, Picks, Plot, type Hue } from './Rig'
import { Units } from './Yard'
import { Win } from './Frame'
import { Garden, type Vine } from './Garden'
import type { Sims } from './model'
import * as m from './whose'
import './native.css'

// ——— One pantry, five cooks
export function OnepantrySim({ set: _ }: { set: Sims['onepantry'] }) {
  const [changed, change] = useState<m.Shelf[]>([]),
    [ask, put] = useState<m.Cook[]>([]),
    now = m.pantry(changed, ask)
  return (
    <>
      <Goal now={{ changes: changed.length, broken: now.broken.length, moved: ask.length }} />
      <Garden
        label="Four columns of a table on top, five programs below. Lines show who reads what"
        h={236}
        spots={[
          ...m.shelves.map((s) => ({
            key: s.key,
            name: changed.includes(s.key) ? s.then : s.name,
            x: s.x,
            y: 24,
            w: 88,
            hue: (changed.includes(s.key) ? 'warm' : undefined) as Hue | undefined,
            label: 'Change the column ' + s.name,
            run: s.key === 'name' ? undefined : () => change(flip(changed, s.key)),
          })),
          ...(ask.length
            ? [{ key: 'desk', name: 'Stock answers', x: 200, y: 106, w: 124, hue: 'cool' as const }]
            : []),
          ...m.cooks.map((c) => ({
            key: c.key,
            name: c.name,
            x: c.x,
            y: 208,
            w: 77,
            sub: now.broken.includes(c.key) ? 'broken' : ask.includes(c.key) ? 'asks' : 'reads itself',
            hue: (now.broken.includes(c.key) ? 'bad' : ask.includes(c.key) ? 'good' : undefined) as
              Hue | undefined,
            label: `${c.name}: ${ask.includes(c.key) ? 'asks Stock' : 'reads the table itself'}`,
            run: () => put(flip(ask, c.key)),
          })),
        ]}
        vines={[
          ...m.cooks.flatMap((c): Vine[] =>
            ask.includes(c.key)
              ? [{ from: c.key, to: 'desk', hue: 'good' as const }]
              : c.reads.map((r) => ({
                  from: c.key,
                  to: r,
                  hue: ((changed as string[]).includes(r) ? 'bad' : 'dim') as Hue,
                  cut: (changed as string[]).includes(r),
                })),
          ),
          ...(ask.length
            ? m.shelves.map((s) => ({ from: 'desk', to: s.key, hue: 'cool' as const, thick: 1.8 }))
            : []),
        ]}
      />
      <Row>
        <Reset run={() => (change([]), put([]))} off={!changed.length && !ask.length} />
      </Row>
      <Stats
        items={[
          ['Changes Stock has made', changed.length + ' of 3'],
          ['Broken programs', now.broken.length],
          ['Teams that have to be asked first', now.talk - 1],
        ]}
      />
      <Say>
        {now.broken.length ? (
          <b>
            {plural(now.broken.length, 'program')} just broke, and none of these teams has changed a
            line. They read a column that isn’t there anymore.
          </b>
        ) : changed.length === 3 && ask.length <= 4 ? (
          <b>
            Three changes, and nobody noticed. Search still reads the table, and so the name is the one
            column that can’t move.
          </b>
        ) : changed.length === 3 ? (
          <>It works. But did all five have to move? Who reads only what never changes?</>
        ) : ask.length ? (
          <>
            {plural(ask.length, 'program')} now {ask.length === 1 ? 'asks' : 'ask'} Stock. How Stock
            keeps its shelves is nobody else’s business.
          </>
        ) : (
          <>
            Everybody reaches into the same table. Tap price, stems or place at the top, and see what
            happens.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Ask, or keep a copy?
export function AskorcopySim({ set: _ }: { set: Sims['askorcopy'] }) {
  const start: Record<m.Need, m.Way> = { name: 'ask', price: 'ask', left: 'ask', home: 'ask' },
    [ways, change] = useState(start),
    [down, fall] = useState(false),
    now = m.fetched(ways, down)
  return (
    <>
      <Goal
        now={{
          ms: now.ms,
          wrong: now.wrong,
          loose: now.loose,
          ears: now.ears,
          down: +down,
          dead: +now.dead,
        }}
      />
      <Win address="posy.shop/peonies" label="The page">
        {now.dead ? (
          <p className="wh-dead">Sorry, something went wrong.</p>
        ) : (
          <div className="wh-page">
            {m.needs.map((n) => (
              <span
                key={n.key}
                className={ways[n.key] === 'ask' ? 'cool' : now.each(n.key) > 1 ? 'bad' : 'good'}
              >
                <b>{n.say}</b>
                <small>
                  {ways[n.key] === 'ask'
                    ? `${n.from}, just now`
                    : ways[n.key] === 'hour'
                      ? 'own copy, up to an hour old'
                      : 'own copy, seconds old'}
                </small>
              </span>
            ))}
          </div>
        )}
      </Win>
      {m.needs.map((n) => (
        <div key={n.key} className="wh-need" role="group" aria-label={n.name}>
          <Pick
            label={`${n.name} · changes ${n.changes}`}
            options={[
              ['ask', 'ask ' + n.from],
              ['hour', 'copy every hour'],
              ['news', 'copy, and listen to the news'],
            ]}
            value={ways[n.key]}
            set={(v) => change({ ...ways, [n.key]: v })}
          />
        </div>
      ))}
      <Row>
        <Toggle on={down} set={fall}>
          Prices is down
        </Toggle>
        <Reset run={() => (change(start), fall(false))} off={!down && now.away === 160} />
      </Row>
      <Stats
        items={[
          ['The page takes', now.ms + ' ms'],
          [
            'Shows something old',
            now.wrong < 1 ? (now.wrong ? 'below 1%' : 'never') : 'up to ' + now.wrong + '%',
          ],
          ['Addresses in one more place', now.loose ? 'yes' : 'no'],
          ['News to listen to', now.ears],
        ]}
      />
      <Say>
        {now.dead ? (
          <b>One team has a bad quarter of an hour, and Posy can’t show a single bouquet.</b>
        ) : now.loose ? (
          <>
            The address is quick now. It’s also in a second database, and somebody has to remember that
            when it’s supposed to be deleted.
          </>
        ) : now.wrong > 50 ? (
          <b>
            A number that changes forty times an hour, copied once an hour. That’s not a copy, it’s a
            memory.
          </b>
        ) : now.wrong > 1 ? (
          <>One visitor in seventeen sees the wrong price, and finds out at the checkout.</>
        ) : now.ms > 60 ? (
          <>The page waits for {plural(now.away / 40, 'other team')}, one after the other.</>
        ) : now.ears > 2 ? (
          <>
            Good, and more than you need. For something that changes once a month, an hourly copy will
            do.
          </>
        ) : (
          <b>
            Quick, fresh enough, and it works without the others. Before somebody pays, the shop still
            asks for the real price.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— A notebook for questions
export function QuestionbookSim({ set: _ }: { set: Sims['questionbook'] }) {
  const [own, put] = useState<m.Question[]>([]),
    [echo, say] = useState(false),
    [after, wait] = useState(0),
    now = m.notebooks(own, echo, after)
  return (
    <>
      <Goal now={{ ms: now.ms, books: own.length, gone: now.gone }} />
      <Garden
        label="The main book of orders, and a notebook for each question that has one"
        h={250}
        spots={[
          {
            key: 'book',
            name: 'Main book',
            x: 62,
            y: 125,
            w: 92,
            hue: now.ms > 40 ? 'bad' : 'cool',
            sub: now.ms + ' ms to write',
          },
          ...m.questions.map((q, i) => ({
            key: q.key,
            name: q.name,
            x: 300,
            y: 28 + i * 64,
            w: 194,
            hue: (own.includes(q.key) ? 'good' : undefined) as Hue | undefined,
            sub: `${own.includes(q.key) ? 'own notebook' : 'main book'} · ${q.often === 1 ? 'once' : q.often + '×'} a minute`,
            label: `${q.name}: ${own.includes(q.key) ? 'has a notebook' : 'reads the main book'}`,
            run: () => put(flip(own, q.key)),
          })),
        ]}
        vines={m.questions.map((q) =>
          own.includes(q.key)
            ? { from: 'book', to: q.key, dash: true, hue: 'good' as const }
            : {
                from: q.key,
                to: 'book',
                hue: (q.often * q.rows > 50000
                  ? 'bad'
                  : q.often * q.rows > 5000
                    ? 'warm'
                    : 'dim') as Hue,
                thick: 2 + Math.sqrt(q.often * q.rows) / 45,
              },
        )}
      />
      <Slide
        label="Seconds since Ana ordered"
        value={after}
        set={wait}
        min={0}
        max={4}
        step={0.5}
        show={after + ' s'}
      />
      <Win address="posy.shop/my-orders" label="My orders, as Ana sees it">
        <div className="wh-mine">
          {now.seen ? (
            <p className="new">
              <b>12 red roses</b> ordered just now
              {own.includes('mine') && after < m.behind ? ' · being saved' : ''}
            </p>
          ) : (
            <p className="none">Did my order get lost?</p>
          )}
          <p>
            <b>20 tulips</b> delivered on March 8
          </p>
        </div>
      </Win>
      <Row>
        <Toggle on={echo} set={say}>
          Show the new order right away, from what was just sent
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Rows read in the main book', now.rows.toLocaleString('en-US') + ' a minute'],
          ['Writing an order takes', now.ms + ' ms'],
          ['Notebooks to keep', own.length],
        ]}
      />
      <Say>
        {!now.seen ? (
          <b>
            The notebook is two seconds behind. Ana has just paid, sees nothing, and will now order a
            second time.
          </b>
        ) : own.length > 2 ? (
          <>Each notebook is one more thing that has to be kept up to date. Do all of them pay off?</>
        ) : now.ms <= 20 && now.gone ? (
          <>Fast. Now drag the slider back to 0 seconds, and look at Ana’s screen.</>
        ) : now.ms <= 20 ? (
          <b>
            Two notebooks took nearly all the reading away. The main book has its quiet back, and Ana
            sees the order at once.
          </b>
        ) : (
          <>
            Reading and writing get in each other’s way. The thick lines are the ones that hurt. Tap a
            question to give it a notebook.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Everything that ever happened
export function EveryroseSim({ set: _ }: { set: Sims['everyrose'] }) {
  const start: m.Books = { fix: 0, struck: false, every: 0, upto: 38 },
    [b, change] = useState(start),
    now = m.rose(b),
    set = (x: Partial<m.Books>) => change({ ...b, ...x }),
    last = Math.min(b.upto, now.all.length)
  return (
    <>
      <Goal now={{ off: now.now - now.counted, erased: now.erased, reads: now.reads }} />
      <Plot
        label="Roses in the cold room after each page"
        rows={[{ name: 'roses', at: now.line, hue: 'cool', fill: true }]}
        now={(last - 1) / (now.all.length - 1)}
        from="page 1"
        to={'page ' + now.all.length}
        top={500}
        h={150}
      />
      <Slide
        label="Read up to page"
        value={last}
        set={(upto) => set({ upto })}
        min={1}
        max={now.all.length}
      />
      <ol className="wh-book" aria-label="The last pages">
        {now.all.slice(Math.max(0, last - 8), last).map((e) => (
          <li key={e.no} className={b.struck && e.no === m.typo ? 'struck' : e.no === 38 ? 'fixed' : ''}>
            <small>{e.no}</small> {e.say}
            <b>{(e.roses > 0 ? '+' : '−') + Math.abs(e.roses)}</b>
          </li>
        ))}
      </ol>
      <Slide
        label="Write a correction"
        value={b.fix}
        set={(fix) => set({ fix, upto: 38 })}
        min={-120}
        max={120}
        step={12}
        show={b.fix > 0 ? '+' + b.fix : b.fix + ''}
      />
      <Pick
        label="Save the sum"
        options={[
          [0, 'never'],
          [20, 'every 20 pages'],
          [10, 'every 10 pages'],
        ]}
        value={b.every}
        set={(every) => set({ every })}
      />
      <Row>
        <Toggle on={b.struck} set={(struck) => set({ struck })}>
          Tear out page {m.typo}
        </Toggle>
        <Reset run={() => change(start)} off={JSON.stringify(b) === JSON.stringify(start)} />
      </Row>
      <Stats
        items={[
          ['After page ' + last, now.then + ' roses'],
          ['Counted by hand today', now.counted],
          ['Pages to read for today’s number', now.reads],
        ]}
      />
      <Say>
        {b.struck ? (
          <b>
            The page is gone, and with it the proof that Ana ever bought anything. The sum is{' '}
            {now.now === now.counted ? 'right by luck' : 'still wrong'}, and nobody will ever find out
            why.
          </b>
        ) : now.now !== now.counted ? (
          <>
            The book says {now.now}, but there are {now.counted} roses on the shelf. Look for a page
            where the number doesn’t fit the words.
          </>
        ) : now.reads > 10 ? (
          <>
            It’s right again, and the mistake can still be seen, with its correction. But who wants to
            add up {now.reads} pages every time?
          </>
        ) : (
          <b>Right, honest, and quick: take the saved sum of page 30, and add the last eight pages.</b>
        )}
      </Say>
    </>
  )
}

// ——— Reading over the shoulder
export function ShoulderSim({ set: _ }: { set: Sims['shoulder'] }) {
  const [d, put] = useState(() => m.freshDesk('after')),
    wrong = m.wrongs(d),
    done = d.step > 9,
    part = Math.min(2, Math.floor(Math.max(0, d.step - 1) / 3)),
    [on, turn] = useClock(() => {
      put(m.carry(d))
      return d.step < 9
    }, 800),
    begin = (how: m.Manner) => (put(m.freshDesk(how)), turn(false))
  const phase = !d.step
    ? 'Nothing has been copied yet.'
    : done
      ? 'The rest of the log has been read.'
      : [
          d.how === 'marks'
            ? `Part ${part + 1}: “part ${part + 1} starts” goes into the log.`
            : `Part ${part + 1}: getting ready.`,
          `Part ${part + 1}: four prices are read, and now they’re in the hand.`,
          d.how === 'marks'
            ? `Part ${part + 1}: “part ${part + 1} ends” goes into the log. What changed in between is thrown out of the hand.`
            : `Part ${part + 1}: the four prices are written into the copy.`,
        ][(d.step - 1) % 3]
  return (
    <>
      <Goal now={{ done: +done, wrong, waits: d.waits, how: +(d.how === 'marks') }} />
      <Pick
        label="How do you copy?"
        options={[
          ['lock', 'lock the table'],
          ['after', 'copy, then follow the log'],
          ['both', 'copy and follow the log'],
          ['marks', 'the same, with marks'],
        ]}
        value={d.how}
        set={begin}
      />
      <div className="wh-shoulder">
        <section aria-label="The table">
          <h4>The table</h4>
          <div className={'wh-grid' + (d.how === 'lock' && d.step > 0 && d.step < 9 ? ' locked' : '')}>
            {m.names12.map((n, i) => (
              <button
                key={n}
                type="button"
                onClick={() => put(m.touch(d, i))}
                aria-label={`Raise the price of ${n}`}
              >
                {n}
                <b>{d.src[i]}</b>
              </button>
            ))}
          </div>
        </section>
        <section aria-label="The copy">
          <h4>The copy</h4>
          <div className="wh-grid">
            {m.names12.map((n, i) => {
              const held = d.hand.find((h) => h.row === i)
              return (
                <span
                  key={n}
                  className={
                    d.copy[i] === null
                      ? held
                        ? 'held'
                        : 'empty'
                      : d.copy[i] === d.src[i]
                        ? 'good'
                        : 'bad'
                  }
                >
                  {n}
                  <b>{d.copy[i] ?? (held ? held.price : '·')}</b>
                </span>
              )
            })}
          </div>
        </section>
      </div>
      <div className="wh-log" role="img" aria-label="The log of changes">
        <small>Log</small>
        {d.log.slice(-7).map((c, i) => (
          <span key={i} className={c.kind}>
            {c.kind === 'low' ? 'starts' : c.kind === 'high' ? 'ends' : `${m.names12[c.row]} ${c.price}`}
          </span>
        ))}
        {!d.log.length && <em>{d.waits ? 'nobody can write' : 'no changes yet'}</em>}
      </div>
      <Transport
        on={on}
        turn={turn}
        step={() => put(m.carry(d))}
        reset={() => begin(d.how)}
        done={done}
        fresh={!d.step && !d.log.length}
        play="Play"
      />
      <Stats
        items={[
          ['Copied', d.copy.filter((c) => c !== null).length + ' of 12'],
          ['Wrong in the copy', wrong],
          ['People who had to wait', d.waits],
        ]}
      />
      <Say>
        {done && d.how === 'marks' && !wrong ? (
          <b>
            Not one mistake, and nobody had to wait. Whatever changed while you were reading came out of
            the log instead.
          </b>
        ) : done && wrong ? (
          <b>
            Done, and {plural(wrong, 'price')} in the copy {wrong === 1 ? 'is' : 'are'} wrong. Nobody
            will ever correct {wrong === 1 ? 'it' : 'them'}, because the change is already over.
          </b>
        ) : done ? (
          <>
            A perfect copy. But {plural(d.waits, 'person', 'people')} couldn’t change anything, and with
            a big table, it takes hours.
          </>
        ) : (
          <>
            {phase}{' '}
            {d.step
              ? ''
              : 'Prices change by themselves while you copy, and you can tap one to change it, too.'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— Forget me, everywhere
export function ForgetmeSim({ set: _ }: { set: Sims['forgetme'] }) {
  const start: m.Forget = { ears: ['shop'], keys: false, dust: 0, scan: false, day: 0 },
    [f, change] = useState(start),
    now = m.forget(f),
    set = (x: Partial<m.Forget>) => change({ ...f, ...x })
  const look = {
    gone: ['gone', 'good'],
    there: ['still there', 'bad'],
    soon: ['soon', 'warm'],
    kept: ['must stay', 'cool'],
    illegal: ['deleted!', 'violet'],
  } as const
  return (
    <>
      <Goal now={{ left: now.left, law: now.law, day: f.day }} />
      <Garden
        label="Eleven places where the address of customer 208 is kept"
        h={206}
        spots={m.homes.map((h, i) => ({
          key: h.key,
          name: h.name,
          x: h.x,
          y: h.y,
          w: h.key === 'sheet' ? 122 : 88,
          sub: look[now.state[i]][0],
          hue: look[now.state[i]][1],
          label: `${h.name}: ${f.ears.includes(h.key) ? 'listens' : 'doesn’t listen'}`,
          run:
            h.kind === 'ear' || h.kind === 'law' ? () => set({ ears: flip(f.ears, h.key) }) : undefined,
        }))}
      />
      <Key
        items={[
          ['gone', 'good'],
          ['still there', 'bad'],
          ['will be gone', 'warm'],
          ['the law says keep it', 'cool'],
        ]}
      />
      <Picks
        label="For places that can’t delete a single page"
        items={[
          {
            key: 'keys',
            name: 'One key per customer',
            say: 'lock the address with it, and throw the key away',
          },
          {
            key: 'scan',
            name: 'Search all shared drives every week',
            say: 'for copies that nobody remembers',
          },
        ]}
        on={(['keys', 'scan'] as const).filter((k) => f[k])}
        flip={(k) => set({ [k]: !f[k] })}
      />
      <Pick
        label="Log files are deleted"
        options={[
          [0, 'never'],
          [90, 'after 90 days'],
          [14, 'after 14 days'],
        ]}
        value={f.dust}
        set={(dust) => set({ dust })}
      />
      <Slide
        label="Days since “forget me”"
        value={f.day}
        set={(day) => set({ day })}
        min={0}
        max={100}
      />
      <Row>
        <Reset run={() => change(start)} off={JSON.stringify(f) === JSON.stringify(start)} />
      </Row>
      <Stats
        items={[
          ['The address is still in', plural(now.left, 'place')],
          ['Places that listen', f.ears.length],
          ['Day', f.day],
        ]}
      />
      <Say>
        {now.law ? (
          <b>
            The invoice is gone, too. Tax law wants it kept for years. “Forget me” has limits, and
            somebody has to know them.
          </b>
        ) : !now.left ? (
          <b>
            Gone from ten places, and in the eleventh, only the invoices may keep it. Now you can answer
            with a clear conscience.
          </b>
        ) : f.ears.length < 6 ? (
          <>
            The shop has deleted it and says “done”. {now.left} places haven’t heard about it. Tap one,
            and it listens from now on.
          </>
        ) : !f.keys ? (
          <>
            All programs have deleted it. But the diary never tears out a page, and nobody edits last
            year’s backups.
          </>
        ) : (
          <>
            {plural(now.left, 'place')} left. Some things only need time. Others need somebody to look
            for them.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Put it together: the last forty roses
export function LastfortySim({ set: _ }: { set: Sims['lastforty'] }) {
  const start: m.Sale = { how: 'look', minutes: 1, line: false },
    [s, change] = useState(start),
    [at, go] = useState(0),
    now = m.sell(s),
    t = at * 60,
    [on, turn] = useClock(() => {
      go(at + 1)
      return at + 1 < 40
    }, 180),
    set = (x: Partial<m.Sale>) => (change({ ...s, ...x }), turn(false))
  const state = now.roses.map((spans) => {
    const hit = spans.findLast((p) => p.from <= t)
    if (!hit) return 'free' as const
    if (hit.to <= t) return hit.sold ? ('sold' as const) : ('free' as const)
    return 'held' as const
  })
  const count = (k: string) => state.filter((x) => x === k).length,
    extra = now.extra.filter((x) => x <= t).length
  return (
    <>
      <Goal now={{ sold: now.sold - now.double, double: now.double, angry: now.angry }} />
      <Pick
        label="When does a rose belong to somebody?"
        options={[
          ['look', 'when it’s paid for'],
          ['take', 'as soon as it’s in the basket'],
          ['hold', 'it’s held for a while'],
        ]}
        value={s.how}
        set={(how) => set({ how })}
      />
      {s.how === 'hold' && (
        <Slide
          label="Held for"
          value={s.minutes}
          set={(minutes) => set({ minutes })}
          min={1}
          max={15}
          show={s.minutes + ' min'}
        />
      )}
      {s.how !== 'look' && (
        <Row>
          <Toggle on={s.line} set={(line) => set({ line })}>
            Keep a waiting list
          </Toggle>
        </Row>
      )}
      <Units
        label="Forty roses"
        wide={30}
        items={[
          ...state.map((x, i) => ({
            key: i,
            say: x === 'sold' ? '✓' : x === 'held' ? '…' : '',
            hue: ({ sold: 'good', held: 'warm', free: 'dim' } as const)[x],
          })),
          ...range(Math.min(60, extra)).map((i) => ({ key: 100 + i, say: '!', hue: 'bad' as const })),
        ]}
      />
      <Key
        items={[
          ['sold', 'good'],
          ['held', 'warm'],
          ['sold, but not there', 'bad'],
        ]}
      />
      <Slide label="Minutes after nine" value={at} set={go} min={0} max={40} show={at + ' min'} />
      <Row>
        <Do main run={() => (at >= 40 && go(0), turn(!on))}>
          {on ? 'Pause' : 'Let the clock run'}
        </Do>
        <Reset
          run={() => (change(start), go(0), turn(false))}
          off={!at && JSON.stringify(s) === JSON.stringify(start)}
        />
      </Row>
      <Stats
        items={[
          [`After ${plural(at, 'minute')}`, `${count('sold')} sold, ${count('held')} held`],
          ['In the end, sold', now.sold - now.double + ' of 40'],
          ['Sold without a rose', now.double],
          ['Lost it while paying', now.angry],
        ]}
      />
      <Say>
        {now.double ? (
          <b>
            All of them saw “40 left” in the first minute, and {now.sold} paid. {now.double} people get a
            very unpleasant mail.
          </b>
        ) : s.how === 'take' ? (
          <b>
            {40 - now.sold} roses are in the baskets of people who’ll never come back. They’ll wilt
            there, and 260 others would have loved to have them.
          </b>
        ) : now.free ? (
          <>
            Roses do come back, but by then the others have closed the page. {now.free} stay on the
            shelf.
          </>
        ) : now.angry > 5 ? (
          <>
            All sold, but {now.angry} people were typing in their card number when the rose was taken
            away from them.
          </>
        ) : (
          <b>
            Forty roses, forty buyers, and nearly nobody was too slow. A hold with an end, and somebody
            who’s next.
          </b>
        )}
      </Say>
    </>
  )
}
