import { useState } from 'react'
import { Count, Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Crowd, flip, Grid, Head, Key, Log, Picks, Plot } from './Rig'
import { Field, Times } from './Frame'
import { clock, dollars, Stations, Units } from './Yard'
import type { Sims } from './model'
import * as m from './helpers'

const many = (n: number) => n.toLocaleString('en-US')
// ——— One helper per photo
export function PerphotoSim({ set: _ }: { set: Sims['perphoto'] }) {
  const [same, mix] = useState(true),
    [s, put] = useState(m.studio),
    wild = s.busy > 300
  const bucket = (name: string, n: number) => (
    <section>
      <h4>{name}</h4>
      <p aria-hidden>
        {range(Math.min(n, 48)).map((i) => (
          <i key={i} />
        ))}
        {n > 48 && <b>…</b>}
      </p>
      <b>{plural(n, 'file').replace(String(n), many(n))}</b>
    </section>
  )
  return (
    <>
      <Goal now={{ out: s.out, runs: s.runs, busy: s.busy, in: s.in }} />
      <Pick
        label="The previews go into"
        options={[
          ['same', 'the same bucket'],
          ['other', 'a second bucket'],
        ]}
        value={same ? 'same' : 'other'}
        set={(v) => {
          mix(v === 'same')
          put(m.studio())
        }}
      />
      <div
        className="hp-buckets"
        role="group"
        aria-label={`${s.in} files in the first bucket, ${s.out} in the second`}
      >
        {bucket('Photos', s.in)}
        {!same && bucket('Previews', s.out)}
      </div>
      <Units
        label="Helpers at work"
        wide={52}
        empty="Nobody’s here. That costs nothing."
        items={range(Math.min(s.busy, 24)).map((i) => ({
          key: i,
          say: 'ƒ',
          sub: 'awake',
          hue: wild ? 'bad' : 'warm',
        }))}
      />
      <Row>
        <Do run={() => put(m.drop(s, 1))} off={wild}>
          Drop a photo in
        </Do>
        <Do run={() => put(m.drop(s, 12))} off={wild}>
          Drop in 12
        </Do>
        <Do main run={() => put(m.work(s, same))} off={!s.busy || s.busy > 5000}>
          Let them work
        </Do>
        <Reset run={() => put(m.studio())} off={!s.in} />
      </Row>
      <Stats
        items={[
          ['Awake now', many(s.busy)],
          ['Runs so far', many(s.runs)],
          ['Most at the same time', many(s.helpers)],
        ]}
      />
      <Say>
        {wild ? (
          <b>
            Each preview is a new file, and each new file wakes a helper. {many(s.busy)} are awake, and
            the next round has three times as many.
          </b>
        ) : same && s.round ? (
          <b>Wait. Why are {many(s.busy)} helpers awake now, although nobody has dropped anything in?</b>
        ) : s.round && !s.busy ? (
          <b>
            {plural(s.runs, 'photo')}, {plural(s.runs, 'run')}, and now everybody’s gone again.
          </b>
        ) : s.busy ? (
          <b>
            {plural(s.busy, 'photo')}, {plural(s.busy, 'helper')}. Nobody had to start a machine for it.
          </b>
        ) : (
          'A new file wakes a helper. The helper makes three previews and disappears.'
        )}
      </Say>
    </>
  )
}

