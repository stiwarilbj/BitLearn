import { useMemo, useState } from 'react'
import {
  Do,
  Goal,
  listed,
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
import { spread } from '../read/plan'
import { Board, Field, Lines, Part, Pile, Side, Source, States, Tape, Tree } from './Reef'
import type { Sims } from './model'
import * as m from './top'
import { book, bracketed, cut, forest, type Rules } from './sentences'

const show = (way: string[]) => (way.length ? way.join(' ') : 'nothing')

// ——— One function for every rule
export function DescentSim({ set: _ }: { set: Sims['descent'] }) {
  const [text, write] = useState('2 + 3 * 4'),
    [at, go] = useState(0)
  const r = useMemo(() => m.descend(text), [text]),
    last = r.steps.length,
    now = at ? r.steps[Math.min(at, last) - 1] : undefined,
    done = at >= last,
    deep = Math.max(0, ...r.steps.slice(0, at).map((s) => s.pile.length))
  const [on, turn] = useClock(() => {
    if (done) return false
    go(at + 1)
  }, 550)
  const fresh = () => {
    go(0)
    turn(false)
  }
  return (
    <>
      <Goal now={{ deep, done: +(done && !!r.tree) }} />
      <Field
        label="Sentence"
        value={text}
        max={22}
        set={(s) => {
          write(s)
          fresh()
        }}
      />
      <Tape label={'The words ' + r.words.join(' ')} list={[...r.words, 'end']} at={now?.at ?? 0} />
      <Transport
        on={on}
        turn={turn}
        step={() => go(at + 1)}
        reset={fresh}
        done={done}
        fresh={!at}
        play="Run"
      />
      <Slide
        label="Step"
        value={Math.min(at, last)}
        max={last}
        set={go}
        show={`${Math.min(at, last)} of ${last}`}
      />
      <Side wide={190}>
        <Part name="The program">
          <Lines label="The program" list={m.listing.map((say) => ({ say }))} hot={now?.line} />
        </Part>
        <Part name="Who’s waiting for whom">
          <Pile
            label="The functions that are waiting, the newest on top"
            list={(now?.pile ?? []).map((f) => (
              <>
                <b>{f.name}()</b> {f.holds && <>has {f.holds}</>}
              </>
            ))}
            hot={(now?.pile.length ?? 0) - 1}
            hue="violet"
            empty="nobody yet"
          />
        </Part>
      </Side>
      <Say>
        {done && last ? (
          r.tree ? (
            <b>
              Finished. At the busiest moment, {plural(deep, 'function')} {deep === 1 ? 'was' : 'were'}{' '}
              on the pile.
            </b>
          ) : (
            <b>{r.error}</b>
          )
        ) : (
          (now?.say ?? 'The first function to be called is sum().')
        )}
      </Say>
      {done && r.tree && <Tree t={r.tree} label={'The finished tree: ' + bracketed(r.tree)} />}
    </>
  )
}

// ——— How far ahead do you have to look?
export function PeekwordsSim({ set: _ }: { set: Sims['peekwords'] }) {
  const [own, mark] = useState<Record<string, boolean>>({}),
    [shared, share] = useState(false),
    [pick, choose] = useState('part'),
    [seen, look] = useState(1),
    [ways, keep] = useState({ words: false, none: false })
  const extra = m.forms.filter((f) => own[f.key]).length,
    form = m.forms.find((f) => f.key === pick)!,
    line = m.spelled(form, own[pick] || form.own),
    left = m.remaining(own, line, seen),
    need = m.needed(own, shared)
  const note = (o: Record<string, boolean>, s: boolean) => {
    if (m.needed(o, s) > 1) return
    const n = m.forms.filter((f) => o[f.key]).length
    keep({ words: ways.words || (n > 0 && !s), none: ways.none || n === 0 })
  }
  return (
    <>
      <Goal now={{ both: +(ways.words && ways.none), need }} />
      <Part name="How the four kinds of lines are written">
        <Lines
          label="The four kinds of lines"
          list={m.forms.map((f) => ({ say: m.spelled(f, own[f.key] || f.own).join(' '), note: f.name }))}
        />
      </Part>
      <Row>
        {m.forms
          .filter((f) => !f.own)
          .map((f) => (
            <Toggle
              key={f.key}
              on={!!own[f.key]}
              set={(b) => {
                const o = { ...own, [f.key]: b }
                mark(o)
                note(o, shared)
              }}
            >
              {f.name}: starts with “{f.marked.split(' ')[0]}”
            </Toggle>
          ))}
        <Toggle
          on={shared}
          set={(b) => {
            share(b)
            note(own, b)
          }}
        >
          Read the shared beginning first, then decide
        </Toggle>
      </Row>
      <Pick
        label="A line comes in"
        options={m.forms.map((f) => [f.key, f.name] as const)}
        value={pick}
        set={choose}
      />
      <Slide
        label="Words you can see"
        value={Math.min(seen, line.length)}
        max={Math.min(4, line.length)}
        set={look}
      />
      <div className="rf-words" aria-label="What you can see of the line">
        {line.map((w, i) => (
          <span key={i} className={i < seen ? 'warm' : 'done'}>
            {i < seen ? w : '?'}
          </span>
        ))}
      </div>
      <Stats
        items={[
          ['Could still be', left.length === 1 ? left[0].name : plural(left.length, 'kind')],
          ['Always enough', plural(need, 'word')],
          ['New words in the language', extra],
        ]}
      />
      <Say>
        {need === 1 ? (
          shared ? (
            <>
              “It starts with a name. I’ll take that, and see what comes next.” One word is enough,
              although {extra ? 'some' : 'none'} of the lines got a word of their own.
            </>
          ) : (
            <b>
              One word, and it’s clear what’s coming. But people have to type{' '}
              {plural(extra, 'extra word')}.
            </b>
          )
        ) : (
          <>
            Some lines begin alike, so a parser has to look {need} words ahead before it knows which
            function to call.
          </>
        )}
      </Say>
    </>
  )
}

// ——— What can come first?
const firstBook = `sum → part more
more → + part more | nothing
part → number | ( sum )`
const read = (text: string) => book(text.replace(/\bnothing\b/g, 'ε'))
export function FirstafterSim({ set: _ }: { set: Sims['firstafter'] }) {
  const [text, write] = useState(firstBook),
    [at, go] = useState(0)
  const r = read(text),
    all = typeof r === 'string' ? [] : m.rounds(r),
    now = at ? all[Math.min(at, all.length) - 1] : undefined,
    done = at >= all.length
  const [on, turn] = useClock(() => {
    if (done) return false
    go(at + 1)
  }, 900)
  const chips = (which: 'first' | 'after', name: string) => {
    const l = now?.[which][name] ?? []
    return l.length ? (
      <span className="rf-words">
        {l.map((w) => (
          <span
            key={w}
            className={
              now!.fresh.includes(`${which} ${name} ${w}`) ? 'warm hot' : w === m.nothing ? '' : 'cool'
            }
          >
            {w}
          </span>
        ))}
      </span>
    ) : (
      '–'
    )
  }
  return (
    <>
      <Goal
        now={{
          minus: +(done && !!now?.first[all.length ? (r as Rules).start : '']?.includes('-')),
          done: +done,
        }}
      />
      <Source
        code={text}
        was={firstBook}
        set={(s) => {
          write(s)
          go(0)
          turn(false)
        }}
        lang="yaml"
        name="Rules"
      />
      {typeof r === 'string' ? (
        <Say>
          <b>{r}</b>
        </Say>
      ) : (
        <>
          <Transport
            on={on}
            turn={turn}
            step={() => go(at + 1)}
            reset={() => go(0)}
            done={done}
            fresh={!at}
            play="All rounds"
          />
          <div className="rf-sets">
            {r.names.map((n) => (
              <div key={n}>
                <b>{n}</b>
                <span>
                  <small>can start with</small>
                  {chips('first', n)}
                </span>
                <span>
                  <small>can be followed by</small>
                  {chips('after', n)}
                </span>
              </div>
            ))}
          </div>
          <Say>
            {!at ? (
              <>Nobody knows anything yet. Each round asks every rule once.</>
            ) : done ? (
              <b>Nothing new in the last round, so the lists are complete.</b>
            ) : now!.fresh.length ? (
              <>
                Round {at}: {plural(now!.fresh.length, 'word')} found.{' '}
                {now!.part === 'first'
                  ? 'Rules pass on what their first part can start with.'
                  : 'What follows a part is whatever the next part can start with.'}
              </>
            ) : (
              <>Nothing new. The first lists are complete, and now it’s about what can follow.</>
            )}
          </Say>
        </>
      )}
    </>
  )
}

// ——— A table instead of functions
const books = {
  sums: {
    name: 'Sums',
    text: 'sum → part more\nmore → + part more | nothing\npart → number | ( sum )',
    say: '2 + ( 3 + 4 )',
  },
  lamp: {
    name: 'Lamp',
    text: 'show → line show | nothing\nline → flash ( number ) | repeat number { show }',
    say: 'repeat 3 { flash ( 2 ) }',
  },
  clash: { name: 'A bad one', text: 'line → name = number | name ( number )', say: 'a ( 3 )' },
}
type Shelf = keyof typeof books
export function TablewalkSim({ set: _ }: { set: Sims['tablewalk'] }) {
  const [which, choose] = useState<Shelf>('sums'),
    [text, write] = useState(books.sums.say),
    [at, go] = useState(0)
  const r = useMemo(() => read(books[which].text) as Rules, [which]),
    t = useMemo(() => m.tableOf(r), [r]),
    { words, steps } = useMemo(() => m.lookup(r, text), [r, text]),
    last = steps.length - 1,
    now = steps[Math.min(at, last)],
    done = at >= last,
    [row, col] = now.cell
      ? [now.cell.slice(0, now.cell.indexOf(' ')), now.cell.slice(now.cell.indexOf(' ') + 1)]
      : ['', '']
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
      <Goal now={{ late: now.stuck ? now.at : 0, stuck: +!!now.stuck, sums: +(which === 'sums') }} />
      <Pick
        label="Rules"
        options={Object.entries(books).map(([k, b]) => [k as Shelf, b.name] as const)}
        value={which}
        set={(k) => {
          choose(k)
          write(books[k].say)
          fresh()
        }}
      />
      <Board
        label="The table: open name and next word"
        rows={t.names}
        cols={t.words}
        cell={(i, j) => {
          const c = t.cell[t.names[i] + ' ' + t.words[j]]
          return c && { say: c.map(show).join('  or  '), hue: c.length > 1 ? 'bad' : 'cool' }
        }}
        hot={now.cell ? [t.names.indexOf(row), t.words.indexOf(col)] : undefined}
      />
      <Field
        label="Sentence"
        value={text}
        max={34}
        set={(s) => {
          write(s)
          fresh()
        }}
      />
      <Tape label={'The words ' + words.join(' ')} list={[...words, 'end']} at={now.at} />
      <Transport
        on={on}
        turn={turn}
        step={() => go(at + 1)}
        reset={fresh}
        done={done}
        fresh={!at}
        play="Run"
      />
      <Part name="What’s still expected, the next one on top">
        <Pile
          label="The pile of what’s still expected"
          list={now.pile}
          hot={now.pile.length - 1}
          hue={now.stuck ? 'bad' : 'warm'}
        />
      </Part>
      <Say>
        {now.done || now.stuck ? <b>{now.say}</b> : now.say}
        {m.clashes(t) > 0 && !at && (
          <> One cell has two entries. The machine can’t know which one to take.</>
        )}
      </Say>
    </>
  )
}

