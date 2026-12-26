import { useEffect, useRef, useState } from 'react'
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
import { flip, Log, Picks } from './Rig'
import { Field, Tags, Times, Win, type Look } from './Frame'
import type { Sims } from './model'
import * as m from './talk'

const en = (n: number) => Math.round(n).toLocaleString('en-US')
const tidy = (n: number) => en(Math.round(n / 10) * 10) + ' ms'

// ——— Old apps never die
export function LastyearSim({ set: _ }: { set: Sims['lastyear'] }) {
  const [text, write] = useState(m.firstAnswer),
    [months, wait] = useState(0),
    now = m.everyone(text, months)
  const change = (more: Record<string, unknown>) => write(m.pretty({ ...now.data, ...more }))
  return (
    <>
      <Goal now={{ working: now.list.filter((a) => a.ok).length, broken: now.broken }} />
      <Field label="What the server answers" value={text} set={write} long={6} code />
      <Row>
        <Do run={() => change({ guests: m.three })}>Turn “guests” into a list</Do>
        <Do run={() => change({ title: 'Dinner', day: 'Saturday' })}>Move the day out of the title</Do>
        <Do run={() => change({ names: m.three })}>Add “names”</Do>
        <Do run={() => change({ day: 'Saturday' })}>Add “day”</Do>
        <Reset run={() => write(m.firstAnswer)} />
      </Row>
      <div className="wb-apps">
        {now.list.map((a) => (
          <div key={a.name} className={a.ok ? 'good' : 'bad'}>
            <header>
              <b>{a.name}</b>
              <small>reads {a.reads}</small>
            </header>
            <p>
              <b>{a.lines[0]}</b>
              <span>{a.lines[1]}</span>
            </p>
            <small>{en(a.people)} people</small>
          </div>
        ))}
      </div>
      <Slide label="Months since the release" value={months} set={wait} max={24} show={String(months)} />
      <Stats items={[['Of 10,000 people, broken for', en(now.broken)]]} />
      <Say>
        <b>
          {!now.data
            ? 'That isn’t valid JSON at the moment. Every app out there shows an error.'
            : now.broken === 0
              ? 'Nothing was taken away, and something was added. All three can live with that.'
              : now.list[2].ok
                ? months > 11
                  ? 'Even after a year, a few people still have the old app. They haven’t done anything wrong.'
                  : 'Today’s app works. The others run on phones that you can’t reach.'
                : now.list[0].ok
                  ? 'The old apps are fine. Today’s app is looking for something that isn’t there.'
                  : 'Something was changed that others rely on.'}
        </b>
      </Say>
    </>
  )
}

