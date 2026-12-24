import { useId, useState } from 'react'
import { Check, CircleX, Search } from 'lucide-react'
import { mock } from '../read/model'
import { Screen } from '../read/Screen'
import { Count, Do, Goal, Hit, Pick, Reset, Row, Say, Slide, Stage, Toggle } from './kit'
import {
  asked,
  clusters,
  extras,
  firstClick,
  funnel,
  goods,
  meant,
  nagging,
  offices,
  official,
  pages,
  people,
  right,
  seek,
  sorted,
  themes,
  told,
  type Extra,
  type When,
} from './flows'
import type { Sims } from './model'
import './ux.css'

const tones = [
  '#ffcf4a',
  '#9fc3ff',
  '#7fe5b4',
  '#ffa593',
  '#cbb5ff',
  '#8fe3ee',
  '#f7b6dc',
  '#d3dc6b',
  '#e3e7ee',
]

export function SitemapSim({ set }: { set: Sims['sitemap'] }) {
  const [home, move] = useState(set.home ?? official),
    [words, name] = useState(set.words ?? false),
    [on, pick] = useState(set.on ?? 0)
  const { each, all } = firstClick(home, words),
    heads = words ? themes : offices
  const lists = heads.map((_, g) => pages.map((_, i) => i).filter((i) => home[i] === g))
  const rows = Math.max(...lists.map((l) => l.length), 3)
  return (
    <>
      <Goal
        now={{
          found: all,
          words: +words,
          least: Math.min(...each),
          moved: home.filter((g, i) => g !== official[i]).length,
        }}
      />
      <Stage
        h={rows * 46 + 44}
        live
        label={`A city website with four menus. ${all} of 100 people open the right menu first.`}
      >
        {heads.map((h, g) => (
          <g key={g} transform={`translate(${g * 100} 0)`}>
            <rect
              x="2"
              y="2"
              width="96"
              height="30"
              rx="7"
              fill={tones[g]}
              stroke="#15171b"
              strokeWidth="1.6"
            />
            <text className="ux-own fit" x="50" y="21" textAnchor="middle" children={h} />
          </g>
        ))}
        {lists.map((l, g) =>
          l.map((i, row) => (
            <Hit
              key={i}
              label={'Take ' + pages[i].name}
              on={on === i}
              run={() => pick(i)}
              at={`translate(${g * 100 + 2} ${40 + row * 46})`}
            >
              <rect width="96" height="41" rx="7" className={'ux-cell' + (on === i ? ' on' : '')} />
              <rect
                x="5"
                y="33"
                width={0.86 * each[i]}
                height="4"
                rx="2"
                fill={each[i] >= 70 ? '#12a66a' : each[i] >= 45 ? '#d98a1f' : '#d2452e'}
              />
              {split(pages[i].name).map((line, k, both) => (
                <text
                  key={k}
                  className="small"
                  x="7"
                  y={both.length > 1 ? 14 + k * 13 : 21}
                  children={line}
                />
              ))}
            </Hit>
          )),
        )}
      </Stage>
      <Pick
        label={'Put “' + pages[on].name + '” under'}
        options={heads.map((h, g) => [g, h] as const)}
        value={home[on]}
        set={(g) => move(home.map((x, i) => (i === on ? g : x)))}
      />
      <Row>
        <Toggle on={words} set={name}>
          Menus in everyday words
        </Toggle>
        <Reset
          run={() => move(set.home ?? official)}
          off={home === (set.home ?? official)}
          name="Back"
        />
      </Row>
      <Say>
        <b>{all} of 100</b> open the right menu first. “{pages[on].name}”: {each[on]} of 100.{' '}
        {words ? '' : 'The menus are named after offices, and you’d have to know who does what.'}
      </Say>
    </>
  )
}
const split = (s: string) => {
  const words = s.split(' ')
  if (s.length < 15) return [s]
  let one = ''
  while (words.length && (one + ' ' + words[0]).length < 15) one = (one + ' ' + words.shift()).trim()
  return [one, words.join(' ')]
}