// ——— The rule that never starts
export function WhofirstSim({ set: _ }: { set: Sims['whofirst'] }) {
  const [text, write] = useState(m.chainBook)
  const r = book(text)
  if (typeof r === 'string')
    return (
      <>
        <Goal now={{ loops: 9, right: 0 }} />
        <Source code={text} was={m.chainBook} set={write} lang="yaml" name="Rules" />
        <Say>
          <b>{r}</b>
        </Say>
      </>
    )
  const a = m.asks(r),
    d = m.dive(r),
    tests = m.chainGoals.map((g) => ({ ...g, got: forest(r, cut(g.text), 2).length > 0 })),
    right = tests.filter((t) => t.got === t.ok).length,
    paths = a.arrows.map(([from, to]) => ({ from, to, say: '' })),
    bad = (w: { from: string; to: string }) => a.bad.some(([x, y]) => x === w.from && y === w.to)
  return (
    <>
      <Goal now={{ loops: a.round.length, right }} />
      <Source code={text} was={m.chainBook} set={write} lang="yaml" name="Rules" />
      <Side wide={210}>
        <Part name="Who asks whom first?">
          <States
            label={'Circles: ' + (a.round.join(', ') || 'none')}
            states={spread(r.names, [], paths)}
            paths={paths}
            way={bad}
            look={(s) => (a.round.includes(s.name) ? 'bad' : 'good')}
          />
        </Part>
        <Part name="Calls before the first word">
          <Pile
            label="Calls before the first word is read"
            list={[
              ...d.pile.slice(-7).map((n) => n + '()'),
              ...(d.word ? [`takes a ${d.word}`] : ['and so on …']),
            ]}
            hue={d.word ? 'cool' : 'bad'}
          />
        </Part>
      </Side>
      <Lines
        label="Eight sentences"
        list={tests.map((t) => ({
          say: t.text,
          note: t.ok ? (t.got ? 'fits' : 'should fit') : t.got ? 'shouldn’t fit' : 'refused',
          hue: t.ok === t.got ? 'good' : 'bad',
        }))}
      />
      <Stats
        items={[
          ['Going in circles', a.round.length || 'nobody'],
          ['Sentences right', `${right} of ${tests.length}`],
        ]}
      />
      <Say>
        {a.round.length ? (
          <>
            As a description, these rules are fine. As functions, {listed(a.round)} would call each other
            until the memory is full, without reading a single word.
          </>
        ) : right === tests.length ? (
          <b>
            Same sentences as before, and every function reads a word before it can meet itself again.
          </b>
        ) : (
          <>No more circles, but some sentences got lost on the way.</>
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.chainBook)} off={text === m.chainBook} />
      </Row>
    </>
  )
}

