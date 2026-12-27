import { useMemo, useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, type Hue } from './Rig'
import { Field, Lines, Part, Result, Side, Source, TapBoxes, Tree } from './Reef'
import type { Sims } from './model'
import * as m from './proof'

const big = (n: number) => n.toLocaleString('en-US')

// ——— Programs nobody wrote
const spiceNames: Record<m.Spice, string> = {
  minus: 'Minus',
  negative: 'Negative numbers',
  divide: 'Divisions',
  huge: 'Huge numbers',
  if: '“if”',
  loop: 'Loops',
}
const partNames: Record<m.Part, string> = {
  fold: 'Works things out in advance',
  cheaper: 'Turns “times” into a shift',
  half: 'Turns “divided by” into a shift',
  twin: 'Does the same sum only once',
  less: 'Compares by subtracting',
  hoist: 'Moves things out of the loop',
  drop: 'Throws away leftovers',
}
export function DicehuntSim({ set: _ }: { set: Sims['dicehunt'] }) {
  const [mix, stir] = useState<m.Spice[]>([]),
    [size, grow] = useState(6),
    [rolled, count] = useState(0),
    [bad, keep] = useState<m.Slip[]>([...m.slips]),
    [find, catch_] = useState<m.Find>(),
    [used, add] = useState<Partial<Record<m.Part, number>>>({}),
    [round, turn] = useState(0)
  const found = m.slips.length - bad.length + (find ? 1 : 0)
  const roll = () => {
    const r = m.hunt(rolled, 100, mix, size, bad)
    count(rolled + r.done)
    turn(r.done)
    catch_(r.find)
    add(
      Object.fromEntries(m.parts.map((p) => [p, (used[p] ?? 0) + (r.used[p] ?? 0)])) as Partial<
        Record<m.Part, number>
      >,
    )
  }
  return (
    <>
      <Goal now={{ found, rolled }} />
      <Part name="What may be in the programs, besides plus, times and “show”?">
        <Row>
          {m.spices.map((s) => (
            <Toggle
              key={s}
              on={mix.includes(s)}
              set={() => stir(mix.includes(s) ? mix.filter((x) => x !== s) : [...mix, s])}
            >
              {spiceNames[s]}
            </Toggle>
          ))}
        </Row>
      </Part>
      <Slide label="Lines per program" value={size} min={4} max={14} set={grow} />
      <Row>
        <Do main run={roll} off={!!find}>
          Roll 100 programs
        </Do>
        <Reset
          run={() => {
            count(0)
            keep([...m.slips])
            catch_(undefined)
            add({})
            turn(0)
          }}
          off={!rolled}
        />
      </Row>
      <p
        className="rf-rolls"
        role="img"
        aria-label={`${plural(round, 'program')} in this round, ${find ? 'the last one with two different results' : 'all with the same result twice'}`}
      >
        {Array.from({ length: 100 }, (_, i) => (
          <i key={i} className={i >= round ? '' : find && i === round - 1 ? 'bad' : 'good'} />
        ))}
      </p>
      <Side>
        <Part name="How often did each part have something to do?">
          <Lines
            label="Parts of the compiler"
            list={m.parts.map((p) => {
              const fixed = m.slips.includes(p as m.Slip) && !bad.includes(p as m.Slip)
              return {
                say: partNames[p],
                note: fixed ? 'repaired' : used[p] ? `${big(used[p])}×` : 'never',
                hue: find?.slip === p ? 'bad' : fixed ? 'good' : undefined,
              }
            })}
          />
        </Part>
        {find ? (
          <div className="rf-col">
            <Part name={`Program ${big(find.nth)}`}>
              <Lines
                label="The program with two results"
                list={find.text.split('\n').map((say) => ({ say }))}
              />
            </Part>
            <Stats
              items={[
                ['As it is', find.plain],
                ['Improved', find.better],
              ]}
            />
            <Do
              main
              run={() => {
                keep(bad.filter((b) => b !== find.slip))
                catch_(undefined)
                turn(0)
              }}
            >
              Repair it and go on
            </Do>
          </div>
        ) : (
          <Stats
            items={[
              ['Programs', big(rolled)],
              ['Mistakes found', `${found} of ${m.slips.length}`],
            ]}
          />
        )}
      </Side>
      <Say>
        {find ? (
          <b>Two different results for the same program. One of them has to be wrong.</b>
        ) : found === m.slips.length ? (
          <b>All three are gone, after {big(rolled)} programs. Nobody had to think of a single one.</b>
        ) : !rolled ? (
          <>Each program runs twice: as it is, and improved. Both have to do the same.</>
        ) : m.slips.some((s) => bad.includes(s) && !used[s]) ? (
          <>
            {big(rolled)} programs, and there are parts that have never had anything to do. Dice only
            find what they can hit.
          </>
        ) : (
          <>Each part has been used. But maybe not yet with the numbers that hurt.</>
        )}
      </Say>
    </>
  )
}

