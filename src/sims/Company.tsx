import { Fragment, useState } from 'react'
import { Check, Clock, FileText, KeyRound, Scissors, X } from 'lucide-react'
import { Face } from '../read/Tape.tsx'
import { Do, Goal, Pick, plural, Reset, Row, Say, Stats, Toggle } from './kit'
import * as m from './company'
import { Places } from './Takes.tsx'
import type { Sims } from './model'
import './tapes.css'

// Together on GitHub
export function ThreecopiesSim({ set: _ }: { set: Sims['threecopies'] }) {
  const [steps, act] = useState<m.Step[]>([]),
    c = m.copies(steps),
    full = steps.length >= m.longest
  return (
    <>
      <Goal now={{ same: c.same, both: c.both, refused: c.refused }} />
      <div className="tk-desks">
        {(['tilda', 'kofi'] as const).map((who) => {
          const name = who === 'tilda' ? 'Tilda' : 'Kofi'
          return (
            <div key={who} role="group" aria-label={name}>
              <b>
                <Face who={name[0]} /> {name}
              </b>
              {m.moves.map((what) => (
                <button key={what} disabled={full} onClick={() => act([...steps, { who, what }])}>
                  {what}
                </button>
              ))}
            </div>
          )
        })}
      </div>
      <Places list={c.places} />
      <Say>{full ? 'That’s enough for one day. Take a step back, or start over.' : c.say}</Say>
      <Row>
        <Do run={() => act(steps.slice(0, -1))} off={!steps.length}>
          One step back
        </Do>
        <Reset run={() => act([])} />
      </Row>
    </>
  )
}

export function CutrequestSim({ set: _ }: { set: Sims['cutrequest'] }) {
  const [cuts, cut] = useState<number[]>([]),
    c = m.cutUp(cuts)
  return (
    <>
      <Goal now={{ breaks: c.breaks, longest: c.longest, mixed: c.mixed }} />
      <ol className="tk-week">
        {m.pieces.map((p, i) => (
          <Fragment key={i}>
            <li data-topic={p.topic}>
              <b>{p.say}</b>
              <small>{p.lines} lines</small>
            </li>
            {i < m.pieces.length - 1 && (
              <li className="gap" data-cut={cuts.includes(i) || undefined}>
                <button
                  aria-pressed={cuts.includes(i)}
                  aria-label={'Cut after: ' + p.say}
                  onClick={() => cut(cuts.includes(i) ? cuts.filter((x) => x !== i) : [...cuts, i])}
                >
                  <Scissors />
                </button>
              </li>
            )}
          </Fragment>
        ))}
      </ol>
      <ul className="tk-queue" aria-label="The requests">
        {c.chunks.map((x, i) => (
          <li key={i} data-late={x.slot === 99 || undefined}>
            <span>
              <b>{x.say}</b>
              <small>{plural(x.lines, 'line')}</small>
            </span>
            <span className="time">
              <i style={{ width: Math.min(100, (x.minutes / 44) * 100) + '%' }} />
              {+x.minutes.toFixed(1)} min
            </span>
            <span>
              <Clock /> {x.when}
            </span>
          </li>
        ))}
      </ul>
      <Say>
        {c.breaks > 9
          ? 'At least one request is too long for a break of 20 minutes. June puts it off until Friday.'
          : c.mixed
            ? 'It fits into the breaks. But a request about several things has a name that says nothing.'
            : c.chunks.length > 5
              ? 'All short. But each one takes a few minutes to get into, and some of them belong together.'
              : 'One topic each, and June knows what it’s about from the name alone.'}
      </Say>
      <p className="tk-fine">
        A small model: ten lines take a minute, and each topic four minutes to get into. June has three
        breaks of 20 minutes a day, and a free hour on Friday.
      </p>
    </>
  )
}

