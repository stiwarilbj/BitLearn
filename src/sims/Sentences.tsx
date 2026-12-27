import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Count,
  Do,
  Goal,
  Pick,
  plural,
  Reset,
  Row,
  Say,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Grid } from './Rig'
import { Lamp, Lines, Part, Pile, Side, Source, States, Tree } from './Reef'
import type { Sims } from './model'
import * as m from './sentences'

// A line of text to type
const Field = (p: { label: string; value: string; set: (s: string) => void; max?: number }) => (
  <label className="rf-field">
    <span>{p.label}</span>
    <input
      value={p.value}
      aria-label={p.label}
      spellCheck={false}
      autoCapitalize="off"
      maxLength={p.max ?? 40}
      onChange={(e) => p.set(e.target.value)}
    />
  </label>
)

// ——— A rule that mentions itself
export function SelfruleSim({ set: _ }: { set: Sims['selfrule'] }) {
  const [line, put] = useState(['signal']),
    [used, count] = useState(0),
    [at, pick] = useState(0)
  const open = line.flatMap((w, i) => (w === 'signal' ? [i] : [])),
    spot = open.includes(at) ? at : open[0],
    film = m.shine(line)
  const back = () => {
    put(['signal'])
    count(0)
    pick(0)
  }
  return (
    <>
      <Goal now={{ beats: film?.length ?? 0, used }} />
      <div className="rf-words" role="group" aria-label="The line. Tap an open signal to choose it.">
        {line.map((w, i) =>
          w === 'signal' ? (
            <button
              key={i}
              className={'violet' + (i === spot ? ' hot' : '')}
              aria-pressed={i === spot}
              onClick={() => pick(i)}
            >
              signal
            </button>
          ) : (
            <span key={i} className={w === 'flash' ? 'warm' : w === 'dark' ? 'cool' : ''}>
              {w}
            </span>
          ),
        )}
      </div>
      <Part name="Replace the marked signal with …">
        <Row>
          {m.lampRules.ways.map((w) => (
            <Do
              key={w.say}
              off={spot === undefined || line.length > 26}
              run={() => {
                put([...line.slice(0, spot), ...w.to, ...line.slice(spot + 1)])
                pick(spot + w.to.indexOf('signal'))
                count(used + 1)
              }}
            >
              {w.say}
            </Do>
          ))}
          <Reset run={back} off={!used} />
        </Row>
      </Part>
      {film && <Lamp film={film} />}
      <Stats
        items={[
          ['Rules used', used],
          ['Still open', open.length],
          ['Beats', film ? film.length : '–'],
        ]}
      />
      <Say>
        {film ? (
          film.length >= 20 ? (
            <b>
              {film.length} beats from {plural(used, 'rule')}. Brackets inside brackets, and all of it
              from four short lines.
            </b>
          ) : (
            <>
              Nothing is open anymore, so this is a finished signal. Whatever is in brackets happens
              twice.
            </>
          )
        ) : !used ? (
          <>One word, and four ways to replace it. Three of them contain the word again.</>
        ) : (
          <>
            {plural(open.length, 'signal')} {open.length === 1 ? 'is' : 'are'} still open. Only the first
            way closes one for good.
          </>
        )}
      </Say>
    </>
  )
}

