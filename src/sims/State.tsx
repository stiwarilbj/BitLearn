import { useEffect, useRef, useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Stats, Toggle } from './kit'
import { Bars, flip, Log, Matrix, Picks } from './Rig'
import { Field, Tags, Win } from './Frame'
import type { Sims } from './model'
import * as m from './state'

// ——— Write it down once
export function DerivedSim({ set: _ }: { set: Sims['derived'] }) {
  const [notes, note] = useState<m.Notes>([[0, 1], [0, 1], [0]]),
    [done, play] = useState<number[]>([]),
    now = m.evening(notes, done),
    last = now.steps.at(-1)
  const tap = (deed: number, fact: number) =>
    note(notes.map((x, i) => (i === fact && x ? flip(x, deed) : x)))
  return (
    <>
      <Goal now={{ wrong: now.wrong, notes: now.notes, events: done.length }} />
      <Win address="table.example/saturday" label="What the page says">
        <h4>Saturday at eight</h4>
        <ul className="wb-facts">
          {m.facts.map((name, i) => (
            <li key={name} className={now.shown[i] === now.real[i] ? '' : 'bad'}>
              <span>{name}</span>
              <b>{now.shown[i]}</b>
              <small>{now.shown[i] === now.real[i] ? '' : `really ${now.real[i]}`}</small>
            </li>
          ))}
        </ul>
        <p>{now.party.map((g) => (g.seats > 1 ? `${g.name} +${g.seats - 1}` : g.name)).join(' · ')}</p>
      </Win>
      <Row>
        {m.deeds.map((d, i) => (
          <Do key={d} run={() => play([...done, i])}>
            {d}
          </Do>
        ))}
      </Row>
      <Row>
        <Do main run={() => play([...done, 0, 2, 1, 3, 0])} off={done.length > 20}>
          A whole evening
        </Do>
        <Reset run={() => play([])} />
      </Row>
      <p className="sim-note">Who remembers to update which number?</p>
      <Matrix
        label="Which event updates which number"
        rows={m.deeds}
        cols={['Guests', 'Free', 'Bread']}
        cell={(i, j) =>
          notes[j] === null
            ? { on: true, hue: 'good', say: '=' }
            : {
                on: notes[j]!.includes(i),
                hue: 'warm',
                say: notes[j]!.includes(i) ? 'yes' : 'no',
              }
        }
        tap={tap}
      />
      <Row>
        {m.facts.map((name, i) => (
          <Toggle
            key={name}
            on={notes[i] === null}
            set={(on) => note(notes.map((x, j) => (j === i ? (on ? null : []) : x)))}
          >
            Always work out: {name}
          </Toggle>
        ))}
      </Row>
      <Stats
        items={[
          ['Numbers stored on their own', now.copies],
          ['Updates to remember', now.notes],
          ['Wrong right now', now.wrong],
        ]}
      />
      <Say>
        <b>
          {!now.copies
            ? 'There’s only the list. Everything else is counted when somebody looks, so nothing can go stale.'
            : now.wrong
              ? `${m.deeds[last!.deed]}: somebody forgot a number. The page now contradicts itself.`
              : now.notes === 12
                ? 'It works, with twelve updates to remember. The next feature brings three more.'
                : 'Everything’s right so far. Let the evening go on.'}
        </b>
      </Say>
    </>
  )
}