const buttons = [
  ['none', 'still open'],
  ['merge', 'Merge'],
  ['squash', 'Squash'],
  ['rebase', 'Rebase'],
] as const
export function ThreehistoriesSim({ set: _ }: { set: Sims['threehistories'] }) {
  const [verse, one] = useState<m.Way>(),
    [drums, two] = useState<m.Way>(),
    a = m.agreed(verse, drums)
  return (
    <>
      <Goal now={{ ready: +a.ready, knots: a.knots, noise: a.noise, steps: a.steps }} />
      <Pick<m.Way | 'none'>
        label="Tilda’s “Second verse”: three commits, two called wip and typo"
        options={buttons}
        value={verse ?? 'none'}
        set={(w) => one(w === 'none' ? undefined : w)}
      />
      <Pick<m.Way | 'none'>
        label="June’s “Softer drums”: two clean steps"
        options={buttons}
        value={drums ?? 'none'}
        set={(w) => two(w === 'none' ? undefined : w)}
      />
      <Places list={[a.place]} />
      <Stats
        items={[
          ['New commits on main', a.commits],
          ['With two parents', a.knots],
          ['Called wip or typo', a.noise],
        ]}
      />
      <Say>
        {!a.ready
          ? 'Two requests are waiting. Choose a button for each of them.'
          : a.knots === 2
            ? 'You can still see which commits came in together. In return, the picture has two loops.'
            : !a.knots && a.steps < 2
              ? 'Very tidy. But June’s two steps can’t be taken back one by one anymore.'
              : !a.knots && !a.noise
                ? 'A straight line that you can read from top to bottom. Each request got the button that suits it.'
                : 'The songs are the same with every combination. Only the story about them is told differently.'}
      </Say>
    </>
  )
}

export function WhodecidesSim({ set: _ }: { set: Sims['whodecides'] }) {
  const [text, write] = useState(m.firstRules),
    o = m.owned(text)
  return (
    <>
      <Goal now={{ right: o.right }} />
      <label className="tk-rules">
        <b>
          <FileText /> .github/CODEOWNERS
        </b>
        <textarea
          aria-label="CODEOWNERS"
          rows={6}
          value={text}
          maxLength={400}
          spellCheck={false}
          autoCapitalize="off"
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <ul className="tk-owners" aria-label="Who has to say yes">
        {o.list.map((f) => (
          <li key={f.path} data-right={f.right || undefined}>
            <code>{f.path}</code>
            <span>
              {f.who.length ? (
                f.who.map((w) => (
                  <Fragment key={w}>
                    <Face who={w[0]?.toUpperCase() ?? '?'} /> {w[0]?.toUpperCase() + w.slice(1)}{' '}
                  </Fragment>
                ))
              ) : (
                <em>nobody in particular</em>
              )}
            </span>
            <small>{f.line ? 'line ' + f.line : ''}</small>
            {f.right ? <Check aria-label="as agreed" /> : <X aria-label="not as agreed" />}
          </li>
        ))}
      </ul>
      <Say>
        {o.strangers.length
          ? `Nobody called ${o.strangers[0]} is in this repository, so this rule wouldn’t work.`
          : o.right === m.files.length
            ? 'From the general to the special: that’s how these files are usually written.'
            : 'When several lines fit a file, only the last one counts. It isn’t the longest, and it isn’t the first.'}
      </Say>
      <Reset run={() => write(m.firstRules)} />
    </>
  )
}

const clock = (n: number) =>
  n < 60
    ? plural(n, 'minute')
    : n < 1440
      ? `${Math.floor(n / 60)} h ${n % 60} min`
      : plural(Math.round(n / 1440), 'day')