// ——— One tray, not ten trips
const dishes = [
  ['Pumpkin soup', 'Noor'],
  ['Flatbread', 'Ben'],
  ['Lentil salad', 'Mina'],
]
export function TraySim({ set: _ }: { set: Sims['tray'] }) {
  const [on, take] = useState<m.FieldKey[]>(['dish', 'recipe', 'talk']),
    [how, walk] = useState<m.Errand>('each'),
    [rtt, move] = useState(200),
    now = m.tray(on, how, rtt),
    has = (k: m.FieldKey) => on.includes(k)
  return (
    <>
      <Goal now={{ missing: now.missing, extra: now.extra, time: now.time, distance: rtt }} />
      <Picks
        label="For each of the ten dishes, bring"
        items={m.fields.map((f) => ({
          key: f.key,
          name: f.name,
          cost: f.kb < 1 ? f.kb * 1000 + ' bytes' : f.kb + ' kB',
        }))}
        on={on}
        flip={(k) => take(flip(on, k))}
      />
      <Pick
        label="How"
        options={[
          ['each', 'one dish after the other'],
          ['together', 'ten requests at once'],
          ['once', 'everything in one request'],
        ]}
        value={how}
        set={walk}
      />
      <Slide
        label="There and back"
        value={rtt}
        set={move}
        min={20}
        max={300}
        step={10}
        show={rtt + ' ms'}
      />
      <Times
        label={`${plural(now.trips, 'request')} in ${tidy(now.time)}`}
        end={Math.max(500, Math.ceil(now.time / 100) * 100)}
        rows={now.spans.map((s, i) => ({
          name: s.say,
          spans: [{ from: s.from, to: s.to, look: i || how === 'once' ? 'cool' : 'warm' }],
        }))}
      />
      <Win address="table.example/saturday" label="The screen">
        <ul className="wb-dishes">
          {dishes.map(([dish, cook], i) => (
            <li key={dish}>
              <i className={has('photo') ? 'photo p' + i : ''}>{has('photo') ? '' : '?'}</i>
              <b>{has('dish') ? dish : '?'}</b>
              <span>by {has('cook') ? cook : '?'}</span>
            </li>
          ))}
          <li>
            <span>… and seven more</span>
          </li>
        </ul>
      </Win>
      <Stats
        items={[
          ['Requests', now.trips],
          ['Data', now.kb.toFixed(1) + ' kB'],
          ['Complete after', tidy(now.time)],
        ]}
      />
      <Say>
        <b>
          {has('home')
            ? 'Ten home addresses travel to everybody who opens the page. Nobody sees them there, and anybody can read them.'
            : now.missing
              ? 'There are question marks on the screen. The app has to go back and ask for the rest.'
              : how === 'each'
                ? 'Eleven trips, one after the other. The data is tiny, and most of the time goes into walking.'
                : now.extra
                  ? 'The screen shows ten names and ten photos. Where do all the recipes go?'
                  : how === 'together'
                    ? 'Two rounds: first the list, and then ten questions at once. Better, and still one round too many.'
                    : 'One tray, with exactly what the screen needs.'}
        </b>
      </Say>
    </>
  )
}

// ——— Page by page
export function TurnpageSim({ set: _ }: { set: Sims['turnpage'] }) {
  const [how, take] = useState<m.Paging>('number'),
    [feed, set] = useState(m.feed),
    now = m.readSoFar(feed),
    count = new Map<number, number>()
  for (const id of feed.pages.flat()) count.set(id, (count.get(id) ?? 0) + 1)
  const last = feed.pages.at(-1)?.at(-1)
  return (
    <>
      <Goal
        now={{
          pages: feed.pages.length,
          written: feed.written,
          repeated: now.repeated,
          skipped: now.skipped.length,
        }}
      />
      <Pick
        label="“The next page” means"
        options={[
          ['number', 'skip as many as I’ve read'],
          ['after', 'go on after the last one'],
        ]}
        value={how}
        set={(h) => {
          take(h)
          set(m.feed())
        }}
      />
      <Row>
        <Do main run={() => set(m.turn(feed, how))} off={feed.pages.length > 4}>
          {feed.pages.length ? 'Next page' : 'Read the first page'}
        </Do>
        <Do run={() => set(m.writes(feed))} off={feed.all.length > 20}>
          Somebody writes
        </Do>
        <Do run={() => set(m.removes(feed))} off={feed.all.length < 9}>
          The newest is deleted
        </Do>
        <Reset run={() => set(m.feed())} />
      </Row>
      <p className="sim-note">
        All comments, newest first. Green: read once, red: read twice or left out
      </p>
      <Tags
        label="All comments"
        items={feed.all.map((id) => {
          const n = count.get(id) ?? 0,
            look: Look = n > 1 || now.skipped.includes(id) ? 'bad' : n ? 'good' : 'dim'
          return [now.skipped.includes(id) ? id + ' ?' : n > 1 ? id + ' ×2' : String(id), look] as const
        })}
      />
      <Log
        label="Pages so far"
        items={feed.pages.map((p, i) => ({ at: 'Page ' + (i + 1), say: p.join(' · ') }))}
      />
      <p className="sim-note">
        <code>
          {how === 'number'
            ? `LIMIT 4 OFFSET ${feed.pages.length * 4}`
            : last
              ? `WHERE id < ${last} … LIMIT 4`
              : 'LIMIT 4'}
        </code>
      </p>
      <Stats
        items={[
          ['Read twice', now.repeated],
          ['Left out', now.skipped.length],
        ]}
      />
      <Say>
        <b>
          {now.repeated
            ? 'Somebody wrote something, everything moved down, and the page starts with what you already know.'
            : now.skipped.length
              ? 'One was deleted, everything moved up, and a comment slipped past between two pages.'
              : feed.pages.length > 2 && feed.written
                ? how === 'after'
                  ? 'It doesn’t matter what happens at the top. You go on where you stopped.'
                  : 'Nothing happened between the pages. It isn’t always this quiet.'
                : 'Read a page, let somebody write, and turn the page.'}
        </b>
      </Say>
    </>
  )
}

