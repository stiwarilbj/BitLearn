import { useState } from 'react'
import type { Sims } from './model'
import {
  Count,
  Do,
  Goal,
  Pick,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  plural,
  useClock,
} from './kit'
import { Key, Picks, flip } from './Rig'
import { Field, Tags } from './Frame'
import { Houses } from './Yard'
import {
  callers,
  chain,
  checks,
  crash,
  door,
  files,
  freshCare,
  guard,
  lab,
  living,
  off,
  parts4,
  plans,
  quarter,
  round,
  rules,
  towns,
  weeks,
  wish,
  type Care,
  type Check,
  type Form,
  type Guard,
  type Lab,
  type Live,
  type Plan,
  type Rule,
} from './road'
import './native.css'

// ——— Look, compare, repair
export function CaretakerSim({ set: _ }: { set: Sims['caretaker'] }) {
  const [s, setS] = useState(freshCare),
    [slept, setSlept] = useState(0),
    [on, setOn] = useState(false)
  const step = () => setS(round)
  useClock(on ? step : () => false, 700)
  const wrong = off(s),
    change = (next: (c: Care) => Care) =>
      setS((c) => {
        const n = next(c)
        if (!c.awake && n.missed > c.missed) setSlept(n.missed)
        return n
      })
  return (
    <>
      <Goal
        now={{
          missed: s.missed,
          wrong: s.awake ? wrong : 9,
          copies: s.want.reduce((a, b) => a + b, 0),
          how: s.how === 'look' ? 1 : 0,
        }}
      />
      <Pick
        label="How does the caretaker work?"
        options={[
          ['news', 'waits for messages'],
          ['look', 'goes and looks'],
        ]}
        value={s.how}
        set={(how) => setS((c) => ({ ...c, how, news: [] }))}
      />
      <div className="pv-towns">
        {towns.map((t, i) => (
          <section key={t} aria-label={t} className={s.want[i] === s.have[i] ? 'fine' : 'odd'}>
            <h4>{t}</h4>
            <div className="pv-want">
              <small>on the list</small>
              <button
                aria-label={`One less on the list for ${t}`}
                onClick={() => change((c) => wish(c, i, -1))}
              >
                −
              </button>
              <b>{s.want[i]}</b>
              <button
                aria-label={`One more on the list for ${t}`}
                onClick={() => change((c) => wish(c, i, 1))}
              >
                +
              </button>
            </div>
            <div className="pv-have">
              <small>really there</small>
              <div>
                {Array.from({ length: Math.max(6, s.have[i]) }, (_, j) => (
                  <i key={j} className={j < s.have[i] ? 'up' : ''} />
                ))}
              </div>
            </div>
            <button className="pv-hit" disabled={!s.have[i]} onClick={() => change((c) => crash(c, i))}>
              Crash one
            </button>
          </section>
        ))}
      </div>

      <Row>
        <Toggle on={!s.awake} set={(asleep) => setS((c) => ({ ...c, awake: !asleep }))}>
          The caretaker is asleep
        </Toggle>
      </Row>
      <Transport
        on={on}
        turn={() => setOn(!on)}
        step={step}
        reset={() => (setS(freshCare(s.how)), setSlept(0), setOn(false))}
        done={false}
        play="Let time run"
      />
      <Stats
        items={[
          ['Messages waiting', String(s.news.length)],
          ['Messages nobody heard', String(s.missed)],
          ['Difference', wrong ? plural(wrong, 'copy', 'copies') : 'none'],
        ]}
      />
      <Say>
        {!s.awake
          ? 'Nobody’s watching. Change something, or crash a copy, and then wake the caretaker up again.'
          : wrong && s.how === 'news' && !s.news.length
            ? `The message came while the caretaker was asleep, and it won’t come again. ${plural(wrong, 'copy', 'copies')} too many or too few, and nobody will ever notice.`
            : wrong
              ? s.how === 'look'
                ? 'The caretaker compares the list with what’s there, and moves one step closer. Press Step.'
                : 'There’s a message. Press Step, and the caretaker does exactly what it says.'
              : slept && s.how === 'look'
                ? `${slept === 1 ? 'One message' : `${slept} messages`} went unheard, and it doesn’t matter. The list was still hanging there.`
                : 'The list and the world are the same. Change one of them.'}
      </Say>
    </>
  )
}