// ——— How this sentence came to be
export function DeriveSim({ set: _ }: { set: Sims['derive'] }) {
  const [text, write] = useState('2 + 3 * 4'),
    [side, choose] = useState<'left' | 'right'>('left'),
    [at, go] = useState(0),
    [seen, mark] = useState<string[]>([])
  const tree = useMemo(() => m.forest(m.sumRules, m.cut(text), 2)[0], [text]),
    r = tree && m.derive(tree, m.sumRules, side),
    done = !r || at >= r.steps.length - 1,
    now = r?.steps[Math.min(at, r.steps.length - 1)]
  const step = () => {
    if (!r) return
    go(at + 1)
    if (at + 2 >= r.steps.length && !seen.includes(side + text)) mark([...seen, side + text])
  }
  const [on, turn] = useClock(() => {
    if (done) return false
    step()
  }, 650)
  const fresh = () => {
    go(0)
    turn(false)
  }
  return (
    <>
      <Goal
        now={{
          both: +(seen.includes('left' + text) && seen.includes('right' + text)),
          brackets: +text.includes('('),
          steps: at,
        }}
      />
      <Field
        label="Sentence"
        value={text}
        set={(s) => {
          write(s)
          fresh()
        }}
        max={24}
      />
      <Pick
        label="Which open name first?"
        options={[
          ['left', 'the leftmost'],
          ['right', 'the rightmost'],
        ]}
        value={side}
        set={(s) => {
          choose(s)
          fresh()
        }}
      />
      {!r || !now ? (
        <Say>
          <b>These rules can’t make that sentence.</b> They only know numbers, +, * and brackets.
        </Say>
      ) : (
        <>
          <div className="rf-words" role="group" aria-label="The line so far">
            {now.line.map((w, i) => (
              <span
                key={w.id}
                className={
                  (/^(sum|part|one)$/.test(w.text) ? 'violet' : /^\d/.test(w.text) ? 'good' : 'warm') +
                  (i === now.hot ? ' hot' : '')
                }
              >
                {w.text}
              </span>
            ))}
          </div>
          <Transport on={on} turn={turn} step={step} reset={fresh} done={done} fresh={!at} play="Grow" />
          <Side>
            <Part name="The tree so far">
              <Tree
                t={m.grown(tree, m.sumRules, r.order.slice(0, at))}
                label="The tree as far as it has grown"
              />
            </Part>
            <Part name="Three rules">
              <Lines
                label="The rules"
                list={[
                  'sum → sum + part',
                  'sum → part',
                  'part → part * one',
                  'part → one',
                  'one → number',
                  'one → ( sum )',
                ].map((say) => ({ say, hue: say === now.rule ? 'warm' : undefined }))}
              />
            </Part>
          </Side>
          <Say>
            {done ? (
              seen.includes('left' + text) && seen.includes('right' + text) ? (
                <b>
                  Two different orders, {plural(at, 'step')} each, and the very same tree. That’s why the
                  tree is what counts.
                </b>
              ) : (
                <>
                  Finished after {plural(at, 'step')}. Now do it from the other side, and compare the two
                  trees.
                </>
              )
            ) : (
              <>
                Next: <b>{now.rule}</b>
              </>
            )}
          </Say>
        </>
      )}
    </>
  )
}

