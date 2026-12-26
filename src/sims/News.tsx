import { useState } from 'react'
import { Plug, Unplug } from 'lucide-react'
import {
  Do,
  Goal,
  Pick,
  plural,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { flip, Key, Log, Picks, type Hue } from './Rig'
import { Units } from './Yard'
import { Cards, Garden } from './Garden'
import type { Sims } from './model'
import * as m from './news'
import './native.css'

// ——— Somebody ordered roses
export function WhohearsSim({ set: _ }: { set: Sims['whohears'] }) {
  const [listen, put] = useState<m.JobKey[]>([]),
    [down, fall] = useState(false),
    now = m.hears(listen, down)
  return (
    <>
      <Goal now={{ ms: now.ms, lost: now.lost, wrong: now.wrong, down: +down }} />
      <Garden
        label="The shop and six programs. A solid line is a question, a dashed one is news"
        h={312}
        spots={[
          { key: 'shop', name: 'Shop', x: 60, y: 156, hue: 'warm', w: 78 },
          ...m.jobs.map((j) => ({
            key: j.key,
            name: j.name,
            x: j.x - 10,
            y: j.y,
            w: 88,
            hue: (down && j.key === 'points' ? 'bad' : listen.includes(j.key) ? 'good' : 'cool') as Hue,
            sub: down && j.key === 'points' ? 'down' : listen.includes(j.key) ? 'listens' : j.ms + ' ms',
            label: `${j.name}: ${listen.includes(j.key) ? 'listens to the news' : 'gets asked'}`,
            run: () => put(flip(listen, j.key)),
          })),
        ]}
        vines={m.jobs.map((j) => ({
          from: 'shop',
          to: j.key,
          hue: listen.includes(j.key) ? ('good' as const) : ('cool' as const),
          dash: listen.includes(j.key),
          cut: down && j.key === 'points' && !listen.includes(j.key),
        }))}
      />
      <Row>
        <Toggle on={down} set={fall}>
          Points is down today
        </Toggle>
        <Reset run={() => (put([]), fall(false))} off={!listen.length && !down} />
      </Row>
      <Stats
        items={[
          ['The customer waits', now.ms.toLocaleString('en-US') + ' ms'],
          ['Orders that fail', now.lost + '%'],
          ['A new listener changes', listen.length ? 'nothing' : 'the shop'],
        ]}
      />
      <Say>
        {now.lost ? (
          <b>
            The points don’t answer, so nobody can order flowers. The shop asked for something that it
            could have simply told.
          </b>
        ) : now.wrong ? (
          <>
            “Thank you!” says the shop, and nobody has checked the{' '}
            {listen.includes('pay') ? 'card' : 'roses'} yet. Some things you have to know before you go
            on.
          </>
        ) : now.late ? (
          <b>
            Points is down, and nobody in the shop notices. It’ll read the news later. The customer only
            waits for what really decides.
          </b>
        ) : now.ms <= 320 ? (
          <>Two questions, four listeners. Now see what happens if one of them has a bad day.</>
        ) : (
          <>
            The shop asks {plural(now.asked.length, 'program')}, one after the other. Tap one to change
            that.
          </>
        )}
      </Say>
    </>
  )
}

// ——— What goes into the envelope?
export function InenvelopeSim({ set: _ }: { set: Sims['inenvelope'] }) {
  const [inside, put] = useState<m.Fact[]>(['number']),
    now = m.envelope(inside)
  return (
    <>
      <Goal now={{ asks: now.asks, loose: now.loose, bytes: now.bytes, lost: +now.lost }} />
      <div className="nw-pack">
        <Picks
          label="Put into the envelope"
          items={m.facts.map((f) => ({ key: f.key, name: f.name, say: f.say }))}
          on={inside}
          flip={(k) => put(flip(inside, k))}
        />
        <div
          className="nw-letter"
          role="img"
          aria-label={`An envelope with ${plural(inside.length, 'fact')}`}
        >
          <b>bouquet.ordered</b>
          {m.facts
            .filter((f) => inside.includes(f.key))
            .map((f) => (
              <span key={f.key} className={f.secret ? 'secret' : ''}>
                {f.say}
              </span>
            ))}
        </div>
      </div>
      <Cards
        label="Four programs that open the envelope"
        wide={132}
        list={now.list.map((l) => ({
          key: l.key,
          name: l.name,
          hue:
            now.lost && l.lacks.length
              ? 'bad'
              : l.lacks.length
                ? 'warm'
                : l.spare.length
                  ? 'violet'
                  : 'good',
          children: (
            <p>
              {now.lost && l.lacks.length
                ? 'lost: which order is it?'
                : l.lacks.length
                  ? 'has to call the shop again'
                  : 'can start right away'}
              {!!l.spare.length && (
                <>, and now knows the {l.spare.map((f) => f.name.toLowerCase()).join(' and the ')}</>
              )}
            </p>
          ),
        }))}
      />
      <Stats
        items={[
          ['Call the shop again', now.asks + ' of 4'],
          ['Private facts in the wrong hands', now.loose],
          ['Size', now.bytes > 1e5 ? (now.bytes / 1e6).toFixed(1) + ' MB' : now.bytes + ' bytes'],
        ]}
      />
      <Say>
        {now.lost ? (
          <>Without a number, nobody can ask for the rest. That’s the one thing that’s always inside.</>
        ) : now.bytes > 1e5 ? (
          <>
            A photo in every envelope? Most of these letters are read by people who only need the total.
          </>
        ) : now.loose ? (
          <b>
            Everyone who opens the envelope sees everything, and keeps it in some log. An address is
            safer behind a question.
          </b>
        ) : now.asks <= 2 && now.bytes <= 300 ? (
          <b>
            Enough for most, and nothing private. Florists and Courier ask for the rest, and the shop
            knows who asked.
          </b>
        ) : now.asks >= 3 ? (
          <>A thin envelope. Each new order brings {now.asks} calls back to the shop within a second.</>
        ) : (
          <>Getting there. Who still has to call?</>
        )}
      </Say>
    </>
  )
}

// ——— A diary you can read twice
const readers: { key: m.Reader; name: string; hue: Hue }[] = [
  { key: 'mail', name: 'Mail', hue: 'violet' },
  { key: 'stock', name: 'Stock', hue: 'cool' },
  { key: 'count', name: 'Statistics', hue: 'warm' },
]
export function BookmarksSim({ set: _ }: { set: Sims['bookmarks'] }) {
  const [d, put] = useState(m.freshDiary),
    twice = d.mails.length - new Set(d.mails).size,
    end = d.at.count === m.pages.length,
    right = d.counted === m.truth && end
  return (
    <>
      <Goal now={{ right: +right, twice, stock: d.taken }} />
      <div
        className="nw-diary"
        role="img"
        aria-label="Ten pages, each with one order, and three bookmarks"
      >
        {m.pages.map((p) => (
          <span key={p.no}>
            <small>{p.no}</small>
            <b>{p.stems}</b>
            <i>
              {readers.map((r) => (
                <u key={r.key} className={d.at[r.key] === p.no ? r.hue : ''} />
              ))}
            </i>
          </span>
        ))}
      </div>
      <Key items={readers.map((r) => [`${r.name} has read up to here`, r.hue] as const)} />
      <div className="nw-readers">
        {readers.map((r) => (
          <section key={r.key} aria-label={r.name}>
            <h4>{r.name}</h4>
            <b>
              {r.key === 'mail'
                ? `${d.mails.length} mails sent`
                : r.key === 'stock'
                  ? `${d.taken} roses taken out`
                  : `${d.counted} roses sold`}
            </b>
            <Row>
              <Do run={() => put({ ...d, at: { ...d.at, [r.key]: 0 } })} off={!d.at[r.key]}>
                Back to page 1
              </Do>
              <Do run={() => put(m.readOn(d, r.key))} off={d.at[r.key] === 10}>
                Read a page
              </Do>
              <Do run={() => put(m.readAll(d, r.key))} off={d.at[r.key] === 10}>
                Read to the end
              </Do>
              {r.key === 'count' && (
                <>
                  <Do run={() => put({ ...d, fixed: true })} off={d.fixed}>
                    Repair the counting
                  </Do>
                  <Do run={() => put({ ...d, counted: 0 })} off={!d.counted}>
                    Set the sum to zero
                  </Do>
                </>
              )}
            </Row>
          </section>
        ))}
      </div>
      <Row>
        <Reset run={() => put(m.freshDiary)} off={d === m.freshDiary} />
      </Row>
      <Say>
        {twice ? (
          <b>
            {plural(twice, 'customer')} just got the same mail again. A mail can’t be unsent, so this
            bookmark had better stay where it is.
          </b>
        ) : d.taken > m.truth ? (
          <>Stock has taken out the same roses twice. Before you reread, the old result has to go.</>
        ) : right ? (
          <b>
            {m.truth} roses, and nobody else noticed a thing. The mistake lived for weeks, and it’s gone
            in a second, because the pages were still there.
          </b>
        ) : d.counted > m.truth ? (
          <>Too many. The old sum was still there when you started again.</>
        ) : d.fixed ? (
          <>The counting is right from now on. But what about the ten pages it has already read?</>
        ) : (
          <>
            Ten orders, and Statistics says {d.counted} roses. It counts every bouquet as a single one.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Lanes for what belongs together
const inks = [
  '#ffcf4a',
  '#9fc3ff',
  '#7fe5b4',
  '#ffa593',
  '#cbb5ff',
  '#8fe3ee',
  '#f7b6dc',
  '#d3dc6b',
  '#e8c39e',
  '#c4ccd8',
]
export function KeylanesSim({ set: _ }: { set: Sims['keylanes'] }) {
  const start: m.Lanes = { by: 'any', lanes: 4, slow: false },
    [l, change] = useState(start),
    now = m.sorted(l),
    set = (x: Partial<m.Lanes>) => change({ ...l, ...x }),
    end = Math.max(30, now.end),
    x = (t: number) => 34 + (t / end) * 362,
    step = l.lanes > 5 ? 26 : 34
  return (
    <>
      <Goal now={{ mixed: now.mixed, wait: now.wait, lanes: l.lanes }} />
      <Pick
        label="Which lane does a letter go to?"
        options={[
          ['any', 'the next one'],
          ['order', 'one per order number'],
          ['city', 'one per city'],
          ['one', 'all into the first'],
        ]}
        value={l.by}
        set={(by) => set({ by })}
      />
      <Slide label="Lanes" value={l.lanes} set={(lanes) => set({ lanes })} min={1} max={8} />
      <Row>
        <Toggle on={l.slow} set={(slow) => set({ slow })}>
          One letter takes nine times as long
        </Toggle>
      </Row>
      <figure className="nw-lanes">
        <svg
          viewBox={`0 0 400 ${l.lanes * step + 6}`}
          role="img"
          aria-label={`Forty letters about ten orders in ${plural(l.lanes, 'lane')}`}
        >
          {now.busy.map((_n, i) => (
            <g key={i}>
              <text x="4" y={i * step + step / 2 + 6}>
                {i + 1}
              </text>
              <path d={`M30 ${(i + 1) * step + 1}H398`} />
            </g>
          ))}
          {now.letters.map((e, i) => (
            <g key={i} className={e.late ? 'late' : ''}>
              <rect
                x={x(e.from)}
                y={e.lane * step + 4}
                width={Math.max(4, x(e.to) - x(e.from) - 1)}
                height={step - 7}
                rx="3"
                fill={inks[e.order]}
              />
              {e.late && (
                <circle cx={(x(e.from) + x(e.to)) / 2} cy={e.lane * step + 4 + (step - 7) / 2} r="3" />
              )}
            </g>
          ))}
        </svg>
      </figure>
      <p className="nw-hint">Each color is one order. A dot marks a letter that was read too early.</p>
      <Stats
        items={[
          ['Read in the wrong order', now.mixed],
          ['The longest wait', now.wait.toFixed(0) + ' s'],
          ['Letters per lane', now.busy.join(' · ')],
        ]}
      />
      <Say>
        {now.mixed ? (
          <b>
            {now.mixed} letters were read before an earlier one about the same bouquet was done. “Sent”
            before “bound” makes no sense to anybody.
          </b>
        ) : l.by === 'city' ? (
          <>
            All in order. But most customers live in Vienna, so one lane is full and the others are
            bored.
          </>
        ) : l.by === 'one' || l.lanes === 1 ? (
          <>One lane is always in order, and always the slowest way.</>
        ) : l.slow ? (
          <>
            The long one holds up only its own lane. The orders behind it have bad luck, everybody else
            doesn’t notice.
          </>
        ) : (
          <b>
            Everything about one bouquet stays in one lane. Between two bouquets, the order doesn’t
            matter to anyone.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— With or without a conductor
const seats: Record<string, [number, number]> = {
  Stock: [70, 40],
  Money: [200, 26],
  Florists: [330, 40],
  Courier: [330, 176],
  Mail: [200, 190],
}
export function ConductorSim({ set: _ }: { set: Sims['conductor'] }) {
  const [lead, take] = useState(false),
    [fails, choose] = useState(3),
    [ears, open] = useState<m.Act[]>([]),
    [at, go] = useState(0),
    now = m.show({ lead, fails, ears, at }),
    [on, turn] = useClock(() => {
      go(at + 1)
      return at + 1 < now.need
    }, 700),
    fresh = (f: () => void) => {
      f()
      go(0)
      turn(false)
    },
    last = now.log.at(-1)
  const hue = { open: 'plain', done: 'good', failed: 'bad', undone: 'dim', left: 'warm' } as const
  const from = last && (last.from === 'Conductor' ? 'lead' : last.from),
    to = last && (last.to === 'Conductor' ? 'lead' : last.to)
  return (
    <>
      <Goal now={{ left: now.left, failed: now.failed, links: now.links }} />
      <Pick
        label="Who knows what comes next?"
        options={[
          ['dance', 'everybody listens to the one before'],
          ['lead', 'a conductor'],
        ]}
        value={lead ? 'lead' : 'dance'}
        set={(v) => fresh(() => take(v === 'lead'))}
      />
      <Pick
        label="What goes wrong?"
        options={[
          [9, 'nothing'],
          [2, 'no florist'],
          [3, 'no courier'],
        ]}
        value={fails}
        set={(v) => fresh(() => choose(v))}
      />
      {!lead && (
        <Picks
          label="Who listens for “it didn’t work”?"
          items={m.acts.slice(0, 3).map((a) => ({ key: a.key, name: a.name, say: a.undo }))}
          on={ears}
          flip={(k) => fresh(() => open(flip(ears, k)))}
        />
      )}
      <Garden
        label="Five programs and the message that’s on its way"
        h={218}
        spots={[
          ...m.acts.map((a, i) => ({
            key: a.name,
            name: a.name,
            x: seats[a.name][0],
            y: seats[a.name][1],
            w: 94,
            sub: { open: 'waits', done: 'done', failed: 'can’t', undone: 'undone', left: 'still done!' }[
              now.list[i]
            ],
            hue: hue[now.list[i]] === 'plain' ? undefined : (hue[now.list[i]] as Hue),
          })),
          ...(lead
            ? [
                {
                  key: 'lead',
                  name: 'Conductor',
                  x: 200,
                  y: 108,
                  w: 96,
                  hue: 'violet' as const,
                  sub: 'has the plan',
                },
              ]
            : [
                {
                  key: 'Shop',
                  name: 'Shop',
                  x: 70,
                  y: 176,
                  w: 94,
                  hue: 'cool' as const,
                  sub: 'starts it',
                },
              ]),
        ]}
        vines={
          last && from && to
            ? to === 'everyone'
              ? m.acts
                  .filter((a) => a.name !== last.from && a.key !== 'mail')
                  .map((a) => ({ from: last.from, to: a.name, dash: true, hue: 'bad' as const }))
              : [
                  {
                    from,
                    to,
                    hue: now.failed || now.list.includes('failed') ? 'bad' : 'cool',
                    thick: 3.4,
                  },
                ]
            : []
        }
      />
      <Transport
        on={on}
        turn={turn}
        step={() => go(at + 1)}
        reset={() => fresh(() => {})}
        done={now.over}
        fresh={!at}
        play="Play"
      />
      <Log
        label="What was said"
        items={now.log.slice(-5).map((l) => ({
          say: (
            <>
              <b>{l.from}</b> → {l.to}: {l.say}
            </>
          ),
          hue: l.say.startsWith('no') ? 'bad' : 'cool',
        }))}
      />
      <Say>
        {!now.over ? (
          <>Step through it. Watch who has to speak to whom.</>
        ) : now.left > 0 ? (
          <b>
            {plural(now.left, 'program')} never heard that it didn’t work. The money is gone, and there
            won’t be any flowers.
          </b>
        ) : now.failed && lead ? (
          <b>Five links, and one place that knows how far it got. It undid everything, back to front.</b>
        ) : now.failed ? (
          <>
            Nothing was left behind. It took {now.links} links, and no single program knows the whole
            story.
          </>
        ) : (
          <>That’s the easy day. Now let something go wrong.</>
        )}
      </Say>
    </>
  )
}

// ——— A recipe that survives a power cut
export function PowercutSim({ set: _ }: { set: Sims['powercut'] }) {
  const [k, put] = useState(() => m.freshKitchen()),
    step = Math.floor(k.at / 2),
    done = k.at >= 8,
    again = (x: Partial<Pick2>) => put(m.freshKitchen(x.notes ?? k.notes, x.stamp ?? k.stamp))
  return (
    <>
      <Goal now={{ charges: k.did[1], done: +done, risky: k.risky, cuts: k.cuts }} />
      <Row>
        <Toggle on={k.notes} set={(notes) => again({ notes })}>
          Write down each finished step
        </Toggle>
        <Toggle on={k.stamp} set={(stamp) => again({ stamp })}>
          Put a number on each request
        </Toggle>
      </Row>
      <ol className={'nw-recipe' + (k.on ? '' : ' dark-room')} aria-label="The recipe">
        {m.recipe.map((r, i) => (
          <li key={r.key} className={k.on && !done && i === step ? 'now' : ''}>
            <b>{r.name}</b>
            <span className={k.did[i] ? (k.did[i] > 1 ? 'bad' : 'good') : ''}>
              {k.did[i] ? (k.did[i] === 1 ? 'happened' : `happened ${k.did[i]} times`) : 'not yet'}
            </span>
            <span className={k.notes && k.wrote > i ? 'good' : ''}>
              {!k.notes ? 'no notebook' : k.wrote > i ? 'written down' : '…'}
            </span>
          </li>
        ))}
      </ol>
      <Row>
        <Do main run={() => put(m.cook(k))} off={done} label={k.on ? 'Go on' : 'Turn the power back on'}>
          {k.on ? (
            <>Go on</>
          ) : (
            <>
              <Plug /> Turn the power back on
            </>
          )}
        </Do>
        <Do run={() => put(m.cut(k))} off={done || !k.on}>
          <Unplug />
          Pull the plug
        </Do>
        <Reset run={() => again({})} off={!k.at && !k.cuts} />
      </Row>
      <Stats
        items={[
          ['Power cuts', k.cuts],
          ['The card was charged', k.did[1] + '×'],
          ['Mails sent', k.did[3]],
        ]}
      />
      <Say>
        {!k.on ? (
          <>
            Dark. The program has forgotten where it was.{' '}
            {k.notes ? 'The notebook hasn’t.' : 'It’ll start at the top.'}
          </>
        ) : k.did[1] > 1 ? (
          k.notes ? (
            <b>
              Charged twice, in spite of the notebook! The power went out after the charge and before the
              note. That gap can’t be closed on this side.
            </b>
          ) : (
            <b>
              Charged {k.did[1]} times. The program came back, and began with step one, like it always
              does.
            </b>
          )
        ) : done && k.risky ? (
          <b>
            The request went out twice, with the same number. The bank said “I’ve got that one already”,
            and the customer never noticed.
          </b>
        ) : done ? (
          k.cuts ? (
            <>
              Done, once, in spite of {plural(k.cuts, 'power cut')}. Try to cut it right after the
              charge.
            </>
          ) : (
            <>That was a quiet evening. Pull the plug somewhere in the middle.</>
          )
        ) : k.at === 3 ? (
          <>
            The card has been charged. The program hasn’t noted anything yet. This is the worst moment.
          </>
        ) : (
          <>Press “Go on” for each half of a step: first do it, then note it.</>
        )}
      </Say>
    </>
  )
}
type Pick2 = { notes: boolean; stamp: boolean }

// ——— Put it together: the bouquet that never came
const fates: Record<m.Fate, [string, Hue]> = {
  fine: ['arrived after all', 'good'],
  found: ['found within minutes', 'cool'],
  morning: ['found the next morning', 'warm'],
  silent: ['nobody knows', 'bad'],
}
export function LostletterSim({ set: _ }: { set: Sims['lostletter'] }) {
  const start: m.Desk = { tries: 1, after: 'drop', watch: false, outbox: false, compare: false },
    [d, change] = useState(start),
    now = m.stuck(d),
    set = (x: Partial<m.Desk>) => change({ ...d, ...x })
  return (
    <>
      <Goal now={{ silent: now.silent, late: now.late, behind: now.behind, calls: now.calls }} />
      <Pick
        label="If a letter can’t be read, try it"
        options={[
          [1, 'once'],
          [3, 'three times'],
          [99, 'forever'],
        ]}
        value={d.tries}
        set={(tries) => set({ tries })}
      />
      <Pick
        label="And after that"
        options={[
          ['drop', 'throw it away'],
          ['wait', 'wait until somebody comes'],
          ['box', 'put it into a side box'],
        ]}
        value={d.after}
        set={(after) => set({ after })}
      />
      <Picks
        label="What else?"
        items={[
          { key: 'watch', name: 'Ring a bell', say: 'as soon as something is stuck or in the box' },
          {
            key: 'outbox',
            name: 'Note the news together with the order',
            say: 'so that a crash can’t separate them',
          },
          {
            key: 'compare',
            name: 'Compare the lists each night',
            say: 'orders on one side, bouquets on the other',
          },
        ]}
        on={(['watch', 'outbox', 'compare'] as const).filter((k) => d[k])}
        flip={(k) => set({ [k]: !d[k] })}
      />
      {m.troubles.map((t) => (
        <div key={t.key} className="nw-trouble">
          <p>
            <b>{t.n}×</b> {t.name}
          </p>
          <Units
            label={t.name}
            wide={30}
            items={Array.from({ length: t.n }, (_, i) => ({
              key: i,
              say: '✉',
              hue: fates[now.fate[t.key]][1],
            }))}
          />
          <em className={fates[now.fate[t.key]][1]}>{fates[now.fate[t.key]][0]}</em>
        </div>
      ))}
      <Stats
        items={[
          ['Nobody knows about', now.silent],
          ['Found too late', now.late],
          ['Waiting behind a stuck letter', now.behind],
          ['Calls at night', now.calls],
        ]}
      />
      <Row>
        <Reset run={() => change(start)} off={JSON.stringify(d) === JSON.stringify(start)} />
      </Row>
      <Say>
        {now.behind ? (
          <b>
            One heart on a card, and {now.behind} orders wait behind it. A letter that can’t be read has
            to leave the lane.
          </b>
        ) : now.silent ? (
          <>
            1,982 orders went well, and every screen is green.{' '}
            {now.silent === 1 ? 'One person is' : now.silent + ' people are'} still waiting for flowers,
            and only they know it.
          </>
        ) : now.calls > 5 ? (
          <>
            Fifteen calls in one night, and twelve of them would have solved themselves. Try again first.
          </>
        ) : now.late > 1 ? (
          <>You know about all of them now. But a birthday was yesterday.</>
        ) : (
          <b>
            Most repair themselves, three ring a bell, and the last one is caught by the simplest tool
            there is: comparing two lists.
          </b>
        )}
      </Say>
    </>
  )
}
