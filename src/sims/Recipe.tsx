import { useState } from 'react'
import { Do, Goal, Hit, Pick, plural, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Bars, flip, Grid, Log, Mono, Picks } from './Rig'
import { Field } from './Frame'
import { dollars } from './Yard'
import type { Sims } from './model'
import * as m from './recipe'

// ——— Somebody clicked something
export function ClickedSim({ set: _ }: { set: Sims['clicked'] }) {
  const [state, put] = useState<readonly m.Setting[]>(m.drifted),
    [ran, run] = useState(false),
    now = m.clean(state),
    big = state.find((s) => s.key === 'size')!
  return (
    <>
      <Goal now={{ apart: now.apart, wise: +now.wise }} />
      <ul className="rc-drift" aria-label="What’s written in the recipe, and what’s really running">
        {state.map((s) => {
          const off = s.recipe !== s.real
          return (
            <li key={s.key} className={off ? 'bad' : ''}>
              <h4>{s.name}</h4>
              <p>
                <span>
                  <small>In the recipe</small>
                  <b>{s.recipe}</b>
                </span>
                <i aria-hidden>{off ? '≠' : '='}</i>
                <span>
                  <small>In the cloud</small>
                  <b>{s.real}</b>
                </span>
              </p>
              {off && (
                <div>
                  <em>{s.who}</em>
                  <button
                    aria-label={'Back to the recipe: ' + s.name}
                    onClick={() => put(m.mend(state, s.key, 'recipe'))}
                  >
                    Back to the recipe
                  </button>
                  <button
                    aria-label={'Into the recipe: ' + s.name}
                    onClick={() => put(m.mend(state, s.key, 'real'))}
                  >
                    Into the recipe
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <Row>
        <Do
          run={() => {
            put(state.map((s) => ({ ...s, real: s.recipe })))
            run(true)
          }}
          off={!now.apart}
        >
          Just let the recipe run
        </Do>
        <Reset
          run={() => {
            put(m.drifted)
            run(false)
          }}
        />
      </Row>
      <Stats items={[['Differences', now.apart]]} />
      <Say>
        {now.wise ? (
          <b>The recipe describes what’s running again. Whoever reads it learns the truth.</b>
        ) : !now.apart && big.real === 'medium' ? (
          <b>
            {ran ? 'It all matches in a second. But the' : 'It matches. But the'} machine is small again,
            and on Sunday evening, the shop will be too slow again.
          </b>
        ) : !now.apart ? (
          <b>
            It matches, but something bad is now written in the recipe, and it’ll be built that way every
            time.
          </b>
        ) : (
          'Three things have been changed by hand since the recipe was written. Was it an accident, or was it needed?'
        )}
      </Say>
    </>
  )
}

// ——— Look before you leap
const edits = [
  ['a larger machine', 'size = medium', 'size = large'],
  [
    'a machine for printing',
    'machine shop',
    'machine print\n  size = small\n  city = frankfurt\n\nmachine shop',
  ],
  ['a smaller disk', 'disk = 200', 'disk = 100'],
  ['a nicer name for the bucket', 'bucket photos', 'bucket pictures'],
] as const
export function PlanfirstSim({ set: _ }: { set: Sims['planfirst'] }) {
  const [text, type] = useState(m.before),
    [run, go] = useState(false),
    steps = m.plan(text),
    lost = steps.filter((s) => s.loses),
    n = (sign: string) => steps.filter((s) => s.sign === sign).length,
    edit = (t: string) => {
      type(t)
      go(false)
    }
  return (
    <>
      <Goal now={{ done: +run, added: n('+'), changed: n('~'), lost: lost.length }} />
      <div className="rc-edits" role="group" aria-label="Change one thing">
        {edits.map(([name, from, to]) => (
          <button
            key={name}
            disabled={!text.includes(from) || text.includes(to)}
            onClick={() => edit(text.replace(from, to))}
          >
            {name}
          </button>
        ))}
      </div>
      <Field label="Recipe" value={text} set={edit} long={14} code />
      <div className="rc-plan" role="group" aria-label="The plan: what would happen">
        <h4>{run ? 'What has happened' : 'The plan: what would happen'}</h4>
        {steps.length ? (
          steps.map((s) => (
            <p
              key={s.what}
              className={s.loses ? 'bad' : s.sign === '+' ? 'good' : s.sign === '~' ? 'warm' : 'dim'}
            >
              <b>{s.sign}</b>
              <span>
                <strong>{s.what}</strong> {s.say}
                {s.loses && <em>{run ? 'What was in it is gone.' : 'What’s in it will be lost!'}</em>}
              </span>
            </p>
          ))
        ) : (
          <p className="dim">
            <b>=</b>
            <span>Nothing to do. The cloud looks like the recipe.</span>
          </p>
        )}
      </div>
      <Row>
        <Do main run={() => go(true)} off={!steps.length || run}>
          Carry it out
        </Do>
        <Reset run={() => edit(m.before)} />
      </Row>
      <Say>
        {run && lost.length ? (
          <b>
            It did exactly what it said. {lost[0].what} was gone in eleven seconds. It was all in the
            plan.
          </b>
        ) : run ? (
          <b>No surprises, because you’d read them beforehand.</b>
        ) : lost.length ? (
          <b>Stop. Look at the red line: that isn’t a change. That’s “throw it away and start over”.</b>
        ) : steps.length ? (
          <b>So far, nothing has happened. This is only what would happen.</b>
        ) : (
          'Change something in the recipe. The plan is worked out immediately, and nothing is touched.'
        )}
      </Say>
    </>
  )
}

// ——— What needs what?
const spot: Record<m.Thing, readonly [number, number]> = {
  net: [54, 36],
  fire: [54, 106],
  db: [150, 106],
  role: [150, 176],
  bucket: [150, 36],
  shop: [248, 106],
  door: [346, 106],
}
const rounds = ['#ffd04a', '#9fc3ff', '#82e6b5', '#ff9c86', '#c9b3ff', '#ffb8d9', '#c9ced9']
export function NeedsSim({ set: _ }: { set: Sims['needs'] }) {
  const [waves, put] = useState<readonly (readonly m.Thing[])[]>([[]]),
    now = m.build(waves),
    failed = now.failed[now.failed.length - 1],
    last = waves[waves.length - 1],
    wave = (k: m.Thing) => waves.findIndex((w) => w.includes(k)),
    press = (k: m.Thing) => {
      const w = wave(k)
      if (w === waves.length - 1) put([...waves.slice(0, -1), last.filter((x) => x !== k)])
      else if (w < 0 || now.failed.some((f) => f.what === m.things.find((t) => t.key === k)!.name))
        put([...waves.slice(0, -1).map((x) => x.filter((y) => y !== k)), [...last, k]])
    }
  return (
    <>
      <Goal now={{ done: now.done.length, failed: now.failed.length, minutes: now.minutes }} />
      <Stage
        h={212}
        label="Seven things and what each of them needs. An arrow points to what has to be there first."
      >
        {m.things.flatMap((t) =>
          t.needs.map((n) => {
            const [x1, y1] = spot[t.key],
              [x2, y2] = spot[n],
              flat = y1 === y2,
              up = x1 === x2,
              from = flat ? [x1 - 40, y1] : up ? [x1, y1 - 20] : [x1 - 40, y1 + (y2 > y1 ? 10 : -10)],
              to = flat ? [x2 + 40, y2] : up ? [x2, y2 + 20] : [x2 + 40, y2]
            return (
              <path key={t.key + n} className="rc-need" markerEnd="url(#rc-tip)" d={`M${from} L${to}`} />
            )
          }),
        )}
        <defs>
          <marker
            id="rc-tip"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0 0 L10 5 L0 10 z" className="rc-tip" />
          </marker>
        </defs>
        {m.things.map((t) => {
          const w = wave(t.key),
            bad = now.failed.some((f) => f.what === t.name)
          return (
            <Hit
              key={t.key}
              label={t.name}
              on={w >= 0}
              run={() => press(t.key)}
              at={`translate(${spot[t.key]})`}
            >
              <rect
                x="-40"
                y="-20"
                width="80"
                height="40"
                rx="9"
                className="rc-box"
                style={{ fill: w < 0 ? undefined : bad ? '#f0694c' : rounds[w % rounds.length] }}
              />
              <text y="-1" className={'rc-name' + (w < 0 ? '' : ' on')}>
                {t.name}
              </text>
              <text y="13" className={'rc-time' + (w < 0 ? '' : ' on')}>
                {w < 0 ? t.time + ' min' : bad ? 'failed' : 'round ' + (w + 1)}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Row>
        <Do
          main
          run={() => put([...waves, []])}
          off={!last.length || now.done.length === m.things.length}
        >
          Next round
        </Do>
        <Do run={() => put(m.order())} off={now.done.length === m.things.length && now.minutes <= 12}>
          Let the tool work it out
        </Do>
        <Reset run={() => put([[]])} off={waves.length === 1 && !last.length} />
      </Row>
      <Stats
        items={[
          ['Built', `${now.done.length} of ${m.things.length}`],
          ['Round', waves.length],
          ['Minutes', now.minutes],
        ]}
      />
      <Say>
        {failed ? (
          <b>
            {failed.what} failed: {failed.missing.join(' and ')}{' '}
            {failed.missing.length > 1 ? 'aren’t' : 'isn’t'} there yet. What’s in the same round starts
            at the same time.
          </b>
        ) : now.done.length === m.things.length ? (
          now.minutes <= 12 ? (
            <b>
              Twelve minutes. It can’t go any faster, because each one of the last five waits for the one
              before.
            </b>
          ) : (
            <b>Everything’s there. But some of it could have started at the same time.</b>
          )
        ) : (
          'Press everything that can start now. Things in the same round are built at the same time.'
        )}
      </Say>
    </>
  )
}

// ——— The notebook in the kitchen
export function StatelockSim({ set: _ }: { set: Sims['statelock'] }) {
  const [s, put] = useState(m.notebook()),
    [locks, lock] = useState(false),
    waited = s.log.filter((l) => l.say.includes('wait')).length,
    act = (who: 'Ida' | 'Theo', what: 'read' | 'write') => put(m.cook(s, who, what, locks))
  return (
    <>
      <Goal now={{ real: s.real, lost: s.lost, waited }} />
      <Toggle
        on={locks}
        set={(on) => {
          lock(on)
          put(m.notebook())
        }}
      >
        Only one person at a time gets the notebook
      </Toggle>
      <div className="rc-cooks">
        {(['Ida', 'Theo'] as const).map((who) => {
          const me = s.cooks[who],
            done = s.done.includes(who)
          return (
            <section key={who} aria-label={who} className={me.read !== null ? 'on' : ''}>
              <h4>{who}</h4>
              <p>wants {me.wants} more machines</p>
              <p>
                {done
                  ? 'is finished'
                  : me.read === null
                    ? 'hasn’t looked yet'
                    : `has in mind: ${me.read} + ${me.wants} = ${me.read + me.wants}`}
              </p>
              <button onClick={() => act(who, 'read')} disabled={done || me.read !== null}>
                {who} reads
              </button>
              <button onClick={() => act(who, 'write')} disabled={me.read === null}>
                {who} writes
              </button>
            </section>
          )
        })}
      </div>
      <div className="rc-book" role="img" aria-label={`The notebook says ${s.book} machines`}>
        <span>In the notebook</span>
        <b>{s.book} machines</b>
        <small>{locks ? (s.lock ? `🔒 ${s.lock} has it` : 'free') : 'lies around open'}</small>
      </div>
      {s.log.length > 0 && (
        <Log
          label="What happened"
          items={s.log.slice(-5).map((l) => ({ say: l.say, hue: l.ok ? undefined : ('bad' as const) }))}
        />
      )}
      <Row>
        <Reset run={() => put(m.notebook())} off={!s.log.length} />
      </Row>
      <Stats
        items={[
          ['Machines, as planned', 9],
          ['In the notebook', s.book],
          ['Entries lost', s.lost],
        ]}
      />
      <Say>
        {s.lost ? (
          <b>
            Both had read “4”. Whoever wrote last has won, and the other machines are gone. There was no
            error.
          </b>
        ) : s.real === 9 && waited ? (
          <b>One had to wait for a moment. That’s the whole price for a notebook that’s right.</b>
        ) : s.real === 9 ? (
          <b>Nine, and right. But only because they happened not to start at the same time.</b>
        ) : waited ? (
          <b>“The notebook is taken.” It’s annoying, and it has just prevented a mistake.</b>
        ) : (
          'There are 4 machines. Ida wants 2 more, Theo wants 3 more. Let both read before one of them writes.'
        )}
      </Say>
    </>
  )
}

// ——— One recipe, three kitchens
export function KitchensSim({ set: _ }: { set: Sims['kitchens'] }) {
  const [at, go] = useState<m.Kitchen>('test'),
    [all, put] = useState<Record<m.Kitchen, m.Dose>>({
      test: { size: 'large', count: 4, houses: 2 },
      stage: { size: 'large', count: 4, houses: 2 },
      live: { size: 'large', count: 4, houses: 2 },
    }),
    d = all[at],
    set = (x: Partial<m.Dose>) => put({ ...all, [at]: { ...d, ...x } }),
    rows = m.kitchens.map((k) => ({ ...k, dose: all[k.key], now: m.serve(k.key, all[k.key]) })),
    here = rows.find((r) => r.key === at)!
  return (
    <>
      <Goal now={{ good: rows.filter((r) => r.now.good).length }} />
      <Pick
        label="Which kitchen are you setting up?"
        options={m.kitchens.map((k) => [k.key, k.name] as const)}
        value={at}
        set={go}
      />
      <div className="rc-pair">
        <figure>
          <figcaption>recipe, the same for all three</figcaption>
          <Mono>{'machine shop\n  size   = {size}\n  count  = {count}\n  houses = {houses}'}</Mono>
        </figure>
        <figure>
          <figcaption>{at}.values</figcaption>
          <Mono
            hue={here.now.good ? 'good' : 'bad'}
          >{`size   = ${d.size}\ncount  = ${d.count}\nhouses = ${d.houses}`}</Mono>
        </figure>
      </div>
      <Pick
        label="Size of the machines"
        options={[
          ['small', 'small, $30'],
          ['large', 'large, $110'],
        ]}
        value={d.size}
        set={(size) => set({ size })}
      />
      <Slide label="How many" value={d.count} set={(count) => set({ count })} min={1} max={8} />
      <Toggle on={d.houses > 1} set={(on) => set({ houses: on ? 2 : 1 })}>
        Spread over two houses, $40
      </Toggle>
      <Grid
        label="The three kitchens"
        head={['Kitchen', 'Visitors', 'A month']}
        rows={rows.map((r) => ({
          key: r.key,
          hue: r.now.good ? 'good' : 'bad',
          cells: [
            r.name,
            `${r.now.room.toLocaleString('en-US')} of ${r.visitors.toLocaleString('en-US')}`,
            `${dollars(r.now.cost)}, max ${dollars(r.max)}`,
          ],
        }))}
      />
      <Say>
        {rows.every((r) => r.now.good) ? (
          <b>
            One recipe, three sheets with three numbers each. What works in the rehearsal is built
            exactly the same way in front of visitors.
          </b>
        ) : here.now.good ? (
          <b>{here.name} fits. On to the next one.</b>
        ) : here.now.dear ? (
          <b>
            {here.name} costs {dollars(here.now.cost)}. There’s {dollars(here.max)} for it.
          </b>
        ) : here.now.crowded ? (
          <b>
            {here.name} has room for {here.now.room} visitors and needs room for{' '}
            {here.visitors.toLocaleString('en-US')}.
          </b>
        ) : (
          <b>
            {here.name} has to survive one house going dark. So two houses, and at least two machines.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Don’t fix it, replace it
export function ReplaceitSim({ set: _ }: { set: Sims['replaceit'] }) {
  const [f, put] = useState(m.fleet()),
    now = m.twins(f),
    name = (k: m.Note) => m.notes.find((n) => n.key === k)!.name,
    broken = f.broken[f.broken.length - 1]
  return (
    <>
      <Goal now={{ kinds: now.kinds, fresh: now.fresh, works: now.works, junk: now.junk }} />
      <div
        className="rc-fleet"
        role="group"
        aria-label="Four machines and what was done to them by hand"
      >
        {f.hosts.map((h) => {
          const gone = f.broken.find((b) => b.id === h.id)
          return (
            <section
              key={h.id}
              className={gone ? 'bad' : h.image ? 'good' : ''}
              aria-label={'Machine ' + h.id}
            >
              <h4>
                Machine {h.id}
                <small>{h.image ? 'from recipe ' + h.image : 'by hand, over three years'}</small>
              </h4>
              <ul>
                {h.has.length ? h.has.map((k) => <li key={k}>{name(k)}</li>) : <li>nothing extra</li>}
              </ul>
              <button aria-label={'Replace machine ' + h.id} onClick={() => put(m.swap(f, h.id))}>
                Replace
              </button>
            </section>
          )
        })}
      </div>
      <Picks
        label="In the recipe for new machines"
        items={m.notes.map((n) => ({ key: n.key, name: n.name }))}
        on={f.image}
        flip={(k) => put(m.bake(f, k))}
      />
      <Row>
        <Do run={() => put(f.hosts.reduce((g, h) => m.swap(g, h.id), f))}>
          Replace all four, one after another
        </Do>
        <Reset run={() => put(m.fleet())} />
      </Row>
      <Stats
        items={[
          ['Different kinds', now.kinds],
          ['Can do everything', `${now.works} of 4`],
          ['With something dangerous', now.junk],
        ]}
      />
      <Say>
        {broken ? (
          <b>
            Machine {broken.id} is new, and something’s missing:{' '}
            {broken.missing.map(name).join(', ').toLowerCase()}. It was never written down. Better to
            find out today than on the night it breaks.
          </b>
        ) : now.kinds === 1 && now.works === 4 && !now.junk && now.fresh === 4 ? (
          <b>
            Four twins. If one breaks tonight, a fifth stands in its place in two minutes, and nobody has
            to get up.
          </b>
        ) : now.junk && now.fresh === 4 ? (
          <b>All the same, and all with the same mistake. The recipe copies the bad as well.</b>
        ) : now.fresh && now.kinds > 1 ? (
          <b>
            Some are new and some are old. Whoever looks for a fault now first has to ask: on which one?
          </b>
        ) : (
          'Four machines that were once the same. Each has been repaired by hand, and now no two are alike.'
        )}
      </Say>
    </>
  )
}

// ——— Rebuild it by Friday
export function FromnothingSim({ set: _ }: { set: Sims['fromnothing'] }) {
  const [k, change] = useState<m.Kit>({ recipe: [], copy: 'same', tried: 0 }),
    now = m.rebuild(k),
    set = (x: Partial<m.Kit>) => change({ ...k, ...x }),
    hours = Number.isFinite(now.hours) ? now.hours : 999
  return (
    <>
      <Goal now={{ hours, days: now.days }} />
      <Picks
        label="Before it happens: what do you write into the recipe?"
        items={m.inventory
          .filter((x) => x.key !== 'data')
          .map((x) => ({ key: x.key as m.Item, name: x.name, cost: '1 day' }))}
        on={k.recipe}
        flip={(x) => set({ recipe: flip(k.recipe, x) })}
      />
      <Pick
        label="Where’s the copy of the orders and photos?"
        options={[
          ['same', 'in the same account'],
          ['other', 'in another one, 1 day'],
        ]}
        value={k.copy}
        set={(copy) => set({ copy })}
      />
      <Slide
        label="Rehearsals, a day each"
        value={k.tried}
        set={(tried) => set({ tried })}
        max={3}
        show={k.tried ? String(k.tried) : 'none'}
      />
      <Bars
        label="Thursday, 8 am: everything’s gone. How long does each part take?"
        rows={[
          ...now.rows.map((r) => ({
            name: r.name,
            part: Math.min(1, r.hours / 20),
            say: Number.isFinite(r.hours) ? r.hours + ' h' : 'never',
            hue: r.hours > 3 ? ('bad' as const) : ('good' as const),
          })),
          {
            name: 'Surprises',
            part: now.surprises / 20,
            say: now.surprises + ' h',
            hue: now.surprises > 5 ? 'bad' : 'warm',
          },
        ]}
      />
      <Stats
        items={[
          ['Back after', Number.isFinite(now.hours) ? now.hours + ' h' : 'never'],
          ['Preparation', plural(now.days, 'day')],
        ]}
      />
      <Say>
        {k.copy === 'same' ? (
          <b>
            The shop could be built again. The photos can’t: their copy was in the same account, and
            that’s gone.
          </b>
        ) : hours <= 12 ? (
          <b>
            Gone at 8 am, back in the evening. Nobody had to remember anything, it was all written down.
          </b>
        ) : k.recipe.length < 5 ? (
          <b>
            What isn’t in the recipe has to come from somebody’s memory. On a day like that, it’s slow.
          </b>
        ) : (
          <b>
            Everything’s written down, but nobody has ever tried it. The first attempt always has
            surprises.
          </b>
        )}
      </Say>
    </>
  )
}