// ——— The page is a picture of the data
export function PictureSim({ set: _ }: { set: Sims['picture'] }) {
  const [text, write] = useState(() => m.written(m.dinner)),
    [pair, turn] = useState([m.dinner, m.dinner]),
    [before, now] = pair,
    say = m.readDinner(text).say,
    view = m.paint(now),
    fresh = m.changed(before, now)
  const edit = (t: string) => {
    write(t)
    const next = m.readDinner(t).dinner
    if (next && JSON.stringify(next) !== JSON.stringify(now)) turn([now, next])
  }
  const make = (change: (d: m.Dinner) => m.Dinner) => edit(m.written(change(now)))
  return (
    <>
      <Goal
        now={{
          guests: now.guests.length,
          full: +(view.free === 0),
          twice: view.twice.length,
          missing: view.missing.length,
        }}
      />
      <Field label="The data" value={text} set={edit} long={8} code />
      {say && <p className="sim-note wb-oops">{say}</p>}
      <Row>
        <Do
          run={() => make((d) => ({ ...d, guests: [...d.guests, { name: 'Theo', brings: 'pie' }] }))}
          off={now.guests.length > 6}
        >
          Theo joins with a pie
        </Do>
        <Do run={() => make((d) => ({ ...d, guests: [...d.guests].reverse() }))}>
          Turn the list around
        </Do>
        <Reset run={() => edit(m.written(m.dinner))} />
      </Row>
      <Win address="table.example/saturday" label="The page, drawn from the data">
        {view.lines.map((l) => (
          <p
            key={l.key + (fresh.includes(l.key) ? l.say : '')}
            className={'wb-line ' + l.key.replace(/\d+/, '') + (fresh.includes(l.key) ? ' fresh' : '')}
          >
            {l.key === 'button' ? <em className={view.free > 0 ? '' : 'off'}>{l.say}</em> : l.say}
          </p>
        ))}
      </Win>
      <Stats
        items={[
          ['Places that changed on the page', fresh.length],
          ['Places you had to look for', 0],
        ]}
      />
      <Say>
        <b>
          {say
            ? 'The page keeps showing the last picture that made sense.'
            : fresh.length > 1
              ? `One change in the data, and ${plural(fresh.length, 'place')} on the page followed.`
              : 'The page has no opinion of its own. It draws what the data says.'}
        </b>
      </Say>
    </>
  )
}

// ——— Spot the difference
// Real fields in a real list. The text in a field belongs to the browser, and React only decides which field stays.
function Seat(p: { name: string; first: boolean; born: () => void; typed: (s: string) => void }) {
  const start = useRef(p.first ? m.wants[p.name] : ''),
    { born } = p,
    told = useRef(false)
  useEffect(() => {
    if (!told.current) born()
    told.current = true
  }, [born])
  return (
    <li data-guest={p.name}>
      <b>{p.name}</b>
      <input
        defaultValue={start.current}
        aria-label={'Note next to ' + p.name}
        placeholder="note"
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => p.typed(e.target.value)}
      />
    </li>
  )
}
export function SpotSim({ set: _ }: { set: Sims['spot'] }) {
  const [by, use] = useState<m.KeyBy>('position'),
    [round, again] = useState(0)
  return (
    <SpotList
      key={by + round}
      by={by}
      use={(k) => {
        use(k)
        again(round + 1)
      }}
      reset={() => again(round + 1)}
    />
  )
}
function SpotList({ by, use, reset }: { by: m.KeyBy; use: (k: m.KeyBy) => void; reset: () => void }) {
  const [names, seat] = useState(m.seated),
    [step, count] = useState(0),
    [found, look] = useState({ mixed: 0, born: 0 }),
    notes = useRef({ ...m.wants }),
    births = useRef(0),
    list = useRef<HTMLUListElement>(null),
    born = useRef(() => void births.current++).current
  const check = () => {
    const rows = [...(list.current?.querySelectorAll('li') ?? [])],
      mixed = rows.filter((li) => li.querySelector('input')!.value !== notes.current[li.dataset.guest!])
    for (const li of rows) li.classList.toggle('bad', mixed.includes(li))
    look((old) =>
      old.mixed === mixed.length && old.born === births.current
        ? old
        : { mixed: mixed.length, born: births.current },
    )
  }
  useEffect(check)
  const move = (next: string[]) => {
    births.current = 0
    seat(next)
    count(step + 1)
  }
  return (
    <>
      <Goal now={{ joined: +names.includes('Ada'), mixed: found.mixed, born: step ? found.born : 9 }} />
      <Pick
        label="A row is recognized by"
        options={[
          ['position', 'its position'],
          ['name', 'the guest'],
          ['dice', 'a random number'],
        ]}
        value={by}
        set={use}
      />
      <Win
        address="table.example/saturday/list"
        label="A list with notes. You can type into the fields."
      >
        <h4>Who needs what?</h4>
        <ul className="wb-seats" ref={list}>
          {names.map((name, i) => (
            <Seat
              key={by === 'position' ? i : by === 'name' ? name : `${step} ${name}`}
              name={name}
              first={!step}
              born={born}
              typed={(s) => {
                notes.current[name] = s
                check()
              }}
            />
          ))}
        </ul>
      </Win>
      <Row>
        <Do main run={() => move(['Ada', ...names])} off={names.includes('Ada')}>
          Ada joins at the top
        </Do>
        <Do run={() => move(names.filter((n) => n !== 'Ben'))} off={!names.includes('Ben')}>
          Ben cancels
        </Do>
        <Do run={() => move([...names].sort())}>Sort by name</Do>
        <Reset run={reset} />
      </Row>
      <Stats
        items={[
          ['Notes with the wrong person', found.mixed],
          ['Rows built anew', step ? found.born : '-'],
        ]}
      />
      <Say>
        <b>
          {!step
            ? 'Each note stands next to the right person. Now let something happen.'
            : found.mixed
              ? by === 'dice'
                ? 'Every row is new, and new rows have empty fields. All the notes are gone.'
                : 'The names moved along, and the fields stayed where they were.'
              : by === 'name'
                ? 'The note moves with its person, and only the new row was built.'
                : 'Right this time. Try another change.'}
        </b>
      </Say>
    </>
  )
}