// ——— The slow answer comes last
const looks: Record<string, Look> = { so: 'warm', sou: 'violet', soup: 'good' }
export function LastwordSim({ set: _ }: { set: Sims['lastword'] }) {
  const [takes, slow] = useState([1200, 600, 300]),
    [how, listen] = useState<m.Listening>('any'),
    now = m.answers(takes, how)
  return (
    <>
      <Goal now={{ scrambled: +now.scrambled, right: +(now.final === 'soup'), vain: now.vain }} />
      {m.questions.map((q, i) => (
        <Slide
          key={q.text}
          label={`Answer to “${q.text}” takes`}
          value={takes[i]}
          set={(v) => slow(takes.map((t, j) => (j === i ? v : t)))}
          min={100}
          max={1500}
          step={50}
          show={takes[i] + ' ms'}
        />
      ))}
      <Pick
        label="When an answer comes in"
        options={[
          ['any', 'show it'],
          ['current', 'show it if it’s still the question'],
          ['cancel', 'cancel the old question right away'],
        ]}
        value={how}
        set={listen}
      />
      <Times
        label={'In the end, the screen shows the results for ' + now.final}
        end={now.end}
        rows={[
          ...now.list.map((a) => ({
            name: `“${a.text}”`,
            spans: [
              {
                from: a.at,
                to: a.due,
                look: a.cut ? ('dim' as const) : looks[a.text],
                say: a.cut ? 'cut' : a.text,
              },
            ],
          })),
          {
            name: 'Screen',
            spans: now.shown.map((s, i) => ({
              from: s.from,
              to: now.shown[i + 1]?.from ?? now.end,
              look: looks[s.text],
              say: s.text,
            })),
          },
        ]}
      />
      <Win address="table.example/dishes?q=soup" label="The page in the end">
        <p>
          In the field: <b>soup</b>
        </p>
        <p>
          Below it, the results for <b>{now.final || 'nothing'}</b>
        </p>
      </Win>
      <Stats
        items={[
          ['In the end', `“${now.final}”`],
          ['Answers for nothing', now.vain],
        ]}
      />
      <Say>
        <b>
          {!now.scrambled
            ? 'The answers come back in order. On your own computer, they always do.'
            : now.final !== 'soup'
              ? 'The field says “soup”. The results belong to an older question that took longer.'
              : how === 'cancel'
                ? 'Whoever types on has lost interest in the old question. So it’s called off.'
                : 'Late answers are still coming in. They’re looked at and thrown away.'}
        </b>
      </Say>
    </>
  )
}

