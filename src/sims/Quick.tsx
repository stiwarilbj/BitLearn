import { useState } from 'react'
import {
  Clock,
  FileText,
  Laptop,
  Mail,
  Newspaper,
  Server,
  Smartphone,
  TrainFront,
  X,
} from 'lucide-react'
import { apart, type City } from '../read/world'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  Transport,
  plural,
  useClock,
} from './kit'
import { World, curve, place } from './Nets'
import {
  board,
  boosts,
  cached,
  cut,
  dark,
  doorbell,
  edges,
  home,
  journey,
  lines,
  multiplex,
  newShare,
  news,
  oldShare,
  reopen,
  ride,
  send,
  sites,
  squeeze,
  track,
  waterfall,
  type Bell,
  type Boost,
  type Kit,
  type Pack,
  type Page,
  type Ride,
  type Keep,
} from './quick'
import type { Sims } from './model'

const secs = (ms: number) => (ms / 1000).toFixed(ms < 9950 ? 1 : 0) + ' s'

export function WaterfallSim({ set }: { set: Sims['waterfall'] }) {
  const [p, change] = useState<Page>({
      script: 'block',
      hero: 'script',
      photo: 'huge',
      rest: 'all',
      widget: 'early',
      ...set.page,
    }),
    [line, call] = useState(set.line ?? 1),
    [look, seek] = useState(40)
  const r = waterfall(p, line),
    to = (more: Partial<Page>) => change({ ...p, ...more })
  const span = Math.max(1000, Math.min(r.end, r.picture * 1.6)),
    x = (t: number) => 96 + Math.min(1, t / span) * 296,
    now = (look / 100) * span
  const h = 40 + r.files.length * 21
  const frame = (t: number) => (t >= r.picture ? 2 : t >= r.words ? 1 : 0)
  return (
    <>
      <Goal now={{ picture: r.picture, words: r.words, line, kb: r.kb }} />
      <div className="nt-film">
        {[0.15, 0.3, 0.5, 0.75, 1].map((f) => {
          const t = f * span,
            stage = frame(t)
          return (
            <figure key={f} className={'s' + stage}>
              <div>
                <b />
                <i />
                <span />
                <span />
              </div>
              <figcaption>{secs(t)}</figcaption>
            </figure>
          )
        })}
      </div>
      <Stage h={h} label={`Words after ${secs(r.words)}, the big picture after ${secs(r.picture)}`}>
        {r.files.map((f, i) => {
          const y = 8 + i * 21,
            from = x(f.from),
            till = x(f.till)
          return (
            <g key={f.name}>
              <text className="small" x="90" y={y + 13} textAnchor="end">
                {f.name}
              </text>
              {from < 392 && <path className="nt-wait" d={`M${x(f.found)} ${y + 8}H${from}`} />}
              {from < 392 && (
                <rect
                  className={'nt-load of-' + f.tone}
                  x={from}
                  y={y}
                  width={Math.max(3, till - from)}
                  height="16"
                  rx="4"
                />
              )}
            </g>
          )
        })}
        <path className="nt-mark" d={`M${x(r.words)} 2V${h - 22}`} />
        <path className="nt-mark big" d={`M${x(r.picture)} 2V${h - 22}`} />
        <path className="nt-mark now" d={`M${x(now)} 2V${h - 22}`} />
        <text className="small" x="96" y={h - 6}>
          0
        </text>
        <text className="small" x="392" y={h - 6} textAnchor="end">
          {secs(span)}
        </text>
      </Stage>
      <Slide label="Look at" value={look} max={100} set={seek} show={secs(now)} />
      <Say>
        At {secs(now)}, people see{' '}
        {
          [
            'a white page',
            'words, and a gap where the picture belongs',
            'the words and the big picture',
          ][frame(now)]
        }
        .
      </Say>
      <Stats
        items={[
          ['First words', secs(r.words)],
          ['Big picture', secs(r.picture)],
          ['Loaded in all', r.kb.toLocaleString('en-US') + ' KB'],
        ]}
      />
      <Pick
        label="The script"
        options={[
          ['block', 'comes first, all wait'],
          ['defer', 'runs when the page is there'],
        ]}
        value={p.script}
        set={(script) => to({ script })}
      />
      <Pick
        label="The big picture"
        options={[
          ['script', 'is added by the script'],
          ['plain', 'stands in the page'],
          ['first', 'is marked as important'],
        ]}
        value={p.hero}
        set={(hero) => to({ hero })}
      />
      <Pick
        label="Its size"
        options={[
          ['huge', 'as the camera made it'],
          ['fit', 'as large as the screen'],
        ]}
        value={p.photo}
        set={(photo) => to({ photo })}
      />
      <Row>
        <Toggle on={p.rest === 'lazy'} set={(on) => to({ rest: on ? 'lazy' : 'all' })}>
          Lower pictures wait for scrolling
        </Toggle>
        <Toggle on={p.widget === 'late'} set={(on) => to({ widget: on ? 'late' : 'early' })}>
          The chat window comes last
        </Toggle>
      </Row>
      <Options
        set={set}
        items={[
          [
            'line',
            <Pick
              key="l"
              label="On a"
              options={lines.map(([n], i) => [i, n] as const)}
              value={line}
              set={call}
            />,
          ],
        ]}
      />
    </>
  )
}