// ——— Where does it live?
export function HomeSim({ set: _ }: { set: Sims['home'] }) {
  const [where, put] = useState([0, 0, 0, 0, 0]),
    [probe, ask] = useState(0),
    now = m.living(where),
    first = now.cells.flatMap((row) => (row[probe].ok ? [] : [row[probe].say]))
  const titles = ['Your page after a reload', 'What Ben sees with your link', 'What everybody else sees']
  return (
    <>
      <Goal now={{ wrong: now.wrong }} />
      <Matrix
        label="Where each thing is kept"
        rows={m.things.map((t) => t.name)}
        cols={m.homes}
        cell={(i, j) => ({ on: where[i] === j, hue: 'warm', say: where[i] === j ? '●' : '' })}
        tap={(i, j) => put(where.map((x, k) => (k === i ? j : x)))}
      />
      <Pick
        label="Try it out"
        options={m.probes.map((p, i) => [i, p] as const)}
        value={probe}
        set={ask}
      />
      <Win
        address={
          'table.example/saturday' +
          (where[1] === 1 ? '?show=veg' : '') +
          (where[0] === 1 ? '&menu=open' : '') +
          (where[2] === 1 ? '&dark' : '') +
          (where[4] === 1 ? '&note=Dear…' : '') +
          (where[3] === 1 ? '&guests=Noor,Ben…' : '')
        }
        label={titles[probe]}
      >
        <h4>{titles[probe]}</h4>
        <Tags
          label="What’s there"
          items={m.things.map((t, i) => {
            const c = now.cells[i][probe]
            return [(c.does ? '' : 'no ') + t.short, c.ok ? 'good' : 'bad'] as const
          })}
        />
      </Win>
      {first.length > 0 && <Log label="Complaints" items={first.map((say) => ({ say, hue: 'bad' }))} />}
      <Stats
        items={m.probes.map((p, j) => [
          p,
          now.cells.filter((row) => !row[j].ok).length
            ? `${now.cells.filter((row) => !row[j].ok).length} wrong`
            : 'fine',
        ])}
      />
      <Say>
        <b>
          {now.wrong === 0
            ? 'Each thing has one home, and it’s the one that fits.'
            : where.every((x) => x === where[0])
              ? [
                  'Everything in memory: a reload takes it all along.',
                  'Everything in the address: a long link, and it tells everybody everything.',
                  'Everything on the device: nobody else will ever see the guests.',
                  'Everything on the server: your open menu opens for all of them.',
                ][where[0]]
              : 'Should it survive a reload? Should it be in the link? Should others see it?'}
        </b>
      </Say>
    </>
  )
}

