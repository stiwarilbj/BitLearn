import { Fragment, useMemo, useState } from 'react'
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
import { Board, Boxes, Field, Lines, Part, Pile, Result, Side, Source, TapTree, Tree } from './Reef'
import type { Sims } from './model'
import * as m from './meaning'

// ——— The brackets can go home
export function BracketshomeSim({ set: _ }: { set: Sims['bracketshome'] }) {
  const [a, one] = useState('(2 + 3) * 4'),
    [b, two] = useState('((2 + 3)) * (4)'),
    [c, put] = useState<m.Cuts>({ brackets: false, single: false, signs: false })
  const trees = [a, b].map((t) => {
      const k = m.readFull(t)
      return k && m.slim(k, c)
    }),
    [x, y] = trees,
    same = !!x && !!y && m.shape(x) === m.shape(y),
    most = Math.max(...trees.map((t) => (t ? m.count(t) : 99)))
  return (
    <>
      <Goal now={{ same: +(same && a !== b), most }} />
      <Side>
        <Field label="Text 1" value={a} max={18} set={one} />
        <Field label="Text 2" value={b} max={18} set={two} />
      </Side>
      <Row>
        <Toggle on={c.brackets} set={(brackets) => put({ ...c, brackets })}>
          Drop the brackets
        </Toggle>
        <Toggle on={c.single} set={(single) => put({ ...c, single })}>
          Skip parts with a single child
        </Toggle>
        <Toggle on={c.signs} set={(signs) => put({ ...c, signs })}>
          Move the sign up
        </Toggle>
      </Row>
      <Side wide={190}>
        {trees.map((t, i) => (
          <Part key={i} name={t ? `Text ${i + 1}: ${plural(m.count(t), 'part')}` : `Text ${i + 1}`}>
            {t ? <Tree t={t} label={`Tree of text ${i + 1}`} /> : <em>That’s no sum.</em>}
          </Part>
        ))}
      </Side>
      <Say>
        {!x || !y ? (
          <>Use numbers, brackets and the signs + - *.</>
        ) : same && a !== b ? (
          <b>
            Two different texts, and the same tree.{' '}
            {most <= 5 ? 'Nothing is left that doesn’t matter.' : ''}
          </b>
        ) : same ? (
          <>The texts are the same, so the trees are too. Change one of them.</>
        ) : (
          <>Both texts mean the same, but you wouldn’t know it from these trees.</>
        )}
      </Say>
    </>
  )
}

// ——— Three ways through a tree
export function HandwalkSim({ set: _ }: { set: Sims['handwalk'] }) {
  const [text, write] = useState('1 + 2 * (3 + 4 * 5)'),
    [taps, tap] = useState<number[]>([]),
    [walks, walk] = useState<m.Order[]>([]),
    [best, keep] = useState(9)
  const t = useMemo(() => m.numbered(text), [text]),
    c = t && m.cups(t, taps),
    all = t ? m.whole(t) : []
  const press = (id: number) => {
    const k = all.find((x) => x.id === id)!
    if (!t || !c || !m.ready(k, c.held, taps)) return
    const next = [...taps, id],
      now = m.cups(t, next)
    tap(next)
    if (now.done) keep(Math.min(best, now.most))
  }
  return (
    <>
      <Goal now={{ walks: walks.length, cups: best }} />
      <Field
        label="Sum"
        value={text}
        max={22}
        set={(s) => {
          write(s)
          tap([])
        }}
      />
      {t && c ? (
        <>
          <TapTree
            t={t}
            label="The tree. Tap a part to calculate it."
            hot={(d) => c.held.has(d.knot.id!)}
            look={({ knot: k }) => (taps.includes(k.id!) && !c.held.has(k.id!) ? 'gone' : undefined)}
            tap={(_, k) => press(k.id!)}
            name={(k) => `${k.name}, part ${k.id! + 1}`}
            on={(k) => taps.includes(k.id!)}
          />
          <Part name="Cups in use right now">
            <Pile
              label="Values that are being held"
              list={[...c.held.values()]}
              hue="cool"
              empty="No cup is in use."
            />
          </Part>
          <Row>
            <Reset run={() => tap([])} off={!taps.length} name="Empty all cups" />
          </Row>
          <Part name="Let somebody walk through it">
            <Row>
              {(
                [
                  ['first', 'Parent first'],
                  ['middle', 'Parent in the middle'],
                  ['last', 'Parent last'],
                ] as const
              ).map(([key, name]) => (
                <Do key={key} run={() => walk([...new Set([...walks, key])])}>
                  {name}
                </Do>
              ))}
            </Row>
            {walks.length > 0 && (
              <Lines
                label="What the walks wrote down"
                list={(['first', 'middle', 'last'] as const)
                  .filter((k) => walks.includes(k))
                  .map((k) => ({
                    say: m
                      .tour(t, k)
                      .map((x) => x.name)
                      .join(' '),
                    note: `parent ${k === 'middle' ? 'in the middle' : k}`,
                  }))}
              />
            )}
          </Part>
          <Stats
            items={[
              ['Most cups so far', c.most],
              ['Your best', best > 8 ? '–' : best],
            ]}
          />
        </>
      ) : null}
      <Say>
        {!t || !c ? (
          <>Use numbers, brackets and the signs + - *.</>
        ) : c.done ? (
          <b>
            {m.worth(t)}, with {plural(c.most, 'cup')}.{' '}
            {c.most > m.need(t)
              ? 'It works with fewer. Start with the side that has more to do.'
              : 'It can’t be done with fewer.'}
          </b>
        ) : !taps.length ? (
          <>Tap the numbers to pour them into cups, and tap a sign when both of its sides are ready.</>
        ) : (
          <>A sign empties two cups and fills one. A number always needs a new one.</>
        )}
      </Say>
    </>
  )
}