const tones = { loaded: '#ffa593', asked: '#ffe39a', kept: '#a9ecc9' }
const words = { loaded: 'new', asked: 'asked', kept: 'kept' }
const rules: [Keep, string][] = [
  ['never', 'don’t keep it'],
  ['ask', 'keep it, but ask'],
  ['day', 'good for a day'],
  ['year', 'good for a year'],
]
export function CachedSim({ set }: { set: Sims['cached'] }) {
  const [page, forPage] = useState<Keep>(set.page ?? 'never'),
    [style, forStyle] = useState<Keep>(set.style ?? 'never'),
    [stamp, mark] = useState(false)
  const r = cached(page, style, stamp)
  const x = (i: number) => 62 + i * 42.4
  return (
    <>
      <Goal now={{ old: r.old, big: r.big, asks: r.asks, kb: r.kb }} />
      <Stage h={186} label={`Eight visits. ${r.old} show something old.`}>
        <text className="small" x="4" y="58">
          Page
        </text>
        <text className="small" x="4" y="104">
          Style
        </text>
        <text className="small" x="4" y="150">
          Shows
        </text>
        <path className="nt-mark big" d={`M${x(4) - 4} 8V170`} />
        <text className="small" x={x(4) - 9} y="182" textAnchor="middle">
          the shop gets a new look
        </text>
        {r.visits.map((v, i) => (
          <g key={v.h}>
            <text className="small" x={x(i) + 17} y="26" textAnchor="middle">
              {'Day ' + (Math.floor(v.h / 24) + 1)}
            </text>
            {([v.page, v.style] as const).map((k, row) => (
              <g key={row}>
                <rect
                  className="nt-tile"
                  x={x(i)}
                  y={36 + row * 46}
                  width="35"
                  height="35"
                  rx="7"
                  fill={tones[k]}
                />
                <text className="small ink" x={x(i) + 17.5} y={58 + row * 46} textAnchor="middle">
                  {words[k]}
                </text>
              </g>
            ))}
            <rect
              className={'nt-tile' + (v.old ? ' bad' : '')}
              x={x(i)}
              y="128"
              width="35"
              height="35"
              rx="7"
              fill={v.old ? '#e4572e' : '#fff'}
            />
            <text
              className={'small ' + (v.old ? 'white' : 'ink')}
              x={x(i) + 17.5}
              y="150"
              textAnchor="middle"
            >
              {v.torn ? 'mixed' : v.old ? 'old' : 'fine'}
            </text>
          </g>
        ))}
      </Stage>
      <Say>
        {r.torn
          ? 'A new page with an old style: buttons sit in the wrong places, and only for people who’ve been here before.'
          : r.old
            ? `${plural(r.old, 'visit')} showed yesterday’s shop, and nothing you do on the server can change that.`
            : r.asks > 7
              ? 'Always up to date. But the browser asks about both files each time, and each question is a trip.'
              : r.big > 2
                ? 'Always up to date, and the same large file is loaded again and again.'
                : 'Up to date, quick, and nothing is loaded twice.'}
      </Say>
      <Stats
        items={[
          ['Loaded in a week', r.kb.toLocaleString('en-US') + ' KB'],
          ['The big file', r.big + '×'],
          ['Questions', r.asks],
        ]}
      />
      <Pick label="The page, 30 KB" options={rules} value={page} set={forPage} />
      <Pick label="The style file, 400 KB" options={rules} value={style} set={forStyle} />
      <Row>
        <Toggle on={stamp} set={mark}>
          Each version of the style gets a new name
        </Toggle>
      </Row>
    </>
  )
}

