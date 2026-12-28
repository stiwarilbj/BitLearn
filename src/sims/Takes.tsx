import { useState } from 'react'
import { Archive, Cloud, FileText, Inbox, Laptop, PenLine } from 'lucide-react'
import { Face, PastView, SheetView } from '../read/Tape.tsx'
import type { Line } from '../read/tape'
import { History } from '../run/Film'
import type { Place } from '../run/flow/film'
import { Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Key } from './Rig'
import * as m from './takes'
import type { Sims } from './model'
import './tapes.css'

// Every Version, Kept
export function ElevenSim({ set: _ }: { set: Sims['eleven'] }) {
  const [open, look] = useState<number[]>([]),
    [found, find] = useState<[number, number][]>([]),
    [looks, count] = useState(0),
    family = m.familyOf(found),
    [a, b] = open
  const press = (i: number) => {
    if (open.length !== 1 || open[0] === i) return look(open[0] === i && open.length === 1 ? [] : [i])
    look([open[0], i])
    count(looks + 1)
    if (
      m.kin(open[0], i) &&
      !found.some(([x, y]) => (x === open[0] && y === i) || (x === i && y === open[0]))
    )
      find([...found, [open[0], i]])
  }
  const page = (i: number, other?: number): Line[] =>
    m.textOf(i).map((text, n) => ({
      mark: other !== undefined && m.textOf(other)[n] !== text ? '=' : '',
      who: '',
      text,
    }))
  const apart = b === undefined ? 0 : m.apartOf(a, b)
  return (
    <>
      <Goal now={{ links: found.length, looks }} />
      <div className="tk-files" role="group" aria-label="Eight files">
        {m.copies.map((c, i) => (
          <button
            key={c.name}
            aria-pressed={open.includes(i)}
            data-done={family.includes(i) || undefined}
            onClick={() => press(i)}
          >
            <FileText />
            <span>
              <b>{c.name}</b>
              <small>{c.day}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="tk-pages">
        {[a, b].map((i, k) => (
          <section key={k}>
            <b>{i === undefined ? (k ? 'and another one' : 'Open a file') : m.copies[i].name}</b>
            <SheetView
              lines={
                i === undefined
                  ? range(6).map(() => ({ mark: '', who: '', text: '' }))
                  : page(i, k ? a : b)
              }
            />
          </section>
        ))}
      </div>
      <Say>
        {a === undefined
          ? 'Eight files, one song. Which one is the newest?'
          : b === undefined
            ? 'Now open a second one next to it.'
            : m.kin(a, b)
              ? apart
                ? 'One line differs. One of them was made from the other, so there’s a line between them now.'
                : 'Not a single line differs. Somebody has copied the file on April 2, and that’s why it looks like the newest one.'
              : apart === 1
                ? 'One line differs. Close, but there’s one that fits even better.'
                : `${plural(apart, 'line')} differ. Somebody was at work in between.`}
      </Say>
      <PastView p={m.treeOf(found)} />
      <Stats
        items={[
          ['Connected', `${found.length} of 7`],
          ['Pairs you’ve compared', looks],
        ]}
      />
      <Reset run={() => (look([]), find([]), count(0))} />
    </>
  )
}

export function BoxpackSim({ set: _ }: { set: Sims['boxpack'] }) {
  const [box, put] = useState<m.Scrap[]>([]),
    [done, commit] = useState<m.Scrap[][]>([]),
    p = m.packed(done),
    gone = done.flat(),
    desk = m.scraps.filter((s) => !gone.includes(s.key) && !box.includes(s.key))
  const strip = (k: m.Scrap, act?: () => void) => {
    const s = m.scraps.find((x) => x.key === k)!,
      inside = (
        <>
          <code>{s.file}</code>
          <span>+ {s.text}</span>
        </>
      )
    return act ? (
      <button key={k} className="tk-strip" onClick={act}>
        {inside}
      </button>
    ) : (
      <div key={k} className="tk-strip">
        {inside}
      </div>
    )
  }
  const named = (t: string[]) => (t.length > 1 ? 'Various changes' : m.topics[t[0]])
  return (
    <>
      <Goal now={{ clean: p.clean, mixed: p.mixed, leaked: p.leaked }} />
      <div className="tk-three">
        <section aria-label="Your desk">
          <b>
            <PenLine /> Your desk
          </b>
          {desk.map((s) => strip(s.key, () => put([...box, s.key])))}
          {!desk.length && <small>Nothing left</small>}
        </section>
        <section aria-label="The next commit">
          <b>
            <Inbox /> The next commit
          </b>
          {box.map((k) => strip(k, () => put(box.filter((x) => x !== k))))}
          {!box.length && <small>Empty. Tap a change to put it in.</small>}
          {!!box.length && (
            <Do run={() => (commit([...done, box]), put([]))} main>
              Commit
            </Do>
          )}
        </section>
        <section aria-label="The history">
          <b>
            <Archive /> The history
          </b>
          {done.map((c, i) => (
            <div
              key={i}
              className="tk-commit"
              data-mixed={p.topics[i].length > 1 || p.topics[i][0] === 'private' || undefined}
            >
              <strong>{named(p.topics[i])}</strong>
              {c.map((k) => (
                <span key={k}>+ {m.scraps.find((s) => s.key === k)!.text}</span>
              ))}
            </div>
          ))}
          {!done.length && <small>No commits yet</small>}
        </section>
      </div>
      <Say>
        {p.leaked
          ? 'Your note about the landlord is in the history now. Everybody who gets a copy can read it.'
          : p.mixed
            ? 'One of your commits is about several things. What would you call it? And how do you take back only one of them?'
            : done.length
              ? `${plural(p.clean, 'commit')} with one topic each. The name comes almost by itself.`
              : 'Five changes from one evening. They belong to four different things, and one of them is nobody’s business.'}
      </Say>
      <Reset run={() => (put([]), commit([]))} />
    </>
  )
}

export function FingerprintSim({ set: _ }: { set: Sims['fingerprint'] }) {
  const [cards, write] = useState<m.Card[]>(m.plot),
    [at, go] = useState(0),
    now = m.chain(cards),
    fresh = m.renamed(cards),
    set = (o: Partial<m.Card>) => write(cards.map((c, i) => (i === at ? { ...c, ...o } : c)))
  return (
    <>
      <Goal now={{ new: fresh, first: +(cards[0] !== m.plot[0]), last: +(at === 3) }} />
      <ol className="tk-chain">
        {cards.map((c, i) => {
          const other = now[i].id !== m.names[i].id
          return (
            <li key={i}>
              <button aria-pressed={i === at} onClick={() => go(i)} data-new={other || undefined}>
                <Face who={c.who[0]} />
                <b>{c.say || '(no message)'}</b>
                <code>{now[i].short}</code>
                {other && <small>was {m.names[i].short}</small>}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="tk-form">
        <label className="sim-field">
          The line that this commit adds
          <input
            value={cards[at].text}
            maxLength={40}
            spellCheck={false}
            onChange={(e) => set({ text: e.target.value })}
          />
        </label>
        <label className="sim-field">
          Its message
          <input
            value={cards[at].say}
            maxLength={30}
            spellCheck={false}
            onChange={(e) => set({ say: e.target.value })}
          />
        </label>
      </div>
      <dl className="tk-ids">
        {(
          [
            ['The text', now[at].text, m.names[at].text],
            ['The folder', now[at].folder, m.names[at].folder],
            ['The commit', now[at].id, m.names[at].id],
          ] as const
        ).map(([name, id, was]) => (
          <div key={name} data-new={id !== was || undefined}>
            <dt>{name}</dt>
            <dd>
              <code>{id}</code>
            </dd>
          </div>
        ))}
      </dl>
      <Say>
        {fresh
          ? `${plural(fresh, 'commit')} got a new name. Each of them holds the name of the one before, so a change runs through to the end.`
          : 'Everything has its original name. These are the names that real Git would give them, too.'}
      </Say>
      <Reset run={() => (write(m.plot), go(0))} />
    </>
  )
}

export function HeatsongSim({ set: _ }: { set: Sims['heatsong'] }) {
  const [at, go] = useState(9),
    [spaces, look] = useState(true),
    [line, pick] = useState(0),
    e = m.evening.list[at - 1],
    who = m.touched(at - 1, spaces),
    n = Math.min(line, e.lines.length - 1),
    way = m.trail(at - 1, n, spaces),
    kofi = who.filter((w) => m.evening.list[w].who === 'Kofi').length
  return (
    <>
      <Goal now={{ kofi, steps: way.length, at }} />
      <Slide label="Commit" value={at} set={go} min={1} max={9} />
      <Toggle on={!spaces} set={(on) => look(!on)}>
        Look past changes that only move spaces
      </Toggle>
      <p className="tk-now">
        <Face who={e.who[0]} /> <b>{e.say}</b>
      </p>
      <div className="tk-blame" role="group" aria-label="The song, with the last author of each line">
        {e.lines.map((l, i) => {
          const c = m.evening.list[who[i]]
          return (
            <button
              key={i}
              aria-pressed={i === n}
              onClick={() => pick(i)}
              data-fresh={who[i] === at - 1 || undefined}
            >
              <Face who={c.who[0]} />
              <small>{c.say}</small>
              <span style={{ paddingLeft: l.search(/\S/) * 5 }}>{l.trim()}</span>
            </button>
          )
        })}
      </div>
      <Say>
        {kofi > 2 && spaces
          ? `Kofi seems to have written ${kofi} of ${e.lines.length} lines. Git only knows who has touched a line last.`
          : `“${e.lines[n].trim()}” ${way.length > 1 ? `was written ${way.length} times:` : 'was written once and never touched again:'}`}
      </Say>
      {!(kofi > 2 && spaces) && (
        <ol className="tk-trail">
          {way.map((w) => (
            <li key={w.at}>
              <Face who={m.evening.list[w.at].who[0]} />
              <span>
                <b>{w.text.trim()}</b>
                <small>
                  commit {w.at + 1}: {m.evening.list[w.at].say}
                </small>
              </span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

// What everybody has, side by side. The commits come from the practice Git, and so do its answers.
export function Places({ list }: { list: Place[] }) {
  return (
    <div className="tk-places film" data-many={list.length > 1 || undefined}>
      {list.map((p) => (
        <section key={p.name} aria-label={p.name} data-server={p.server}>
          <header>
            <b>
              {p.server ? <Cloud /> : <Laptop />}
              {p.name}
            </b>
            {p.note && <small>{p.note}</small>}
          </header>
          <History p={p} />
        </section>
      ))}
    </div>
  )
}
export function FourwaysSim({ set: _ }: { set: Sims['fourways'] }) {
  const [what, meet] = useState<m.Mishap>('desk'),
    [how, act] = useState<m.Undo>(),
    [done, mark] = useState<m.Mishap[]>([]),
    u = m.undone(what, how)
  return (
    <>
      <Goal now={{ fixed: done.length }} />
      <Pick
        label="What happened"
        options={(Object.keys(m.mishaps) as m.Mishap[]).map(
          (k) => [k, (done.includes(k) ? '✓ ' : '') + m.mishaps[k].name] as const,
        )}
        value={what}
        set={(k) => (meet(k), act(undefined))}
      />
      <Say>{m.mishaps[what].say}</Say>
      <div className="tk-commands" role="group" aria-label="Commands">
        {(Object.keys(m.undos) as m.Undo[]).map((k) => (
          <button
            key={k}
            aria-pressed={how === k}
            onClick={() => {
              act(k)
              if (m.undone(what, k).fixed && !done.includes(what)) mark([...done, what])
            }}
          >
            {m.undos[k]}
          </button>
        ))}
      </div>
      <div className="tk-desk">
        <section>
          <b>
            <PenLine /> Your ferry.txt
          </b>
          <SheetView
            lines={u.text
              .trimEnd()
              .split('\n')
              .map((text) => ({
                mark: m.mishaps[what].want.includes(text + '\n') ? '' : '-',
                who: '',
                text,
              }))}
          />
        </section>
        <Places list={[u.places[1], u.places[0], u.places[2]]} />
      </div>
      <Say>
        {how
          ? u.say
          : 'Choose a command. After it, you push, and Kofi pulls, so you also see what the others get.'}
      </Say>
    </>
  )
}

export function WrongcommandSim({ set: _ }: { set: Sims['wrongcommand'] }) {
  const [every, commit] = useState(8),
    [push, send] = useState<m.Push>('never'),
    [day, wait] = useState(1),
    r = m.rescue(every, push, day)
  return (
    <>
      <Goal now={{ lost: r.lost, day, every }} />
      <Slide label="A commit every … hours" value={every} set={commit} min={1} max={12} />
      <Pick
        label="Push"
        options={[
          ['never', 'never'],
          ['evening', 'every evening'],
          ['always', 'after each commit'],
        ]}
        value={push}
        set={send}
      />
      <Slide label="Days until you notice" value={day} set={wait} min={0} max={60} />
      <div
        className="tk-hours"
        role="img"
        aria-label={`${r.back} of 23 hours can be saved, ${r.lost} are lost`}
      >
        {[0, 8, 16].map((from, d) => (
          <div key={from}>
            <small>Day {d + 1}</small>
            {range(8).map((i) => {
              const h = from + i + 1
              if (h > m.worked) return <i key={h} data-kind="end" />
              return (
                <i key={h} data-kind={h <= r.back ? 'safe' : 'lost'}>
                  {r.commits.includes(h) && <u data-sent={r.sent.includes(h) || undefined} />}
                </i>
              )
            })}
          </div>
        ))}
      </div>
      <Key
        items={[
          ['comes back', 'good'],
          ['gone', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['Work that’s lost', plural(r.lost, 'hour')],
          [
            'Where the rest comes from',
            { reflog: 'the reflog', server: 'GitHub', nowhere: 'nowhere' }[r.from],
          ],
        ]}
      />
      <Say>
        {r.from === 'nowhere'
          ? day >= m.grace
            ? 'Thirty days are over, and the next cleanup has thrown the commits away. Nobody else has a copy.'
            : 'Not one commit in three days. Git has never seen any of this, so it can’t give it back.'
          : r.from === 'reflog'
            ? `\`git reset --hard\` has only moved the note away. Your last commit is still there, and you’ve got ${plural(m.grace - day, 'day')} to fetch it.`.replaceAll(
                '`',
                '',
              )
            : 'Your laptop has forgotten everything, but what you’ve pushed is still on GitHub.'}
      </Say>
    </>
  )
}