// ——— Which “fog” do you mean?
export function WhichoneSim({ set: _ }: { set: Sims['whichone'] }) {
  const [text, write] = useState(m.threeRules)
  const all = m.rules.map((r) => ({ ...r, ...m.wander(text, r.key) })),
    bad = all.some((a) => a.bad),
    films = all.map((a) => JSON.stringify(a.did)),
    agree =
      !bad && films.every((f) => f === films[0]) && !all.some((a) => a.did.some((d) => 'error' in d)),
    lights = all[0].did.filter((d) => 'flash' in d).length,
    uses = all[0].uses
  return (
    <>
      <Goal now={{ agree: +agree, lights }} />
      <Source code={text} set={write} />
      <Part name="If a name isn’t known inside a function, look …">
        {all.map((a) => (
          <Result key={a.key} did={a.did} name={`${a.name} (${a.say})`} />
        ))}
      </Part>
      {uses.length > 0 && (
        <Board
          label="Which line each name leads to"
          rows={uses.map((u) => `${u.name}, line ${u.line}`)}
          cols={['written', 'caller', 'handed']}
          cell={(i, j) => {
            const u = all[j].uses.find((x) => x.id === uses[i].id)
            return u?.to.length
              ? { say: `line ${u.to.join(', ')}`, hue: j && u.to[0] !== uses[i].to[0] ? 'warm' : 'good' }
              : { say: u ? 'nobody' : '–', hue: u ? 'bad' : undefined }
          }}
        />
      )}
      <Say>
        {bad ? (
          <>There’s a mistake in the program, so nothing runs.</>
        ) : agree && lights ? (
          <b>
            All three agree. The function no longer depends on where it’s called from, or on what’s
            around it.
          </b>
        ) : (
          <>One program, and the rules disagree about it. The table shows who means which line.</>
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.threeRules)} off={text === m.threeRules} name="Old text" />
      </Row>
    </>
  )
}