// ——— Paid by the blink
export function MemdialSim({ set: _ }: { set: Sims['memdial'] }) {
  const [job, take] = useState<m.Job>('image'),
    [at, turn] = useState(0),
    memory = m.steps[at],
    now = m.blink(job, memory),
    all = m.steps.map((x) => m.blink(job, x)),
    slow = Math.max(...all.map((x) => x.ms)),
    dear = Math.max(...all.map((x) => x.cost))
  return (
    <>
      <Goal now={{ image: +(job === 'image'), ms: now.ms, cost: now.cost, fits: +now.fits }} />
      <Pick
        label="What’s to be done?"
        options={(Object.keys(m.jobs) as m.Job[]).map((k) => [k, m.jobs[k].name] as const)}
        value={job}
        set={take}
      />
      <Slide
        label="Memory"
        value={at}
        set={turn}
        max={m.steps.length - 1}
        show={memory.toLocaleString('en-US') + ' MB'}
      />
      <Plot
        label="How long it takes, by memory"
        rows={[{ name: 'Time', at: all.map((x) => x.ms / 1000), hue: 'cool' }]}
        top={slow / 1000}
        now={at / (m.steps.length - 1)}
        unit="seconds"
        from="128 MB"
        to="4 GB"
        h={120}
      />
      <Plot
        label="What a million runs cost, by memory"
        rows={[{ name: 'Cost', at: all.map((x) => x.cost), hue: 'warm' }]}
        top={dear * 1.1}
        now={at / (m.steps.length - 1)}
        unit="$ for a million"
        from="128 MB"
        to="4 GB"
        h={120}
      />
      <Stats
        items={[
          ['One run', now.fits ? many(now.ms) + ' ms' : 'fails'],
          ['A million runs', dollars(Math.round(now.cost * 10) / 10)],
          ['Share of a core', Math.round(now.core * 100) + '%'],
        ]}
      />
      <Say>
        {!now.fits ? (
          <b>That’s not enough memory for this job. It needs {m.jobs[job].need} MB just to begin.</b>
        ) : memory > m.full ? (
          <b>From here on, it only gets more expensive. The program can’t use more than one core.</b>
        ) : job === 'mail' ? (
          <b>Most of the time, it’s waiting for an answer. A faster core doesn’t help with waiting.</b>
        ) : now.core < 0.5 ? (
          <b>
            Little memory also means a small share of a core. So it takes longer, and longer costs money,
            too.
          </b>
        ) : (
          <b>Twice the memory, half the time, nearly the same bill. That’s the good range.</b>
        )}
      </Say>
    </>
  )
}

// ——— Too many helpers
export function HelperfloodSim({ set: _ }: { set: Sims['helperflood'] }) {
  const [f, change] = useState<m.Flood>({ burst: 3000, most: 1000, queue: false, share: false }),
    now = m.flood(f),
    set = (x: Partial<m.Flood>) => change({ ...f, ...x })
  return (
    <>
      <Goal
        now={{
          burst: f.burst,
          failed: now.failed,
          again: now.again,
          secs: now.secs,
          peak: now.peak,
        }}
      />
      <Slide
        label="Orders at 8 pm"
        value={f.burst}
        set={(burst) => set({ burst })}
        min={100}
        max={5000}
        step={100}
      />
      <Slide
        label="Helpers at most"
        value={f.most}
        set={(most) => set({ most })}
        min={20}
        max={1000}
        step={20}
      />
      <Toggle on={f.queue} set={(queue) => set({ queue })}>
        Let the orders wait in a queue
      </Toggle>
      <Toggle on={f.share} set={(share) => set({ share })}>
        Ten helpers share one connection
      </Toggle>
      <Bars
        label="At the busiest moment"
        rows={[
          {
            name: 'Connections wanted',
            part: now.peak / 1000,
            limit: m.lanes / 1000,
            say: many(now.peak),
            hue: now.peak > m.lanes ? 'bad' : 'good',
          },
        ]}
      />
      <Crowd
        label={`${now.failed} of ${f.burst} orders are lost.`}
        wide={25}
        groups={[
          ['good', (100 * now.done) / f.burst, 'Taken'],
          ['bad', 100 - Math.round((100 * now.done) / f.burst), 'Turned away'],
        ]}
      />
      {f.queue && (
        <Plot
          label="Orders in the queue, second by second"
          rows={[
            {
              name: 'Waiting',
              at: [f.burst, ...now.rows.map((r) => r.wait)],
              hue: 'violet',
              fill: true,
            },
          ]}
          unit="waiting"
          from="0"
          to={now.secs + ' s'}
          h={110}
        />
      )}
      <Stats
        items={[
          ['Turned away', many(now.failed)],
          ['Tried in vain', many(now.again)],
          ['Finished after', now.secs + ' s'],
        ]}
      />
      <Say>
        {now.failed ? (
          <b>
            {many(now.peak)} helpers ring the database at once, and it has {m.lanes} lines. The rest hear
            a busy tone.
          </b>
        ) : now.again ? (
          <b>
            Nothing gets lost anymore. But most helpers are running in vain, and that costs money as
            well.
          </b>
        ) : f.share ? (
          <b>
            The connections are kept open and passed around. Now many more can work at the same time.
          </b>
        ) : (
          <b>Exactly as many helpers as the database can bear. The others wait, and nobody notices.</b>
        )}
      </Say>
    </>
  )
}