// ——— One sentence, two trees
export function TwotreesSim({ set: _ }: { set: Sims['twotrees'] }) {
  const [kind, choose] = useState<m.Double>('sum'),
    [text, write] = useState(m.doubles.sum.say[0]),
    [at, go] = useState(0)
  const all = useMemo(
      () => m.forest(m.book(m.doubles[kind].text) as m.Rules, m.cut(text), 500),
      [kind, text],
    ),
    i = Math.min(at, all.length - 1),
    knots = all.map((t) => (kind === 'sum' ? m.lean(t) : m.orderly(t))),
    values = new Set(knots.map((k) => (kind === 'sum' ? String(m.value(k)) : JSON.stringify(m.lit(k)))))
  return (
    <>
      <Goal now={{ trees: all.length, results: all.length ? values.size : 0 }} />
      <Pick
        label="Language"
        options={Object.entries(m.doubles).map(([k, d]) => [k as m.Double, d.name] as const)}
        value={kind}
        set={(k) => {
          choose(k)
          write(m.doubles[k].say[0])
          go(0)
        }}
      />
      <Lines
        label="The rules"
        list={m.doubles[kind].text
          .split('\n')
          .map((say) => ({ say: say.replaceAll('|', ' | ').replace(/ +/g, ' ') }))}
      />
      <Field
        label="Sentence"
        value={text}
        max={44}
        set={(s) => {
          write(s)
          go(0)
        }}
      />
      <Row>
        {m.doubles[kind].say.map((s) => (
          <Do
            key={s}
            run={() => {
              write(s)
              go(0)
            }}
          >
            {s}
          </Do>
        ))}
      </Row>
      {all.length ? (
        <>
          <div className="rf-turn">
            <Do label="Previous tree" run={() => go(i - 1)} off={!i}>
              <ChevronLeft />
            </Do>
            <b>
              Tree {i + 1} of {all.length}
            </b>
            <Do label="Next tree" run={() => go(i + 1)} off={i >= all.length - 1}>
              <ChevronRight />
            </Do>
          </div>
          <Tree t={knots[i]} label={`Tree ${i + 1}: ${kind === 'sum' ? m.bracketed(knots[i]) : ''}`} />
          {kind === 'sum' ? (
            <Say>
              Read this way: {m.bracketed(knots[i])} = <b>{+m.value(knots[i]).toFixed(2)}</b>
            </Say>
          ) : (
            <Lamp film={m.lit(knots[i])} />
          )}
          <Say>
            {all.length === 1 ? (
              <>There’s exactly one way to read this. Nothing can go wrong.</>
            ) : values.size > 1 ? (
              <>
                <b>
                  {all.length === 500 ? 'More than 500' : all.length} trees, {values.size} different
                  results.
                </b>{' '}
                The rules allow all of them.
              </>
            ) : (
              <>{all.length} trees, and this time they all mean the same. That’s luck, not a promise.</>
            )}
          </Say>
        </>
      ) : (
        <Say>
          <b>No tree at all.</b> The rules can’t make this sentence.
        </Say>
      )}
    </>
  )
}

// ——— Who holds on tighter?
const signs = ['+', '-', '*', '/', '^']
const usual: m.Hold = {
  '+': { level: 1, side: 'left' },
  '-': { level: 1, side: 'left' },
  '*': { level: 2, side: 'left' },
  '/': { level: 2, side: 'left' },
  '^': { level: 3, side: 'right' },
}
export function TighterSim({ set: _ }: { set: Sims['tighter'] }) {
  const [text, write] = useState('2 + 3 * 4 - 1'),
    [hold, put] = useState(usual)
  const k = m.grow(text, hold),
    bare = text.replace(/\s/g, ''),
    v = typeof k === 'string' ? NaN : m.value(k)
  return (
    <>
      <Goal now={{ result: Number.isFinite(v) ? v : -999, same: +(bare === '2+3*4-1') }} />
      <Field label="Sum" value={text} set={write} max={30} />
      <div className="rf-holds" role="group" aria-label="How strong each sign is">
        {signs.map((s) => (
          <div key={s}>
            <b>{s}</b>
            <Count
              label={`Strength of ${s}`}
              value={hold[s].level}
              max={4}
              set={(level) => put({ ...hold, [s]: { ...hold[s], level } })}
            />
            <Do
              label={`${s} groups from the ${hold[s].side}. Tap to change.`}
              run={() =>
                put({ ...hold, [s]: { ...hold[s], side: hold[s].side === 'left' ? 'right' : 'left' } })
              }
            >
              from the {hold[s].side}
            </Do>
          </div>
        ))}
      </div>
      {typeof k === 'string' ? (
        <Say>
          <b>{k}</b>
        </Say>
      ) : (
        <>
          <Tree t={k} label={'Read as ' + m.bracketed(k)} />
          <Stats
            items={[
              ['Read as', m.bracketed(k)],
              ['Result', Number.isFinite(v) ? +v.toFixed(3) : '–'],
            ]}
          />
        </>
      )}
      <Row>
        <Reset
          name="As in school"
          run={() => put(usual)}
          off={JSON.stringify(hold) === JSON.stringify(usual)}
        />
      </Row>
      <Say>
        Stronger signs sit lower in the tree and are done first. Between equals, the side decides who
        goes first.
      </Say>
    </>
  )
}

