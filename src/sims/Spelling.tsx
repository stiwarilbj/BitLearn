import { useMemo, useState } from 'react'
import { ArrowUp } from 'lucide-react'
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
import { Bars, Grid } from './Rig'
import { Lines, looks, Part, Pile, Side, Source, States, TapStates } from './Reef'
import { spread, type Path } from '../read/plan'
import type { Sims } from './model'
import * as m from './spelling'

// ——— Where does a word end?
export function CutmarksSim({ set: _ }: { set: Sims['cutmarks'] }) {
  const [at, choose] = useState(0),
    [cuts, put] = useState<number[]>([])
  const { text, say } = m.lines[at],
    parts = m.cutUp(text, cuts),
    kinds = parts.map(m.kindOf),
    best = m.rightCuts(text).length + 1,
    bad = kinds.filter((k) => k === 'none').length,
    fine = !bad && parts.length === best
  return (
    <>
      <Goal now={{ fine: +fine, line: at + 1, pieces: parts.length }} />
      <Pick
        label="Line"
        options={m.lines.map((l, i) => [i, l.text] as const)}
        value={at}
        set={(i) => {
          choose(i)
          put([])
        }}
      />
      <div className="rf-tape" role="group" aria-label="The line. Tap between two characters to cut.">
        {[...text].map((c, i) => (
          <span key={i}>
            {i > 0 && (
              <button
                aria-label={`Cut between ${i} and ${i + 1}`}
                aria-pressed={cuts.includes(i)}
                onClick={() => put(cuts.includes(i) ? cuts.filter((x) => x !== i) : [...cuts, i])}
              />
            )}
            <b>{c === ' ' ? '␣' : c}</b>
          </span>
        ))}
      </div>
      <Part name="What you’ve cut">
        <div className="rf-words" role="group" aria-label="The pieces">
          {parts.map((p, i) => (
            <span key={i} className={kinds[i] === 'none' ? 'bad' : (looks[kinds[i]] ?? 'dim')}>
              {p.replaceAll(' ', '␣')}
              <small>{kinds[i] === 'none' ? 'no word' : kinds[i]}</small>
            </span>
          ))}
        </div>
      </Part>
      <Row>
        <Do run={() => put(m.rightCuts(text))}>Let a program cut</Do>
        <Reset run={() => put([])} off={!cuts.length} />
      </Row>
      <Say>
        {bad ? (
          <>
            {say}. {plural(bad, 'piece')} {bad === 1 ? 'isn’t' : 'aren’t'} a word of any kind yet.
          </>
        ) : fine ? (
          <b>
            {plural(parts.length, 'piece')}, and each of them means something. Nobody had to understand
            the line for that.
          </b>
        ) : (
          <>
            All of these are proper words, but {parts.length - best === 1 ? 'one cut' : 'some cuts'} went
            through the middle of something. It also works with {best} pieces.
          </>
        )}
      </Say>
    </>
  )
}

// ——— One pattern for every number
const bits: [string, string][] = [
  ['\\d', 'digit'],
  ['[a-z]', 'small letter'],
  ['\\w', 'letter or digit'],
  ['\\.', 'point'],
  ['"', 'quote'],
  ['[^"]', 'anything but a quote'],
  ['(', '('],
  [')', ')'],
  ['+', 'once or more'],
  ['*', 'any number of times'],
  ['?', 'maybe'],
]
export function PatternkitSim({ set: _ }: { set: Sims['patternkit'] }) {
  const [want, ask] = useState<m.Wanted>('whole'),
    [text, write] = useState('\\d')
  const r = m.judge(text, want)
  return (
    <>
      <Goal now={{ right: r.right, point: +(want === 'point'), quotes: +(want === 'quotes') }} />
      <Pick
        label="Describe"
        options={Object.entries(m.wanted).map(([k, w]) => [k as m.Wanted, w.name] as const)}
        value={want}
        set={ask}
      />
      <label className="rf-field">
        <span>Pattern</span>
        <input
          value={text}
          aria-label="Pattern"
          spellCheck={false}
          autoCapitalize="off"
          maxLength={40}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <Row>
        {bits.map(([s, name]) => (
          <button key={s} className="rf-bit" aria-label={'Add ' + name} onClick={() => write(text + s)}>
            <code>{s}</code>
            {name !== s && <small>{name}</small>}
          </button>
        ))}
        <Reset run={() => write('')} off={!text} name="Empty it" />
      </Row>
      <Say>{r.error ? <b>{r.error}</b> : <>In words: {r.say}.</>}</Say>
      {!!r.rows.length && (
        <Side wide={170}>
          {[true, false].map((yes) => (
            <Part key={String(yes)} name={yes ? 'These should fit' : 'These shouldn’t'}>
              <Lines
                label={yes ? 'These should fit' : 'These shouldn’t'}
                list={r.rows
                  .filter((x) => x.want === yes)
                  .map((x) => ({
                    say: x.text === '' ? '(nothing)' : x.text,
                    note: x.got ? 'fits' : 'doesn’t fit',
                    hue: x.got === x.want ? 'good' : 'bad',
                  }))}
              />
            </Part>
          ))}
        </Side>
      )}
      <Stats
        items={[['Right', `${r.right} of ${m.wanted[want].yes.length + m.wanted[want].no.length}`]]}
      />
    </>
  )
}