// ——— One form instead of nine files
export function OneformSim({ set: _ }: { set: Sims['oneform'] }) {
  const [f, setF] = useState<Form>({
      name: 'photo-cards',
      team: 'cards',
      open: false,
      data: false,
      size: 'S',
      version: 1,
    }),
    [at, setAt] = useState(0)
  const list = files(f),
    now = list[Math.min(at, list.length - 1)],
    all = list.reduce((n, x) => n + x.lines.length, 0),
    mine = list.reduce((n, x) => n + x.lines.filter((l) => l.look === 'yours').length, 0),
    put = (part: Partial<Form>) => setF({ ...f, ...part })
  return (
    <>
      <Goal
        now={{
          files: list.length,
          open: +f.open,
          data: +f.data,
          size: ['S', 'M', 'L'].indexOf(f.size),
          new: f.version,
        }}
      />
      <Field
        label="What’s it called?"
        value={f.name}
        set={(s) =>
          put({
            name: s
              .toLowerCase()
              .replace(/[^a-z0-9-]/g, '-')
              .slice(0, 18),
          })
        }
        code
      />
      <Pick
        label="Whose is it?"
        options={[
          ['cards', 'team Cards'],
          ['stock', 'team Stock'],
          ['shop', 'team Shop'],
        ]}
        value={f.team}
        set={(team) => put({ team })}
      />
      <Pick
        label="How big?"
        options={[
          ['S', 'small'],
          ['M', 'medium'],
          ['L', 'large'],
        ]}
        value={f.size}
        set={(size) => put({ size: size as Form['size'] })}
      />
      <Row>
        <Toggle on={f.open} set={(open) => put({ open })}>
          Customers can reach it
        </Toggle>
        <Toggle on={f.data} set={(data) => put({ data })}>
          It needs a database
        </Toggle>
        <Toggle on={f.version === 2} set={(on) => put({ version: on ? 2 : 1 })}>
          The platform team improves the form
        </Toggle>
      </Row>
      <div className="pv-files">
        <div role="group" aria-label="Files">
          {list.map((x, i) => (
            <button key={x.name} aria-pressed={now === x} onClick={() => setAt(i)}>
              {x.name}
              {x.lines.some((l) => l.look === 'new') && <em>new</em>}
            </button>
          ))}
        </div>
        <pre aria-label={now.name} tabIndex={0}>
          {now.lines.map((l, i) => (
            <span key={i} className={l.look}>
              {l.say}
              {'\n'}
            </span>
          ))}
        </pre>
      </div>
      <Key
        items={[
          ['from your answers', 'warm'],
          ['decided by the form', 'dim'],
          ...(f.version === 2 ? [['new in the form', 'good'] as const] : []),
        ]}
      />
      <Stats
        items={[
          ['Your answers', '5'],
          ['Files', String(list.length)],
          ['Lines you don’t write', String(all)],
          ['Of these, decided for you', String(all - mine)],
        ]}
      />
      <Say>
        {f.version === 2
          ? 'Two lines better, and every service made with this form gets them the next time it’s built. With copies, someone would have to write to 30 teams.'
          : list.length === 9
            ? 'Nine files with everything a service needs on its first day, including alarms and a backup. Next to them, five short answers.'
            : 'Change your answers, and look into the files. The bright lines come from you.'}
      </Say>
    </>
  )
}