// ——— A pile of drawers
export function DrawersSim({ set: _ }: { set: Sims['drawers'] }) {
  const [text, write] = useState(m.drawerText),
    [at, go] = useState(0)
  const list = useMemo(() => m.drawers(text), [text]),
    ok = typeof list !== 'string',
    seen = ok ? list.slice(0, at) : [],
    now = seen[seen.length - 1],
    done = ok && at >= list.length,
    looks = seen.filter((x) => x.opened),
    deep = Math.max(0, ...looks.map((x) => x.opened)),
    wrong = seen.filter((x) => x.wrong).length,
    step = () => {
      if (ok && at < list.length) go(at + 1)
      return ok && at + 1 < list.length
    },
    [on, turn] = useClock(step, 550)
  return (
    <>
      <Goal now={{ deep: done && !wrong ? deep : 0 }} />
      <Source
        code={text}
        set={(s) => {
          turn(false)
          write(s)
          go(0)
        }}
        lit={now ? [now.line] : []}
      />
      {ok ? (
        <>
          <Transport
            on={on}
            turn={turn}
            step={step}
            reset={() => {
              turn(false)
              go(0)
            }}
            done={done}
            fresh={!at}
          />
          <Part name="The drawers. The newest one is on top.">
            <Pile
              label="The drawers"
              list={(now?.pile ?? [{ name: 'outside', things: [] }]).map((d) => (
                <Fragment key={d.name}>
                  <small>{d.name}</small> {d.things.join(', ') || '–'}
                </Fragment>
              ))}
              hot={now?.found}
              hue={now?.wrong ? 'bad' : 'cool'}
            />
          </Part>
          <Bars
            label="The work of looking"
            rows={[
              {
                name: 'Drawers opened',
                part: looks.reduce((n, x) => n + x.opened, 0) / 24,
                say: `${looks.reduce((n, x) => n + x.opened, 0)}`,
                hue: 'warm',
              },
              {
                name: 'With a list for each name',
                part: looks.length / 24,
                say: `${looks.length}`,
                hue: 'good',
              },
            ]}
          />
          <Say>
            {done ? (
              <b>
                {wrong
                  ? 'The program is through, but not every name was found.'
                  : `Every name was found. The longest search went through ${plural(deep, 'drawer')}.`}
              </b>
            ) : now ? (
              now.say
            ) : (
              <>Step through the program, line by line. No calculating yet, only names.</>
            )}
          </Say>
        </>
      ) : (
        <Say>{list}</Say>
      )}
    </>
  )
}