// ——— The back button
export function TrailSim({ set: _ }: { set: Sims['trail'] }) {
  const [plan, choose] = useState<readonly [m.Way, m.Way, m.Way]>(['push', 'push', 'none']),
    [back, press] = useState(0),
    now = m.backward(plan),
    at = Math.min(back, now.presses),
    here = now.seen[at],
    want = ['photo', 'recipe', 'list', 'The page before'][at],
    fine = here.screen === want && (at !== 2 || here.filter === 'veg')
  return (
    <>
      <Goal now={{ surprises: now.surprises, presses: now.presses, out: +(back >= now.presses) }} />
      {m.strides.map((name, i) => (
        <Pick
          key={name}
          label={name + ' leaves behind'}
          options={m.ways}
          value={plan[i]}
          set={(w) => {
            choose(plan.map((x, j) => (j === i ? w : x)) as unknown as typeof plan)
            press(0)
          }}
        />
      ))}
      <ol className="wb-pile" aria-label="The history, newest on top">
        {[...now.stack].reverse().map((e, i, all) => (
          <li key={all.length - i} className={i === at ? 'now' : i < at ? 'gone' : ''}>
            {e.path}
          </li>
        ))}
      </ol>
      <Win address={at ? here.path : now.stack.at(-1)!.path} label="What Mina sees">
        <h4>{m.views[here.screen] ?? here.screen}</h4>
        <p>
          {here.screen === 'list'
            ? here.filter === 'veg'
              ? 'Vegetarian: soup, salad, pie'
              : here.filter
                ? `Dishes with “${here.filter}”`
                : 'All 40 dishes. The filter is gone.'
            : here.screen === 'recipe'
              ? 'Pumpkin soup, for eight people'
              : here.screen === 'photo'
                ? 'A large bowl of soup'
                : 'Mina has left your app.'}
        </p>
      </Win>
      <Row>
        <Do main run={() => press(back + 1)} off={back >= now.presses}>
          Back
        </Do>
        <Reset run={() => press(0)} name="Start at the photo" />
      </Row>
      <Stats
        items={[
          ['Pressed', at],
          ['Until Mina is out', now.presses],
          ['Surprises on the way', now.surprises],
        ]}
      />
      <Say>
        <b>
          {!at
            ? 'Mina has typed “veg”, opened a recipe and enlarged the photo. Now press Back.'
            : fine
              ? at === 3 && now.presses === 3
                ? 'Photo, recipe, list, out. Exactly the way Mina came in.'
                : 'That’s what Mina expected.'
              : here.screen === 'The page before'
                ? 'Mina wanted to go one step back, and is out of the app.'
                : here.screen === 'list' && here.filter && here.filter !== 'veg'
                  ? 'One letter back. And another one. Mina starts to press faster.'
                  : 'That’s not where Mina was a moment ago.'}
        </b>
      </Say>
    </>
  )
}