// ——— As if it had worked
type Way = 'wait' | 'hope' | 'undo'
export function AsifSim({ set: _ }: { set: Sims['asif'] }) {
  const [way, take] = useState<Way>('wait'),
    [delay, slow] = useState(1000),
    [refuse, deny] = useState(false),
    [shown, show] = useState(false),
    [truth, settle] = useState(false),
    [flying, fly] = useState(false),
    [felt, feel] = useState<number>(),
    [tally, count] = useState({ yes: 0, no: 0 }),
    [log, tell] = useState<{ say: string; hue: 'good' | 'bad' | 'cool' | 'warm' }[]>([]),
    timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const add = (say: string, hue: (typeof log)[number]['hue']) =>
    tell((l) => [...l, { say, hue }].slice(-4))
  const press = () => {
    const next = !shown
    fly(true)
    add(next ? 'You press the heart' : 'You take the heart back', 'cool')
    if (way !== 'wait') show(next)
    feel(way === 'wait' ? delay : 0)
    timer.current = window.setTimeout(() => {
      fly(false)
      count((c) => (refuse ? { ...c, no: c.no + 1 } : { ...c, yes: c.yes + 1 }))
      if (refuse) {
        if (way === 'undo') show(truth)
        add(
          way === 'undo'
            ? 'The server says no. The page takes it back and says why'
            : 'The server says no',
          'bad',
        )
        return
      }
      settle(next)
      show(next)
      add('The server says yes', 'good')
    }, delay)
  }
  const lie = !flying && shown !== truth,
    reset = (w = way) => {
      clearTimeout(timer.current)
      take(w)
      show(false)
      settle(false)
      fly(false)
      feel(undefined)
      count({ yes: 0, no: 0 })
      tell([])
    }
  return (
    <>
      <Goal
        now={{
          felt: flying ? 9999 : (felt ?? 9999),
          yes: tally.yes,
          no: tally.no,
          lie: +(lie || flying),
        }}
      />
      <Pick
        label="After the press, the page"
        options={[
          ['wait', 'waits for the answer'],
          ['hope', 'shows it at once'],
          ['undo', 'shows it at once and can take it back'],
        ]}
        value={way}
        set={reset}
      />
      <Slide
        label="The server takes"
        value={delay}
        set={slow}
        min={100}
        max={3000}
        step={100}
        show={delay + ' ms'}
        off={flying}
      />
      <Row>
        <Toggle on={refuse} set={deny}>
          The server says no
        </Toggle>
      </Row>
      <div className="wb-two">
        <Win address="table.example/pie" label="What you see">
          <p>
            <b>Mina’s apple pie</b>
          </p>
          <button
            className={'wb-heart' + (shown ? ' on' : '')}
            disabled={flying}
            aria-label={shown ? 'Take the heart back' : 'Give a heart'}
            onClick={press}
          >
            {shown ? '♥' : '♡'} {shown ? 13 : 12}
          </button>
          <small>{flying && way === 'wait' ? 'Just a moment …' : lie ? 'This isn’t true.' : ''}</small>
        </Win>
        <Win address="on the server" label="What’s true">
          <p>
            <b>Hearts for the pie</b>
          </p>
          <p className="wb-truth">{truth ? 13 : 12}</p>
          <small>{flying ? 'A message is on its way' : ''}</small>
        </Win>
      </div>
      <Log label="What happened" items={log} />
      <Stats
        items={[
          ['You waited', felt === undefined ? '-' : felt + ' ms'],
          ['Yes', tally.yes],
          ['No', tally.no],
        ]}
      />
      <Say>
        <b>
          {lie
            ? 'You see a heart that doesn’t exist. Reload tomorrow, and it’s gone, without a word.'
            : felt === undefined
              ? 'Press the heart. Then do it again with a server that says no.'
              : way === 'wait'
                ? 'Honest, and slow. A heart that takes a second feels broken.'
                : tally.no
                  ? 'The page promised something, noticed its mistake and took it back.'
                  : 'It feels as if there were no server. Now see what happens when it says no.'}
        </b>
      </Say>
    </>
  )
}

// ——— Yesterday's milk
const freshNames = ['always ask', '1 minute', '5 minutes', '30 minutes', '2 hours', '10 hours']
const at = (t: number) =>
  `${Math.floor(t + 8 + 1e-6)}:${String(Math.round((t % 1) * 60) % 60).padStart(2, '0')}`