const heat = (ms: number) => (ms <= 150 ? '#7fe5b4' : ms <= 300 ? '#ffcf4a' : '#ff8f78')
export function EdgesSim({ set }: { set: Sims['edges'] }) {
  const [copies, put] = useState<City[]>((set.copies as City[]) ?? []),
    [mine, own] = useState(false)
  const r = edges(copies, mine),
    worst = r.rows.find((w) => w.ms === r.slowest)!
  return (
    <>
      <Goal now={{ slowest: r.slowest, copies: copies.length, mean: r.mean, mine: +mine }} />
      <World label="Twelve cities, each with a line to the nearest copy of the shop" live>
        {r.rows.map(({ who, near, ms }) => (
          <path
            key={who}
            className="nt-sea"
            style={{ stroke: heat(ms) }}
            d={curve(place(who), place(near), 0.16)}
          />
        ))}
        {mine &&
          copies
            .filter((c) => r.rows.some((w) => w.near === c))
            .map((c) => <path key={c} className="nt-sea thin" d={curve(place(c), place(home), 0.16)} />)}
        {r.rows.map(({ who, ms }) => {
          const [x, y] = place(who)
          return <circle key={who} className="nt-city" cx={x} cy={y} r="8" fill={heat(ms)} />
        })}
        {[home, ...sites].map((c) => {
          const [x, y] = place(c),
            on = c === home || copies.includes(c)
          const mark = (
            <>
              <circle r="17" fill="transparent" />
              <rect
                className={'nt-city' + (on ? '' : ' empty')}
                x={on ? -13 : -9}
                y={on ? -13 : -9}
                width={on ? 26 : 18}
                height={on ? 26 : 18}
                rx="6"
                fill={c === home ? '#9fc3ff' : on ? '#cbb5ff' : '#fff'}
              />
              {on ? (
                <Server x="-8" y="-8" width="16" height="16" color="#15171b" />
              ) : (
                <path className="nt-plus" d="M-5 0H5M0-5V5" />
              )}
            </>
          )
          return c === home ? (
            <g key={c} transform={`translate(${x} ${y})`}>
              {mark}
            </g>
          ) : (
            <Hit
              key={c}
              label={(on ? 'Take away the copy in ' : 'Put a copy in ') + c}
              on={on}
              at={`translate(${x} ${y})`}
              run={() => put(on ? copies.filter((d) => d !== c) : [...copies, c])}
            >
              {mark}
            </Hit>
          )
        })}
      </World>
      <div className="nt-key">
        <span>
          <i style={{ background: '#7fe5b4' }} /> up to 150 ms
        </span>
        <span>
          <i style={{ background: '#ffcf4a' }} /> up to 300 ms
        </span>
        <span>
          <i style={{ background: '#ff8f78' }} /> longer
        </span>
      </div>
      <Say>
        {worst.who} waits longest: <b>{r.slowest} ms</b> for the start of the page, over{' '}
        {Math.round(apart(worst.who, worst.near)).toLocaleString('en-US')} km.
      </Say>
      <Stats
        items={[
          ['Copies', copies.length + ' of 9'],
          ['On average', r.mean + ' ms'],
          ['Slowest', r.slowest + ' ms'],
        ]}
      />
      <Row>
        <Toggle on={mine} set={own}>
          Everybody gets a page of their own
        </Toggle>
        <Do run={() => put([])} off={!copies.length}>
          Only the shop itself
        </Do>
      </Row>
    </>
  )
}

