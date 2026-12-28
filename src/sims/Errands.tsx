import { useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { flip, Key, Picks, Plot } from './Rig'
import { n0 } from './Plans.tsx'
import * as m from './errands'
import type { Sims } from './model'
import './night.css'

export function ManyrestartsSim({ set: _ }: { set: Sims['manyrestarts'] }) {
  const [every, stop] = useState(4),
    [save, keep] = useState(0),
    w = m.weeks({ every, save })
  return (
    <>
      <Goal now={{ every, done: w.done, saves: w.saves }} />
      <Slide
        label="The program is restarted"
        value={every}
        set={stop}
        min={2}
        max={14}
        show={`every ${every} days`}
      />
      <Slide
        label="Save the state after"
        value={save}
        set={keep}
        min={0}
        max={7}
        show={save ? plural(save, 'night') : 'never'}
      />
      <div className="nw-nights" role="img" aria-label={`${w.days.length} nights`}>
        {w.days.map((d, i) => (
          <i
            key={i}
            data-how={d.how}
            data-cut={((i + 1) % every === 0 && i < w.days.length - 1) || undefined}
          >
            {d.saved && <u />}
          </i>
        ))}
      </div>
      <Key
        items={[
          ['a new night', 'good'],
          ['one more time', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['Finished after', w.done > 900 ? 'never' : plural(w.done, 'night')],
          ['Nights done again', w.done > 900 ? '∞' : w.again],
          ['Saved', w.saves],
        ]}
      />
      <Say>
        {w.done > 900
          ? save
            ? 'The restart always comes before the first save. So it begins again and again, and never arrives.'
            : 'Each restart wipes everything out. In two months, not a single one of these observations is finished.'
          : w.again
            ? 'It arrives. But after each restart, a few nights have to be done once more.'
            : 'The program may die whenever it likes. The errand doesn’t even notice.'}
      </Say>
    </>
  )
}

export function StepdiarySim({ set: _ }: { set: Sims['stepdiary'] }) {
  const [d, go] = useState(m.morning),
    [diary, write] = useState(false),
    done = d.at === 5
  return (
    <>
      <Goal now={{ done: +done, crashes: d.crashes, booked: d.did[1], letters: d.did[2] }} />
      <Toggle
        on={diary}
        set={(on) => {
          write(on)
          go(m.morning())
        }}
      >
        Note the result of every step in a diary
      </Toggle>
      <ol className="nw-diary">
        {m.errand.map((name, i) => (
          <li key={name} data-how={!d.up ? 'off' : i < d.at ? 'done' : i === d.at ? 'next' : undefined}>
            <b>{name}</b>
            <span>{d.did[i] > 1 ? `happened ${d.did[i]} times!` : d.did[i] ? 'happened once' : ''}</span>
            <small>{diary && i < d.notes ? 'in the diary' : ''}</small>
          </li>
        ))}
      </ol>
      <Row>
        <Do main off={!d.up || done} run={() => go(m.onward(d, diary))}>
          Next step
        </Do>
        <Do off={!d.up || done} run={() => go(m.lights(d))}>
          The power goes out
        </Do>
        <Do off={d.up} run={() => go(m.awake(d, diary))}>
          Turn it on again
        </Do>
        <Reset run={() => go(m.morning())} />
      </Row>
      <Say>
        {!d.up
          ? 'Dark. The program has forgotten where it was.'
          : done
            ? d.did[1] > 1
              ? 'Finished, but a telescope was booked several times, and Elin got the same letter again.'
              : d.crashes
                ? 'Finished, and each thing happened only once. As if the power had never been gone.'
                : 'Finished. That was easy, because nothing went wrong. Now with a power cut.'
            : d.replayed
              ? 'The program ran from the top. For each step in the diary, it only read the result and did nothing.'
              : d.crashes && d.at === 0
                ? 'Without a diary, the program begins at the top. Really at the top.'
                : 'Do a few steps, and then let the power go out.'}
      </Say>
    </>
  )
}

const counts = [10_000, 100_000, 1_000_000, 10_000_000]
export function MillionalarmsSim({ set: _ }: { set: Sims['millionalarms'] }) {
  const [way, put] = useState<m.Bell>('all'),
    [c, many] = useState(2),
    [every, look] = useState(10),
    [spread, soften] = useState(0),
    a = m.bells({ way, count: counts[c], every, spread })
  return (
    <>
      <Goal now={{ count: counts[c], looked: a.looked, late: a.late, lost: a.lost, peak: a.peak }} />
      <Pick<m.Bell>
        label="Where are the alarms?"
        options={[
          ['all', 'in a table, in any order'],
          ['sorted', 'in a table, sorted by time'],
          ['memory', 'each in a sleeping program'],
        ]}
        value={way}
        set={put}
      />
      <Slide label="Alarms" value={c} set={many} min={0} max={3} show={n0(counts[c])} />
      <Slide
        label="Look every"
        value={every}
        set={look}
        min={1}
        max={60}
        show={plural(every, 'second')}
      />
      <Slide
        label="“At 22:00” may also be"
        value={spread}
        set={soften}
        min={0}
        max={15}
        step={5}
        show={spread ? `up to ${spread} min later` : '22:00 sharp'}
      />
      <div className="nw-bells" role="img" aria-label="The alarms, and which ones are looked at">
        {Array.from({ length: 48 }, (_, i) => {
          const t = way === 'sorted' ? i : (i * 29 + 7) % 48
          return (
            <i
              key={i}
              data-due={t < 2 || undefined}
              data-seen={way === 'all' || (way === 'sorted' && i < 3) || undefined}
            >
              {t < 2 ? 'now' : t < 12 ? `${t}h` : `${Math.ceil((t - 11) / 4)}d`}
            </i>
          )
        })}
      </div>
      <Stats
        items={[
          ['Rows read per second', n0(a.looked) === '0' && way === 'sorted' ? 'about 1' : n0(a.looked)],
          ['Late by at most', plural(a.late, 'second')],
          ['Busiest second', `${n0(a.peak)} alarms`],
          ['Lost at a restart', n0(a.lost)],
        ]}
      />
      <Say>
        {way === 'memory'
          ? 'Nobody has to look at anything. But if the machine restarts, all of its sleepers are gone, and nobody knows about them.'
          : way === 'all'
            ? 'To find the two that are due, all of them are read, over and over again.'
            : a.peak > 1000
              ? 'Only the front of the line is read. But at 22:00 sharp, one in five wants to get up.'
              : 'Only the front of the line is read, and the big wave has become a gentle one.'}
      </Say>
    </>
  )
}

const ways = ['Set money aside', 'Book Palma', 'Book the Andes', 'Alert the world']
export function StepfourSim({ set: _ }: { set: Sims['stepfour'] }) {
  const [undo, able] = useState<number[]>([]),
    [news, place] = useState(1),
    [tried, add] = useState<number[]>([]),
    [fails, run] = useState<number | null>(null),
    s = m.saga({ news, fails: fails ?? 9, undo }),
    worst = Math.max(0, ...tried.map((f) => m.saga({ news, fails: f, undo }).left)),
    shown = fails === null ? s.steps.map((x) => ({ ...x, how: '' })) : s.steps,
    words: Record<string, string> = {
      done: 'done',
      undone: 'done, then undone',
      left: 'left behind!',
      failed: 'says no',
      never: 'not reached',
      '': '',
    }
  return (
    <>
      <Goal now={{ tried: tried.length, worst, news }} />
      <Picks<string>
        label="Which steps have a way back?"
        items={[
          { key: '0', name: 'Money', say: 'Return it to the budget' },
          { key: '1', name: 'Palma', say: 'Cancel the booking' },
          { key: '2', name: 'Andes', say: 'Cancel the booking' },
        ]}
        on={undo.map(String)}
        flip={(k) => {
          able(flip(undo, Number(k)))
          add([])
          run(null)
        }}
      />
      <Slide
        label="“Alert the world” is step"
        value={news + 1}
        set={(n) => {
          place(n - 1)
          add([])
          run(null)
        }}
        min={1}
        max={4}
      />
      <ol className="nw-diary">
        {shown.map((x) => (
          <li
            key={x.k}
            data-how={
              x.how === 'left' || x.how === 'failed'
                ? 'bad'
                : x.how === 'undone'
                  ? 'off'
                  : x.how === 'done'
                    ? 'done'
                    : undefined
            }
          >
            <b>{ways[x.k]}</b>
            <span>{words[x.how]}</span>
            <small>{x.k === 3 ? 'no way back' : ''}</small>
          </li>
        ))}
      </ol>
      <Row>
        {[0, 1, 2, 3].map((f) => (
          <Do
            key={f}
            run={() => {
              run(f)
              if (!tried.includes(f)) add([...tried, f])
            }}
          >
            Step {f + 1} fails
          </Do>
        ))}
      </Row>
      <Say>
        {fails === null
          ? 'Prepare the errand, and then let one step after another go wrong.'
          : s.left
            ? s.steps.some((x) => x.k === 3 && x.how === 'left')
              ? 'The world has been alerted, and now there’s no telescope. You can’t take that back.'
              : 'Something’s left behind: money or a booking that nobody needs anymore.'
            : 'Nothing’s left behind. It’s as if this errand had never begun.'}
      </Say>
    </>
  )
}

export function HumanreplySim({ set: _ }: { set: Sims['humanreply'] }) {
  const [remind, nudge] = useState(0),
    [deputy, hand] = useState(0),
    p = m.people({ remind, deputy })
  return (
    <>
      <Goal now={{ slow: p.slow, stuck: p.stuck, mails: p.mails, deputy: p.deputy }} />
      <Slide
        label="Remind Elin after"
        value={remind}
        set={nudge}
        min={0}
        max={48}
        step={4}
        show={remind ? `${remind} h` : 'never'}
      />
      <Slide
        label="Ask Kai in Elin’s place after"
        value={deputy}
        set={hand}
        min={0}
        max={72}
        step={4}
        show={deputy ? `${deputy} h` : 'never'}
      />
      <Plot
        label="How many of 100 questions have been answered"
        rows={[{ name: 'answered', at: p.line, hue: p.stuck ? 'bad' : 'good', fill: true }]}
        top={105}
        unit=""
        from="asked"
        to="72 h"
        marks={[
          ...(remind ? [{ x: remind / 72, say: 'reminder' }] : []),
          ...(deputy ? [{ x: Math.min(1, deputy / 72), say: 'Kai' }] : []),
        ]}
      />
      <Stats
        items={[
          ['95 of 100 answered after', p.slow === Infinity ? 'never' : `${n0(p.slow)} h`],
          ['Never answered', p.stuck],
          ['Messages per question', p.mails.toFixed(2)],
          ['Decided by Kai', p.deputy],
        ]}
      />
      <Say>
        {p.stuck
          ? 'Some never answer. They’re on vacation, or the mail was lost. These errands would hang forever.'
          : p.mails > 1.8
            ? 'Quick, but annoying. After a week, nobody reads these messages anymore.'
            : p.deputy > 20
              ? 'Everything’s answered. But Kai decides a lot of things that Elin knows better.'
              : 'Most of them answer by themselves, some after a reminder, and for the rest there’s Kai.'}
      </Say>
    </>
  )
}

export function MidwaySim({ set: _ }: { set: Sims['midway'] }) {
  const [way, put] = useState<m.Swap>('all'),
    [gone, drop] = useState(5),
    s = m.swapped({ way, gone })
  return (
    <>
      <Goal now={{ broken: s.broken, refused: s.refused, days: s.days }} />
      <Pick<m.Swap>
        label="4,000 errands are on the road. The new recipe is for"
        options={[
          ['all', 'everyone, from now on'],
          ['wait', 'new ones, once all the old ones are home'],
          ['each', 'new ones. The old ones keep theirs'],
        ]}
        value={way}
        set={put}
      />
      {way === 'each' && (
        <Slide
          label="Delete the old recipe after"
          value={gone}
          set={drop}
          min={0}
          max={35}
          show={plural(gone, 'day')}
        />
      )}
      <Plot
        label="Errands on the road"
        rows={[
          { name: 'old recipe', at: s.line.old, hue: 'violet' },
          { name: 'new recipe', at: s.line.new, hue: 'good' },
        ]}
        top={4200}
        unit=""
        from="today"
        to="day 35"
        marks={way === 'each' ? [{ x: gone / 35, say: 'deleted' }] : []}
      />
      <Stats
        items={[
          ['Broken errands', n0(s.broken)],
          ['Turned away', n0(s.refused)],
          ['Two recipes for', plural(s.days, 'day')],
        ]}
      />
      <Say>
        {way === 'all'
          ? 'More than half of them are already past step three. Their diary tells of steps that no longer exist.'
          : way === 'wait'
            ? 'Nothing breaks. But for four weeks, nobody can begin anything new.'
            : s.broken
              ? `${plural(s.broken, 'errand')} still needed the old recipe. A few of them are slow, because it’s cloudy.`
              : 'Each one finishes the way it began. Then the old recipe goes into the trash.'}
      </Say>
    </>
  )
}

export function TenthousandSim({ set: _ }: { set: Sims['tenthousand'] }) {
  const [way, put] = useState<m.Fair>('one'),
    [helpers, many] = useState(60),
    [minute, go] = useState(0),
    l = m.lineup({ way, helpers, minute }),
    end = l.all
  return (
    <>
      <Goal now={{ small: l.small, idle: l.idle, helpers, all: l.all }} />
      <Pick<m.Fair>
        label="Elin has 9,000 jobs. 99 others have ten each"
        options={[
          ['one', 'one line for everybody'],
          ['turns', 'one line each, in turns'],
          ['cap', 'at most 20 percent for each'],
        ]}
        value={way}
        set={(w) => {
          put(w)
          go(0)
        }}
      />
      <Slide label="Helpers" value={helpers} set={many} min={20} max={100} step={20} />
      <Slide label="Look at minute" value={Math.min(minute, end)} set={go} min={0} max={end} />
      <div className="nw-asked" role="img" aria-label="What each helper is working on">
        {l.now.map((w, i) => (
          <i key={i} data-how={w === 'big' ? 'all' : w === 'small' ? 'row' : undefined} />
        ))}
      </div>
      <Key
        items={[
          ['Elin’s job', 'bad'],
          ['a job of the others', 'good'],
        ]}
      />
      <Stats
        items={[
          ['The 99 others are done after', `${l.small} min`],
          ['Everything’s done after', `${l.all} min`],
          ['Helpers with nothing to do', `${l.idle}%`],
        ]}
      />
      <Say>
        {way === 'one'
          ? 'Elin was here first, by three seconds. The 99 others stand behind 9,000 jobs.'
          : way === 'cap'
            ? 'The others are quick. But then four of five helpers have nothing to do, while Elin waits for hours.'
            : 'Each one gets a turn. The small ones are done soon, and then all the helpers work for Elin.'}
      </Say>
    </>
  )
}

export function NinedaysSim({ set: _ }: { set: Sims['ninedays'] }) {
  const [on, put] = useState<m.Guard[]>([]),
    [ran, go] = useState(false),
    t = m.trip(on)
  return (
    <>
      <Goal
        now={{
          done: +(ran && t.done),
          twice: ran ? t.twice : 9,
          left: ran ? t.left : 9,
          blocked: ran ? t.blocked : 9,
          tools: on.length,
        }}
      />
      <Picks<m.Guard>
        label="What does the errand take along?"
        items={[
          { key: 'diary', name: 'A diary', say: 'Every result is written down' },
          { key: 'key', name: 'A key for every booking', say: 'Asked twice, booked once' },
          { key: 'alarm', name: 'Alarms in the database', say: 'Not in a sleeping program' },
          { key: 'deputy', name: 'A deputy', say: 'If Elin says nothing for a day' },
          { key: 'undo', name: 'A way back for each step', say: 'Bookings can be returned' },
          { key: 'lock', name: 'A lock on the star', say: 'Until the errand is done' },
          { key: 'own', name: 'A machine of its own', say: 'It does nothing else' },
        ]}
        on={on}
        flip={(k) => {
          put(flip(on, k))
          go(false)
        }}
      />
      <Row>
        <Do main run={() => go(true)}>
          Send it off
        </Do>
      </Row>
      {ran && (
        <ol className="nw-diary">
          {t.out.map((o, i) => (
            <li key={i} data-how={o.bad ? 'bad' : 'done'}>
              <b>Day {o.day}</b>
              <em>{o.say}</em>
            </li>
          ))}
        </ol>
      )}
      <Stats
        items={[
          ['Spectrum', ran ? (t.done ? 'there' : 'missing') : '–'],
          ['Booked twice', ran ? t.twice : '–'],
          ['Left behind', ran ? t.left : '–'],
        ]}
      />
      <Say>
        {!ran
          ? 'Nine days are ahead, and not everything will go well. Pack, and send it off.'
          : t.done && !t.twice && !t.left && !t.blocked
            ? 'A power cut, a vacation, and clouds, and the errand still arrives. That’s what you built it for.'
            : 'Read what happened, pack differently, and send it off again.'}
      </Say>
    </>
  )
}