// ——— Out of sight for a moment
export function VisibleSim({ set: _ }: { set: Sims['visible'] }) {
  const [work, take] = useState(45),
    [hide, cover] = useState(30),
    [crash, kill] = useState(false),
    [once, look] = useState(false),
    now = m.hidden(work, hide, crash, once)
  return (
    <>
      <Goal now={{ crash: +crash, printed: now.printed, secs: now.secs, work }} />
      <Slide
        label="Printing takes"
        value={work}
        set={take}
        min={10}
        max={120}
        step={5}
        show={work + ' s'}
      />
      <Slide
        label="The letter is hidden for"
        value={hide}
        set={cover}
        min={10}
        max={300}
        step={10}
        show={hide + ' s'}
      />
      <Toggle on={crash} set={kill}>
        The first helper crashes after 10 seconds
      </Toggle>
      <Toggle on={once} set={look}>
        Before printing, look at the list of printed orders
      </Toggle>
      <Times
        label="Who has the letter, and when"
        end={Math.max(120, now.secs, hide)}
        unit="s"
        rows={[
          ...now.tries.map((t, i) => ({
            name: 'Helper ' + t.who,
            spans: [
              {
                from: t.from,
                to: t.to,
                look:
                  t.end === 'done'
                    ? ('good' as const)
                    : t.end === 'crash'
                      ? ('bad' as const)
                      : ('warm' as const),
                say: String(i + 1),
              },
            ],
          })),
          {
            name: 'Letter hidden',
            spans: now.tries.map((t) => ({
              from: t.from,
              to: t.end === 'done' ? t.to : t.from + hide,
              look: 'violet' as const,
            })),
          },
        ]}
      />
      <Key
        items={[
          ['In time', 'good'],
          ['Too late', 'warm'],
          ['Crashed', 'bad'],
          ['Nobody else sees it', 'violet'],
        ]}
      />
      <Stats
        items={[
          ['Books printed', now.printed],
          ['Finished after', clock(now.secs / 60)],
        ]}
      />
      <Say>
        {now.printed > 1 ? (
          <b>
            The letter turned up again before the first helper was done. Eva gets {now.printed} books and
            pays for one.
          </b>
        ) : crash && now.secs > 180 ? (
          <b>
            Nobody noticed the crash. The letter stayed hidden for {clock(hide / 60)}, and Eva is
            waiting.
          </b>
        ) : crash ? (
          <b>
            The first one crashed without a word. The letter came back by itself, and the next one took
            it.
          </b>
        ) : now.tries.length > 1 ? (
          <b>Three helpers worked on it. The list has made sure that only one book was printed.</b>
        ) : (
          <b>Done in time, letter confirmed and gone. Now let the helper crash.</b>
        )}
      </Say>
    </>
  )
}