// ——— How hard does it pull?
export function TugofwarSim({ set: _ }: { set: Sims['tugofwar'] }) {
  const [text, write] = useState('4 @ 1 * 3 + 2'),
    [p, put] = useState(m.pulls),
    [sign, choose] = useState('@')
  const r = m.tug(text, p),
    gap = 62,
    w = Math.max(200, r.words.length * gap),
    x = (i: number) => gap / 2 + i * gap,
    v = r.tree ? m.result(r.tree) : 0
  const move = (side: 0 | 1, n: number) =>
    put({ ...p, [sign]: side ? [p[sign][0], n] : [n, p[sign][1]] })
  return (
    <>
      <Goal now={{ result: r.tree ? v : -999, same: +(text.replace(/\s/g, '') === '4@1*3+2') }} />
      <Field label="Sum" value={text} set={write} max={26} />
      {r.error || !r.tree ? (
        <Say>
          <b>{r.error}</b>
        </Say>
      ) : (
        <>
          <svg
            className="rf-tug"
            viewBox={`0 0 ${w} 96`}
            style={{ maxWidth: w * 1.15 }}
            role="img"
            aria-label={'Read as ' + bracketed(r.tree)}
          >
            {r.tugs.flatMap((t) =>
              (['left', 'right'] as const).flatMap((side) => {
                const n = side === 'left' ? t.left : t.right
                if (n === undefined) return []
                const from = x(t.at),
                  to = x(t.at + (side === 'left' ? -1 : 1)),
                  wins = t.who === side || t.who === 'alone'
                return [
                  <path
                    key={side + t.at}
                    className={wins ? '' : 'weak'}
                    d={`M${from} 62Q${(from + to) / 2} 92 ${to} 62`}
                  />,
                ]
              }),
            )}
            {r.words.map((s, i) => (
              <g key={i}>
                <rect
                  x={x(i) - 17}
                  y={28}
                  width={34}
                  height={34}
                  rx={i % 2 ? 9 : 17}
                  fill={i % 2 ? '#ffcf4a' : '#9ff0c8'}
                />
                <text className="on" x={x(i)} y={51}>
                  {s}
                </text>
                {i % 2 === 1 && (
                  <>
                    <text className="num" x={x(i) - 13} y={18}>
                      {p[s][0]}
                    </text>
                    <text className="num" x={x(i) + 13} y={18}>
                      {p[s][1]}
                    </text>
                  </>
                )}
              </g>
            ))}
          </svg>
          <Tree t={r.tree} label={'The tree: ' + bracketed(r.tree)} />
          <Stats
            items={[
              ['Read as', bracketed(r.tree)],
              ['Result', +v.toFixed(3)],
            ]}
          />
        </>
      )}
      <Pick
        label="Change the pull of"
        options={Object.keys(p).map((k) => [k, k] as const)}
        value={sign}
        set={choose}
      />
      <Slide label="Pull to its left" value={p[sign][0]} max={7} set={(n) => move(0, n)} />
      <Slide label="Pull to its right" value={p[sign][1]} max={7} set={(n) => move(1, n)} />
      <Say>
        The @ takes the bigger of two numbers. Between two signs, the higher number gets what’s in the
        middle, and the green line shows who won.
      </Say>
      <Row>
        <Reset run={() => put(m.pulls)} off={JSON.stringify(p) === JSON.stringify(m.pulls)} />
      </Row>
    </>
  )
}