// ——— Guardrails, not gates
export function GuardrailsSim({ set: _ }: { set: Sims['guardrails'] }) {
  const start: Guard = { on: [], jobs: false, mode: 'watch' },
    [g, setG] = useState(start),
    [seen, setSeen] = useState(false),
    r = guard(g),
    put = (part: Partial<Guard>) => {
      const next = { ...g, ...part }
      setG(next)
      if (next.mode === 'watch' && next.on.length) setSeen(true)
    }
  const marked = r.list.filter((s) => s.hit.length)
  return (
    <>
      <Goal now={{ risky: r.risky, wrong: r.wrong, stop: g.mode === 'stop' ? 1 : 0, seen: +seen }} />
      <Picks
        label="Which rules do you want?"
        items={rules.map((x) => ({ key: x.key, name: x.name, say: x.cel }))}
        on={g.on}
        flip={(k: Rule) => put({ on: flip(g.on, k) })}
      />
      <Row>
        <Toggle on={g.jobs} set={(jobs) => put({ jobs })}>
          Exception: a job at night may run alone
        </Toggle>
      </Row>
      <Pick
        label="What happens if somebody breaks a rule?"
        options={[
          ['watch', 'only tell them'],
          ['stop', 'don’t let it in'],
        ]}
        value={g.mode}
        set={(mode) => put({ mode: mode as Guard['mode'] })}
      />
      <ul className="pv-sent" aria-label="Sent to the cluster today">
        {r.list.map((s) => (
          <li
            key={s.name}
            className={
              s.stopped
                ? s.risky
                  ? 'held'
                  : 'wrong'
                : s.hit.length
                  ? 'told'
                  : s.risky
                    ? 'risky'
                    : 'fine'
            }
          >
            <b>{s.name}</b>
            <small>
              {s.hit.length
                ? s.hit.map((h) => h.help).join(' ')
                : s.risky
                  ? `Gets in. ${s.risky}.`
                  : 'Everything’s fine.'}
            </small>
            <em>{s.stopped ? 'stopped' : s.hit.length ? 'told' : 'in'}</em>
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Risky and in the cluster', String(r.risky)],
          ['Stopped for no good reason', String(r.wrong)],
          ['Waiting for somebody’s approval', '0'],
        ]}
      />
      <Say>
        {r.wrong
          ? 'Two small jobs that run once a night don’t need a second copy. Such a rule teaches people to look for ways around you.'
          : g.mode === 'stop' && !r.risky
            ? `Everything risky stays outside, and everybody knows at once what to change. ${seen ? 'And you tried it out first, so there were no surprises.' : 'Next time, let the rules only watch for a week first.'}`
            : g.mode === 'watch' && marked.length
              ? `Nothing’s been stopped yet, but ${plural(marked.length, 'team has', 'teams have')} got a hint. Is any of them unfair? Now’s the time to find out.`
              : 'Four of these eight are a risk. Nobody has noticed, since nobody can read everything.'}
      </Say>
    </>
  )
}

// ——— One house or ten?
export function OneortenSim({ set: _ }: { set: Sims['oneorten'] }) {
  const start: Live = { by: 'service', houses: 1, test: false, hit: null },
    [s, setS] = useState(start),
    r = living(s)
  return (
    <>
      <Goal now={{ hurt: s.hit === null ? 100 : r.hurt, hours: r.hours, test: +s.test }} />
      <Count
        label="Clusters for customers"
        value={s.houses}
        max={6}
        set={(houses) => setS({ ...s, houses, hit: null })}
      />
      <Pick
        label="What goes into each one?"
        options={[
          ['service', 'a few services, for everybody'],
          ['city', 'all services, for a few cities'],
        ]}
        value={s.by}
        set={(by) => setS({ ...s, by: by as Live['by'], hit: null })}
      />
      <Row>
        <Toggle on={s.test} set={(test) => setS({ ...s, test })}>
          One more, only for tests
        </Toggle>
      </Row>
      <div className={'pv-many n' + s.houses}>
        <Houses
          label="Clusters"
          list={r.list.map((h, i) => ({
            name: String(i + 1),
            dark: s.hit === i,
            hue: 'cool',
            flip: () => setS({ ...s, hit: s.hit === i ? null : i }),
            inside: (
              <div className="pv-inside">
                {(s.by === 'city' ? h.cities : h.services).map((x) => (
                  <span key={x}>{x}</span>
                ))}
                {!(s.by === 'city' ? h.cities : h.services).length && (
                  <small>nothing left to put here</small>
                )}
              </div>
            ),
          }))}
        />
      </div>
      <Tags
        label="Can people order?"
        items={['Vienna', 'Graz', 'Linz', 'Salzburg', 'Innsbruck', 'Bregenz'].map((c) => [
          c,
          (r.down as string[]).includes(c) ? 'bad' : 'good',
        ])}
      />
      <Stats
        items={[
          ['Can’t order now', s.hit === null ? '0%' : r.hurt + '%'],
          ['Clusters to look after', String(r.all)],
          ['Hours of work per month', String(r.hours)],
        ]}
      />
      <Say>
        {s.hit === null
          ? 'Turn off the light in one of the houses: a wrong setting, a failed update. Who can still order?'
          : s.by === 'service' && s.houses > 1
            ? `Each order needs all four: ${parts4.join(', ')}. With more houses, there are only more ways to break it for everybody.`
            : r.hurt === 100
              ? 'One wrong setting, and all six cities are dark.'
              : `Only ${r.down.join(' and ')} can’t order. The others haven’t noticed anything, because each house has everything it needs.`}
      </Say>
    </>
  )
}

// ——— A passport for an hour
export function PassportSim({ set: _ }: { set: Sims['passport'] }) {
  const [on, setOn] = useState<Check[]>(['near', 'says']),
    r = door(on)
  return (
    <>
      <Goal now={{ wrong: r.wrong, shut: r.shut, checks: on.length }} />
      <Picks
        label="What does the payment service ask at the door?"
        items={checks.map((c) => ({ key: c.key, name: c.name }))}
        on={on}
        flip={(k: Check) => setOn(flip(on, k))}
      />
      <ul className="pv-line" aria-label="At the door">
        {r.list.map((c) => (
          <li key={c.key} className={c.stops ? (c.good ? 'wrong' : 'held') : c.good ? 'fine' : 'risky'}>
            <b>{c.who}</b>
            <div className="pv-pass">
              <small>passport</small>
              <span>{c.pass}</span>
              <span>{c.left > 0 ? `valid for ${c.left} min` : 'ran out 5 hours ago'}</span>
              <span>{c.signed ? 'stamped by our office' : 'stamp drawn by hand'}</span>
            </div>
            <small>
              says “I’m the {c.says}”, {c.near ? 'from inside our network' : 'from another data center'}
            </small>
            <em>{c.stops ? 'stopped' : 'inside'}</em>
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Strangers inside', String(r.wrong)],
          ['Friends locked out', String(r.shut)],
          ['Passwords stored', '0'],
        ]}
      />
      <Say>
        {r.wrong && r.shut
          ? 'Three strangers can come from inside just fine, and one of your own shops can’t. The address says where somebody’s standing. It doesn’t say who it is.'
          : r.shut
            ? 'The shop in Graz is one of yours. It just lives in another data center.'
            : r.wrong
              ? `${plural(r.wrong, 'stranger is', 'strangers are')} still inside. Look at their passports: what’s wrong with them?`
              : 'Real stamp, still valid, right name. Three questions about the passport, and none about the address. And a stolen one is worthless within the hour.'}
      </Say>
    </>
  )
}

// ——— A shop of your own for the afternoon
export function OwnshopSim({ set: _ }: { set: Sims['ownshop'] }) {
  const start: Lab = { how: 'full', people: 12, pass: [] },
    [s, setS] = useState(start),
    r = lab(s),
    note = s.how === 'note'
  return (
    <>
      <Goal
        now={{ copies: r.copies, calm: r.calm, mine: +r.mine, people: s.people, minutes: r.minutes }}
      />
      <Pick
        label="Where do you try out your change to Payment?"
        options={[
          ['full', 'in a whole shop of your own'],
          ['shared', 'in one test shop for all'],
          ['note', 'in the test shop, with a note'],
        ]}
        value={s.how}
        set={(how) => setS({ ...s, how: how as Lab['how'] })}
      />
      <Slide
        label="People who are testing"
        value={s.people}
        min={1}
        max={40}
        step={1}
        set={(people) => setS({ ...s, people })}
      />
      <div className="pv-chain" role="group" aria-label="The way of your request">
        {chain.map((c, i) => {
          const special = i === 3 && note && r.mine,
            carries = note && i <= 3 && (i === 0 || (i <= r.far && s.pass.includes(i - 1)))
          return (
            <section
              key={c}
              aria-label={c}
              className={
                i === 3 ? (note && !r.mine ? 'plain' : 'yours') : s.how === 'full' ? 'copy' : 'plain'
              }
            >
              <b>{c}</b>
              <small>
                {i === 3
                  ? !note || special
                    ? 'your version'
                    : 'the usual one'
                  : s.how === 'full'
                    ? 'your copy'
                    : 'shared by all'}
              </small>
              {carries && <span className="pv-note">note: ana</span>}
              {note && i < 3 && (
                <button
                  aria-pressed={s.pass.includes(i)}
                  onClick={() => setS({ ...s, pass: flip(s.pass, i) })}
                >
                  <i />
                  hands it on
                </button>
              )}
            </section>
          )
        })}
      </div>
      <Stats
        items={[
          ['Extra copies running', String(r.copies)],
          ['Ready after', plural(r.minutes, 'minute')],
          ['Nobody else breaks it today', r.calm + '%'],
        ]}
      />
      <Say>
        {s.how === 'full'
          ? `Forty services for each of ${s.people === 1 ? 'the testers' : `${s.people} people`}. It’s wonderfully quiet, and most of these ${r.copies} copies are exactly the same.`
          : s.how === 'shared'
            ? `${plural(s.people, 'person', 'people')} change things in the same shop. Is it broken because of you, or because of somebody else? You’ll find out this evening.`
            : r.mine
              ? 'Your request carries a note, and only that one turns off to your Payment. Everybody else gets the usual one. One extra copy per person.'
              : `The note got lost after ${chain[r.far]}. So your request ends up at the usual Payment, and you’re testing the old version without knowing it.`}
      </Say>
    </>
  )
}

// ——— Thirty teams, one road
export function OneroadSim({ set: _ }: { set: Sims['oneroad'] }) {
  const [picked, setPicked] = useState<Plan[]>([]),
    [asked, setAsked] = useState(false),
    [must, setMust] = useState(false),
    [done, setDone] = useState(false),
    r = quarter(picked, asked, must),
    fresh = !picked.length && !asked && !must && !done,
    built = done && !r.over
  return (
    <>
      <Goal now={{ saved: built ? r.saved : 0, used: r.used, must: +must, done: +done }} />
      <Row>
        <Toggle on={asked} set={setAsked}>
          First, watch five teams at work (2 weeks)
        </Toggle>
      </Row>
      <Picks
        label="What do you build this quarter?"
        items={plans.map((p) => ({
          key: p.key,
          name: p.name,
          say: `${asked || done ? `saves ${p.real} hours a week` : `we think: ${p.guess} hours a week`}`,
          cost: p.weeks + ' weeks',
        }))}
        on={picked}
        flip={(k: Plan) => (setPicked(flip(picked, k)), setDone(false))}
      />
      <div className="pv-weeks" role="img" aria-label={`${r.used} of ${weeks} weeks used`}>
        <i
          style={{ width: Math.min(100, (100 * r.used) / weeks) + '%' }}
          className={r.over ? 'over' : ''}
        />
        <span>
          {r.used} of {weeks} weeks of work
        </span>
      </div>
      <Row>
        <Toggle on={must} set={setMust}>
          Everybody has to use it
        </Toggle>
      </Row>
      <Row>
        <Do main run={() => setDone(true)} off={!picked.length || done}>
          Build it
        </Do>
        <Reset
          run={() => (setPicked([]), setAsked(false), setMust(false), setDone(false))}
          off={fresh}
        />
      </Row>
      <Stats
        items={[
          ['We hoped for', `${r.hoped} h a week`],
          ['Saved', done ? (r.over ? 'nothing yet' : `${r.saved} h a week`) : '?'],
        ]}
      />
      <Say>
        {!done
          ? asked
            ? 'Now you know where the hours go. It’s not where you thought.'
            : 'Three people, eleven weeks. The numbers are guesses, and they came from your own meeting room.'
          : r.over
            ? `That’s ${plural(r.over, 'week')} too many. The quarter’s over, and nothing’s finished.`
            : must
              ? 'Everybody’s signed up, and many quietly do it their own way. If your road is good, you don’t need a fence.'
              : r.saved >= 190
                ? 'That’s about five people’s time, every week. And no one had to be forced.'
                : asked
                  ? picked.includes('docs')
                    ? 'Good. There’s a bit more in these weeks, though.'
                    : 'Good things, but some teams never found out how to use them.'
                  : 'What sounded great in the meeting isn’t what costs the teams their time.'}
      </Say>
    </>
  )
}