// ——— Make it smaller
const verdictHue: Record<m.Verdict, Hue> = { wrong: 'bad', right: 'cool', broken: 'dim' }
const lines = m.longText.split('\n')
export function SmallcaseSim({ set: _ }: { set: Sims['smallcase'] }) {
  const all = lines.map((_, i) => i),
    [kept, keep] = useState(all),
    [off, choose] = useState<number[]>([]),
    [tries, note] = useState<m.Attempt[]>([]),
    now = useMemo(() => m.compare(kept.map((i) => lines[i]).join('\n'), ['half'])!, [kept])
  const last = tries.at(-1)
  return (
    <>
      <Goal now={{ lines: kept.length, tries: tries.length || 99 }} />
      <Side>
        <div className="rf-col">
          <Part name="Tap the lines you want to take out">
            <ol className="rf-prune" aria-label="The program">
              {all.map((i) => (
                <li key={i}>
                  <button
                    className={kept.includes(i) ? (off.includes(i) ? 'off' : '') : 'gone'}
                    disabled={!kept.includes(i)}
                    aria-pressed={off.includes(i)}
                    onClick={() => choose(off.includes(i) ? off.filter((x) => x !== i) : [...off, i])}
                  >
                    <small>{i + 1}</small>
                    <code>{lines[i]}</code>
                  </button>
                </li>
              ))}
            </ol>
          </Part>
          <Row>
            <Do
              main
              off={!off.length}
              run={() => {
                const a = m.attempt(kept.filter((i) => !off.includes(i)))
                note([...tries, a])
                if (a.verdict === 'wrong') keep(a.kept)
                choose([])
              }}
            >
              Try without them
            </Do>
            <Do
              off={tries.length > 0}
              run={() => {
                const t = m.shrink(all)
                note(t)
                keep(t.findLast((a) => a.verdict === 'wrong')!.kept)
                choose([])
              }}
            >
              Let the machine do it
            </Do>
            <Reset
              run={() => {
                keep(all)
                choose([])
                note([])
              }}
              off={!tries.length && !off.length}
            />
          </Row>
        </div>
        <div className="rf-col">
          <Stats
            items={[
              ['As it is', m.heard(now.plain)],
              ['Improved', m.heard(now.better)],
            ]}
          />
          <Part name="Attempts: each row is one, each box a line">
            <div className="rf-tries" role="img" aria-label={plural(tries.length, 'attempt')}>
              {tries.map((t, k) => (
                <p key={k} className={verdictHue[t.verdict]}>
                  {all.map((i) => (
                    <i key={i} className={t.kept.includes(i) ? 'in' : ''} />
                  ))}
                </p>
              ))}
              {!tries.length && <em>none yet</em>}
            </div>
          </Part>
          <p className="rf-key">
            <span className="bad">still wrong: good!</span>
            <span className="cool">right: put them back</span>
            <span className="dim">doesn’t compile</span>
          </p>
        </div>
      </Side>
      <Say>
        {!last ? (
          <>The two results differ at the end. Which lines have nothing to do with it?</>
        ) : tries.length > 12 ? (
          <b>
            The machine tried {tries.length} times without understanding a word. {kept.length} lines are
            left.
          </b>
        ) : last.verdict === 'wrong' ? (
          kept.length <= 5 ? (
            <b>
              {kept.length} lines, and all of them are needed. Now you can see it with the naked eye.
            </b>
          ) : (
            <>Still wrong. So those lines were innocent. {kept.length} left.</>
          )
        ) : last.verdict === 'right' ? (
          <>
            Now both results are the same. At least one of those lines has to do with it, so they’re
            back.
          </>
        ) : (
          <>
            That isn’t a program anymore, because something that’s missing is still being used. They’re
            back.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Only what has changed
const boxes = m.jobs.map((j) => ({
  name: j.name,
  lines: [`${j.time} s`],
  to: m.jobs
    .filter((k) => k.needs.includes(j.name) && (k.name !== 'link' || j.name === 'main'))
    .map((k) => ({ to: k.name })),
}))
export function RebuilditSim({ set: _ }: { set: Sims['rebuildit'] }) {
  const [file, take] = useState('sizes'),
    [change, edit] = useState<m.Change>('comment'),
    [rule, agree] = useState<m.Rule>('all'),
    [hands, hire] = useState(1),
    [seen, note] = useState({ comment: 99, inside: 99, full: 99 })
  const x = useMemo(() => m.rebuild(file, change, rule, hands), [file, change, rule, hands])
  const key =
    change === 'new'
      ? 'full'
      : change === 'comment' && file === 'sizes'
        ? 'comment'
        : change === 'inside' && file === 'lamp'
          ? 'inside'
          : undefined
  if (key && x.time < seen[key]) note({ ...seen, [key]: x.time })
  return (
    <>
      <Goal now={seen} />
      <Pick
        label="What have you changed?"
        options={[
          ['comment', 'only a comment'],
          ['inside', 'something inside a function'],
          ['outside', 'what others see of it'],
          ['new', 'everything is new'],
        ]}
        value={change}
        set={edit}
      />
      <Pick
        label="What has to be done again?"
        options={[
          ['all', 'everything'],
          ['date', 'if the date is newer'],
          ['content', 'if the content is different'],
          ['seen', 'if I’d notice it'],
        ]}
        value={rule}
        set={agree}
      />
      <Slide label="Helpers" value={hands} min={1} max={6} set={hire} />
      <Side wide={210}>
        <Part name="Tap the file you’ve changed">
          <TapBoxes
            boxes={boxes}
            label="Files and what they’re needed for"
            look={(b) =>
              x.run.includes(b.name) ? (change !== 'new' && b.name === file ? 'bad' : 'warm') : 'gone'
            }
            tap={(n) => /link|tests/.test(n) || take(n)}
            name={(n) => `File ${n}`}
            on={(n) => n === file}
          />
        </Part>
        <div className="rf-col">
          <Part name={`Who does what? Up to ${plural(x.time, 'second')}`}>
            <svg
              className="rf-gantt"
              viewBox={`0 0 300 ${hands * 26 + 18}`}
              role="img"
              aria-label={x.plan.map((p) => `${p.name}: ${p.from} to ${p.to}`).join(', ')}
            >
              {[0, 10, 20, 30, 40, 50].map((t) => (
                <g key={t}>
                  <path className="grid" d={`M${4 + t * 5.2} 0V${hands * 26}`} />
                  <text x={4 + t * 5.2} y={hands * 26 + 13}>
                    {t}
                  </text>
                </g>
              ))}
              {x.plan.map((p) => (
                <g key={p.name}>
                  <rect
                    className="job"
                    x={4 + p.from * 5.2}
                    y={p.lane * 26 + 2}
                    width={(p.to - p.from) * 5.2 - 1.5}
                    height={21}
                    rx={4}
                  />
                  <text className="in" x={4 + ((p.from + p.to) / 2) * 5.2} y={p.lane * 26 + 16}>
                    {p.to - p.from < 5 ? p.name.slice(0, 2) : p.name}
                  </text>
                </g>
              ))}
            </svg>
          </Part>
          <Stats
            items={[
              ['You wait', plural(x.time, 'second')],
              ['Steps', `${x.run.length} of ${m.jobs.length}`],
              ['Work in all', plural(x.work, 'second')],
            ]}
          />
        </div>
      </Side>
      <Say>
        {change === 'new' ? (
          x.time <= 35 ? (
            <b>
              35 seconds. More helpers won’t change that: sizes, fog, radio, main, link and tests have to
              wait for each other.
            </b>
          ) : (
            <>
              Nothing’s there yet, so everything has to be done. But not everything has to wait for
              everything else.
            </>
          )
        ) : rule === 'all' ? (
          <>Everything, every time. It’s always right, and it always takes forever.</>
        ) : rule === 'date' ? (
          <>“{file}” has a new date. So does whatever is made from it, and so on, right to the end.</>
        ) : change === 'comment' ? (
          <b>
            “{file}” is translated again, and the same thing comes out. So nobody else has to do
            anything.
          </b>
        ) : rule === 'seen' && change === 'inside' ? (
          <b>
            The others only know the function’s name and types. Those are the same, so they don’t notice
            a thing.
          </b>
        ) : (
          <>Something else has come out of “{file}”. Whoever uses it has to have another look.</>
        )}
      </Say>
    </>
  )
}

// ——— The giants next door
const hex = (n: number) => n.toString(16).padStart(2, '0')
const hues: Hue[] = ['dim', 'violet', 'warm', 'cool', 'good', 'bad']
export function BornagainSim({ set: _ }: { set: Sims['bornagain'] }) {
  const [text, write] = useState(m.bornText),
    [open, look] = useState('Code'),
    [hot, light] = useState<number>(),
    [input, give] = useState(7),
    x = useMemo(() => m.born(text), [text])
  const good = 'w' in x ? x : undefined,
    piece = good?.w.pieces.find((p) => p.name === open) ?? good?.w.pieces.at(-1),
    loop =
      !!piece &&
      good!.w.pieces.at(-1)!.list.some((b) => b.say === 'loop') &&
      good!.did.some((d) => !('error' in d)),
    one = good && Object.keys(good.takes).find((n) => good.takes[n] === 1),
    line = piece && hot !== undefined ? piece.list[hot] : undefined
  let result: string | undefined
  if (good && one)
    try {
      result = String(good.fns[one](input) ?? 'nothing')
    } catch {
      result = 'stops'
    }
  return (
    <>
      <Goal now={{ loop: +loop, size: good ? good.w.bytes.length : 999 }} />
      <Side>
        <div className="rf-col">
          <Source
            code={text}
            lang="minnow"
            wrong={'wrong' in x ? x.line - 1 : undefined}
            lit={line?.line ? [line.line - 1] : undefined}
            set={(s) => {
              write(s)
              light(undefined)
            }}
          />
          <Row>
            <Reset run={() => write(m.bornText)} off={text === m.bornText} name="Old text" />
          </Row>
          {good && <Result did={good.did} name="What your browser does with it" />}
          {one && (
            <Slide
              label={`${one}( )`}
              value={input}
              min={0}
              max={50}
              set={give}
              show={`${input} gives ${result}`}
            />
          )}
        </div>
        {good && piece && (
          <div className="rf-col">
            <Part name={`All ${good.w.bytes.length} bytes. Tap a piece.`}>
              <div className="rf-shelf" role="group" aria-label="Pieces of the module">
                {good.w.pieces.map((p, i) => (
                  <button
                    key={p.name}
                    aria-label={p.name}
                    aria-pressed={p === piece}
                    className={hues[i % 6] + (p === piece ? ' on' : '')}
                    style={{ flexGrow: p.bytes.length }}
                    onClick={() => {
                      look(p.name)
                      light(undefined)
                    }}
                  >
                    <small>{p.bytes.length}</small>
                  </button>
                ))}
              </div>
            </Part>
            <Part name={piece.name}>
              <ol className="rf-bytes" aria-label={piece.name}>
                {piece.list.map((b, i) => (
                  <li key={i}>
                    <button
                      aria-pressed={i === hot}
                      className={i === hot ? 'on' : ''}
                      onClick={() => light(i === hot ? undefined : i)}
                    >
                      <span style={{ paddingLeft: b.deep * 10 }}>
                        {b.say}
                        {b.note && <em> {b.note}</em>}
                      </span>
                      <code>
                        {b.bytes.slice(0, 8).map(hex).join(' ') + (b.bytes.length > 8 ? ' …' : '')}
                      </code>
                    </button>
                  </li>
                ))}
              </ol>
            </Part>
          </div>
        )}
      </Side>
      <Say>
        {'wrong' in x ? (
          <>{x.wrong}</>
        ) : JSON.stringify(x.did) !== JSON.stringify(x.twin) ? (
          <b>
            Your browser does something else than Minnow itself. That would be a mistake in my
            translator.
          </b>
        ) : line?.line ? (
          <>
            This comes from line {line.line}. For your browser, it’s {plural(line.bytes.length, 'byte')}.
          </>
        ) : (
          <>
            These bytes were just made from your text, and your browser ran them. Its own compiler did
            the rest.
          </>
        )}
      </Say>
    </>
  )
}

// ——— The whole way, one last time
const stops = ['Text', 'Words', 'Tree', 'Draft', 'Machine'] as const
export function LastlineSim({ set: _ }: { set: Sims['lastline'] }) {
  const [on, allow] = useState<m.Idea[]>([]),
    [far, give] = useState('7'),
    [at, go] = useState<(typeof stops)[number]>('Draft'),
    [caught, note] = useState<m.Idea[]>([]),
    [say, tell] = useState('')
  const n = /^[-−]?\d{1,10}$/.test(far.trim()) ? Number(far.trim().replace('−', '-')) | 0 : 7,
    plain = useMemo(() => m.desks([], n), [n]),
    x = useMemo(() => m.desks(on, n), [on, n]),
    wrong = on.filter((i) => m.oneWrong(i, n)),
    fresh = wrong.filter((i) => !caught.includes(i))
  if (fresh.length) note([...caught, ...fresh])
  const good = on.filter((i) => i !== 'half' && i !== 'back').length
  const throwIn = (list: number[], what: string) => {
    const hit =
      list.find((k) => on.some((i) => !caught.includes(i) && m.oneWrong(i, k))) ??
      list.find((k) => on.some((i) => m.oneWrong(i, k)))
    if (hit === undefined) return tell(`${what}: no difference.`)
    give(String(hit))
    tell(`${what}: look what happens with ${big(hit)}.`)
  }
  return (
    <>
      <Goal now={{ good, bad: on.length - good, caught: caught.length }} />
      <Part name="Five suggestions. Which ones do you allow?">
        <div className="rf-ideas">
          {m.ideas.map((i) => (
            <button
              key={i.id}
              aria-pressed={on.includes(i.id)}
              aria-label={i.name}
              className={wrong.includes(i.id) ? 'bad' : on.includes(i.id) ? 'on' : ''}
              onClick={() => {
                tell('')
                allow(on.includes(i.id) ? on.filter((k) => k !== i.id) : [...on, i.id])
              }}
            >
              <code>{i.was}</code>
              <i>→</i>
              <code>{i.now}</code>
              <small>{caught.includes(i.id) ? 'You’ve caught this one.' : i.why}</small>
            </button>
          ))}
        </div>
      </Part>
      <Field
        label="far ="
        value={far}
        set={(s) => {
          tell('')
          give(s)
        }}
        max={11}
      />
      <Row>
        <Do run={() => throwIn(m.smallOnes, 'Numbers from −10 to 10')}>Try −10 to 10</Do>
        <Do run={() => throwIn(m.worstOnes, 'The largest and the smallest ones')}>Try the extremes</Do>
      </Row>
      <Pick
        label="Look at desk"
        options={stops.map((s) => [s, s] as [(typeof stops)[number], string])}
        value={at}
        set={go}
      />
      {at === 'Text' && (
        <Lines label="Text" list={x.text.split('\n').map((s) => ({ say: s }))} numbers />
      )}
      {at === 'Words' && (
        <p className="rf-chips">
          {x.words.map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </p>
      )}
      {at === 'Tree' && <Tree t={x.tree} label="The program as a tree" />}
      {at === 'Draft' && (
        <Side>
          <Part name="As it was">
            <Lines
              label="Draft as it was"
              list={plain.lines.filter((l) => !/^B0/.test(l)).map((s) => ({ say: s.trim() }))}
            />
          </Part>
          <Part name="With what you allow">
            <Lines
              label="Draft with your changes"
              list={x.lines
                .filter((l) => !/^B0/.test(l))
                .map((s) => ({ say: s.trim(), hue: plain.lines.includes(s) ? undefined : 'good' }))}
            />
          </Part>
        </Side>
      )}
      {at === 'Machine' && (
        <Lines label="Machine words" list={x.machine.map((s) => ({ say: s }))} short />
      )}
      <Bars
        label="Beats"
        rows={[
          { name: 'As it was', part: 1, say: big(plain.cycles), hue: 'dim' },
          {
            name: 'Now',
            part: x.cycles / plain.cycles,
            say: big(x.cycles),
            hue: wrong.length ? 'bad' : 'good',
          },
        ]}
      />
      <Stats
        items={[
          ['It should say', plain.said],
          ['It says', x.said],
        ]}
      />
      <Say>
        {say && <>{say} </>}
        {wrong.length ? (
          <b>
            {plain.said} has turned into {x.said}. “{m.ideas.find((i) => i.id === wrong[0])!.was}” isn’t
            the same as “{m.ideas.find((i) => i.id === wrong[0])!.now}”.
          </b>
        ) : !on.length ? (
          <>The best idea is worth nothing if something else comes out in the end.</>
        ) : good === 3 && on.length === 3 && caught.length === 2 ? (
          <b>
            {plain.cycles - x.cycles} beats less, for every number there is. The other two would have
            saved far more, and would have been wrong.
          </b>
        ) : (
          !say && <>With {big(n)}, it’s right. And with all the other numbers?</>
        )}
      </Say>
    </>
  )
}