// ——— Back in time
const cloth = ['#ffffff', '#ffcf4a', '#ff8a65', '#5fcf9a', '#7fb0f5']
const colorNames = ['white', 'yellow', 'red', 'green', 'blue']
export function TimetravelSim({ set: _ }: { set: Sims['timetravel'] }) {
  const [how, take] = useState<m.Copying>('same'),
    [past, keep] = useState<m.Sheet[]>(() => [m.blank()]),
    [at, go] = useState(0),
    [color, dip] = useState(1),
    [undone, count] = useState({ ok: 0, vain: 0 }),
    [, redraw] = useState(0),
    sheet = past[at],
    memory = m.kept(past),
    steps = past.length - 1
  const restart = (h = how) => {
    take(h)
    keep([m.blank()])
    go(0)
    count({ ok: 0, vain: 0 })
  }
  const dab = (y: number, x: number) => {
    const next = m.dab(sheet, y, x, sheet[y][x] === color ? 0 : color, how)
    keep([...past.slice(0, at + 1), next].slice(-30))
    go(Math.min(at + 1, 29))
  }
  const undo = () => {
    if (m.same(past[at - 1], sheet)) count({ ...undone, vain: undone.vain + 1 })
    else count({ ...undone, ok: undone.ok + 1 })
    go(at - 1)
    redraw((n) => n + 1)
  }
  return (
    <>
      <Goal now={{ painted: steps, undone: undone.ok, memory: steps < 4 ? 999 : memory }} />
      <Pick
        label="For each change"
        options={[
          ['same', 'paint on the same sheet'],
          ['all', 'copy the whole sheet'],
          ['row', 'copy only the row'],
        ]}
        value={how}
        set={restart}
      />
      <Pick
        label="Color"
        options={colorNames.slice(1).map((c, i) => [i + 1, c] as const)}
        value={color}
        set={dip}
      />
      <div className="wb-cloth" role="group" aria-label="A tablecloth to paint">
        {sheet.map((row, y) =>
          row.map((c, x) => (
            <button
              key={y + ' ' + x}
              aria-label={`Row ${y + 1}, square ${x + 1}: ${colorNames[c]}`}
              style={{ background: cloth[c] }}
              onClick={() => dab(y, x)}
            />
          )),
        )}
      </div>
      <Row>
        <Do main run={undo} off={!at}>
          Undo
        </Do>
        <Do run={() => go(at + 1)} off={at >= steps}>
          Redo
        </Do>
        <Reset run={() => restart()} name="New cloth" />
      </Row>
      <ol className="wb-sheets" aria-label="The history">
        {past.slice(-8).map((s, i, all) => {
          const n = past.length - all.length + i
          return (
            <li key={n} className={n === at ? 'now' : ''}>
              <button aria-label={'Go to version ' + n} onClick={() => go(n)}>
                {s.map((row, y) => (
                  <i key={y}>
                    {row.map((c, x) => (
                      <u key={x} style={{ background: cloth[c] }} />
                    ))}
                  </i>
                ))}
              </button>
              <small>{n}</small>
            </li>
          )
        })}
      </ol>
      <Stats
        items={[
          ['Changes', steps],
          ['Undone', undone.ok + (undone.vain ? ` (${undone.vain} in vain)` : '')],
          ['Squares in memory', memory],
        ]}
      />
      <Say>
        <b>
          {undone.vain && how === 'same'
            ? 'Undo did nothing. Every version in the history is the same sheet, with all the colors on it.'
            : steps < 2
              ? 'Paint a few squares, and then press Undo.'
              : how === 'same'
                ? 'Look at the small pictures below. They all look alike, the first one too.'
                : how === 'all'
                  ? `Undo works. For each square you paint, 28 are copied.`
                  : 'Undo works, and rows that nobody touched are shared by all the versions.'}
        </b>
      </Say>
    </>
  )
}