// ——— Whose else is it?
const inside = ['if fog', '  if ship  flash', 'else  dark']
const frames = {
  none: ['if fog', '  if ship  flash', 'else  dark'],
  inner: ['if fog {', '  if ship  flash', '  else  dark', '}'],
  outer: ['if fog {', '  if ship  flash', '}', 'else  dark'],
}
type Frame = keyof typeof frames
const hoped = ['flash', 'nothing', 'dark', 'dark']
export function WhoseelseSim({ set: _ }: { set: Sims['whoseelse'] }) {
  const [rule, choose] = useState<m.Else>('near'),
    [frame, put] = useState<Frame>('none')
  const how: m.Else = frame === 'none' ? rule : frame === 'inner' ? 'near' : 'far',
    got = m.weather.map((w) => m.lamp(how, w)),
    right = got.filter((g, i) => g === hoped[i]).length
  const tree =
    how === 'near'
      ? {
          name: 'if fog',
          kind: 'stmt',
          kids: [
            {
              name: 'if ship',
              kind: 'stmt',
              kids: [
                { name: 'flash', kind: 'leaf', kids: [] },
                { name: 'else dark', kind: 'op', kids: [] },
              ],
            },
          ],
        }
      : {
          name: 'if fog',
          kind: 'stmt',
          kids: [
            { name: 'if ship', kind: 'stmt', kids: [{ name: 'flash', kind: 'leaf', kids: [] }] },
            { name: 'else dark', kind: 'op', kids: [] },
          ],
        }
  return (
    <>
      <Goal now={{ right, near: +(rule === 'near') }} />
      <Pick
        label="The language says: an else belongs to"
        options={[
          ['near', 'the nearest if'],
          ['far', 'the first if'],
        ]}
        value={rule}
        set={choose}
      />
      <Pick
        label="Brackets"
        options={[
          ['none', 'none'],
          ['inner', 'around everything'],
          ['outer', 'only around the inner if'],
        ]}
        value={frame}
        set={put}
      />
      <Side wide={190}>
        <Part name="The text">
          <Lines
            label="The program"
            list={(frame === 'none' ? inside : frames[frame]).map((say) => ({ say }))}
          />
        </Part>
        <Part name="What the compiler sees">
          <Tree
            t={tree}
            label={how === 'near' ? 'The else hangs on the inner if' : 'The else hangs on the outer if'}
          />
        </Part>
      </Side>
      <Grid
        label="Four kinds of weather"
        head={['Fog?', 'A ship?', 'Nel hopes for', 'The lamp']}
        rows={m.weather.map((w, i) => ({
          key: String(i),
          hue: got[i] === hoped[i] ? 'good' : 'bad',
          cells: [w.fog ? 'yes' : 'no', w.ship ? 'yes' : 'no', hoped[i], got[i]],
        }))}
      />
      <Say>
        {right === 4 ? (
          rule === 'near' ? (
            <b>Four out of four. With brackets, nobody has to know the rule anymore.</b>
          ) : (
            <>Right, but only in a language that nobody uses. Nearly all of them say “the nearest if”.</>
          )
        ) : frame === 'none' ? (
          <>The text is moved in so nicely, and the compiler doesn’t look at that at all.</>
        ) : (
          <>These brackets say exactly what the language would have done anyway.</>
        )}
      </Say>
    </>
  )
}