// ——— Try, go back, remember
export function TrynotesSim({ set: _ }: { set: Sims['trynotes'] }) {
  const [text, write] = useState('f ( 2 )'),
    [rules, change] = useState(m.tryBook),
    [notes, take] = useState(false)
  const r = book(rules)
  const a = useMemo(
    () => (typeof r === 'string' ? undefined : m.attempt(r, text, notes)),
    [rules, text, notes],
  )
  return (
    <>
      <Goal now={{ fits: +!!a?.fits, deep: m.nested(text), tries: a?.tries ?? 1e9 }} />
      <Source code={rules} was={m.tryBook} set={change} lang="yaml" name="Rules" />
      <Field label="Sentence" value={text} set={write} max={34} />
      <Toggle on={notes} set={take}>
        Write down every result, and look it up next time
      </Toggle>
      {typeof r === 'string' || !a ? (
        <Say>
          <b>{String(r)}</b>
        </Say>
      ) : (
        <>
          <Part name="How often was each rule tried at each word?">
            <Board
              label="Tries for each rule and word"
              rows={r.names}
              cols={[...a.words, 'end']}
              cell={(i, j) => {
                const n = a.count[r.names[i]][j]
                return n
                  ? {
                      say: n > 9999 ? Math.round(n / 1000) + 'k' : n,
                      hue: n === 1 ? 'good' : n < 10 ? 'warm' : 'bad',
                    }
                  : undefined
              }}
            />
          </Part>
          <Stats
            items={[
              ['Tries', a.over ? 'over 60,000' : a.tries.toLocaleString('en-US')],
              ['Looked up', a.looked],
              [
                'Read',
                a.fits
                  ? 'everything'
                  : a.end > 0
                    ? `${a.end} of ${a.words.length} words`
                    : 'not possible',
              ],
            ]}
          />
          <Say>
            {a.over ? (
              <b>Stopped. It would have tried the same things over and over for a long time.</b>
            ) : !a.fits ? (
              <>
                It stopped after {plural(Math.max(a.end, 0), 'word')}. In these rules, the bar is an
                order: the first way that fits wins, and the others are never tried.
              </>
            ) : notes ? (
              <b>Everything was read, and no rule was worked out twice at the same word.</b>
            ) : (
              <>Everything was read. Add another pair of brackets, and watch the number of tries.</>
            )}
          </Say>
        </>
      )}
      <Row>
        <Reset run={() => change(m.tryBook)} off={rules === m.tryBook} name="Old rules" />
        <Do run={() => write('( ( ( ( 2 ) ) ) )')}>Four brackets</Do>
        <Do run={() => write('f ( 2 )')}>A call</Do>
      </Row>
    </>
  )
}
