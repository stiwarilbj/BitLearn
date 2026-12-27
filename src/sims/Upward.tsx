import { useMemo, useState } from 'react'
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
import { Bars } from './Rig'
import { spread } from '../read/plan'
import { Board, Field, Lines, Outline, Part, Source, TapStates, Tape, Tree } from './Reef'
import type { Sims } from './model'
import * as m from './bottom'
import { book, bracketed, cut, lean, value, type Rules } from './sentences'

const lone = (k: Parameters<typeof lean>[0] | { name: string; kids: unknown[] }) =>
  lean(k as Parameters<typeof lean>[0])

// ——— Wait first, decide later
export function WaitdecideSim({ set: _ }: { set: Sims['waitdecide'] }) {
  const [text, write] = useState('2 + 3 * 4'),
    [log, put] = useState<m.Hand[]>([{ pile: [], at: 0 }]),
    [traps, trap] = useState(0)
  const r = m.smallSum,
    words = cut(text),
    h = log[log.length - 1],
    can = m.folds(r, h.pile, words),
    ok = useMemo(() => m.hope(r, h, words), [h, text]),
    done = m.whole1(r, h, words)
  const go = (n: m.Hand) => {
    put([...log, n])
    if (!m.hope(r, n, words) && m.hope(r, h, words)) trap(traps + 1)
  }
  return (
    <>
      <Goal now={{ done: +done, traps, long: words.length }} />
      <Field
        label="Sentence"
        value={text}
        max={20}
        set={(s) => {
          write(s)
          put([{ pile: [], at: 0 }])
          trap(0)
        }}
      />
      <Tape label={'The words ' + words.join(' ')} list={[...words, 'end']} at={h.at} />
      <Part name="The pile, lying on its side. The right end is the top.">
        <div className="rf-row">
          {h.pile.map((b, i) => (
            <div key={i}>
              <Tree t={b.tree} label={`${b.name}, number ${i + 1} on the pile`} />
            </div>
          ))}
          {!h.pile.length && <em>empty</em>}
        </div>
      </Part>
      <Row>
        <Do main run={() => go(m.take(h, words))} off={h.at >= words.length}>
          Take the next word
        </Do>
        {can.map((f) => (
          <Do key={f.name + f.way.join()} run={() => go(m.fold(h, f))}>
            {f.way.join(' ')} becomes {f.name}
          </Do>
        ))}
        <Do run={() => put(log.slice(0, -1))} off={log.length < 2}>
          One step back
        </Do>
      </Row>
      <Say>
        {done ? (
          <b>
            The whole text has become one sum, and the tree was built from its leaves up.{' '}
            {traps ? 'You also know now what a dead end looks like.' : ''}
          </b>
        ) : !ok ? (
          <b>
            A dead end.{' '}
            {log.length > 1
              ? 'You folded, or waited, at the wrong moment. Take a step back.'
              : 'These words are no sentence.'}
          </b>
        ) : can.length ? (
          <>
            You can fold what’s on top, or wait for another word. Which one is right depends on what
            comes next.
          </>
        ) : (
          <>Nothing on top can be folded yet. Take another word.</>
        )}
      </Say>
    </>
  )
}