export function YesterdaySim({ set: _ }: { set: Sims['yesterday'] }) {
  const [fresh, keep] = useState(4),
    [after, then] = useState<m.After>('wait'),
    [own, ask] = useState(false),
    now = m.day(m.freshness[fresh], after, own),
    hue: Record<string, Look> = { good: 'good', brief: 'warm', old: 'bad', wait: 'violet' },
    words: Record<string, string> = {
      good: 'right, at once',
      brief: 'old for a blink, then right',
      old: 'old, and nobody notices',
      wait: 'right, after a wait',
    }
  return (
    <>
      <Goal now={{ waits: now.waits, stale: now.stale, requests: now.asked }} />
      <Slide label="Counts as fresh for" value={fresh} set={keep} max={5} show={freshNames[fresh]} />
      <Pick
        label="After that"
        options={[
          ['wait', 'ask, and let people wait'],
          ['show', 'show the old list and ask meanwhile'],
        ]}
        value={after}
        set={then}
      />
      <Row>
        <Toggle on={own} set={ask}>
          Ask again after my own change
        </Toggle>
      </Row>
      <Times
        label="A day with one list, from eight in the morning to eight at night"
        end={12}
        unit="h later"
        rows={[
          {
            name: 'The list',
            spans: [0, ...m.news.map((n) => n.at)].map((from, i, all) => ({
              from,
              to: all[i + 1] ?? 12,
              look: i % 2 ? ('cool' as const) : ('' as const),
              say: 'v' + (i + 1),
            })),
          },
          {
            name: 'You look',
            spans: now.views.map((v) => ({ from: v.t, to: v.t + 0.16, look: hue[v.how] })),
          },
        ]}
      />
      <Log
        label="Eleven times you look"
        items={now.views.map((v) => ({
          at: at(v.t),
          say: words[v.how],
          hue:
            v.how === 'good'
              ? ('good' as const)
              : v.how === 'old'
                ? ('bad' as const)
                : v.how === 'wait'
                  ? ('violet' as const)
                  : ('warm' as const),
        }))}
      />
      <Stats
        items={[
          ['Waits', now.waits],
          ['Old without a word', now.stale],
          ['Requests', now.asked],
        ]}
      />
      <Say>
        <b>
          {now.stale > 3
            ? 'Hardly any requests, and you’re living in the morning.'
            : now.stale
              ? !own && fresh < 3
                ? 'At one minute past six, you added a pie. At five past, it isn’t there.'
                : 'Somebody joined in the meantime, and the page doesn’t know that it doesn’t know.'
              : now.waits > 1
                ? 'Always right, and always a wait.'
                : 'You see something at once, and a blink later it’s right.'}
        </b>
      </Say>
    </>
  )
}

// ——— Two people, one dish
export function TwocooksSim({ set: _ }: { set: Sims['twocooks'] }) {
  const [how, take] = useState<m.Saving>('last'),
    [k, cook] = useState(m.kitchen),
    [mine, remember] = useState<{ noor: string[]; ben: string[] }>({ noor: [], ben: [] }),
    lost = [...mine.noor, ...mine.ben].filter((l) => !k.text.includes(l))
  const people = [
    { who: 'noor' as const, name: 'Noor', idea: ['2 onions', '3 onions'], label: 'More onions' },
    { who: 'ben' as const, name: 'Ben', idea: ['salt', 'salt\na cup of cream'], label: 'Add cream' },
  ]
  const type = (who: 'noor' | 'ben', text: string) => cook({ ...k, [who]: { ...k[who], text } })
  const save = (who: 'noor' | 'ben') => {
    const next = m.save(k, who, how)
    cook(next)
    if (!next[who].refused) remember({ ...mine, [who]: m.wrote(k[who].text) })
  }
  const reset = (h = how) => {
    take(h)
    cook(m.kitchen())
    remember({ noor: [], ben: [] })
  }
  return (
    <>
      <Goal now={{ noor: mine.noor.length, ben: mine.ben.length, lost: lost.length }} />
      <Pick
        label="When somebody saves"
        options={[
          ['last', 'the last one wins'],
          ['check', 'check the version first'],
          ['merge', 'put both together'],
        ]}
        value={how}
        set={reset}
      />
      <div className="wb-two">
        {people.map(({ who, name, idea, label }) => (
          <Win
            key={who}
            address={`${name}’s phone, version ${k[who].version}`}
            label={`${name}’s phone`}
          >
            <textarea
              className="wb-paper"
              rows={6}
              value={k[who].text}
              aria-label={`${name}’s copy`}
              spellCheck={false}
              onChange={(e) => type(who, e.target.value)}
            />
            <Row>
              <button
                onClick={() => type(who, k[who].text.replace(idea[0], idea[1]))}
                disabled={!k[who].text.includes(idea[0]) || k[who].text.includes(idea[1])}
              >
                {label}
              </button>
              <button onClick={() => save(who)} disabled={k[who].text === k[who].base}>
                {name}: save
              </button>
            </Row>
            {k[who].refused && (
              <>
                <p className="wb-line fresh">Somebody was faster: there’s a version {k.version} now.</p>
                <button onClick={() => cook(m.reconcile(k, who))}>{name}: put mine on top of it</button>
              </>
            )}
          </Win>
        ))}
      </div>
      <Win address={`on the server, version ${k.version}`} label="The recipe on the server">
        <Tags
          label="Lines on the server"
          items={k.text
            .split('\n')
            .filter(Boolean)
            .map((l) => [l, m.recipe.includes(l) ? 'dim' : 'good'] as const)}
        />
      </Win>
      <Row>
        <Reset run={() => reset()} name="A new recipe" />
      </Row>
      <Stats
        items={[
          ['Changes saved', mine.noor.length + mine.ben.length],
          ['Of these, lost', lost.length],
        ]}
      />
      <Say>
        <b>
          {lost.length
            ? `“${lost[0]}” is gone. Both of them saved, both read “Saved”, and nobody did anything wrong.`
            : k.noor.refused || k.ben.refused
              ? 'The server doesn’t take it, because it was written on top of an old version. Nothing’s lost.'
              : mine.noor.length && mine.ben.length
                ? 'More onions and cream. Both changes are in there.'
                : 'Both have the recipe open. Change something on each phone, and save both.'}
        </b>
      </Say>
    </>
  )
}