const texts = [
  [
    'A nursery rhyme',
    'Row, row, row your boat, gently down the stream. Merrily, merrily, merrily, merrily, life is but a dream.',
  ],
  [
    'A web page',
    '<li class="tea">Assam</li><li class="tea">Sencha</li><li class="tea">Matcha</li><li class="tea">Rooibos</li>',
  ],
  ['Prices', '{"name":"Moon","price":39}{"name":"Star","price":45}{"name":"Cloud","price":29}'],
  ['A finished photo', 'x7Kp2vQ9mZr4Tb8nWc1Yh6Ls3Gd5Jf0RaEuXoPiVqNt'],
] as const
const shades = ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff', '#8fe3ee']
export function SqueezeSim({ set }: { set: Sims['squeeze'] }) {
  const [text, write] = useState(set.text ?? texts[0][1]),
    [reach, look] = useState(200),
    [pick, point] = useState(0)
  const r = squeeze(text, reach),
    left = r.before ? Math.round((r.after / r.before) * 100) : 100
  const starts = r.tokens.map((_, i) => r.tokens.slice(0, i).reduce((s, t) => s + t.text.length, 0)),
    marks = r.tokens.flatMap((t, i) => (t.back ? [i] : [])),
    m = marks[Math.min(pick, marks.length - 1)]
  const spot =
    m === undefined ? null : ([starts[m] - r.tokens[m].back, r.tokens[m].text.length] as const)
  return (
    <>
      <Goal now={{ before: r.before, left, notes: r.notes }} />
      <textarea
        className="nt-text"
        aria-label="Your text"
        value={text}
        maxLength={300}
        rows={3}
        spellCheck={false}
        onChange={(e) => write(e.target.value)}
      />
      <div className="nt-put" role="group" aria-label="Examples">
        {texts.map(([name, t]) => (
          <button key={name} onClick={() => write(t)}>
            {name}
          </button>
        ))}
      </div>
      <p className="nt-packed" aria-label="The text with its repeated parts colored">
        {r.tokens.map((t, i) => {
          const from = starts[i]
          return [...t.text].map((c, k) => {
            const source =
              spot && from + k >= spot[0] && from + k < spot[0] + spot[1] && from + k < starts[m]
            return (
              <span
                key={i + '-' + k}
                className={
                  (t.back ? (k ? 'in' : 'in go') : '') +
                  (source ? ' from' : '') +
                  (i === m ? ' now' : '')
                }
                style={t.back ? { background: shades[marks.indexOf(i) % shades.length] } : undefined}
              >
                {c === '\n' ? ' ' : c}
              </span>
            )
          })
        })}
      </p>
      <Say>
        {spot ? (
          <>
            Note {Math.min(pick, marks.length - 1) + 1} says: go back {r.tokens[m].back}, take {spot[1]}.
            That’s 3 signs instead of {spot[1]}.
          </>
        ) : (
          'Nothing comes twice here, so there’s nothing to save.'
        )}
      </Say>
      <div className="nt-gauge" role="img" aria-label={`${left} percent is left`}>
        <i style={{ width: Math.min(100, left) + '%' }} />
        <b>
          {r.after} of {r.before} signs, {left}%
        </b>
      </div>
      {marks.length > 1 && (
        <Slide
          label="Look at note"
          value={Math.min(pick, marks.length - 1)}
          max={marks.length - 1}
          set={point}
          show={`${Math.min(pick, marks.length - 1) + 1} of ${marks.length}`}
        />
      )}
      <Slide
        label="It may look back"
        value={reach}
        min={5}
        max={300}
        step={5}
        set={look}
        show={reach + ' signs'}
      />
    </>
  )
}