// ——— A dot that moves
export function DotmovesSim({ set: _ }: { set: Sims['dotmoves'] }) {
  const r = m.smallSum,
    [way, go] = useState<string[]>([]),
    [met, meet] = useState(() => [m.first(r).map(m.dotted).sort().join('|')])
  const path = way.reduce<m.Item[][]>((l, w) => [...l, m.over(r, l[l.length - 1], w)], [m.first(r)]),
    items = path[path.length - 1],
    key = (i: m.Item[]) => i.map(m.dotted).sort().join('|'),
    open = items.filter((i) => i.dot < i.way.length).length,
    full = items.length - open,
    seen = met.indexOf(key(items))
  const move = (w: string) => {
    go([...way, w])
    const k = key(m.over(r, items, w))
    if (!met.includes(k)) meet([...met, k])
  }
  const [mixed, note] = useState(false)
  if (full && open && !mixed) note(true)
  return (
    <>
      <Goal now={{ mixed: +mixed, places: met.length }} />
      <Part name="Read so far">
        <div className="rf-words" aria-label="What was read so far">
          {way.length ? way.map((w, i) => <span key={i}>{w}</span>) : <em>nothing yet</em>}
        </div>
      </Part>
      <Lines
        label="Where the dot can be"
        list={items.map((i) => ({
          say: (
            <>
              {i.name} →{' '}
              {i.way.map((w, k) => (
                <span key={k}>
                  {k === i.dot && <b className="rf-dot">•</b>} {w}{' '}
                </span>
              ))}
              {i.dot === i.way.length && <b className="rf-dot">•</b>}
            </>
          ),
          note: i.dot === i.way.length ? 'complete' : i.dot ? 'halfway' : 'could start here',
          hue: i.dot === i.way.length ? 'good' : i.dot ? 'warm' : undefined,
        }))}
      />
      <Part name="What comes next?">
        <Row>
          {m.nexts(items).map((w) => (
            <Do key={w} run={() => move(w)}>
              {w}
            </Do>
          ))}
          <Do run={() => go(way.slice(0, -1))} off={!way.length}>
            One step back
          </Do>
        </Row>
      </Part>
      <Say>
        {full && open ? (
          <b>One rule is complete, and another one could still go on. The next word has to decide.</b>
        ) : full ? (
          <>The dot has reached the end. This rule is complete, so what it says can be folded.</>
        ) : (
          <>
            {plural(items.length, 'rule')} could apply at this point.{' '}
            {seen > 0 && way.length > 2
              ? 'You’ve been in exactly this situation before.'
              : 'The dot shows how much of each you’ve seen.'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— A map of everything you’ve seen
const mapBook = 'sum → sum + number | number'
export function WholemapSim({ set: _ }: { set: Sims['wholemap'] }) {
  const [text, write] = useState(mapBook),
    [show, step] = useState(1),
    [at, pick] = useState(0)
  const r = book(text.trim()),
    good = typeof r !== 'string',
    all = useMemo(() => (good ? m.circles(r as Rules, 'LR(0)', 40) : []), [text]),
    n = Math.min(show, all.length),
    done = n >= all.length,
    names = all.slice(0, n).map((_, i) => String(i)),
    paths = all
      .slice(0, n)
      .flatMap((c, i) =>
        Object.entries(c.go).flatMap(([w, to]) =>
          to < n ? [{ from: String(i), to: String(to), say: w }] : [],
        ),
      )
  // Two arrows between the same circles become one with both names.
  const joined = paths.reduce<typeof paths>((l, p) => {
    const old = l.find((x) => x.from === p.from && x.to === p.to)
    if (old) old.say += ' ' + p.say
    else l.push({ ...p })
    return l
  }, [])
  const now = Math.min(at, n - 1)
  const [on, turn] = useClock(() => {
    if (done) return false
    step(n + 1)
    pick(n)
  }, 700)
  return (
    <>
      <Goal now={{ circles: done ? all.length : 0, lines: text.trim().split('\n').length }} />
      <Source
        code={text}
        was={mapBook}
        set={(s) => {
          write(s)
          step(1)
          pick(0)
          turn(false)
        }}
        lang="yaml"
        name="Rules"
      />
      {!good ? (
        <Say>
          <b>{String(r)}</b>
        </Say>
      ) : (
        <>
          <Transport
            on={on}
            turn={turn}
            step={() => {
              step(n + 1)
              pick(n)
            }}
            reset={() => {
              step(1)
              pick(0)
            }}
            done={done}
            fresh={n === 1}
            play="Draw all"
          />
          <TapStates
            label={`The map with ${n} circles`}
            states={spread(names, [], joined)}
            paths={joined}
            at={[String(now)]}
            look={(s) => (all[+s.name].items.some((i) => i.dot === i.way.length) ? 'good' : undefined)}
            tap={(s) => pick(+s)}
            name={(s) => `Circle ${s}`}
          />
          <Part name={`What circle ${now} knows`}>
            <Lines
              label={`The rules in circle ${now}`}
              list={all[now].items.map((i) => ({
                say: m.dotted(i),
                hue: i.dot === i.way.length ? 'good' : undefined,
              }))}
            />
          </Part>
          <Say>
            {done ? (
              <b>{all.length} circles, and the map is complete. No text can lead anywhere else.</b>
            ) : (
              <>
                {plural(n, 'circle')} so far. In a green one, a rule is complete. Every arrow is a word
                or a name.
              </>
            )}
          </Say>
        </>
      )}
    </>
  )
}

// ——— Two grids and a pile
const gridBook = 'sum → sum + part | part\npart → number | ( sum )'
export function TwogridsSim({ set: _ }: { set: Sims['twogrids'] }) {
  const [text, write] = useState('2 + ( 3 + 4 )'),
    [at, go] = useState(0)
  const r = useMemo(() => book(gridBook) as Rules, []),
    g = useMemo(() => m.grids(r, 'SLR'), [r]),
    d = useMemo(() => m.drive(r, g, text), [text]),
    last = d.steps.length - 1,
    now = d.steps[Math.min(at, last)],
    done = at >= last,
    high = Math.max(...d.steps.slice(0, at + 1).map((s) => s.pile.length - 1)),
    cols = [...g.words, ...g.names]
  const [on, turn] = useClock(() => {
    if (done) return false
    go(at + 1)
  }, 650)
  const fresh = () => {
    go(0)
    turn(false)
  }
  return (
    <>
      <Goal now={{ high, done: +!!now.done }} />
      <Field
        label="Sentence"
        value={text}
        max={34}
        set={(s) => {
          write(s)
          fresh()
        }}
      />
      <Tape label={'The words ' + d.words.join(' ')} list={[...d.words, 'end']} at={now.at} />
      <Transport
        on={on}
        turn={turn}
        step={() => go(at + 1)}
        reset={fresh}
        done={done}
        fresh={!at}
        play="Run"
      />
      <Part name="Left: what to do with the next word. Right: where to go after folding.">
        <Board
          label="The two grids"
          rows={g.all.map((_, i) => i)}
          cols={cols}
          cell={(i, j) => {
            const w = cols[j],
              a = g.act[i + ' ' + w]
            if (j >= g.words.length) {
              const to = g.go[i + ' ' + w]
              return to === undefined ? undefined : { say: to, hue: 'violet' }
            }
            return (
              a && {
                say: m.told(a[0]),
                hue: a[0].do === 'take' ? 'cool' : a[0].do === 'done' ? 'good' : 'warm',
              }
            )
          }}
          hot={now.cell && [now.cell[0], cols.indexOf(now.cell[1])]}
        />
      </Part>
      <Part name="The pile: what was read, and which circle it led to">
        <div className="rf-words" aria-label="The pile, the top on the right">
          {now.pile.map((p, i) => (
            <span key={i} className={i === now.pile.length - 1 ? 'warm hot' : 'cool'}>
              {p.name || 'start'} <small>{p.at}</small>
            </span>
          ))}
        </div>
      </Part>
      <Say>{now.done || now.stuck ? <b>{now.say}</b> : now.say}</Say>
    </>
  )
}

// ——— When two moves fit
export function TwomovesSim({ set: _ }: { set: Sims['twomoves'] }) {
  const [key, choose] = useState<string>('star'),
    [how, take] = useState<m.How>('SLR'),
    [s, put] = useState<m.Settle>({}),
    [text, write] = useState('2 + 3 * 4')
  const all = useMemo(() => m.quarrels.map((q) => m.hows.map((h) => m.grids(m.bookOf(q.key), h))), []),
    g = all[m.quarrels.findIndex((q) => q.key === key)][m.hows.indexOf(how)],
    r = m.bookOf(key),
    flat = key === 'flat',
    clash = m.clashes(g),
    left = clash.filter((c) => !m.decide(c.acts, c.word, s)),
    d = flat ? m.drive(r, g, text, s) : undefined,
    tree = d?.tree && lone(d.tree)
  const level = (sign: string) => s[sign]?.level ?? 0
  const set = (sign: string, n: number) => put({ ...s, [sign]: { level: n, side: 'left' } })
  return (
    <>
      <Goal
        now={{
          sums: flat ? left.length : 99,
          result: tree ? value(tree) : -1,
          same: +(text.replace(/\s/g, '') === '2+3*4'),
        }}
      />
      <Part name="Cells with two entries. Tap one to look inside.">
        <Board
          label="Number of clashes"
          rows={m.quarrels.map((q) => q.name)}
          cols={[...m.hows]}
          cell={(i, j) => {
            const n = m.clashes(all[i][j]).length
            return {
              say: n || '0',
              hue: n ? 'bad' : 'good',
              name: `${m.quarrels[i].name} with ${m.hows[j]}: ${plural(n, 'clash', 'clashes')}`,
            }
          }}
          hot={[m.quarrels.findIndex((q) => q.key === key), m.hows.indexOf(how)]}
          tap={(i, j) => {
            choose(m.quarrels[i].key)
            take(m.hows[j])
          }}
        />
      </Part>
      <Lines
        label="The rules"
        list={m.quarrels
          .find((q) => q.key === key)!
          .text.split('\n')
          .map((say) => ({ say }))}
      />
      <Lines
        label="The clashes"
        list={
          clash.length
            ? clash.map((c) => ({
                say: `circle ${c.at}, next ${c.word}: ${c.acts.map(m.told).join(' or ')}`,
                hue: m.decide(c.acts, c.word, s) ? 'good' : 'bad',
                note: m.decide(c.acts, c.word, s)
                  ? 'settled: ' + m.told(m.decide(c.acts, c.word, s)!)
                  : 'open',
              }))
            : [{ say: 'Every cell has one entry at most.', hue: 'good' as const }]
        }
      />
      {flat && (
        <>
          <Slide
            label="Strength of +"
            value={level('+')}
            max={3}
            set={(n) => set('+', n)}
            show={String(level('+') || 'not set')}
          />
          <Slide
            label="Strength of *"
            value={level('*')}
            max={3}
            set={(n) => set('*', n)}
            show={String(level('*') || 'not set')}
          />
          <Field label="Sum" value={text} set={write} max={22} />
          {tree && !left.length && <Tree t={tree} label={'Read as ' + bracketed(tree)} />}
        </>
      )}
      <Stats
        items={[
          ['Circles on the map', g.all.length],
          ['Open clashes', left.length],
          ...(tree && !left.length ? ([['Result', value(tree)]] as [string, number][]) : []),
        ]}
      />
      <Say>
        {flat && !left.length ? (
          <b>The rules allow both, and the two numbers decide. That’s how most parser tools are used.</b>
        ) : flat ? (
          <>
            No method can help here. These rules really allow two trees, so somebody has to say which
            one.
          </>
        ) : clash.length ? (
          <>{how} doesn’t know enough about what may follow. A method to the right might.</>
        ) : (
          <>
            No clash here.{' '}
            {how === 'LR(1)'
              ? 'But compare the number of circles.'
              : 'There’s no need for a stronger method.'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— Keep going after a mistake
export function KeepgoingSim({ set: _ }: { set: Sims['keepgoing'] }) {
  const [h, put] = useState<m.Habits>({ then: 'stop', insert: false, quiet: false }),
    [which, choose] = useState(1),
    [text, write] = useState(m.patients[1].text)
  const j = m.judge(h),
    found = j.reduce((n, x) => n + x.found, 0),
    noise = j.reduce((n, x) => n + x.noise, 0),
    of = j.reduce((n, x) => n + x.of, 0),
    got = m.examine(text, h),
    own = text !== m.patients[which].text
  return (
    <>
      <Goal now={{ found, noise }} />
      <Pick
        label="Program"
        options={m.patients.map((p, i) => [i, p.name] as const)}
        value={which}
        set={(i) => {
          choose(i)
          write(m.patients[i].text)
        }}
      />
      <Source code={text} set={write} lit={got.map((g) => g.line)} />
      <Pick
        label="After a mistake"
        options={[
          ['stop', 'stop'],
          ['next', 'go on with the next word'],
          ['line', 'go on with the next line'],
        ]}
        value={h.then}
        set={(then) => put({ ...h, then })}
      />
      <Row>
        <Toggle on={h.insert} set={(insert) => put({ ...h, insert })}>
          Pretend that a missing word is there
        </Toggle>
        <Toggle on={h.quiet} set={(quiet) => put({ ...h, quiet })}>
          Complain only once per line
        </Toggle>
      </Row>
      <Part name="What the compiler says">
        <Lines
          label="The messages"
          list={
            got.length
              ? got.map((g) => ({
                  say: `line ${g.line}: ${g.say}`,
                  hue: own ? undefined : m.patients[which].wrong.includes(g.line) ? 'good' : 'bad',
                }))
              : [{ say: 'Nothing to complain about.', hue: 'good' as const }]
          }
        />
      </Part>
      <Bars
        label="All three programs"
        rows={[
          { name: 'Real mistakes found', part: found / of, say: `${found} of ${of}`, hue: 'good' },
          { name: 'Noise', part: Math.min(1, noise / of), say: plural(noise, 'message'), hue: 'bad' },
        ]}
      />
      <Say>
        {found === of && !noise ? (
          <b>
            Every real mistake, and not a single message too many. That’s three habits working together.
          </b>
        ) : found === of ? (
          <>Everything was found, but people will waste time on messages that mean nothing.</>
        ) : (
          <>Some mistakes stay hidden. They’ll only show up after the first ones are fixed.</>
        )}
      </Say>
    </>
  )
}

// ——— Read only what has changed
export function OnlychangedSim({ set: _ }: { set: Sims['onlychanged'] }) {
  const [text, write] = useState(m.longText),
    [times, copy] = useState(1),
    [did, note] = useState({ small: false, big: false })
  const a = useMemo(() => m.again(m.longText, text), [text]),
    total = a.words * 10 ** times
  return (
    <>
      <Goal now={{ small: +did.small, big: +did.big }} />
      <Source
        code={text}
        was={m.longText}
        set={(s) => {
          write(s)
          const x = m.again(m.longText, s)
          note({
            small: did.small || (!x.bad && x.lost > 0 && x.lost <= 3),
            big: did.big || (m.oneKey(m.longText, s) && x.lost >= x.old / 2),
          })
        }}
      />
      <Part name="The tree. Marked parts had to be built again.">
        <Outline t={a.tree} hot={(k) => !a.kept.has(k as never)} />
      </Part>
      <Stats
        items={[
          ['Parts of the old tree', a.old],
          ['Taken over', a.old - a.lost],
          ['Built again', a.lost],
        ]}
      />
      <Slide
        label="If the file were longer"
        value={times}
        min={0}
        max={4}
        set={copy}
        show={`${(10 ** times).toLocaleString('en-US')} ×`}
      />
      <Bars
        label="Words to read after this change"
        rows={[
          {
            name: 'Everything again',
            part: 1,
            say: total.toLocaleString('en-US') + ' words',
            hue: 'bad',
          },
          { name: 'Only what changed', part: a.read / total, say: plural(a.read, 'word'), hue: 'good' },
        ]}
      />
      <Say>
        {text === m.longText ? (
          <>
            Change something. Everything that looks the same as before is taken over from the old tree.
          </>
        ) : a.lost >= a.old / 2 ? (
          <b>
            {a.bad ? `“${a.bad.replace(/[“”]/g, '')}” ` : ''}One small change, and more than half of the
            tree is gone. That’s what your editor goes through while you type.
          </b>
        ) : (
          <>
            {plural(a.lost, 'part')} built again, always along one path from the change up to the top.
            Everything beside it stays.
          </>
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.longText)} off={text === m.longText} name="Old text" />
      </Row>
    </>
  )
}