export function LeakclockSim({ set: _ }: { set: Sims['leakclock'] }) {
  const [order, act] = useState<m.Deed[]>([]),
    l = m.leaked(order),
    scale =
      Math.max(90, l.usable ?? 0, ...l.done.filter((d) => d.deed !== 'ask').map((d) => d.to)) * 1.05
  return (
    <>
      <Goal
        now={{
          usable: l.usable ?? 9999,
          history: +!l.places[1].there,
          views: +!l.places[2].there,
          steps: order.length,
        }}
      />
      <div className="tk-files tk-deeds" role="group" aria-label="What do you do?">
        {(Object.keys(m.deeds) as m.Deed[]).map((d) => (
          <button
            key={d}
            disabled={order.includes(d)}
            aria-pressed={order.includes(d)}
            onClick={() => act([...order, d])}
          >
            <span>
              <b>
                {order.includes(d) ? order.indexOf(d) + 1 + '. ' : ''}
                {m.deeds[d].name}
              </b>
              <small>{m.deeds[d].say}</small>
            </span>
            <em>{m.deeds[d].takes}</em>
          </button>
        ))}
      </div>
      <div
        className="tk-clock"
        role="img"
        aria-label={
          l.usable ? `The key could be used for ${l.usable} minutes` : 'The key can still be used'
        }
      >
        <i style={{ width: ((l.usable ?? scale) / scale) * 100 + '%' }}>
          <KeyRound /> {l.usable ? `usable for ${l.usable} min` : 'usable, and no end in sight'}
        </i>
        <div>
          <span style={{ left: 0, width: (m.noticed / scale) * 100 + '%' }} />
          {l.done
            .filter((d) => d.from < scale)
            .map((d) => (
              <b
                key={d.deed}
                data-deed={d.deed}
                style={{
                  left: (d.from / scale) * 100 + '%',
                  width: (Math.min(d.to - d.from, scale - d.from) / scale) * 100 + '%',
                }}
              >
                {order.indexOf(d.deed) + 1}
              </b>
            ))}
        </div>
        <small>It took five minutes until somebody noticed. All steps end after {clock(l.now)}.</small>
      </div>
      <ul className="tk-spots" aria-label="Where the key can still be read">
        {l.places.map((p) => (
          <li key={p.name} data-there={p.there || undefined}>
            {p.there ? <KeyRound aria-label="still there" /> : <Check aria-label="gone" />}
            {p.name}
          </li>
        ))}
      </ul>
      <Say>
        {!order.length
          ? 'A program that searches GitHub for keys has found it within the first minute. Now it’s your turn.'
          : l.usable
            ? l.usable <= 15
              ? 'The key opens nothing anymore. Whoever reads it now has a string of letters. The rest can be done calmly.'
              : 'Now it’s useless, but it worked for a long time. Everything you did before that was for tidiness.'
            : 'It looks tidier, but the stranger still has a key that works.'}
      </Say>
      <Reset run={() => act([])} />
    </>
  )
}

export function BothmindsSim({ set: _ }: { set: Sims['bothminds'] }) {
  const [text, write] = useState(m.start),
    [asked, ask] = useState<string[]>([]),
    [named, name] = useState(false),
    h = m.heard(text)
  const people = [
    {
      who: 'Tilda',
      wrote: 'I missed it twice',
      why: 'The joke is that it happens more than once. The word itself doesn’t matter to me.',
      ok: h.tilda,
    },
    {
      who: 'Kofi',
      wrote: 'I missed it, once',
      why: 'I need a short pause after “it”. The bass comes in there.',
      ok: h.kofi,
    },
    {
      who: 'June',
      wrote: 'A check that runs on every request',
      why: 'Six words at most. Otherwise nobody can sing it in one breath.',
      ok: h.june,
    },
  ]
  return (
    <>
      <Goal now={{ tilda: h.tilda, kofi: h.kofi, june: h.june, named: +named }} />
      <div className="tk-minds">
        {people.map((p) => (
          <section key={p.who} data-ok={p.ok || undefined}>
            <b>
              <Face who={p.who[0]} /> {p.who}
            </b>
            <span>{p.wrote}</span>
            {asked.includes(p.who) ? (
              <q>{p.why}</q>
            ) : (
              <button onClick={() => ask([...asked, p.who])}>Ask {p.who} why</button>
            )}
            <small>
              {p.ok ? <Check /> : <X />} {p.ok ? 'is happy with your line' : 'isn’t happy yet'}
            </small>
          </section>
        ))}
      </div>
      <label className="tk-line">
        <b>The line that goes into the song</b>
        <input value={text} maxLength={60} spellCheck={false} onChange={(e) => write(e.target.value)} />
      </label>
      <Toggle on={named} set={name}>
        Name both as authors in the commit
      </Toggle>
      <pre className="tk-message">
        {`Merge the pause and the joke\n\n${named ? 'Co-authored-by: Tilda <tilda@band.example>\nCo-authored-by: Kofi <kofi@band.example>' : '(only your own name is on it)'}`}
      </pre>
      <Say>
        {h.tilda && h.kofi && h.june
          ? named
            ? 'A line that nobody had written before, and everybody finds their idea in it.'
            : 'The line is right. In a year, somebody will want to know whose ideas these were.'
          : h.tilda && !h.kofi
            ? 'That’s Tilda’s version. Kofi’s work would be gone, and nobody would have told Kofi.'
            : h.kofi && !h.tilda
              ? 'That’s Kofi’s version. The joke is gone.'
              : h.count > 6
                ? `${h.count} words. June is out of breath.`
                : 'Look for a line that fulfills both wishes. It doesn’t have to be one of the two.'}
      </Say>
    </>
  )
}