export function MultiplexSim({ set }: { set: Sims['multiplex'] }) {
  const [p, change] = useState<Pack>({ files: 24, kb: 8, trip: 100, doors: 6, ...set.pack }),
    [t, go] = useState(0)
  const r = multiplex(p),
    end = Math.max(r.slow, r.fast)
  const to = (more: Partial<Pack>) => {
    change({ ...p, ...more })
    go(0)
  }
  const step = () => {
    go(Math.min(end, t + end / 40))
    return t + end / 40 < end
  }
  const [on, turn] = useClock(step, 90)
  const across = p.files > 30 ? 10 : p.files > 12 ? 6 : p.files > 3 ? 4 : p.files,
    size = Math.min(56, 172 / across),
    down = Math.ceil(p.files / across)
  const share = newShare(p, t)
  const grid = (x0: number, share: (i: number) => number) =>
    Array.from({ length: p.files }, (_, i) => {
      const x = x0 + (i % across) * size + (172 - across * size) / 2,
        y = 30 + Math.floor(i / across) * size,
        s = size - 4,
        done = share(i)
      return (
        <g key={i}>
          <rect className="nt-tile blank" x={x} y={y} width={s} height={s} rx={size / 8} />
          <rect
            x={x}
            y={y + s * (1 - done)}
            width={s}
            height={s * done}
            rx={done === 1 ? size / 8 : 0}
            fill={done === 1 ? '#7fe5b4' : '#ffcf4a'}
          />
        </g>
      )
    })
  const h = 40 + down * size
  return (
    <>
      <Goal now={{ gain: r.slow / r.fast, files: p.files, slow: r.slow, fast: r.fast }} />
      <Stage h={h} label={`After ${Math.round(t)} ms`}>
        <text x="96" y="16" textAnchor="middle">
          One by one
        </text>
        <text x="304" y="16" textAnchor="middle">
          All at once
        </text>
        <path className="nt-life" d={`M200 6V${h - 4}`} />
        {grid(10, (i) => oldShare(r.old, i, t))}
        {grid(218, () => share)}
      </Stage>
      <div className="nt-both">
        <div className={t >= r.slow ? 'good' : 'calm'}>
          <Clock aria-hidden />
          <span>
            {plural(Math.min(p.doors, p.files), 'connection')}:{' '}
            {t >= r.slow ? r.slow + ' ms' : Math.round(t) + ' ms…'}
          </span>
        </div>
        <div className={t >= r.fast ? 'good' : 'calm'}>
          <Clock aria-hidden />
          <span>One connection: {t >= r.fast ? r.fast + ' ms' : Math.round(t) + ' ms…'}</span>
        </div>
      </div>
      <Transport
        on={on}
        turn={turn}
        step={step}
        reset={() => go(0)}
        done={t >= end}
        fresh={!t}
        play="Load both"
      />
      <Say>
        {r.slow <= r.fast * 1.05
          ? 'No difference. The line itself is the limit here, not the waiting.'
          : `All at once takes ${r.fast} ms, one by one takes ${r.slow} ms. The rest is waiting for the next question.`}
      </Say>
      <Slide
        label="Pictures"
        value={p.files}
        min={1}
        max={60}
        set={(files) => to({ files })}
        show={String(p.files)}
      />
      <Slide
        label="Size of each"
        value={p.kb}
        min={2}
        max={200}
        step={2}
        set={(kb) => to({ kb })}
        show={p.kb + ' KB'}
      />
      <Slide
        label="Round trip"
        value={p.trip}
        min={10}
        max={300}
        step={10}
        set={(trip) => to({ trip })}
        show={p.trip + ' ms'}
      />
      <Options
        set={set}
        items={[
          [
            'pack',
            <Count
              key="d"
              label="Connections, the old way"
              value={p.doors}
              min={1}
              max={6}
              set={(doors) => to({ doors })}
            />,
          ],
        ]}
      />
    </>
  )
}