// ——— A walk along the letters
export function WordwalkSim({ set: _ }: { set: Sims['wordwalk'] }) {
  const [map, fix] = useState(m.broken),
    [text, write] = useState('3.14'),
    [at, go] = useState(0)
  const path = m.stroll(map.rows, text),
    done = at >= text.length,
    here = path[Math.min(at, text.length)],
    good = (s: string) => map.ends[m.stroll(map.rows, s).at(-1)!],
    right = m.samples.filter(([s, w]) => good(s) === w).length
  const [on, turn] = useClock(() => {
    if (at >= text.length) return false
    go(at + 1)
  }, 600)
  const pick = (s: string) => {
    write(s)
    go(0)
    turn(false)
  }
  const paths: Path[] = []
  map.rows.forEach((row, i) =>
    row.forEach((to, k) => {
      if (to === 4) return
      const old = paths.find((p) => p.from === m.places[i] && p.to === m.places[to])
      if (old) old.say += ', ' + m.kinds[k]
      else paths.push({ from: m.places[i], to: m.places[to], say: m.kinds[k] })
    }),
  )
  const spots = m.places.slice(0, 4).map((name, i) => ({
    name,
    x: i * 1.15,
    y: 0,
    end: map.ends[i],
    say: map.ends[i] ? 'ok to stop' : '',
  }))
  return (
    <>
      <Goal now={{ right }} />
      <TapStates
        label={`A map with four places. The walk is at ${m.places[here]}.`}
        states={spots}
        paths={paths}
        at={[m.places[here]]}
        way={(w) => at > 0 && w.from === m.places[path[at - 1]] && w.to === m.places[here]}
        name={(s) =>
          `${s}: ${map.ends[m.places.indexOf(s)] ? 'ok to stop here' : 'not an end'}. Tap to change.`
        }
        tap={(s) => fix({ ...map, ends: map.ends.map((e, i) => (m.places[i] === s ? !e : e)) })}
      />
      <div className="rf-tape still" aria-label={'The text ' + text}>
        {[...text].map((c, i) => (
          <span key={i} className={i < at ? 'read' : i === at ? 'next' : undefined}>
            <b>{c}</b>
          </span>
        ))}
      </div>
      <Transport
        on={on}
        turn={turn}
        step={() => go(at + 1)}
        reset={() => pick(text)}
        done={done}
        fresh={!at}
        play="Walk"
      />
      <div className="rf-tries" role="group" aria-label="Texts to walk">
        {m.samples.map(([s, w]) => (
          <button
            key={s}
            className={good(s) === w ? 'good' : 'bad'}
            aria-pressed={s === text}
            aria-label={`Walk ${s}. It ${w ? 'is' : 'isn’t'} a number, and the map says ${good(s) ? 'yes' : 'no'}.`}
            onClick={() => pick(s)}
          >
            {s} {good(s) ? '✓' : '✗'}
          </button>
        ))}
      </div>
      <details className="sim-more" open>
        <summary>Where each arrow leads</summary>
        <div>
          {m.places.slice(0, 4).map((name, i) => (
            <Row key={name}>
              <b className="rf-from">{name}</b>
              {m.kinds.slice(0, 2).map((k, j) => (
                <Do
                  key={k}
                  label={`From ${name} with a ${k}: ${m.places[map.rows[i][j]]}. Tap to change.`}
                  run={() =>
                    fix({
                      ...map,
                      rows: map.rows.map((r, a) =>
                        a === i ? r.map((to, b) => (b === j ? (to + 1) % 5 : to)) : r,
                      ),
                    })
                  }
                >
                  {k} → {m.places[map.rows[i][j]]}
                </Do>
              ))}
            </Row>
          ))}
        </div>
      </details>
      <Say>
        {right === 8 ? (
          <b>All eight are right. Four circles, and they’ll do for every number in the world.</b>
        ) : here === 4 ? (
          <>There’s no arrow for that. The walk is over, and the answer is no.</>
        ) : done ? (
          map.ends[here] ? (
            <>The text is used up, and it’s fine to stop at “{m.places[here]}”. So the answer is yes.</>
          ) : (
            <>The text is used up, but “{m.places[here]}” isn’t a place to stop. So the answer is no.</>
          )
        ) : (
          <>
            {right} of 8 texts get the right answer. A green tick means the map says yes. Something is
            wrong with an arrow, and with one of the ends.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Two places at once
const roadsOf = (c: m.Map1): Path[] =>
  c.roads.map((r) => ({ from: c.circles[r.from].name, to: c.circles[r.to].name, say: r.say }))
const some = ['(a|aa)*b', '(a|b)*abb', 'a*b']
export function TwolightsSim({ set: _ }: { set: Sims['twolights'] }) {
  const [look, choose] = useState(some[1]),
    [text, write] = useState('aabb'),
    [at, go] = useState(0)
  const map = useMemo(() => m.chart(m.pattern(look) as m.Pat), [look]),
    all = m.crowd(map, text),
    now = all[Math.min(at, text.length)],
    one = m.tries(map, text),
    looks = all.reduce((n, c) => n + c.length, 0),
    done = at >= text.length,
    yes = all.at(-1)!.some((i) => map.circles[i].end)
  const [on, turn] = useClock(() => {
    if (at >= text.length) return false
    go(at + 1)
  }, 600)
  const fresh = (s: string) => {
    write(s)
    go(0)
    turn(false)
  }
  return (
    <>
      <Goal now={{ tries: one.n, looks, length: text.length }} />
      <Pick
        label="Pattern"
        options={some.map((s) => [s, s] as const)}
        value={look}
        set={(s) => {
          choose(s)
          go(0)
        }}
      />
      <States
        label={`The map of ${look}. Lit: ${now.map((i) => map.circles[i].name).join(' and ') || 'nothing'}.`}
        states={spread(
          map.circles.map((c) => c.name),
          map.circles.filter((c) => c.end).map((c) => c.name),
          roadsOf(map),
        ).map((s) => ({ ...s, x: s.x * 1.1 }))}
        paths={roadsOf(map)}
        at={now.map((i) => map.circles[i].name)}
      />
      <label className="rf-field">
        <span>Text</span>
        <input
          value={text}
          aria-label="Text"
          spellCheck={false}
          autoCapitalize="off"
          maxLength={18}
          onChange={(e) => fresh(e.target.value.replace(/[^ab]/g, ''))}
        />
      </label>
      <div className="rf-tape still" aria-label={'The text ' + text}>
        {[...text].map((c, i) => (
          <span key={i} className={i < at ? 'read' : i === at ? 'next' : undefined}>
            <b>{c}</b>
          </span>
        ))}
      </div>
      <Transport
        on={on}
        turn={turn}
        step={() => go(at + 1)}
        reset={() => fresh(text)}
        done={done}
        fresh={!at}
        play="Read"
      />
      <Bars
        label="How much work it is"
        rows={[
          {
            name: 'One road at a time',
            part: one.n / Math.max(one.n, looks),
            say: plural(one.n, 'visit'),
            hue: one.n > 4 * looks ? 'bad' : 'warm',
          },
          {
            name: 'All at once',
            part: looks / Math.max(one.n, looks),
            say: plural(looks, 'visit'),
            hue: 'good',
          },
        ]}
      />
      <Say>
        {!now.length ? (
          <>No light is on anymore. From here, nothing can follow that would still fit.</>
        ) : done ? (
          yes ? (
            <>
              One of the lit circles has a double ring. The text fits, and it doesn’t matter which way.
            </>
          ) : (
            <>Lights are on, but none of them in a double ring. The text doesn’t fit.</>
          )
        ) : now.length > 1 ? (
          <>
            <b>{now.length} places at once.</b> With this letter, there was more than one arrow. Instead
            of choosing, you take them all.
          </>
        ) : (
          <>One letter at a time. Whenever two arrows carry the same letter, watch what happens.</>
        )}
      </Say>
    </>
  )
}

// ——— A name for every crowd
export function CrowdnameSim({ set: _ }: { set: Sims['crowdname'] }) {
  const [look, write] = useState('(a|b)*abb'),
    [steps, go] = useState(0)
  const p = m.pattern(look),
    letters = m.lettersOf(look),
    map = typeof p === 'string' || !letters.length ? undefined : m.chart(p),
    big = map && map.circles.length > 7,
    r = map && !big ? m.single(map, letters, steps) : undefined,
    whole = map && !big ? m.single(map, letters) : undefined,
    last = r?.log.at(-1)
  const [on, turn] = useClock(() => {
    if (r?.done !== false) return false
    go(steps + 1)
  }, 700)
  const name = (i: number) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] ?? '?',
    who = (c: number[]) => (c.length ? c.map((i) => map!.circles[i].name).join(' ') : 'nobody')
  const paths: Path[] = []
  r?.rows.forEach((row, i) =>
    row.forEach((to, k) => {
      if (to < 0) return
      const old = paths.find((q) => q.from === name(i) && q.to === name(to))
      if (old) old.say += ' ' + letters[k]
      else paths.push({ from: name(i), to: name(to), say: letters[k] })
    }),
  )
  return (
    <>
      <Goal
        now={{
          done: +!!r?.done,
          crowds: r?.crowds.length ?? 0,
          circles: map?.circles.length ?? 0,
          more: r?.done ? r.crowds.length - map!.circles.length : 0,
        }}
      />
      <label className="rf-field">
        <span>Pattern</span>
        <input
          value={look}
          aria-label="Pattern"
          spellCheck={false}
          autoCapitalize="off"
          maxLength={24}
          onChange={(e) => {
            write(e.target.value)
            go(0)
            turn(false)
          }}
        />
      </label>
      {!map || big ? (
        <Say>
          <b>
            {typeof p === 'string'
              ? p
              : big
                ? 'That map has too many circles for this page. Try a shorter pattern.'
                : 'Use small letters such as a and b.'}
          </b>
        </Say>
      ) : (
        <>
          <Part name="The map with crowds">
            <States
              label={'The first map of ' + look}
              states={spread(
                map.circles.map((c) => c.name),
                map.circles.filter((c) => c.end).map((c) => c.name),
                roadsOf(map),
              ).map((s) => ({ ...s, x: s.x * 1.1 }))}
              paths={roadsOf(map)}
              at={last ? r!.crowds[last.to].map((i) => map.circles[i].name) : ['start']}
            />
          </Part>
          <Transport
            on={on}
            turn={turn}
            step={() => go(steps + 1)}
            reset={() => go(0)}
            done={r!.done}
            fresh={!steps}
            play="Do all"
          />
          <Grid
            label="One line for every crowd"
            head={['Name', 'Who’s in it', ...letters.map((l) => 'with ' + l)]}
            rows={r!.crowds.map((c, i) => ({
              key: name(i),
              hue: r!.ends[i] ? ('good' as const) : undefined,
              cells: [
                <b key="n">{name(i)}</b>,
                who(c),
                ...r!.rows[i].map((to, k) => (to < 0 ? '?' : <span key={k}>{name(to)}</span>)),
              ],
            }))}
          />
          {r!.done && r!.crowds.length <= 8 && (
            <Part name="The new map: one circle per crowd">
              <States
                label="The new map, with exactly one place at a time"
                states={spread(
                  r!.crowds.map((_, i) => name(i)),
                  r!.crowds.flatMap((_, i) => (r!.ends[i] ? [name(i)] : [])),
                  paths,
                )}
                paths={paths}
                step={[92, 96]}
                look={(s) => (s.end ? 'good' : undefined)}
              />
            </Part>
          )}
          <Say>
            {r!.done ? (
              <b>
                {plural(map.circles.length, 'circle')} became {r!.crowds.length}. From each of them,
                exactly one arrow per letter goes out.
              </b>
            ) : last ? (
              <>
                From {name(last.from)} with {last.letter}, you’re in “{who(r!.crowds[last.to])}”.{' '}
                {last.fresh ? (
                  <>Nobody has seen that crowd yet, so it gets the name {name(last.to)}.</>
                ) : (
                  <>That’s {name(last.to)} already.</>
                )}
              </>
            ) : (
              <>
                {plural(whole!.log.length, 'question')} to answer. Each one asks: if this whole crowd
                reads this letter, who’s lit afterward?
              </>
            )}
          </Say>
        </>
      )}
    </>
  )
}

// ——— Circles that say the same
export function SamecirclesSim({ set: _ }: { set: Sims['samecircles'] }) {
  const names = 'ABCDEF',
    { letters, rows, ends } = m.roomyMap
  // Which circle each one was merged into
  const [to, merge] = useState(rows.map((_, i) => i)),
    [on, pick] = useState<number[]>([]),
    [note, tell] = useState<{ word?: string; a: number; b: number }>()
  const left = rows.map((_, i) => i).filter((i) => to[i] === i),
    best = left.length === 3
  const tap = (i: number) => {
    const next = on.includes(i) ? on.filter((x) => x !== i) : [...on, i]
    if (next.length < 2) return pick(next)
    const [a, b] = next.sort((x, y) => x - y),
      word = m.telling(rows, ends, letters, a, b)
    tell({ word, a, b })
    pick([])
    if (word === undefined) merge(to.map((t) => (t === b ? a : t)))
  }
  const paths: Path[] = []
  for (const i of left)
    rows[i].forEach((t, k) => {
      const [from, goal] = [names[i], names[to[t]]],
        old = paths.find((p) => p.from === from && p.to === goal)
      if (old) old.say += ' ' + letters[k]
      else paths.push({ from, to: goal, say: letters[k] })
    })
  const spots = [
    [0, 0],
    [1.3, 0],
    [0, 1.1],
    [1.3, 1.1],
    [2.6, 0],
    [2.6, 1.1],
  ]
  const ending = (i: number, w: string) => {
    let at = i
    for (const c of w) at = rows[at][letters.indexOf(c)]
    return ends[at]
  }
  return (
    <>
      <Goal now={{ circles: left.length }} />
      <TapStates
        label="A map. Tap two circles to compare them."
        states={left.map((i) => ({ name: names[i], x: spots[i][0], y: spots[i][1], end: ends[i] }))}
        paths={paths}
        at={on.map((i) => names[i])}
        name={(s) => 'Circle ' + s}
        on={(s) => on.includes(names.indexOf(s))}
        tap={(s) => tap(names.indexOf(s))}
        look={(s) => (s.end ? 'good' : undefined)}
      />
      <Stats
        items={[
          ['Circles', left.length],
          ['Arrows', paths.length],
        ]}
      />
      <Row>
        <Reset
          run={() => {
            merge(rows.map((_, i) => i))
            tell(undefined)
            pick([])
          }}
          off={left.length === rows.length && !on.length}
        />
      </Row>
      <Say>
        {best ? (
          <b>
            Three circles are left, and every pair of them has a word that tells them apart. It can’t get
            any smaller.
          </b>
        ) : on.length ? (
          <>{names[on[0]]} is chosen. Which other circle might say the same about every text?</>
        ) : !note ? (
          <>
            Tap two circles. The program looks for a word that ends well from one and badly from the
            other.
          </>
        ) : note.word === undefined ? (
          <>
            No word in the world tells {names[note.a]} and {names[note.b]} apart. So they’re one circle
            now.
          </>
        ) : (
          <>
            {names[note.a]} and {names[note.b]} are different.{' '}
            {note.word ? (
              <>
                Read <b>{note.word}</b> from both: {names[note.a]} says{' '}
                {ending(note.a, note.word) ? 'yes' : 'no'}, {names[note.b]} says{' '}
                {ending(note.b, note.word) ? 'yes' : 'no'}.
              </>
            ) : (
              <>One of them is an end, and the other isn’t. You don’t even need a word for that.</>
            )}
          </>
        )}
      </Say>
    </>
  )
}

// ——— The longest word wins
export function MunchSim({ set: _ }: { set: Sims['munch'] }) {
  const [order, sort] = useState([m.rules[1], m.rules[0], ...m.rules.slice(2)]),
    [longest, wish] = useState(false),
    [text, write] = useState(m.munchText)
  const list = m.munch(text, order, longest).filter((w) => w.rule?.key !== 'space'),
    kinds = list.map((w) => w.rule?.key ?? '?').join(' '),
    right = text === m.munchText && kinds === m.munchWant
  const up = (i: number) =>
    sort(order.map((r, j) => (j === i ? order[i - 1] : j === i - 1 ? order[i] : r)))
  return (
    <>
      <Goal now={{ right: +right, pieces: list.length }} />
      <label className="rf-field">
        <span>Text</span>
        <input
          value={text}
          aria-label="Text"
          spellCheck={false}
          autoCapitalize="off"
          maxLength={30}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <div className="rf-words" role="group" aria-label="What came out">
        {list.map((w, i) => (
          <span key={i} className={w.rule?.hue ?? 'bad'}>
            {w.text}
            <small>{w.rule?.name ?? 'nobody wants this'}</small>
          </span>
        ))}
      </div>
      <Toggle on={longest} set={wish}>
        Whoever can take the longest piece gets it
      </Toggle>
      <Part
        name={
          longest ? 'If two take the same length, the upper one wins' : 'The first rule that fits wins'
        }
      >
        <ol className="rf-rules">
          {order.map((r, i) => (
            <li key={r.key}>
              <button aria-label={'Move up: ' + r.name} disabled={!i} onClick={() => up(i)}>
                <ArrowUp />
              </button>
              <b>{r.name}</b>
              <code>{r.look}</code>
            </li>
          ))}
        </ol>
      </Part>
      <Say>
        {right ? (
          <b>
            One word, two names, one sign. The length decides first, and the order only when there’s a
            tie.
          </b>
        ) : kinds.includes('?') ? (
          <>
            A = is left over. Nobody has a rule for it alone, because the piece before was cut too short.
          </>
        ) : list[0]?.rule?.key === 'name' && list[0].text === 'if' ? (
          <>
            The word <b>if</b> fits two rules, and right now it’s read as a name.
          </>
        ) : list.some((w) => w.text === 'fy') ? (
          <>
            Nel has a variable called iffy. It has just been cut in two, because <b>if</b> was happy with
            the first half.
          </>
        ) : (
          <>Change the text, the order or the rule for who wins.</>
        )}
      </Say>
    </>
  )
}

// ——— Spaces that mean something
const startIndent = [
  ['while fog:', 0],
  ['if ship_near:', 4],
  ['flash(3)', 8],
  ['dark(1)', 8],
  ['ring(bell)', 4],
] as [string, number][]
export function IndentsSim({ set: _ }: { set: Sims['indents'] }) {
  const [pads, move] = useState(startIndent.map((l) => l[1])),
    [at, go] = useState(5)
  const text = startIndent.map(([s], i) => ' '.repeat(pads[i]) + s).join('\n'),
    r = m.indents(text, at < 5 ? at : Infinity),
    all = m.indents(text),
    stands = r.piles.at(-1) ?? [0]
  return (
    <>
      <Goal now={{ once: all.wrong ? 0 : all.atOnce, wrong: +!!all.wrong, deep: all.deep }} />
      <Source
        code={text}
        set={() => {}}
        lang="python"
        lit={at < 5 ? [at] : []}
        wrong={all.wrong || undefined}
      />
      {startIndent.map(([s], i) => (
        <Slide
          key={s}
          label={`Line ${i + 1}`}
          value={pads[i]}
          max={12}
          step={2}
          show={plural(pads[i], 'space')}
          set={(n) => move(pads.map((p, j) => (j === i ? n : p)))}
          off={!i}
        />
      ))}
      <Slide label="Read up to line" value={at} min={1} max={5} set={go} />
      <Side wide={170}>
        <Part name="What the next desk gets">
          <div className="rf-lines">
            {r.marks.map((k, i) => (
              <p
                key={i}
                className={
                  k.kind === 'in' ? 'cool' : k.kind === 'out' ? 'warm' : k.kind === 'bad' ? 'bad' : ''
                }
              >
                {k.kind === 'in' ? 'INDENT' : k.kind === 'out' ? 'DEDENT' : k.text}
              </p>
            ))}
          </div>
        </Part>
        <Part name="Depths that are still open">
          <Pile label="Depths that are still open" list={stands.map(String)} hue="cool" />
        </Part>
      </Side>
      <Say>
        {r.wrong ? (
          <b>
            Line {r.wrong} goes back to a depth that nobody ever opened. Python would stop here with an
            IndentationError.
          </b>
        ) : all.atOnce > 1 ? (
          <>
            One line closes <b>{all.atOnce} blocks at once</b>. Every one of them needs its own mark, or
            the next desk will lose count.
          </>
        ) : (
          <>
            Deeper than the top of the pile? One mark, and the new depth goes on top. Less deep? Take
            away.
          </>
        )}
      </Say>
    </>
  )
}