// ——— Screens that can't exist
function Mini({ n, now, seen }: { n: number; now?: boolean; seen?: boolean }) {
  const f = m.flagsOf(n)
  return (
    <div
      className={
        'wb-mini' +
        (m.sensible.includes(n) ? '' : ' ghost') +
        (now ? ' now' : '') +
        (seen ? ' seen' : '')
      }
    >
      <b>Dishes</b>
      {f.loading && <em>Loading …</em>}
      {f.failed && <em className="bad">Failed</em>}
      {f.found && <span>Soup · Pie</span>}
      {n === 0 && <span className="dim">Search for a dish</span>}
    </div>
  )
}
export function GhostsSim({ set: _ }: { set: Sims['ghosts'] }) {
  const [mode, build] = useState<'flags' | 'word'>('flags'),
    [visited, visit] = useState([0]),
    [calls, call] = useState<number[]>([]),
    [word, say] = useState<m.Word>('empty'),
    at = visited.at(-1)!,
    ghosts = visited.filter((n) => !m.sensible.includes(n)).length,
    restart = (how = mode) => {
      build(how)
      visit([0])
      call([])
      say('empty')
    }
  const press = (i: number) => {
    const next = m.nextWord(word, i),
      n = mode === 'word' ? m.flagsFor[next] : m.flagsTo(m.flip3(m.flagsOf(at), i))
    say(next)
    call([...calls, i])
    visit([...visited, n])
  }
  return (
    <>
      <Goal now={{ events: calls.length, failures: calls.filter((c) => c === 2).length, ghosts }} />
      <Pick
        label="The page remembers its state as"
        options={[
          ['flags', 'three switches'],
          ['word', 'one word'],
        ]}
        value={mode}
        set={restart}
      />
      <Row>
        {m.calls.map((c, i) => (
          <Do
            key={c}
            main={!i}
            run={() => press(i)}
            off={(mode === 'word' && !m.allowed(word, i)) || calls.length > 40}
          >
            {c}
          </Do>
        ))}
        <Reset run={() => restart()} />
      </Row>
      <Tags
        label="What the page remembers"
        items={
          mode === 'flags'
            ? (['loading', 'failed', 'found'] as const).map(
                (k) =>
                  [
                    `${k}: ${m.flagsOf(at)[k] ? 'yes' : 'no'}`,
                    m.flagsOf(at)[k] ? 'warm' : 'dim',
                  ] as const,
              )
            : [[`state: “${word}”`, 'warm'] as const]
        }
      />
      <div
        className="wb-ghosts"
        role="group"
        aria-label={mode === 'flags' ? 'All eight combinations' : 'All four states'}
      >
        {(mode === 'flags' ? [0, 1, 2, 4, 3, 5, 6, 7] : m.sensible).map((n) => (
          <Mini key={n} n={n} now={n === at} seen={visited.includes(n)} />
        ))}
      </div>
      <Stats
        items={[
          ['Possible screens', mode === 'flags' ? 8 : 4],
          ['That make sense', 4],
          ['Nonsense seen so far', ghosts],
        ]}
      />
      <Say>
        <b>
          {mode === 'word'
            ? calls.length
              ? 'There’s no word for “loading and failed”. So nobody can end up there, however tired they are.'
              : 'Four words, four screens. Buttons that make no sense right now are off.'
            : ghosts
              ? 'Each switch was set for a good reason. Together, they say something that can’t be.'
              : 'Search, let it fail, and search again.'}
        </b>
      </Say>
    </>
  )
}

// ——— The list that lies
export function LiarSim({ set: _ }: { set: Sims['liar'] }) {
  const [on, cure] = useState<m.Cure[]>([]),
    now = m.phones(on)
  return (
    <>
      <Goal now={{ right: now.right }} />
      <div className="wb-phones">
        {now.list.map((p) => (
          <div key={p.name} className={p.ok ? 'good' : 'bad'}>
            <header>
              <b>{p.name}</b>
              <small>{p.did}</small>
            </header>
            <p>
              <b>{(p.ok ? p.right : p.sees)[0]}</b>
              <span>{(p.ok ? p.right : p.sees)[1]}</span>
            </p>
          </div>
        ))}
      </div>
      <Picks label="Change the app" items={m.cures} on={on} flip={(k) => cure(flip(on, k))} />
      <Bars
        label="Phones that tell the truth"
        rows={[
          {
            name: 'Right',
            part: now.right / 5,
            say: now.right + ' of 5',
            hue: now.right === 5 ? 'good' : 'warm',
          },
        ]}
      />
      <Say>
        <b>
          {now.right === 5
            ? 'Five phones, one list. None of the five repairs was about the phones.'
            : on.includes('local')
              ? 'Now there are six lists. More copies have never made anything truer.'
              : on.includes('reload')
                ? 'Reloading hides one mistake and throws away what Ben has typed.'
                : now.right
                  ? 'One repair, one phone. The others have a different reason.'
                  : 'All five look at the same dinner. What did each of them do just before it went wrong?'}
        </b>
      </Say>
    </>
  )
}