const bells: [Bell, string][] = [
  ['poll', 'ask again and again'],
  ['long', 'ask and wait for news'],
  ['stream', 'leave the answer open'],
  ['socket', 'a line for both'],
]
export function DoorbellSim({ set }: { set: Sims['doorbell'] }) {
  const [bell, choose] = useState<Bell>(set.bell ?? 'poll'),
    [every, pace] = useState(5),
    [drop, breaks] = useState(set.drop ?? false),
    [recall, note] = useState(false)
  const r = doorbell(bell, every, drop, recall),
    x = (t: number) => 14 + (t / 30.5) * 372
  return (
    <>
      <Goal now={{ missed: r.missed, asks: r.asks, wait: r.wait, drop: +drop, talks: +r.talks }} />
      <Stage h={176} label={`${r.asks} questions, ${r.missed} missed`}>
        {drop && (
          <rect
            className="nt-hole"
            x={x(cut[0])}
            y="22"
            width={x(cut[1]) - x(cut[0])}
            height="118"
            rx="6"
          />
        )}
        {drop && (
          <text className="small" x={(x(cut[0]) + x(cut[1])) / 2} y="16" textAnchor="middle">
            no line
          </text>
        )}
        <Server className="nt-face" x="0" y="24" width="18" height="18" />
        <Smartphone className="nt-face" x="0" y="116" width="18" height="18" />
        {r.open.map(([a, b], i) => (
          <rect
            key={i}
            className={'nt-held ' + bell}
            x={x(a) + 8}
            y="50"
            width={Math.max(2, x(b) - x(a) - 2)}
            height="60"
          />
        ))}
        <path className="nt-lane" d="M22 50H394M22 110H394" />
        {r.posts.map((p, i) => {
          const a = x(p.at) + 8,
            b = x(p.till) + 8
          const [from, till] = p.from ? [50, 110] : [110, 50]
          return (
            <g key={i}>
              <path
                className={'nt-shot ' + p.tone}
                d={`M${a} ${from}L${b} ${p.tone === 'lost' ? 80 : till}`}
              />
              {p.tone === 'lost' && <X className="nt-dead" x={b - 6} y={74} width={12} height={12} />}
            </g>
          )
        })}
        {news.map((n, i) => {
          const late = r.got.get(n)
          return (
            <g key={n}>
              <circle
                className="nt-news"
                cx={x(n) + 8}
                cy="38"
                r="7"
                fill={late === undefined ? '#e4572e' : '#ffcf4a'}
              />
              <text
                className={'tiny ' + (late === undefined ? 'white' : 'ink')}
                x={x(n) + 8}
                y="42"
                textAnchor="middle"
              >
                {i + 1}
              </text>
              {late !== undefined && (
                <circle
                  className="nt-news"
                  cx={x(late) + 8}
                  cy="122"
                  r="5"
                  fill={late - n > 2 ? '#ff8f78' : '#7fe5b4'}
                />
              )}
            </g>
          )
        })}
        {[0, 10, 20, 30].map((s) => (
          <text key={s} className="small" x={x(s) + 8} y="156" textAnchor="middle">
            {s + ' s'}
          </text>
        ))}
        <text className="small" x="200" y="172" textAnchor="middle">
          seven pieces of news in half a minute
        </text>
      </Stage>
      <Say>
        {r.missed
          ? `${plural(r.missed, 'piece')} of news came while the line was down, and nobody asked for ${r.missed === 1 ? 'it' : 'them'} later.`
          : bell === 'poll'
            ? `${r.empty} of ${r.asks} questions were for nothing, and the latest news took ${r.wait.toFixed(1)} s.`
            : bell === 'socket'
              ? 'News arrives at once, and the phone can talk back on the same line.'
              : 'News arrives at once, and nobody asks in vain.'}
      </Say>
      <Stats
        items={[
          ['Questions', r.asks],
          ['Longest wait', r.wait.toFixed(1) + ' s'],
          ['Missed', r.missed],
        ]}
      />
      <Pick label="How the phone hears of news" options={bells} value={bell} set={choose} />
      {bell === 'poll' && (
        <Slide label="Ask every" value={every} min={1} max={10} set={pace} show={every + ' s'} />
      )}
      <Row>
        <Toggle on={drop} set={breaks}>
          The line breaks at 13 seconds
        </Toggle>
        <Toggle on={recall} set={note}>
          Say what I’ve already got
        </Toggle>
      </Row>
    </>
  )
}

