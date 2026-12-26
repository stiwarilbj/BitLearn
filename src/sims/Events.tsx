import { useEffect, useRef, useState } from 'react'
import {
  Do,
  Goal,
  Hit,
  Pick,
  plural,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Bars, flip, Log, Matrix, Picks } from './Rig'
import { Field, Tags, Times, Win } from './Frame'
import type { Sims } from './model'
import * as m from './events'

const letters = 'ABCDEF'
const spaced = (s: string) => [...s].map((x) => [x, 'cool'] as const)

// ——— One thing at a time
export function NextupSim({ set: _ }: { set: Sims['nextup'] }) {
  const [program, write] = useState<m.Kind[]>(['now', 'soon', 'promise', 'now']),
    [at, go] = useState(0),
    story = m.unfold(program),
    now = story[Math.min(at, story.length - 1)],
    done = at >= story.length - 1,
    [on, turn] = useClock(() => {
      go((n) => n + 1)
      return at + 1 < story.length - 1
    }, 700),
    wish = [...letters.slice(0, program.length)].reverse().join('')
  const change = (i: number, kind: m.Kind) => {
    write(program.map((k, j) => (j === i ? kind : k)))
    go(0)
    turn(false)
  }
  return (
    <>
      <Goal now={{ reversed: +(done && now.out === wish) }} />
      <ol className="wb-program" aria-label="The program">
        {program.map((kind, i) => (
          <li key={i} className={now.line === i ? 'now' : ''}>
            <b>{letters[i]}</b>
            <select
              aria-label={'Say ' + letters[i]}
              value={kind}
              onChange={(e) => change(i, e.target.value as m.Kind)}
            >
              {m.kinds.map(([k, name]) => (
                <option key={k} value={k}>
                  {name}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ol>
      <Transport
        on={on}
        turn={turn}
        step={() => go(at + 1)}
        reset={() => {
          turn(false)
          go(0)
        }}
        done={done}
        fresh={!at}
      />
      <div className="wb-trays">
        {(
          [
            ['Said so far', now.out, 'said'],
            ['Promises', now.promises, 'promises'],
            ['Timers', now.timers, 'timers'],
          ] as const
        ).map(([name, s, key]) => (
          <div key={key} className={now.who === key ? 'now' : ''}>
            <span>{name}</span>
            {s ? <Tags label={name} items={spaced(s)} /> : <small>empty</small>}
          </div>
        ))}
      </div>
      <Say>
        <b>{now.say}</b>
      </Say>
    </>
  )
}

// ——— A click travels
export function TravelSim({ set: _ }: { set: Sims['travel'] }) {
  const [target, press] = useState<m.Spot | ''>(''),
    [stop, block] = useState(false),
    [look, mind] = useState(false),
    now = target ? m.travel({ target, stop, look }) : undefined,
    last = now ? now.path.length - 1 : -1,
    spots = [
      { x: 8, y: 8, w: 384, h: 208, key: 'page', name: 'Page: closes the menu', fill: '#fff6e2' },
      { x: 26, y: 40, w: 348, h: 162, key: 'list', name: 'List', fill: '#dfe8f8' },
      { x: 44, y: 72, w: 312, h: 114, key: 'card', name: 'Dish: opens the recipe', fill: '#ffffff' },
      { x: 246, y: 104, w: 94, h: 60, key: 'trash', name: 'Trash', fill: '#ffc6a8' },
    ] as const
  return (
    <>
      <Goal
        now={{
          trash: +(target === 'trash'),
          deleted: +!!now?.deleted,
          opened: +!!now?.opened,
          closed: +!!now?.closed,
        }}
      />
      <Pick
        label="The trash"
        options={[
          ['no', 'lets the click travel on'],
          ['yes', 'stops it'],
        ]}
        value={stop ? 'yes' : 'no'}
        set={(v) => block(v === 'yes')}
      />
      <Pick
        label="The dish opens"
        options={[
          ['no', 'on every click'],
          ['yes', 'unless a button was hit'],
        ]}
        value={look ? 'yes' : 'no'}
        set={(v) => mind(v === 'yes')}
      />
      <Stage h={224} live label="Four boxes, one inside the other. Press one of them.">
        {spots.map((s, i) => {
          const heard = !!now && i <= last && i >= now.heard
          return (
            <Hit key={s.key} label={'Press: ' + m.nestBoxes[i].name} run={() => press(s.key)}>
              <rect
                x={s.x}
                y={s.y}
                width={s.w}
                height={s.h}
                rx={12}
                fill={s.fill}
                stroke={heard ? '#1f5fd0' : '#15171b'}
                strokeWidth={heard ? 4.5 : 2}
              />
              <text
                className="rg-ink dark"
                style={{ textAnchor: 'start' }}
                x={s.x + 12}
                y={s.y + (i === 3 ? 35 : 21)}
              >
                {i === 3 ? '🗑 Trash' : s.name}
              </text>
            </Hit>
          )
        })}
        <text
          className="rg-ink dark"
          style={{ textAnchor: 'start' }}
          x={62}
          y={140}
          pointerEvents="none"
        >
          Pie, by Mina
        </text>
      </Stage>
      {now ? (
        <>
          <p className="sim-note">Down: {now.path.join(' → ')}. And then back up:</p>
          <Log label="Who hears about it" items={now.log} />
        </>
      ) : (
        <p className="sim-note">Press the trash, or anything else</p>
      )}
      <Say>
        <b>
          {!now
            ? 'An open menu is waiting to be closed. Which boxes will hear about your click?'
            : target !== 'trash'
              ? 'The boxes inside hear nothing of it. The ones around it do.'
              : now.opened
                ? 'The dish is gone, and its recipe opens anyway. The click has traveled on.'
                : now.closed
                  ? 'The dish is gone, nothing opens, and the menu closes. Everybody hears it, and everybody decides for themselves.'
                  : 'The recipe stays shut. But the page never hears of the click, and the menu stays open.'}
        </b>
      </Say>
    </>
  )
}

// ——— The frozen page
export function PiecesSim({ set: _ }: { set: Sims['pieces'] }) {
  const [step, cut] = useState(0),
    [click, press] = useState(150),
    [helper, hire] = useState(false),
    size = m.portions[step],
    now = m.pieces({ size, click, helper })
  return (
    <>
      <Goal now={{ worst: now.worst, done: now.done }} />
      <Slide
        label="Work in one go"
        value={step}
        set={cut}
        max={m.portions.length - 1}
        show={size + ' ms'}
      />
      <Slide
        label="Somebody clicks at"
        value={click}
        set={press}
        max={590}
        step={10}
        show={click + ' ms'}
      />
      <Row>
        <Toggle on={helper} set={hire}>
          Hand the work to a helper (web worker)
        </Toggle>
      </Row>
      <Times
        label={`The click waits ${now.wait} milliseconds`}
        end={Math.max(700, now.done)}
        rows={[
          {
            name: 'The page',
            spans: [
              ...now.spans
                .slice(0, 60)
                .map((s, i) => ({ ...s, look: 'cool' as const, say: i ? '' : 'work' })),
            ],
          },
          ...(helper
            ? [{ name: 'Helper', spans: [{ from: 20, to: 620, look: 'violet' as const, say: 'work' }] }]
            : []),
          {
            name: 'The click',
            spans: [
              ...(now.wait ? [{ from: click, to: now.served, look: 'bad' as const, say: 'waits' }] : []),
              { from: now.served, to: now.served + 14, look: 'good' as const },
            ],
          },
        ]}
      />
      <Stats
        items={[
          ['This click waits', now.wait + ' ms'],
          ['At worst', now.worst + ' ms'],
          ['Work done after', now.done + ' ms'],
        ]}
      />
      <Freeze size={helper ? 0 : size} />
      <Say>
        <b>
          {helper
            ? 'The page has its hands free the whole time. The helper can’t touch the page, though, so it hands the result over at the end.'
            : now.worst > 100
              ? 'As long as a piece of work is running, nobody even hears the click.'
              : now.done > 700
                ? 'The page reacts at once, but it’s now busier with starting and stopping than with the work.'
                : 'After each piece, the browser looks up. The click gets its turn, and the work hardly takes longer.'}
        </b>
      </Say>
    </>
  )
}
// Not a model: this keeps the reader's own page busy for 600 milliseconds, in pieces of the chosen size.
function Freeze({ size }: { size: number }) {
  const [clicks, count] = useState(0),
    [gap, measure] = useState<number>(),
    [busy, work] = useState(false),
    [spin, turn] = useState(0),
    live = useRef(true)
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])
  const run = async () => {
    work(true)
    measure(undefined)
    let longest = 0,
      last = performance.now(),
      going = true
    const watch = (t: number) => {
      longest = Math.max(longest, t - last)
      last = t
      turn((n) => n + 1)
      if (going && live.current) requestAnimationFrame(watch)
    }
    requestAnimationFrame(watch)
    const rest = (ms: number) => new Promise((go) => setTimeout(go, ms))
    await rest(120)
    if (!size) await rest(600)
    for (let left = 600; size && left > 0 && live.current; left -= size) {
      const start = performance.now()
      while (performance.now() - start < size);
      await rest(0)
    }
    await rest(80)
    going = false
    if (!live.current) return
    measure(longest)
    work(false)
  }
  return (
    <Win address="your own browser, right now">
      <Row>
        <button onClick={run} disabled={busy}>
          Keep this page busy
        </button>
        <button onClick={() => count(clicks + 1)}>Tap me meanwhile: {clicks}</button>
      </Row>
      <svg
        viewBox="0 0 300 26"
        width="100%"
        height="26"
        role="img"
        aria-label="A dot that keeps moving while the page is free"
      >
        <path d="M10 13H290" stroke="#c3c9d4" strokeWidth={3} />
        <circle
          cx={14 + ((spin * 4) % 540 > 270 ? 540 - ((spin * 4) % 540) : (spin * 4) % 540)}
          cy={13}
          r={9}
          fill="#ffcf4a"
          stroke="#15171b"
          strokeWidth={2}
        />
      </svg>
      <p>
        {gap === undefined
          ? 'The dot stops whenever the page has no hand free.'
          : `Longest standstill: ${Math.round(gap)} ms`}
      </p>
    </Win>
  )
}

// ——— Wait for the pause
export function PauseSim({ set: _ }: { set: Sims['pause'] }) {
  const [mode, take] = useState<m.Mode>('each'),
    [wait, hold] = useState(100),
    [own, record] = useState<m.Key[]>([]),
    start = useRef(0),
    keys = own.length > 1 ? own : m.recorded,
    sent = m.searches(keys, mode, wait),
    last = keys.at(-1)!,
    delay = Math.max(0, sent.at(-1)!.at - last.at),
    end = Math.ceil((last.at + Math.max(delay, 100) + 100) / 200) * 200
  const type = (text: string) => {
    const t = performance.now()
    if (!own.length || t - start.current > 12000) {
      start.current = t
      record(text ? [{ at: 0, text }] : [])
    } else record([...own, { at: Math.round(t - start.current), text }])
  }
  return (
    <>
      <Goal now={{ requests: own.length > 1 ? 99 : sent.length, delay }} />
      <Pick
        label="Search"
        options={[
          ['each', 'after every letter'],
          ['pause', 'after a pause'],
          ['pace', 'at a steady pace'],
        ]}
        value={mode}
        set={take}
      />
      <Slide
        label={mode === 'pace' ? 'At most once every' : 'Length of the pause'}
        value={wait}
        set={hold}
        min={50}
        max={800}
        step={50}
        show={wait + ' ms'}
        off={mode === 'each'}
      />
      <Times
        label={`${plural(keys.length, 'letter')} and ${plural(sent.length, 'search', 'searches')}`}
        end={end}
        rows={[
          {
            name: 'Letters',
            spans: keys.map((k) => ({
              from: k.at,
              to: k.at + end / 28,
              look: 'warm' as const,
              say: k.text.at(-1),
            })),
          },
          {
            name: 'Searches',
            spans: sent.map((s) => ({ from: s.at, to: s.at + end / 40, look: 'cool' as const })),
          },
        ]}
      />
      <Tags
        label="What is searched for"
        items={sent.slice(-12).map((s) => [s.text || '(nothing)', 'cool'] as const)}
      />
      <Stats
        items={[
          ['Letters', keys.length],
          ['Searches', sent.length],
          ['Wait after the last letter', delay + ' ms'],
        ]}
      />
      <Field
        label="Now you: type something"
        value={own.at(-1)?.text ?? ''}
        set={type}
        hint="tomato soup"
      />
      {own.length > 1 && (
        <Row>
          <Do run={() => record([])}>Back to Mina’s recording</Do>
        </Row>
      )}
      <Say>
        <b>
          {own.length > 1
            ? `That’s you: ${plural(own.length, 'change')} and ${plural(sent.length, 'search', 'searches')}.`
            : mode === 'each'
              ? 'Mina wants tomato soup. The server gets to look for “t”, “to” and “tom” as well.'
              : mode === 'pace'
                ? 'There’s something new to see now and then, and no more than that many searches.'
                : wait > 600
                  ? 'A single search. But Mina sits there and wonders if anything is happening.'
                  : sent.length > 2
                    ? 'The pause is shorter than the time between two letters. So it’s no pause at all.'
                    : 'The search starts when the fingers rest: once after the first word, once at the end.'}
        </b>
      </Say>
    </>
  )
}

// ——— What you get for free
export function PaintedSim({ set: _ }: { set: Sims['painted'] }) {
  const [made, make] = useState<'div' | 'button'>('div'),
    [on, add] = useState<m.Power[]>([]),
    [heard, hear] = useState<string[]>([]),
    now = m.through(made, on),
    has = (k: m.Power) => on.includes(k),
    press = (how: string) => hear([...heard, how].slice(-4)),
    items = made === 'div' ? m.powers : m.powers.filter((p) => p.key === 'off')
  return (
    <>
      <Goal now={{ able: now.able }} />
      <Pick
        label="“Count me in” is"
        options={[
          ['div', 'a painted box: <div>'],
          ['button', 'a real <button>'],
        ]}
        value={made}
        set={(v) => {
          make(v)
          hear([])
        }}
      />
      <Win address="table.example/saturday" label="Try it with Tab, Enter and the space bar">
        <p>Saturday at eight. Click into this line, and then use Tab, Enter and the space bar.</p>
        {made === 'button' ? (
          <button className="wb-real" onClick={(e) => press(e.detail ? 'a click' : 'the keyboard')}>
            Count me in
          </button>
        ) : (
          <div
            className={'wb-button wb-fake' + (has('ring') ? ' ring' : '')}
            tabIndex={has('tab') ? 0 : undefined}
            role={has('role') ? 'button' : undefined}
            onClick={() => press('a click')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && has('enter')) press('the keyboard')
              if (e.key === ' ' && has('space')) e.preventDefault()
            }}
            onKeyUp={(e) => {
              if (e.key === ' ' && has('space')) press('the keyboard')
            }}
          >
            Count me in
          </div>
        )}
        <p aria-live="polite">{heard.length ? 'Pressed by ' + heard.join(', ') : 'Not pressed yet'}</p>
      </Win>
      <Picks
        label={made === 'div' ? 'Add by hand' : 'Everything else is already there'}
        items={items.map((p) => ({
          key: p.key,
          name: made === 'button' ? 'disabled, while it’s sending' : p.name,
          cost: '+' + (made === 'button' ? 1 : p.lines),
        }))}
        on={on}
        flip={(k) => add(flip(on, k))}
      />
      <Log
        label="Six people press it"
        items={now.list.map((v) => ({
          at: v.name,
          say: v.ok ? v.way : `${v.way}: ${v.fails}`,
          hue: v.ok ? ('good' as const) : ('bad' as const),
        }))}
      />
      <Stats
        items={[
          ['Get through', now.able + ' of 6'],
          ['Lines of code', now.lines],
        ]}
      />
      <Say>
        <b>
          {now.able === 6
            ? made === 'button'
              ? 'One word and one more for sending. Everything else, the browser has had for thirty years.'
              : `You’ve rebuilt a button, with ${now.lines} lines. The next one needs them all again.`
            : made === 'button'
              ? 'Five of six, just by using the right word.'
              : 'It looks exactly like a button. That’s all it can do.'}
        </b>
      </Say>
    </>
  )
}

// ——— Two people check the ticket
export function DoorcheckSim({ set: _ }: { set: Sims['doorcheck'] }) {
  const [browser, front] = useState<number[]>([0, 1]),
    [server, back] = useState<number[]>([]),
    now = m.doors(browser, server),
    names = { early: 'told at once', late: 'told by the server', in: 'gets in' }
  return (
    <>
      <Goal now={{ bad: now.bad, slow: now.slow }} />
      <Matrix
        label="Who checks what"
        rows={m.rules}
        cols={['Browser', 'Server']}
        cell={(i, j) => {
          const on = (j ? server : browser).includes(i)
          return { on, hue: j ? 'violet' : 'cool', say: on ? 'checks' : '' }
        }}
        tap={(i, j) => (j ? back(flip(server, i)) : front(flip(browser, i)))}
      />
      <Log
        label="Six orders come in"
        items={now.list.map((c) => ({
          at: names[c.how],
          say: c.name,
          hue:
            c.how === 'in'
              ? ('bad' as const)
              : c.how === 'early' || !c.browser
                ? ('good' as const)
                : ('warm' as const),
        }))}
      />
      <Stats
        items={[
          ['Nonsense in the list', now.bad],
          ['Honest people who had to wait', now.slow],
        ]}
      />
      <Say>
        <b>
          {now.bad
            ? browser.length && !server.length
              ? 'The form looks strict. But three of the six never went through your form.'
              : browser.includes(2) && !server.includes(2)
                ? 'The browser can ask if a seat is free. A second later, the answer may be old.'
                : 'Whatever the server doesn’t check, somebody will send.'
            : now.slow
              ? 'The list is clean. But an honest typo now takes a trip to the server and back.'
              : 'The browser is friendly and quick, and the server has the last word.'}
        </b>
      </Say>
    </>
  )
}

// ——— The draft that survived
export function DraftSim({ set: _ }: { set: Sims['draft'] }) {
  const [places, keep] = useState<m.Place[]>([]),
    [rhythm, beat] = useState<m.Rhythm>('leave'),
    [tidy, clean] = useState(false),
    now = m.drafts(places, rhythm, tidy)
  return (
    <>
      <Goal now={{ lost: now.lost, leak: +now.leak }} />
      <Picks
        label="Where the draft is kept"
        items={[
          { key: 'tab', name: 'In this tab', say: 'gone when the tab is closed' },
          { key: 'device', name: 'On this device', say: 'stays there, even without a signal' },
          { key: 'server', name: 'On the server', say: 'reachable from everywhere, with a signal' },
        ]}
        on={places}
        flip={(k) => keep(flip(places, k))}
      />
      <Pick
        label="Saved"
        options={m.rhythms.map(([k, name]) => [k, name] as const)}
        value={rhythm}
        set={beat}
      />
      <Row>
        <Toggle on={tidy} set={clean}>
          Delete it after sending and signing out
        </Toggle>
      </Row>
      <Bars
        label="What’s lost after 20 minutes of writing"
        rows={now.list.map((x) => ({
          name: x.name,
          part: x.lost / 600,
          say: x.lost ? x.lost + ' words' : 'nothing',
          hue: x.lost > 50 ? ('bad' as const) : ('good' as const),
        }))}
      />
      <Stats
        items={[
          ['Words lost, all in all', now.lost.toLocaleString('en-US')],
          ['Next guest at the library reads it', now.leak ? 'yes' : 'no'],
        ]}
      />
      <Say>
        <b>
          {!places.length
            ? 'So far, the text only exists in the page. Whatever closes the page takes it along.'
            : now.leak
              ? 'The device remembers well. At the library, it also remembers for the next guest.'
              : rhythm === 'leave'
                ? 'A dead battery doesn’t say goodbye. Whoever saves on leaving comes too late.'
                : now.lost > 100
                  ? 'Each place helps against some mishaps, and against others it doesn’t.'
                  : 'Two places and short pauses. Whatever happens, at most half a sentence is gone.'}
        </b>
      </Say>
    </>
  )
}

// ——— Sign up for Saturday
export function SaturdaySim({ set: _ }: { set: Sims['saturday'] }) {
  const [on, set] = useState<m.Switch[]>(['wipe', 'nopaste']),
    [seen, meet] = useState(0),
    now = m.signup(on),
    has = (k: m.Switch) => on.includes(k)
  return (
    <>
      <Goal now={{ made: seen < 6 ? 0 : now.made }} />
      <Win address="table.example/saturday/join" label="The form">
        <h4>Who’s coming on Saturday?</h4>
        <div className="wb-form" aria-hidden>
          <span>
            {has('labels') ? <b>Name</b> : null}
            <i>{has('labels') ? (has('kinds') ? 'Noor ⌄' : '') : 'Name'}</i>
          </span>
          <span>
            {has('labels') ? <b>Email</b> : null}
            <i>{has('labels') ? '' : 'Email'}</i>
            {has('nopaste') && <small>please type, no pasting</small>}
          </span>
          <span className={has('jump') ? 'hit' : ''}>
            {has('labels') ? <b>Seats</b> : null}
            <i>{has('labels') ? '80' : 'Seats'}</i>
            <small>{has('jump') ? 'Up to 8. Did you mean 8?' : 'Something is wrong'}</small>
          </span>
          <span>
            {has('labels') ? <b>Allergies</b> : null}
            <i>{has('draft') ? 'Nuts, and … (draft)' : ''}</i>
          </span>
          <em className="wb-button">{has('once') ? 'Sending …' : 'Count me in'}</em>
        </div>
        <Tags
          label="The keyboard on the phone"
          items={(has('kinds')
            ? ['q', 'w', 'e', '@', '.', '.com']
            : ['q', 'w', 'e', 'r', 't', '123']
          ).map((k) => [k, k === '@' || k === '.com' ? 'good' : 'dim'] as const)}
        />
      </Win>
      <Picks
        label="Settings of the form"
        items={m.switches}
        on={on}
        flip={(k) => {
          set(flip(on, k))
          meet(0)
        }}
      />
      <Row>
        <Do main run={() => meet(seen + 1)} off={seen >= 6}>
          Next guest
        </Do>
        <Do run={() => meet(6)} off={seen >= 6}>
          All six
        </Do>
      </Row>
      <Log
        label="What happens"
        items={now.list.slice(0, seen).map((g) => ({
          at: g.name,
          say: `${g.story}, and ${g.say}`,
          hue: g.ok ? ('good' as const) : ('bad' as const),
        }))}
      />
      <Say>
        <b>
          {seen < 6
            ? 'Six people want to come, and each has a different kind of bad luck.'
            : now.made === 6
              ? 'All six are on the list, exactly once. Nobody noticed how much work that was.'
              : `${now.made} of 6 made it. None of the others did anything wrong.`}
        </b>
      </Say>
    </>
  )
}