// ——— Used before it was written
export function TwopassesSim({ set: _ }: { set: Sims['twopasses'] }) {
  const start = Object.keys(m.crew),
    [order, sort] = useState(start),
    [noted, note] = useState<string[]>([]),
    [passes, read] = useState<1 | 2>(1)
  const all = m.calls(order, noted, passes),
    wrong = all.filter((c) => !c.ok)
  const move = (i: number, by: number) => {
    const next = [...order]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    sort(next)
  }
  return (
    <>
      <Goal now={{ passes, wrong: wrong.length, notes: noted.length }} />
      <Pick
        label="The compiler reads the file"
        options={[
          [1, 'once'],
          [2, 'twice'],
        ]}
        value={passes}
        set={read}
      />
      <Part name="The file, from top to bottom">
        <ol className="rf-file">
          {noted.length > 0 && (
            <li className="noted">
              <code>
                {noted.map((n) => (
                  <span key={n}>fn {n}() (it’ll come later)</span>
                ))}
              </code>
            </li>
          )}
          {order.map((f, i) => {
            const mine = all.filter((c) => c.from === f)
            return (
              <li key={f} className={mine.some((c) => !c.ok) ? 'bad' : undefined}>
                <code>
                  <span>
                    fn <b>{f}</b>() {'{'}
                  </span>
                  {mine.map((c) => (
                    <span key={c.to} className={c.ok ? 'ok' : 'no'}>
                      {'  '}
                      {c.to}() {c.ok ? '✓' : `who’s ${c.to}?`}
                    </span>
                  ))}
                  <span>{'}'}</span>
                </code>
                <div>
                  <Do run={() => move(i, -1)} off={!i} label={`Move ${f} up`}>
                    ↑
                  </Do>
                  <Do run={() => move(i, 1)} off={i === order.length - 1} label={`Move ${f} down`}>
                    ↓
                  </Do>
                  <Toggle
                    on={noted.includes(f)}
                    set={(on) => note(on ? [...noted, f] : noted.filter((x) => x !== f))}
                  >
                    Announce {f}
                  </Toggle>
                </div>
              </li>
            )
          })}
        </ol>
      </Part>
      <Say>
        {passes === 2 ? (
          <>
            In the first round, it only writes down which functions there are. In the second, it knows
            them all. The order doesn’t matter anymore.
          </>
        ) : wrong.length ? (
          <>
            {plural(wrong.length, 'call')} to a function that this compiler has never heard of when it
            gets there.
          </>
        ) : noted.length === 1 ? (
          <b>
            Once from top to bottom, with a single announcement. ping and pong call each other, so one of
            them always comes too early.
          </b>
        ) : (
          <>
            It works, but {plural(noted.length, 'announcement')} {noted.length === 1 ? 'is' : 'are'} more
            than you need.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Names that travel along
export function BackpacksSim({ set: _ }: { set: Sims['backpacks'] }) {
  const [p, put] = useState<m.Pack>({ one: true, what: 'variable' }),
    [rounds, go] = useState(0),
    [later, add] = useState(0),
    [ways, find] = useState<string[]>([]),
    [threes, three] = useState(false)
  const x = m.pack(p, rounds, later),
    all = rounds >= 3
  const fresh = (n: m.Pack) => {
    put(n)
    go(0)
    add(0)
  }
  const next = () => {
    const y = m.pack(p, rounds + 1, later)
    go(rounds + 1)
    if (!y.over) return
    const key = `${p.one} ${p.what}`
    if (y.says.join() === '0,1,2' && !ways.includes(key)) find([...ways, key])
    if (y.says.join() === '3,3,3') three(true)
  }
  return (
    <>
      <Goal now={{ threes: +threes, ways: ways.length }} />
      <Lines
        label="The program"
        list={[
          {
            say: `for (${p.one ? 'var' : 'let'} i = 0; i < 3; i++) {`,
            hue: rounds && !all ? 'warm' : undefined,
          },
          ...(p.what === 'value' ? [{ say: '  const own = i' }] : []),
          { say: `  lamps.push(() => ${p.what === 'value' ? 'own' : 'i'})` },
          { say: '}' },
        ]}
      />
      <Pick
        label="The variable i"
        options={[
          ['one', 'one for the whole loop'],
          ['many', 'a new one in each round'],
        ]}
        value={p.one ? 'one' : 'many'}
        set={(v) => fresh({ ...p, one: v === 'one' })}
      />
      <Pick
        label="Into the backpack goes"
        options={[
          ['variable', 'the variable itself'],
          ['value', 'a copy of its value'],
        ]}
        value={p.what}
        set={(what) => fresh({ ...p, what })}
      />
      {x.made.length > 0 && (
        <Boxes boxes={m.packBoxes(x)} label="Functions and the variables they hold on to" />
      )}
      <Row>
        <Do main run={next} off={all}>
          Next round
        </Do>
        <Do run={() => add(later + 10)} off={!all || later >= 20}>
          Add 10 to i afterward
        </Do>
        <Reset run={() => fresh(p)} off={!rounds} />
      </Row>
      {all && (
        <Part name="Now call all three functions">
          <div className="rf-calls">
            {x.says.map((v, i) => (
              <span key={i}>
                lamp {i + 1} says <b>{v}</b>
              </span>
            ))}
          </div>
        </Part>
      )}
      <Say>
        {!all ? (
          <>Each round makes one small function that’ll tell you what i is, whenever you ask.</>
        ) : (
          <>
            {x.says.join() === '3,3,3' ? (
              <b>All three hold on to the same variable, and by now, it’s 3. </b>
            ) : later && p.what === 'variable' ? (
              <b>They hold the variable, so they notice every change. </b>
            ) : (
              <b>Each function has its own number. </b>
            )}
            Works like this: {m.alikeIn(p)}.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Did you mean …?
export function DidyoumeanSim({ set: _ }: { set: Sims['didyoumean'] }) {
  const [n, put] = useState<m.Near>({ limit: 1, swaps: false, long: false }),
    [own, write] = useState('brigthnes'),
    [parts, show] = useState({ where: true, picture: true, hint: true })
  const list = m.marks(n),
    right = list.filter((x) => x.ok).length,
    word = own.trim() || 'fgo',
    s = m.suggest(word, n)
  return (
    <>
      <Goal now={{ right }} />
      <Board
        label="Eight typed words"
        cols={['meant', 'nearest', 'apart', 'hint?']}
        rows={list.map((x) => x.text)}
        cell={(i, j) => {
          const x = list[i]
          return [
            { say: x.want ?? '?' },
            { say: x.name },
            { say: x.far },
            { say: x.take ? 'yes' : 'no', hue: x.ok ? 'good' : 'bad' } as const,
          ][j]
        }}
      />
      <Slide
        label={n.long ? 'One slip for every … letters' : 'Slips that are allowed'}
        value={n.limit}
        min={1}
        max={5}
        step={1}
        show={`${n.limit}`}
        set={(limit) => put({ ...n, limit })}
      />
      <Row>
        <Toggle on={n.swaps} set={(swaps) => put({ ...n, swaps })}>
          Two swapped letters are one slip
        </Toggle>
        <Toggle on={n.long} set={(long) => put({ ...n, long })}>
          Longer words may have more
        </Toggle>
      </Row>
      <Part name="Try a typo of your own">
        <Field label="You type" value={own} max={14} set={write} />
        <Row>
          <Toggle on={parts.where} set={(where) => show({ ...parts, where })}>
            Say where
          </Toggle>
          <Toggle on={parts.picture} set={(picture) => show({ ...parts, picture })}>
            Point at it
          </Toggle>
          <Toggle on={parts.hint} set={(hint) => show({ ...parts, hint })}>
            Offer a way out
          </Toggle>
        </Row>
        <pre className="rf-message">
          {parts.where ? 'lamp.mn, line 7: ' : ''}
          <b>{`Nothing here is called ${word}.`}</b>
          {parts.picture ? `\n\n  7 | flash(${word})\n    |       ${'^'.repeat(word.length)}` : ''}
          {parts.hint
            ? `\n\n${s.take ? `Did you mean ${s.name}?` : `Known names: ${m.known.slice(0, 4).join(', ')} …`}`
            : ''}
        </pre>
      </Part>
      <Say>
        {right === 8 ? (
          <b>All eight. The five slips get the right hint, and the three strangers are left alone.</b>
        ) : (
          <>{right} of 8 are right. A wrong hint is worse than none, because somebody might follow it.</>
        )}
      </Say>
    </>
  )
}

// ——— Rename it everywhere
export function RenameallSim({ set: _ }: { set: Sims['renameall'] }) {
  const all = useMemo(() => m.spots(), []),
    [on, choose] = useState<number[]>([]),
    [next, write] = useState('beam'),
    [did, note] = useState({ right: false, caught: false })
  const good = /^[a-z]\w*$/i.test(next),
    c = useMemo(() => m.checkName(on, next), [on, next])
  if (good && c.exact && c.same && !did.right) note({ ...did, right: true })
  if (good && c.caught && !did.caught) note({ ...did, caught: true })
  let at = 0
  return (
    <>
      <Goal now={{ right: +did.right, caught: +did.caught }} />
      <Field label="New name for fog" value={next} max={10} set={write} />
      <Part name="Tap every place where line 2’s fog is meant">
        <pre className="rf-spots">
          {m.oldText.split('\n').map((row, i) => {
            const from = at
            at += row.length + 1
            const mine = all.filter((s) => s.line === i + 1)
            let done = 0
            return (
              <span key={i}>
                <i>{i + 1}</i>
                {mine.map((s, j) => {
                  const before = row.slice(done, s.at - from)
                  done = s.at - from + 3
                  const hot = on.includes(s.at)
                  return (
                    <Fragment key={s.at}>
                      {before}
                      <button
                        aria-pressed={hot}
                        aria-label={`fog in line ${i + 1}, number ${j + 1}`}
                        onClick={() => choose(hot ? on.filter((x) => x !== s.at) : [...on, s.at])}
                      >
                        {hot ? next || '…' : 'fog'}
                      </button>
                    </Fragment>
                  )
                })}
                {row.slice(done)}
              </span>
            )
          })}
        </pre>
      </Part>
      <Row>
        <Do run={() => choose(all.map((s) => s.at))}>Like a text editor</Do>
        <Do run={() => choose(all.filter((s) => s.kind !== 'part').map((s) => s.at))}>
          Whole words only
        </Do>
        <Reset run={() => choose([])} off={!on.length} name="Clear" />
      </Row>
      {c.say ? (
        <Result did={[{ error: c.say }]} />
      ) : (
        <Result did={c.did} name="The program, as it is now" />
      )}
      <Say>
        {!on.length ? (
          <>Nine times, the letters f-o-g. How many of them are the variable from line 2?</>
        ) : !good ? (
          <>That can’t be a name.</>
        ) : c.caught ? (
          <b>
            Every place is right, it compiles, and the light is different. In line 11, {next} means the
            one from line 9 now.
          </b>
        ) : c.exact && c.same ? (
          <b>Renamed. Three places, and the program does the same as before.</b>
        ) : c.exact ? (
          <>The right places, but that name can’t be used here.</>
        ) : (
          <>
            {c.missed ? `${plural(c.missed, 'place')} still to go. ` : ''}
            {c.extra ? `${plural(c.extra, 'place')} too many: something else is called fog there.` : ''}
          </>
        )}
      </Say>
    </>
  )
}