export function CardsSim({ set }: { set: Sims['cards'] }) {
  const [n, invite] = useState(set.people ?? 3),
    [cut, draw] = useState(set.cut ?? 60),
    [on, look] = useState(-1)
  const together = sorted(n),
    groups = clusters(together, cut),
    count = Math.max(...groups) + 1,
    order = groups.map((_, i) => i).sort((a, b) => groups[a] - groups[b] || a - b)
  const sure = Math.round(
    order
      .flatMap((a) => order.map((b) => [a, b]))
      .filter(([a, b]) => a < b)
      .reduce((s, [a, b]) => s + Math.abs(together[a][b] - 50) * 2, 0) / 36,
  )
  return (
    <>
      <Goal now={{ people: n, groups: count, cut, sure }} />
      <Stage h={262} live label={`Nine cards, sorted by ${n} people, form ${count} groups.`}>
        {order.map((a, row) => (
          <g key={a} transform={`translate(0 ${6 + row * 28})`}>
            <Hit label={'Look at ' + pages[a].name} on={on === a} run={() => look(on === a ? -1 : a)}>
              <rect
                x="1"
                width="136"
                height="24"
                rx="6"
                fill={tones[groups[a] % 9]}
                stroke="#15171b"
                strokeWidth={on === a ? 3 : 1.4}
              />
              <text className="ux-own fit" x="9" y="16.5" children={pages[a].name} />
            </Hit>
            {order.map((b, col) => (
              <g key={b} transform={`translate(${144 + col * 28} 0)`}>
                <rect
                  width="24"
                  height="24"
                  rx="4"
                  fill={`color-mix(in srgb, #2457d6 ${a === b ? 0 : together[a][b]}%, var(--bg))`}
                  className={
                    'ux-tile' +
                    (groups[a] === groups[b] ? ' same' : '') +
                    (on === a || on === b ? ' on' : '')
                  }
                />
                {a !== b && (
                  <text
                    className={'ux-share' + (together[a][b] > 54 ? ' white' : '')}
                    x="12"
                    y="15.5"
                    textAnchor="middle"
                    children={together[a][b]}
                  />
                )}
              </g>
            ))}
          </g>
        ))}
      </Stage>
      <Slide label="People who sorted" value={n} min={1} max={30} set={invite} />
      <Slide
        label="A group needs"
        value={cut}
        min={20}
        max={100}
        step={5}
        show={cut + '% agreement'}
        set={draw}
      />
      <Say>
        {n === 1
          ? 'One person’s order looks perfectly clear. It’s only one person.'
          : `${n} people make ${count} ${count === 1 ? 'group' : 'groups'}. The number in a square says how many of 100 put the two cards on the same pile.`}{' '}
        {on >= 0 && (
          <>
            “{pages[on].name}” goes with{' '}
            {pages
              .map((p, i) => ({ p, v: i === on ? -1 : together[on][i] }))
              .sort((a, b) => b.v - a.v)
              .slice(0, 2)
              .map((x) => `“${x.p.name}” (${x.v})`)
              .join(' and ')}
            .
          </>
        )}
      </Say>
    </>
  )
}

export function SeekSim({ set }: { set: Sims['seek'] }) {
  const [query, type] = useState(set.query ?? 'sneakers'),
    [typos, forgive] = useState(set.typos ?? false),
    [words, know] = useState(set.words ?? false),
    [parts, start] = useState(set.parts ?? false),
    id = useId()
  const kind = { typos, words, parts },
    found = seek(query, kind),
    good = asked.map((q, i) => seek(q, kind).includes(meant[i])),
    all = good.filter(Boolean).length
  return (
    <>
      <Goal now={{ found: all, here: found.length, typos: +typos, words: +words, parts: +parts }} />
      <div className="ux-shop">
        <label htmlFor={id}>
          <Search size={18} />
          <input
            id={id}
            aria-label="Search the shop"
            value={query}
            maxLength={30}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => type(e.target.value)}
          />
        </label>
        <ul aria-live="polite">
          {found.map((i) => (
            <li key={i}>{goods[i]}</li>
          ))}
          {!found.length && (
            <li className="none">
              {query.trim() ? 'Nothing found for “' + query.trim() + '”.' : 'Type something you’d wear.'}
            </li>
          )}
        </ul>
      </div>
      <Row>
        <Toggle on={typos} set={forgive}>
          Forgive typos
        </Toggle>
        <Toggle on={words} set={know}>
          Know other words
        </Toggle>
        <Toggle on={parts} set={start}>
          Search while typing
        </Toggle>
      </Row>
      <div className="ux-queries" role="group" aria-label="What ten people typed">
        {asked.map((q, i) => (
          <button
            key={q}
            className={good[i] ? 'ok' : ''}
            aria-pressed={q === query}
            onClick={() => type(q)}
          >
            {good[i] ? <Check size={14} /> : <CircleX size={14} />}
            {q}
          </button>
        ))}
      </div>
      <Say>
        <b>{all} of 10</b> people find what they meant. Press one of their words to see what they saw.
      </Say>
    </>
  )
}