// ——— The potluck goes live
export function GoliveSim({ set: _ }: { set: Sims['golive'] }) {
  const [on, use] = useState<m.Tool[]>([]),
    [step, go] = useState(0),
    film = m.goLive(on),
    at = Math.min(step, film.length - 1),
    now = film[at],
    done = at === film.length - 1,
    right = now.phones.filter(m.agrees).length,
    [run, turn] = useClock(() => {
      go((n) => n + 1)
      return at + 1 < film.length - 1
    }, 1100)
  return (
    <>
      <Goal now={{ agree: done ? right : 0, requests: done ? now.asked : 9999 }} />
      <Picks
        label="What the app can do"
        items={m.tools}
        on={on}
        flip={(k) => {
          use(flip(on, k))
          turn(false)
          go(0)
        }}
      />
      <Transport
        on={run}
        turn={turn}
        step={() => go(at + 1)}
        reset={() => {
          turn(false)
          go(0)
        }}
        done={done}
        fresh={!at}
      />
      <Say>
        <b>{now.say}</b>
      </Say>
      <div className="wb-live">
        {m.crew.map((name, i) => (
          <div key={name} className={now.off[i] ? 'off' : ''}>
            <b>
              {name}
              {now.off[i] ? ' · no signal' : ''}
            </b>
            <Tags
              label={`On ${name}’s phone`}
              items={now.phones[i].map((d, j, all) => [d, all.indexOf(d) < j ? 'bad' : 'cool'] as const)}
            />
          </div>
        ))}
        <div className="server">
          <b>Server</b>
          <Tags
            label="On the server"
            items={now.server.map((d, j, all) => [d, all.indexOf(d) < j ? 'bad' : 'good'] as const)}
          />
        </div>
      </div>
      <Stats
        items={[
          ['Phones with the right list', `${right} of 5`],
          ['Requests and messages', en(now.asked)],
        ]}
      />
      {done && (
        <Say>
          <b>
            {right === 5
              ? now.asked > 1000
                ? 'All five agree. But they asked thousands of times, and nearly always for nothing.'
                : 'Four dishes, five phones, one list. The tunnel is forgotten.'
              : on.includes('lock')
                ? 'Nothing got mixed up, because nobody could do anything.'
                : now.server.filter((d) => d === 'pie').length > 1
                  ? 'Two pies on the list. Mina has only baked one.'
                  : !now.server.includes('bread')
                    ? 'The bread is missing. Ben thinks everybody knows about it.'
                    : 'The server has it right, and not everybody has heard about it.'}
          </b>
        </Say>
      )}
    </>
  )
}
