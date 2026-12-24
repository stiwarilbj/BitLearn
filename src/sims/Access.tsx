import { useEffect, useState, type CSSProperties } from 'react'
import { CornerDownLeft, Volume2 } from 'lucide-react'
import {
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
} from './kit'
import {
  buy,
  fits,
  heard,
  key,
  layout,
  tabs,
  things,
  thumb,
  tongues,
  type Fix,
  type Grip,
  type Tongue,
  type Walk,
  type Way,
} from './access'
import type { Sims } from './model'
import './ux.css'

const start: Walk = { at: -9, presses: 0, bought: false }
export function FocusSim({ set }: { set: Sims['focus'] }) {
  const [skip, jump] = useState(set.skip ?? false),
    [ring, show] = useState(set.ring ?? true),
    [real, make] = useState(set.real ?? true),
    [order, sort] = useState(set.order ?? true),
    [w, go] = useState(start),
    [path, trace] = useState(set.path ?? false)
  const list = tabs({ skip, real, order })
  const press = (k: 'tab' | 'back' | 'enter') => go(key(w, k, list))
  const change = (f: (on: boolean) => void) => (on: boolean) => {
    f(on)
    go(start)
  }
  const stops = list.filter((i) => i >= 0).map((i) => things[i])
  const here =
    w.at >= 0 ? things[w.at].name : w.at === -1 ? 'Skip to the shoe' : w.at === -2 ? 'the shoe' : ''
  return (
    <>
      <Goal
        now={{
          presses: w.presses,
          bought: +w.bought,
          skip: +skip,
          ring: +ring,
          reach: +list.includes(buy),
        }}
      />
      <Stage
        h={272}
        label={
          'A shop page.' + (ring && here ? ' The focus is on ' + here + '.' : ' No focus is visible.')
        }
      >
        <rect x="2" y="2" width="396" height="268" rx="10" className="ux-paper" />
        <rect x="14" y="58" width="180" height="168" rx="10" fill="#cfe0ff" />
        <path
          d="M50 166C50 146 60 122 78 118C96 132 116 146 158 152C168 154 170 162 168 174H50Z"
          fill="#ffa593"
          stroke="#15171b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text className="ux-own" x="210" y="78">
          Trail shoe, $80
        </text>
        {path && (
          <path
            className="ux-path"
            d={'M' + stops.map((t) => `${t.x + t.w / 2} ${t.y + 13}`).join('L')}
          />
        )}
        {things.map((t, i) => (
          <g key={t.name} transform={`translate(${t.x} ${t.y})`}>
            <rect
              width={t.w}
              height={t.kind === 'button' ? 34 : 27}
              rx="6"
              fill={t.kind === 'button' ? '#2457d6' : t.kind === 'field' ? '#fff' : '#eef1f6'}
              stroke={t.kind === 'field' ? '#858e9d' : 'none'}
            />
            <text
              className={'ux-own' + (t.kind === 'button' ? ' white' : '')}
              x={t.w / 2}
              y={t.kind === 'button' ? 22 : 18}
              textAnchor="middle"
              children={t.name}
            />
            {ring && w.at === i && (
              <rect
                className="ux-ring"
                x="-4"
                y="-4"
                width={t.w + 8}
                height={t.kind === 'button' ? 42 : 35}
                rx="9"
              />
            )}
            {path && list.includes(i) && (
              <g transform={`translate(${t.w - 2} 0)`}>
                <circle r="9" fill="#ffcf4a" stroke="#15171b" strokeWidth="1.6" />
                <text className="ux-own fit" y="4" textAnchor="middle">
                  {list.indexOf(i) + 1}
                </text>
              </g>
            )}
          </g>
        ))}
        {skip && w.at === -1 && (
          <g>
            <rect x="14" y="6" width="134" height="34" rx="6" fill="#15171b" />
            <text className="ux-own white" x="81" y="28" textAnchor="middle">
              Skip to the shoe
            </text>
            {ring && <rect className="ux-ring" x="10" y="2" width="142" height="42" rx="9" />}
          </g>
        )}
        {w.bought && (
          <g transform="translate(200 146)">
            <rect
              x="-104"
              y="-30"
              width="208"
              height="60"
              rx="12"
              fill="#7fe5b4"
              stroke="#15171b"
              strokeWidth="2.5"
            />
            <text className="ux-own" y="5" textAnchor="middle">
              Bought with {w.presses} keys
            </text>
          </g>
        )}
      </Stage>
      <Row>
        <Do main run={() => press('tab')} off={w.bought}>
          Tab
        </Do>
        <Do run={() => press('back')} off={w.bought}>
          Shift + Tab
        </Do>
        <Do run={() => press('enter')} off={w.bought || w.at === -9}>
          <CornerDownLeft />
          Enter
        </Do>
        <Reset run={() => go(start)} off={!w.presses} />
      </Row>
      <Say>
        {w.bought
          ? `Done, after ${w.presses} presses.`
          : !w.presses
            ? 'Your mouse is broken. Buy the shoe with the keyboard.'
            : ring
              ? `${plural(w.presses, 'press', 'presses')} so far. You’re on “${here}”.`
              : `${plural(w.presses, 'press', 'presses')} so far, and nothing shows where you are.`}
      </Say>
      <Options
        set={set}
        items={[
          [
            'skip',
            <Row>
              <Toggle on={skip} set={change(jump)}>
                A link that skips the menu
              </Toggle>
            </Row>,
          ],
          [
            'ring',
            <Row>
              <Toggle on={ring} set={show}>
                Show the focus
              </Toggle>
            </Row>,
          ],
          [
            'real',
            <Row>
              <Toggle on={real} set={change(make)}>
                “Buy now” is a real button
              </Toggle>
            </Row>,
          ],
          [
            'order',
            <Row>
              <Toggle on={order} set={change(sort)}>
                Code in reading order
              </Toggle>
              <Toggle on={path} set={trace}>
                Show the way
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

const fixes: [Fix, string][] = [
  ['alt', 'Describe the photo'],
  ['button', 'Name the heart button'],
  ['heading', 'Make bold lines real headings'],
  ['link', 'Say where the link goes'],
  ['label', 'Label the field'],
]
export function HearSim({ set }: { set: Sims['hear'] }) {
  const [fixed, repair] = useState<Fix[]>(set.fixed ?? []),
    [jump, only] = useState(set.jump ?? false),
    [talking, talk] = useState(-1)
  const h = heard(fixed, jump)
  const voice = typeof speechSynthesis === 'undefined' ? undefined : speechSynthesis
  useEffect(() => () => voice?.cancel(), [voice])
  const read = () => {
    voice?.cancel()
    if (talking >= 0) return talk(-1)
    talk(0)
    h.lines.forEach((l, i) => {
      const say = new SpeechSynthesisUtterance(l.text)
      say.lang = 'en-US'
      say.rate = 1.15
      say.onstart = () => talk(i)
      if (i === h.lines.length - 1) say.onend = () => talk(-1)
      say.onerror = () => talk(-1)
      voice?.speak(say)
    })
  }
  return (
    <>
      <Goal now={{ unclear: h.unclear, heads: h.heads, seconds: h.seconds, fixed: fixed.length }} />
      <ol className="ux-heard" aria-label="What the screen reader says">
        {h.lines.map((l, i) => (
          <li key={i} className={(l.unclear ? 'bad' : '') + (talking === i ? ' now' : '')}>
            <small>{l.what}</small>
            <span>“{l.text}”</span>
          </li>
        ))}
      </ol>
      <Row>
        {voice && (
          <Do main run={read}>
            <Volume2 />
            {talking >= 0 ? 'Stop reading' : 'Read it aloud'}
          </Do>
        )}
        <Toggle on={jump} set={only}>
          Jump from heading to heading
        </Toggle>
      </Row>
      <Say>
        {h.unclear ? (
          <>
            <b>{plural(h.unclear, 'line')}</b> would leave you lost if you couldn’t see the page.
          </>
        ) : (
          <b>Everything makes sense with your eyes closed.</b>
        )}{' '}
        Listening takes {plural(h.seconds, 'second')}
        {jump
          ? `, and there ${h.heads === 1 ? 'is one heading' : `are ${h.heads} headings`} to jump to`
          : ''}
        .
      </Say>
      <Row>
        {fixes.map(([k, name]) => (
          <Toggle
            key={k}
            on={fixed.includes(k)}
            set={(on) => repair(on ? [...fixed, k] : fixed.filter((f) => f !== k))}
          >
            {name}
          </Toggle>
        ))}
      </Row>
    </>
  )
}

export function WidthsSim({ set }: { set: Sims['widths'] }) {
  const [width, pull] = useState(set.width ?? 1200),
    [way, pick] = useState<Way>(set.way ?? 'fixed'),
    [zoom, grow] = useState(set.zoom ?? 100),
    [menu, fold] = useState(set.menu ?? false)
  const l = layout(width, way, zoom, menu)
  const k = 380 / 1400,
    w = width * k,
    page = l.page * k,
    pad = 16 * k,
    em = zoom / 100
  const card = l.card * k,
    high = way === 'flow' ? 46 : 46 + (zoom - 100) / 5
  const most = 200
  return (
    <>
      <Goal now={{ width, columns: l.columns, spill: l.spill, zoom, folded: +l.folded }} />
      <Stage
        h={most + 34}
        label={`A window ${width} pixels wide with ${l.columns} cards in a row. ${l.spill ? l.spill + ' pixels stick out to the right.' : 'Everything fits.'}`}
      >
        <g transform="translate(10 0)">
          <rect x="0" y="4" width={w} height={most} rx="7" className="ux-paper" />
          {l.folded ? (
            <path className="ux-menu" d={`M${pad} 15h13M${pad} 20h13M${pad} 25h13`} />
          ) : (
            range(4).map((i) => (
              <rect
                key={i}
                x={pad + i * 6.1 * 16 * em * k}
                y="15"
                width={4.8 * 16 * em * k}
                height={5 + 3 * em}
                rx="3"
                fill="#8d97a8"
              />
            ))
          )}
          {range(6).map((i) => {
            const x = pad + (i % l.columns) * (card + pad),
              y = 38 + Math.floor(i / l.columns) * (high + 8)
            if (y > most - 14) return null
            const h = Math.min(high, most - 2 - y)
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={card}
                  height={h}
                  rx="5"
                  fill={['#9fc3ff', '#ffcf4a', '#7fe5b4', '#ffa593', '#cbb5ff', '#8fe3ee'][i]}
                />
                <rect
                  x={x + 5}
                  y={y + 7}
                  width={7.2 * 16 * em * k - 6}
                  height={4 * em}
                  rx="2"
                  fill="#15171b"
                />
                {h > 24 && (
                  <rect
                    x={x + 5}
                    y={y + 11 + 6 * em}
                    width={Math.min(card - 10, 5 * 16 * em * k)}
                    height={3 * em}
                    rx="1.5"
                    fill="#15171b"
                    opacity="0.5"
                  />
                )}
              </g>
            )
          })}
          {!!l.spill && (
            <rect
              x={w}
              y="4"
              width={Math.min(l.spill * k, 390 - w)}
              height={most}
              className="ux-spill"
            />
          )}
          <path className="ux-edge" d={`M${w} 0V${most + 8}`} />
          <text className="small" x={Math.min(370, Math.max(20, w))} y={most + 24} textAnchor="middle">
            {width} px
          </text>
        </g>
      </Stage>
      <Slide
        label="Window"
        value={width}
        min={280}
        max={1400}
        step={20}
        show={width + ' px'}
        set={pull}
      />
      <Pick
        label="Layout"
        options={[
          ['fixed', 'Drawn for 960 px'],
          ['shrink', 'Always three columns'],
          ['flow', 'As many as fit'],
        ]}
        value={way}
        set={pick}
      />
      <Say>
        {l.spill ? (
          <>
            <b>{l.spill} pixels stick out.</b> To read a line, you’d have to scroll sideways.
          </>
        ) : (
          <>
            <b>Everything fits</b>, with {plural(l.columns, 'card')} in a row and {l.card} pixels for
            each.
          </>
        )}
      </Say>
      <Options
        set={{ zoom: 1, menu: 1, ...set }}
        items={[
          [
            'zoom',
            <Slide
              label="Text size"
              value={zoom}
              min={100}
              max={400}
              step={25}
              show={zoom + '%'}
              set={grow}
            />,
          ],
          [
            'menu',
            <Row>
              <Toggle on={menu} set={fold}>
                Fold the menu when it’s tight
              </Toggle>
            </Row>,
          ],
        ]}
      />
      <Stats
        items={[
          ['Cards in a row', l.columns],
          ['Sticks out', l.spill + ' px'],
        ]}
      />
    </>
  )
}

const ease = ['Out of reach', 'A stretch', 'Comfortable']
export function ThumbSim({ set }: { set: Sims['thumb'] }) {
  const [grip, take] = useState<Grip>(set.grip ?? 'right'),
    [large, swap] = useState(set.large ?? true),
    [spots, put] = useState(set.spots ?? [0, 2, 16]),
    [on, pick] = useState(0)
  const parts = ['Buy', 'Search', 'Delete all']
  const level = (i: number, g = grip) => thumb(i % 3, Math.floor(i / 3), g, large)
  const [buyAt, find, remove] = spots
  const near = (a: number, b: number) =>
    Math.max(Math.abs((a % 3) - (b % 3)), Math.abs(Math.floor(a / 3) - Math.floor(b / 3))) < 2
  return (
    <>
      <Goal
        now={{
          buy: level(buyAt),
          search: level(find),
          remove: level(remove),
          left: thumb(buyAt % 3, Math.floor(buyAt / 3), 'left', large),
          apart: +!near(buyAt, remove),
        }}
      />
      <Stage
        h={300}
        live
        columns={3}
        label="A phone screen with 18 squares. Move the chosen part to one of them."
      >
        <rect x="112" y="3" width="176" height="294" rx="24" fill="#15171b" />
        <rect x="120" y="12" width="160" height="276" rx="16" className="ux-white" />
        {range(18).map((i) => {
          const x = 122 + (i % 3) * 52.4,
            y = 15 + Math.floor(i / 3) * 45.3,
            it = spots.indexOf(i),
            l = level(i)
          return (
            <Hit
              key={i}
              cell={i}
              label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${ease[l].toLowerCase()}${it >= 0 ? ', ' + parts[it] : ''}`}
              run={() => (it >= 0 ? pick(it) : put(spots.map((s, k) => (k === on ? i : s))))}
              on={it >= 0 && it === on}
            >
              <rect
                x={x}
                y={y}
                width="50"
                height="43"
                rx="8"
                fill={['#ffc9bd', '#ffe9ab', '#b9f0d5'][l]}
                stroke={it >= 0 ? '#15171b' : 'none'}
                strokeWidth={it === on ? 3.5 : 1.5}
              />
              {it >= 0 && (
                <>
                  <rect
                    x={x + 3}
                    y={y + 9}
                    width="44"
                    height="25"
                    rx="6"
                    fill={['#2457d6', '#fff', '#b3261e'][it]}
                    stroke="#15171b"
                  />
                  <text
                    className={'ux-own fit' + (it === 1 ? '' : ' white')}
                    x={x + 25}
                    y={y + 26}
                    textAnchor="middle"
                  >
                    {['Buy', 'Search', 'Delete'][it]}
                  </text>
                </>
              )}
            </Hit>
          )
        })}
        {(grip === 'both' ? [0, 1] : [grip === 'right' ? 1 : 0]).map((side) => (
          <path
            key={side}
            className="ux-thumb"
            transform={side ? 'translate(400 0) scale(-1 1)' : undefined}
            d="M40 300C44 262 70 246 96 236C112 230 124 214 134 208C146 202 156 214 148 226C136 246 126 270 122 300Z"
          />
        ))}
      </Stage>
      <Pick label="Move" options={parts.map((p, i) => [i, p] as const)} value={on} set={pick} />
      <Say>
        {parts.map((p, i) => `${p}: ${ease[level(spots[i])].toLowerCase()}`).join(' · ')}.{' '}
        {near(buyAt, remove) ? 'Buy and Delete are neighbors. That will go wrong one day.' : ''}
      </Say>
      <Pick
        label="Held in"
        options={[
          ['left', 'The left hand'],
          ['right', 'The right hand'],
          ['both', 'Both'],
        ]}
        value={grip}
        set={take}
      />
      <Options
        set={set}
        items={[
          [
            'large',
            <Row>
              <Toggle on={large} set={swap}>
                A large phone
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

export function LocaleSim({ set }: { set: Sims['locale'] }) {
  const [tongue, speak] = useState<Tongue>(set.tongue ?? 'en'),
    [grow, stretch] = useState(set.grow ?? false),
    [turn, mirror] = useState(set.turn ?? false),
    [own, local] = useState(set.own ?? false)
  const t = tongues[tongue],
    room = [10, 14, 7, 7, 7]
  const cut = (k: Tongue) => (grow ? 0 : tongues[k].words.filter((w, i) => !fits(w, room[i])).length)
  const flipped = tongue === 'ar' && turn
  const date = new Date(2027, 2, 4),
    tag = own ? t.tag : 'en-US'
  const all = Object.keys(tongues) as Tongue[]
  const trouble = all.reduce((n, k) => n + cut(k), 0) + (turn ? 0 : 1) + (own ? 0 : 4)
  const [head, news, save, cancel, share] = t.words
  const box = (i: number) => (grow ? {} : { width: room[i] * 0.56 + (i > 1 ? 0.7 : 0) + 'em' })
  return (
    <>
      <Goal
        now={{
          cut: cut(tongue),
          all: all.reduce((n, k) => n + cut(k), 0),
          trouble,
          turn: +turn,
          own: +own,
        }}
      />
      <div
        className={'ux-locale' + (grow ? ' grow' : '')}
        lang={t.tag}
        dir={flipped ? 'rtl' : 'ltr'}
        style={{ '--turn': flipped ? -1 : 1 } as CSSProperties}
      >
        <header>
          <i aria-hidden="true">➜</i>
          <strong style={box(0)}>{head}</strong>
        </header>
        <div>
          <span style={box(1)}>{news}</span>
          <i className="switch" aria-hidden="true" />
        </div>
        <div>
          <span>
            {date.toLocaleDateString(tag, { day: 'numeric', month: 'numeric', year: 'numeric' })}
          </span>
          <span>{(1299.5).toLocaleString(tag, { minimumFractionDigits: 2 })}</span>
        </div>
        <footer>
          {[save, cancel, share].map((w, i) => (
            <b key={i} className={i ? '' : 'main'} style={box(i + 2)}>
              {w}
            </b>
          ))}
        </footer>
      </div>
      <Pick
        label="Language"
        options={all.map((k) => [k, tongues[k].name] as const)}
        value={tongue}
        set={speak}
      />
      <Row>
        <Toggle on={grow} set={stretch}>
          Buttons grow with the word
        </Toggle>
        <Toggle on={turn} set={mirror}>
          Mirror for Arabic
        </Toggle>
        <Toggle on={own} set={local}>
          Local dates and numbers
        </Toggle>
      </Row>
      <Say>
        {cut(tongue) ? (
          <>
            <b>{plural(cut(tongue), 'word')}</b> cut off in {t.name}.{' '}
          </>
        ) : (
          <>Every word fits in {t.name}. </>
        )}
        {tongue === 'ar' &&
          !turn &&
          'Arabic starts on the right, so this page is backward for its readers. '}
        {!own &&
          tongue !== 'en' &&
          'March 4 or April 3? With 3/4, most of the world reads the day first.'}
      </Say>
    </>
  )
}