export function FunnelSim({ set }: { set: Sims['funnel'] }) {
  const [asks, ask] = useState<Extra[]>(set.asks ?? extras.map((e) => e.key)),
    [surprise, hide] = useState(set.surprise ?? true),
    [stages, cut] = useState(set.stages ?? 4)
  const rows = funnel(asks, surprise, stages),
    paid = rows[rows.length - 1][1]
  let worst = 1
  rows.forEach((r, i) => i && rows[i - 1][1] - r[1] > rows[worst - 1][1] - rows[worst][1] && (worst = i))
  return (
    <>
      <Goal
        now={{
          paid,
          asks: asks.length,
          account: +asks.includes('account'),
          surprise: +surprise,
          stages,
        }}
      />
      <Stage h={rows.length * 38 + 6} label={rows.map(([n, v]) => `${n}: ${v}`).join(', ')}>
        {rows.map(([name, v], i) => (
          <g key={name} transform={`translate(0 ${4 + i * 38})`}>
            <text x="104" y="19" textAnchor="end" className="small" children={name} />
            <rect
              x="112"
              width={v * 0.24}
              height="28"
              rx="6"
              fill={i === rows.length - 1 ? '#7fe5b4' : '#9fc3ff'}
              className="ux-flow"
            />
            <text className="ux-own" x="121" y="19" children={v} />
            {i > 0 && (
              <text x={120 + v * 0.24} y="19" className={'small' + (i === worst ? ' ux-red' : '')}>
                −{rows[i - 1][1] - v}
              </text>
            )}
          </g>
        ))}
      </Stage>
      <Say>
        <b>{paid} of 1,000</b> buy. Most people are lost at “{rows[worst][0].toLowerCase()}”.
      </Say>
      <Row>
        {extras.map((e) => (
          <Toggle
            key={e.key}
            on={asks.includes(e.key)}
            set={(on) => ask(on ? [...asks, e.key] : asks.filter((a) => a !== e.key))}
          >
            {e.name}
          </Toggle>
        ))}
      </Row>
      <Row>
        <Toggle on={surprise} set={hide}>
          Shipping cost only at the end
        </Toggle>
        <Count label="Pages" value={stages} max={6} set={cut} />
      </Row>
    </>
  )
}