export function OfflineSim({ set }: { set: Sims['offline'] }) {
  const [kit, pack] = useState<Kit>({ shell: false, tray: false, number: false, ...set.kit }),
    [r, move] = useState<Ride>(board),
    [woke, wake] = useState(0)
  const step = () => {
    move((r) => ride(r, kit))
    return r.x + 2 < track.end
  }
  const [on, turn] = useClock(step, 260)
  const x = (p: number) => 10 + p * 3.8
  const off = dark(r.x)
  const change = (k: keyof Kit) => (yes: boolean) => pack({ ...kit, [k]: yes })
  const inside = r.orders.filter((o) => dark(o.at)),
    mouth = r.orders.filter((o) => !dark(o.at) && dark(o.at + 6))
  return (
    <>
      <Goal
        now={{
          x: r.x,
          inside: inside.length,
          mouth: mouth.length,
          lost: r.orders.filter((o) => o.state !== 'sent').length,
          twice: r.orders.filter((o) => o.copies > 1).length,
          woke,
        }}
      />
      <Stage h={112} label={off ? 'The train is in the tunnel' : 'The train has a line'}>
        <path
          className="nt-hill"
          d={`M${x(track.from) - 22} 92C${x(track.from)} 20 ${x(track.till)} 6 ${x(track.till) + 26} 92Z`}
        />
        <path className="nt-rail" d="M4 92H396" />
        <rect
          className="nt-hollow"
          x={x(track.from)}
          y="58"
          width={x(track.till) - x(track.from)}
          height="33"
          rx="8"
        />
        {r.orders.map((o) => (
          <g key={o.n}>
            <circle
              className="nt-news"
              cx={x(o.at)}
              cy="103"
              r="7.5"
              fill={
                o.state === 'sent'
                  ? o.copies > 1
                    ? '#ff8f78'
                    : '#7fe5b4'
                  : o.state === 'waiting'
                    ? '#ffcf4a'
                    : '#e4572e'
              }
            />
            <text
              className={'tiny ' + (o.state === 'lost' ? 'white' : 'ink')}
              x={x(o.at)}
              y="107"
              textAnchor="middle"
            >
              {o.n}
            </text>
          </g>
        ))}
        <g transform={`translate(${x(r.x) - 15} 60)`}>
          <rect className="nt-train" width="30" height="30" rx="7" fill={off ? '#cbb5ff' : '#7fe5b4'} />
          <TrainFront x="4" y="4" width="22" height="22" color="#15171b" />
        </g>
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={360 + i * 11}
            y={30 - i * 7}
            width="7"
            height={8 + i * 7}
            rx="2"
            className={off ? 'nt-bar off' : 'nt-bar'}
          />
        ))}
      </Stage>
      <div className="nt-phone">
        {r.open ? (
          <>
            <p>
              <Newspaper aria-hidden />
              {r.loaded < r.x - 1 && off ? 'News from before the tunnel' : 'Today’s news'}
            </p>
            {r.orders.slice(-4).map((o) => (
              <p key={o.n}>
                <Mail aria-hidden />
                Order {o.n}:{' '}
                {o.state === 'waiting'
                  ? 'saved, goes out later'
                  : o.state === 'lost'
                    ? 'failed, please type it again'
                    : o.copies > 1
                      ? 'arrived twice!'
                      : 'arrived'}
              </p>
            ))}
          </>
        ) : (
          <p className="dead">
            <X aria-hidden /> You’re offline. Nothing to see here.
          </p>
        )}
      </div>
      <Transport
        on={on}
        turn={turn}
        step={step}
        reset={() => {
          move(board)
          wake(0)
        }}
        done={r.x >= track.end}
        fresh={r === board}
        play="Drive"
      />
      <Row>
        <Do main run={() => move(send(r, kit))} off={!r.open || r.orders.length > 7}>
          Order a book
        </Do>
        <Do
          run={() => {
            const next = reopen(r, kit)
            move(next)
            if (off && next.open) wake(1)
          }}
        >
          Close and reopen the app
        </Do>
      </Row>
      <Row>
        <Toggle on={kit.shell} set={change('shell')}>
          The app keeps itself on the phone
        </Toggle>
        <Toggle on={kit.tray} set={change('tray')}>
          Orders wait in a tray
        </Toggle>
        <Toggle on={kit.number} set={change('number')}>
          Every order has a number
        </Toggle>
      </Row>
    </>
  )
}