// ——— The letter nobody can read
export function BadlettersSim({ set: _ }: { set: Sims['badletters'] }) {
  const [p, change] = useState<m.Post>({ batch: 10, tries: 3, box: false, split: false }),
    now = m.post(p),
    set = (x: Partial<m.Post>) => change({ ...p, ...x })
  return (
    <>
      <Goal
        now={{
          done: now.done,
          innocent: now.innocent,
          stuck: now.stuck,
          twice: now.twice,
          rounds: now.rounds,
        }}
      />
      <Pick
        label="A helper takes"
        options={[
          [1, 'one letter'],
          [5, '5 at once'],
          [10, '10 at once'],
        ]}
        value={p.batch}
        set={(batch) => set({ batch })}
      />
      <Toggle on={p.box} set={(box) => set({ box })}>
        After some tries, put it in a box to the side
      </Toggle>
      {p.box && (
        <Count label="Tries before that" value={p.tries} set={(tries) => set({ tries })} max={6} />
      )}
      <Toggle on={p.split} set={(split) => set({ split })}>
        Say exactly which letters of the bundle went wrong
      </Toggle>
      <Units
        label="Thirty letters, and what became of them"
        wide={42}
        items={now.state.map((s, i) => ({
          key: i,
          say: m.bad.includes(i) ? '☠' : i + 1,
          hue: s === 'done' ? 'good' : s === 'aside' ? (m.bad.includes(i) ? 'violet' : 'bad') : 'warm',
        }))}
      />
      <Key
        items={[
          ['Done', 'good'],
          ['Again and again', 'warm'],
          ['Unreadable, set aside', 'violet'],
          ['Set aside by mistake', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['Done', `${now.done} of ${m.letters - m.bad.length}`],
          ['Rounds', now.stuck ? 'no end' : now.rounds],
          ['Read in vain', now.twice],
        ]}
      />
      <Say>
        {now.stuck ? (
          <b>
            Letter 7 can’t be read. The bundle goes back and comes again, and {now.stuck - 2} healthy
            letters behind it don’t get their turn.
          </b>
        ) : now.innocent ? (
          <b>
            The line is moving. But {now.innocent} healthy letters ended up in the box, because they
            shared a bundle.
          </b>
        ) : p.batch === 1 ? (
          <b>Clean, but slow. Every letter needs a trip of its own.</b>
        ) : p.tries === 1 ? (
          <b>One try only. A short hiccup would also send healthy letters into the box.</b>
        ) : (
          <b>28 done, two in the box. Somebody can look at those tomorrow, with coffee.</b>
        )}
      </Say>
    </>
  )
}

// ——— Tell everyone once
export function EventbusSim({ set: _ }: { set: Sims['eventbus'] }) {
  const [rules, write] = useState<string[]>(['kind=order.*', 'kind=order.paid', 'total>200']),
    now = m.bus(rules)
  return (
    <>
      <Goal now={{ right: now.right }} />
      <Head>What the shop calls out</Head>
      <Grid
        label="Five events of this evening"
        head={['', 'kind', 'country', 'total']}
        rows={m.happenings.map((e, i) => ({
          key: String(i),
          cells: [i + 1, e.kind, e.country, e.total],
        }))}
      />
      <Head>Who listens, and to what</Head>
      {now.rows.map((r, i) => (
        <div key={r.name} className="hp-ear">
          <Field
            label={`${r.name}: ${r.say}`}
            value={rules[i]}
            set={(v) => write(rules.map((x, j) => (j === i ? v : x)))}
          />
          <p>
            {m.happenings.map((_e, k) => {
              const got = r.got.includes(k),
                want = (r.wants as readonly number[]).includes(k)
              return (
                <b key={k} className={got && want ? 'good' : got ? 'bad' : want ? 'miss' : ''}>
                  {k + 1}
                </b>
              )
            })}
          </p>
        </div>
      ))}
      <Key
        items={[
          ['Heard, and right', 'good'],
          ['Heard for nothing', 'bad'],
          ['Missed', 'dim', true],
        ]}
      />
      <Stats items={[['Listeners that are right', `${now.right} of 3`]]} />
      <Say>
        {now.right === 3 ? (
          <b>
            The shop doesn’t know any of the three. A fourth one can come tomorrow, and nobody has to
            change the shop.
          </b>
        ) : (
          'Rules such as kind=order.paid, country!=at or total>200. Join them with “and”.'
        )}
      </Say>
    </>
  )
}

// ——— A recipe with steps
export function StepflowSim({ set: _ }: { set: Sims['stepflow'] }) {
  const [trouble, make] = useState<m.Trouble>('none'),
    [tries, again] = useState(1),
    [undo, plan] = useState<readonly number[]>([]),
    [notes, keep] = useState(false),
    // Which days have ended well with exactly these settings?
    all = (['hiccup', 'jam', 'crash'] as const).filter((t) => {
      const r = m.flow(t, tries, undo, notes)
      return r.clean && (t === 'jam' || r.book)
    }),
    now = m.flow(trouble, tries, undo, notes)
  return (
    <>
      <Goal now={{ well: all.length }} />
      <Pick
        label="What goes wrong?"
        options={[
          ['none', 'nothing'],
          ['hiccup', 'the bank stutters twice'],
          ['jam', 'the printer is broken'],
          ['crash', 'the workflow’s machine dies'],
        ]}
        value={trouble}
        set={make}
      />
      <Stations
        label="The four steps of an order"
        list={m.trip.map((t, i) => ({
          name: t.name,
          say: { open: 'not reached', done: 'done', undone: 'undone', left: 'left behind' }[
            now.state[i]
          ],
          hue: ({ open: 'dim', done: 'good', undone: 'violet', left: 'bad' } as const)[now.state[i]],
        }))}
      />
      <Count label="Tries for each step" value={tries} set={again} max={4} />
      <Picks
        label="If a later step fails for good"
        items={m.trip.flatMap((t, i) =>
          t.undo && i < 3 ? [{ key: String(i), name: t.undo, say: 'undoes “' + t.name + '”' }] : [],
        )}
        on={undo.map(String)}
        flip={(k) => plan(flip(undo, +k))}
      />
      <Toggle on={notes} set={keep}>
        Write down each finished step
      </Toggle>
      <Log
        label="What happened"
        items={now.log.map((l) => ({ say: l.say, hue: l.ok ? 'good' : 'bad' }))}
      />
      <Stats
        items={[
          ['Eva has paid', now.charged === 1 ? 'once' : now.charged ? 'twice' : 'nothing'],
          ['Eva’s book', now.book ? 'is coming' : 'isn’t coming'],
          ['Bad days that end well', `${all.length} of 3`],
        ]}
      />
      <Say>
        {now.charged > 1 ? (
          <b>The new machine didn’t know that the money had been taken. So it took it again.</b>
        ) : !now.book && now.charged ? (
          <b>No book, and the money’s gone. That’s the worst of all endings.</b>
        ) : !now.clean ? (
          <b>The money’s back, but something is left behind that nobody will tidy up.</b>
        ) : !now.book ? (
          <b>No book today, and nothing left behind. Eva can order again tomorrow.</b>
        ) : (
          <b>Paid once, and the book is coming.</b>
        )}
      </Say>
    </>
  )
}

// ——— From phone to bookshelf
export function BooklineSim({ set: _ }: { set: Sims['bookline'] }) {
  const [l, build] = useState<m.Line>({ first: 0, crew: 0, trash: 0, print: 0 }),
    [at, wait] = useState(0),
    now = m.evening(l),
    part = (n: number) => (100 * n) / m.orders
  return (
    <>
      <Goal
        now={{
          lost: now.lost,
          twice: now.twice,
          stuck: now.stuck,
          minutes: now.minutes,
          links: now.links,
        }}
      />
      <Head>Press a station to build it another way</Head>
      <Stations
        label="The way of an order"
        list={m.line.map((s) => ({
          name: s.name,
          say: s.opts[l[s.key]],
          hue: l[s.key] ? 'good' : 'cool',
          run: () => build({ ...l, [s.key]: 1 - l[s.key] }),
        }))}
      />
      <Slide label="Sunday, 8 pm, and" value={at} set={wait} max={12} show={plural(at, 'minute')} />
      <Units
        label="Orders in the queue at this moment, twenty in each box"
        wide={44}
        empty="No order is waiting."
        items={range(Math.ceil((now.waiting[at] ?? 0) / 20)).map((i) => ({
          key: i,
          say: '✉',
          sub: '× 20',
          hue: 'violet',
        }))}
      />
      <Crowd
        label="What became of 400 orders, four in each square"
        groups={[
          ['good', part(now.good - now.twice), 'One book'],
          ['warm', part(now.twice), 'Two books'],
          ['bad', part(now.lost), 'Lost'],
          [
            'violet',
            Math.max(
              0,
              100 -
                Math.round(part(now.good - now.twice)) -
                Math.round(part(now.twice)) -
                Math.round(part(now.lost)),
            ),
            'Unreadable',
          ],
        ]}
      />
      <Stats
        items={[
          ['Lost', now.lost],
          ['Printed twice', now.twice],
          ['Going round in circles', now.stuck],
          ['All done after', now.minutes + ' min'],
        ]}
      />
      <Say>
        {now.lost ? (
          <b>400 orders in one minute, and the database takes 100. Nobody has kept the others.</b>
        ) : now.stuck ? (
          <b>
            Three letters can’t be read. They come back all evening and keep half of the helpers busy.
          </b>
        ) : now.twice ? (
          <b>A queue delivers a letter twice now and then. Somebody has to notice.</b>
        ) : now.links > 100 ? (
          <b>That works. Still, 1,000 helpers would knock at a database that takes 100.</b>
        ) : (
          <b>{now.good} books, each exactly once. Three letters are waiting for a person.</b>
        )}
      </Say>
    </>
  )
}