const whens: [When, string][] = [
  ['key', 'At every key'],
  ['end', 'After “Send”'],
  ['leave', 'When leaving'],
  ['fair', 'When leaving, gone when fixed'],
]
export function NagSim({ set }: { set: Sims['nag'] }) {
  const [when, pick] = useState<When>(set.when ?? 'key'),
    [text, type] = useState(''),
    [left, leave] = useState(false),
    [sent, send] = useState(false),
    [warned, warn] = useState(false),
    id = useId()
  const { early, late, stale } = nagging(when)
  const bad = !!text && !right(text)
  const shown =
    when === 'key'
      ? bad
      : when === 'end'
        ? sent && (bad || warned)
        : when === 'leave'
          ? left && (bad || warned)
          : left && bad
  return (
    <>
      <Goal now={{ early, late, stale, sum: early + late + stale }} />
      <Pick label="Speak up" options={whens} value={when} set={pick} />
      <div className="ux-strips">
        {people.map((p) => (
          <div key={p.name}>
            <b>{p.name}</b>
            <ol aria-label={p.name + ' types'}>
              {told(p.typed, p.fixed, when).map((m, i) => (
                <li
                  key={i}
                  className={(m.shown ? 'on' : '') + (m.key.length > 1 ? ' step' : '')}
                  title={m.shown ? 'The message is on the screen' : undefined}
                  children={m.key}
                />
              ))}
            </ol>
          </div>
        ))}
      </div>
      <Say>
        Red means that the message is on the screen. <b>{early} times</b> it scolds somebody who’s still
        typing.{' '}
        {late > 0 &&
          `Ben hears about his mistake ${late} steps later, when he’s somewhere else entirely. `}
        {stale > 0 && 'And it stays there although the address is right by now.'}
        {!early &&
          !late &&
          !stale &&
          'It waits for people to finish, and leaves as soon as it’s settled.'}
      </Say>
      <div className="ux-try">
        <label htmlFor={id}>Email, for you to try</label>
        <div>
          <input
            id={id}
            value={text}
            placeholder=""
            maxLength={40}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={shown}
            onChange={(e) => {
              type(e.target.value)
              if (right(e.target.value) && when === 'fair') leave(false)
            }}
            onBlur={() => {
              leave(!!text)
              warn(warned || bad)
            }}
          />
          <Do
            run={() => {
              send(true)
              warn(warned || bad)
            }}
          >
            Send
          </Do>
        </div>
        <p role="status">{shown ? 'Add an @ and an ending like .com' : ' '}</p>
      </div>
    </>
  )
}

const moods = [
  {
    name: 'First day',
    often: 9,
    bad: '',
    good: 'gap\npic.low :plus:\nh.center No trips yet\nquiet.center Your tickets will show up here.\nmain Plan a trip',
  },
  {
    name: 'Loading',
    often: 14,
    bad: '',
    good: 'bone 2\ngap\nbone 2\ngap\nbone 2',
  },
  {
    name: 'No signal',
    often: 22,
    bad: 'alert Error 0x80072EE7',
    good: 'tip No signal. These times are from 9:12.\nrow 7 Airport | 9:20\nrow 12 Harbor | 9:26\nbutton Try again',
  },
  {
    name: 'Just one',
    often: 1,
    bad: 'quiet You have 1 trips\nrow Boston | 9:20',
    good: 'quiet You have 1 trip\nrow Boston | 9:20',
  },
  {
    name: 'Way too many',
    often: 7,
    bad: 'row Boston | May 1\nrow Salem | May 1\nrow Boston | May 2\nrow Lynn | May 2\nrow Boston | May 3\nrow.dim Salem | May 3',
    good: 'ghost :search: Find a trip\nchips *May | June | July\nrow Boston | May 1\nrow Salem | May 1\nlink 40 more in May',
  },
  {
    name: 'A long name',
    often: 4,
    bad: 'row.cut Llanfairpwllgwyngyll West | 9:2',
    good: 'row Llanfairpwll-gwyngyll West | 9:20\nrow Boston | 9:40',
  },
]
export function MoodsSim({ set }: { set: Sims['moods'] }) {
  const [done, draw] = useState<number[]>(set.done ?? [])
  const stuck = moods.reduce((n, m, i) => n + (done.includes(i) ? 0 : m.often), 0)
  return (
    <>
      <Goal now={{ done: done.length, stuck }} />
      <div className="ux-moods">
        {moods.map((m, i) => {
          const on = done.includes(i)
          return (
            <button
              key={m.name}
              aria-pressed={on}
              aria-label={(on ? 'Undo: ' : 'Draw: ') + m.name}
              onClick={() => draw(on ? done.filter((d) => d !== i) : [...done, i])}
            >
              <b>{m.name}</b>
              <Screen
                a={
                  mock('phone My trips', (on ? m.good : m.bad) || 'gap') as Parameters<
                    typeof Screen
                  >[0]['a']
                }
              />
              <small>{on ? <Check size={15} /> : m.often + ' of 100 get stuck'}</small>
            </button>
          )
        })}
      </div>
      <Say>
        The screen with three nice trips on it was drawn first, and these six were forgotten.{' '}
        <b>{stuck} of 100</b> visits end in one of them with no way on.
      </Say>
      <Row>
        <Reset run={() => draw([])} off={!done.length} />
      </Row>
    </>
  )
}