const legs: Record<string, string> = {
  name: '#cbb5ff',
  shake: '#ffa593',
  page: '#ffcf4a',
  style: '#9fc3ff',
  photo: '#7fe5b4',
}
const from: City[] = ['London', 'New York', 'São Paulo', 'Mumbai', 'Sydney']
export function JourneySim({ set }: { set: Sims['journey'] }) {
  const [who, sit] = useState<City>((set.city as City) ?? 'Sydney'),
    [on, put] = useState<Boost[]>([])
  const r = journey(who, on),
    span = Math.max(...journey(who, []).total)
  const rows = [
    ['The first visit', Laptop, r.first],
    ['An order', FileText, r.form],
    ['A visit the next day', Clock, r.again],
  ] as const
  return (
    <>
      <Goal
        now={{ first: r.total[0], form: r.total[1], again: r.total[2], count: on.length, far: r.far }}
      />
      <div className="nt-legs">
        {rows.map(([name, Face, list], i) => (
          <div key={name}>
            <p>
              <Face aria-hidden />
              <span>{name}</span>
              <b>{r.total[i]} ms</b>
            </p>
            <div>
              {list.map((l) => (
                <i
                  key={l.name}
                  style={{ width: (l.ms / span) * 100 + '%', background: legs[l.tone] }}
                  title={`${l.name}: ${l.ms} ms`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="nt-key">
        {(
          [
            ['name', 'name'],
            ['shake', 'connect'],
            ['page', 'page'],
            ['style', 'style, script'],
            ['photo', 'big picture'],
          ] as const
        ).map(([k, name]) => (
          <span key={k}>
            <i style={{ background: legs[k] }} /> {name}
          </span>
        ))}
      </div>
      <Say>
        {r.first.length > 0 && (
          <>
            On the first visit, the longest part is{' '}
            <b>{r.first.reduce((a, b) => (b.ms > a.ms ? b : a)).name}</b>, with{' '}
            {Math.max(...r.first.map((l) => l.ms))} ms.
          </>
        )}{' '}
        A round trip to the shop takes {r.far} ms{r.near < r.far ? `, and to the copy ${r.near} ms` : ''}
        .
      </Say>
      <Pick
        label="The visitor sits in"
        options={from.map((c) => [c, c] as const)}
        value={who}
        set={sit}
      />
      <Row>
        {(Object.keys(boosts) as Boost[]).map((b) => (
          <Toggle
            key={b}
            on={on.includes(b)}
            set={(yes) => put(yes ? [...on, b] : on.filter((x) => x !== b))}
          >
            {boosts[b]}
          </Toggle>
        ))}
      </Row>
    </>
  )
}