// ——— Counting needs a pile
export function PilecountSim({ set: _ }: { set: Sims['pilecount'] }) {
  const [text, write] = useState('(())'),
    [circles, draw] = useState(3),
    [at, go] = useState(0)
  const r = m.balance(text, circles),
    now = at ? r.steps[Math.min(at, r.steps.length) - 1] : undefined,
    done = at >= r.steps.length,
    deep = now?.deep ?? 0
  const [on, turn] = useClock(() => {
    if (at >= r.steps.length) return false
    go(at + 1)
  }, 500)
  const change = (s: string) => {
    write(s)
    go(0)
    turn(false)
  }
  const names = Array.from({ length: circles + 1 }, (_, i) => String(i))
  return (
    <>
      <Goal
        now={{
          pile: +r.pileSays,
          map: +r.mapSays,
          circles,
          length: text.length,
          mixed: +(!r.pileSays && r.mapSays),
          deep: +(r.pileSays && !r.mapSays),
        }}
      />
      <Field label="Brackets" value={text} set={(s) => change(s.replace(/[^()[\]{}]/g, ''))} max={18} />
      <Count label="Circles after the start" value={circles} max={6} set={draw} />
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
        reset={() => change(text)}
        done={done}
        fresh={!at}
        play="Read"
      />
      <Part name="A map: one circle per depth">
        <States
          label={now?.lost ? 'The map is lost' : 'The map is at depth ' + deep}
          states={names.map((n, i) => ({ name: n, x: i * 1.15, y: 0, end: i === 0 }))}
          paths={names.slice(1).flatMap((n, i) => [
            { from: names[i], to: n, say: 'open' },
            { from: n, to: names[i], say: 'close' },
          ])}
          at={now?.lost ? [] : [String(deep)]}
        />
      </Part>
      <Side wide={150}>
        <Part name="A pile">
          <Pile label="The pile of open brackets" list={now?.pile ?? []} hue="warm" />
        </Part>
        <Part name="What they say">
          <Lines
            label="What they say"
            list={[
              { say: 'Map', note: r.mapSays ? 'fits' : 'doesn’t fit', hue: r.mapSays ? 'good' : 'bad' },
              {
                say: 'Pile',
                note: r.pileSays ? 'fits' : 'doesn’t fit',
                hue: r.pileSays ? 'good' : 'bad',
              },
            ]}
          />
        </Part>
      </Side>
      <Say>
        {r.pileSays && !r.mapSays ? (
          <b>
            Perfectly good brackets, and the map gets lost. It has run out of circles. Add one, and
            somebody will go one deeper.
          </b>
        ) : !r.pileSays && r.mapSays ? (
          <b>
            The map only counts how many are open. It doesn’t remember which ones, so it’s happy with
            nonsense.
          </b>
        ) : r.pileSays ? (
          <>Both agree. Now find a text where they don’t.</>
        ) : (
          <>Neither of them likes this text.</>
        )}
      </Say>
    </>
  )
}

// ——— A workbench for a small language
export function RulebenchSim({ set: _ }: { set: Sims['rulebench'] }) {
  const [text, write] = useState(m.startBook),
    [at, pick] = useState(0),
    [bare, strip] = useState(false)
  const b = useMemo(() => m.bench(text), [text]),
    now = b.rows[at]
  return (
    <>
      <Goal now={{ right: b.right }} />
      <Source code={text} was={m.startBook} set={write} lang="yaml" name="Rules" />
      {b.error || !b.rules ? (
        <Say>
          <b>{b.error}</b>
        </Say>
      ) : (
        <>
          <Lines
            label="Sentences to try. Tap one to see its tree."
            list={b.rows.map((r) => ({
              say: r.text,
              note: r.ok
                ? r.twice
                  ? 'two trees!'
                  : r.got
                    ? 'fits'
                    : 'should fit'
                : r.got
                  ? 'shouldn’t fit'
                  : 'refused',
              hue: r.got === r.ok && !(r.ok && r.twice) ? 'good' : 'bad',
            }))}
            hot={at}
            tap={pick}
          />
          {now?.tree && (
            <>
              <Tree t={m.knotOf(now.tree, b.rules)} label={'The tree of ' + now.text} />
              <Toggle on={bare} set={strip}>
                Only show the shape
              </Toggle>
              {bare && <Tree t={m.lean(now.tree)} label="The tree without the names of the rules" />}
            </>
          )}
        </>
      )}
      <Stats items={[['Right', `${b.right} of ${m.goals.length}`]]} />
      <Say>
        {b.right === m.goals.length ? (
          <b>That’s a language. Five short rules, and there’s no end to what you can say with them.</b>
        ) : (
          <>
            A bar means “or”. The names <b>number</b> and <b>name</b> stand for any word of that kind,
            and everything else that isn’t a rule stands for itself.
          </>
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.startBook)} off={text === m.startBook} />
      </Row>
    </>
  )
}
