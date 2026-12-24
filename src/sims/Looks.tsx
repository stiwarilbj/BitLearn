import { useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Count, Do, Goal, Hit, Options, Pick, range, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import {
  alike,
  contrast,
  edges,
  glance,
  hex,
  matched,
  palettes,
  parse,
  rgb,
  seen,
  wander,
  type Color,
  type Eyes,
  type Palette,
} from './looks'
import type { Sims } from './model'
import './ux.css'

const scenes = {
  concert: {
    names: ['The name', 'The photo', 'The date', 'The button', 'The small print'],
    texts: ['Night of Drums', '', 'Sat, May 9, 8 pm', 'Get tickets', 'Doors open at 7. No refunds.'],
    y: [44, 118, 186, 232, 276],
  },
  alarm: {
    names: ['The logo', 'The chart', 'The warning', 'The button', 'The footer'],
    texts: ['Pumpwatch', '', 'Pump 3 is too hot', 'Stop pump 3', 'Last check 2 minutes ago'],
    y: [44, 110, 172, 226, 276],
  },
}
const place = [1.3, 1.2, 1, 0.95, 0.7]
export function GlanceSim({ set }: { set: Sims['glance'] }) {
  const scene = scenes[set.scene ?? 'concert']
  const [sizes, size] = useState(set.sizes ?? [2, 2, 2, 2, 2]),
    [loud, shout] = useState((set.loud ?? '00000').split('').map((x) => x === '1')),
    [at, pick] = useState(set.at ?? 0),
    [blur, squint] = useState(set.blur ?? false)
  const { share, order } = glance(sizes, loud, place)
  const rank = (i: number) => order.indexOf(i) + 1
  return (
    <>
      <Goal
        now={{
          first: order[0] + 1,
          second: order[1] + 1,
          third: order[2] + 1,
          share: Math.round(share[order[0]]),
          loud: loud.filter(Boolean).length,
          button: rank(3),
          total: sizes.reduce((a, b) => a + b, 0),
        }}
      />
      <Stage
        h={300}
        live
        label={
          'A drawn screen. The eye goes to: ' + order.map((i) => scene.names[i].toLowerCase()).join(', ')
        }
      >
        <defs>
          <radialGradient id="ux-heat">
            <stop offset="0" stopColor="#ff5a1f" stopOpacity="0.85" />
            <stop offset="0.55" stopColor="#ffb21f" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffd21a" stopOpacity="0" />
          </radialGradient>
          <filter id="ux-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <clipPath id="ux-left">
            <rect x="8" y="8" width="186" height="284" rx="12" />
          </clipPath>
        </defs>
        {[0, 206].map((x, side) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <rect x="8" y="8" width="186" height="284" rx="12" className="ux-paper" />
            <g filter={blur || side ? 'url(#ux-blur)' : undefined} opacity={side ? 0.45 : 1}>
              {scene.names.map((name, i) => {
                const s = sizes[i],
                  c = loud[i] ? '#d6336c' : '#15171b'
                const font = [9, 11, 13.5, 17, 21][s - 1]
                const text = scene.texts[i],
                  w = Math.min(176, text.length * font * 0.56 + 18)
                return i === 1 ? (
                  <rect
                    key={name}
                    x={101 - 16 * s - 6}
                    y={scene.y[1] - 7 * s - 6}
                    width={32 * s + 12}
                    height={14 * s + 12}
                    rx="6"
                    fill={loud[i] ? '#ff8fb5' : '#cfd6e2'}
                  />
                ) : (
                  <g key={name}>
                    {i === 3 && (
                      <rect
                        x={101 - w / 2}
                        y={scene.y[i] - font * 0.95}
                        width={w}
                        height={font * 1.9}
                        rx="6"
                        fill={loud[i] ? c : '#fff'}
                        stroke={c}
                        strokeWidth="1.6"
                      />
                    )}
                    <text
                      className="ux-own"
                      x="101"
                      y={scene.y[i] + font * 0.35}
                      textAnchor="middle"
                      style={{
                        fontSize: font,
                        fontWeight: i === 0 || s > 3 ? 800 : 500,
                        fill: i === 3 && loud[i] ? '#fff' : c,
                      }}
                      children={text}
                    />
                  </g>
                )
              })}
            </g>
            {!!side && (
              <g clipPath="url(#ux-left)">
                {share.map((p, i) => (
                  <circle
                    key={i}
                    cx="101"
                    cy={scene.y[i]}
                    r={12 + p * 1.25}
                    fill="url(#ux-heat)"
                    opacity={Math.min(1, 0.25 + p / 32)}
                  />
                ))}
                {share.map((_, i) => (
                  <g key={i} transform={`translate(101 ${scene.y[i]})`}>
                    <circle r="10.5" fill="#fff" stroke="#15171b" strokeWidth="2" />
                    <text className="ux-own" y="4.6" textAnchor="middle">
                      {rank(i)}
                    </text>
                  </g>
                ))}
              </g>
            )}
          </g>
        ))}
        {scene.names.map((name, i) => (
          <Hit key={name} label={name} on={at === i} run={() => pick(i)}>
            <rect
              className={'ux-frame' + (at === i ? ' on' : '')}
              x="13"
              y={scene.y[i] - 23}
              width="176"
              height="46"
              rx="8"
            />
          </Hit>
        ))}
      </Stage>
      <Pick label="Change" options={scene.names.map((n, i) => [i, n] as const)} value={at} set={pick} />
      <Row>
        <Count
          label="Size"
          value={sizes[at]}
          max={5}
          set={(n) => size(sizes.map((s, i) => (i === at ? n : s)))}
        />
        <Toggle on={loud[at]} set={(on) => shout(loud.map((l, i) => (i === at ? on : l)))}>
          Loud color
        </Toggle>
        <Toggle on={blur} set={squint}>
          Squint
        </Toggle>
      </Row>
      <Say>
        First comes <b>{scene.names[order[0]].toLowerCase()}</b> with {Math.round(share[order[0]])}% of
        the attention, then {scene.names[order[1]].toLowerCase()}.{' '}
        {loud.filter(Boolean).length > 2
          ? 'With so many loud parts, none of them stands out.'
          : share[order[0]] < 30
            ? 'That’s close. The eye wanders.'
            : ''}
      </Say>
    </>
  )
}

export function GatherSim({ set }: { set: Sims['gather'] }) {
  const [inside, near] = useState(set.inside ?? 14),
    [between, far] = useState(set.between ?? 14),
    [frame, box] = useState(set.frame ?? false)
  const names = ['First name', 'Last name', 'Street', 'City'],
    right = matched(inside, between, frame),
    each = 13 + inside + 24 + between,
    tall = 4 * each - between
  const above = !frame && between <= inside
  return (
    <>
      <Goal now={{ inside, between, right, tall, frame: +frame }} />
      <Stage
        h={Math.max(210, tall + 34)}
        label={`A form with four labels. ${right} of 20 people connect each label with the right field.`}
      >
        {names.map((n, i) => {
          const y = 18 + i * each
          return (
            <g key={n}>
              {frame && (
                <rect
                  x="82"
                  y={y - 5}
                  width="236"
                  height={13 + inside + 24 + 12}
                  rx="9"
                  className="ux-group"
                />
              )}
              <text x="92" y={y + 11} children={n} />
              <rect x="92" y={y + 13 + inside} width="216" height="24" rx="5" className="ux-field" />
              {above && i > 0 && (
                <path
                  className="ux-mix"
                  d={`M84 ${y + 7}C66 ${y + 4} 66 ${y - between - 12} 86 ${y - between - 12}`}
                />
              )}
              {!above && (
                <path
                  className="ux-link"
                  d={`M84 ${y + 7}C68 ${y + 10} 68 ${y + 20 + inside} 86 ${y + 25 + inside}`}
                />
              )}
            </g>
          )
        })}
      </Stage>
      <Row>
        {range(20).map((i) => (
          <span key={i} className={'ux-person' + (i < right ? ' ok' : '')} aria-hidden="true" />
        ))}
      </Row>
      <Say>
        <b>{right} of 20</b> people see which field a label belongs to.{' '}
        {frame
          ? 'The frame settles it, whatever the distances are.'
          : above
            ? 'A label is as close to the field above as to its own.'
            : between >= 2 * inside
              ? 'Each label clearly sticks to its field.'
              : 'It’s readable, but you have to look twice.'}
      </Say>
      <Options
        set={{ inside: 1, between: 1, ...set }}
        items={[
          ['inside', <Slide label="Label to its field" value={inside} min={4} max={32} set={near} />],
          ['between', <Slide label="To the next label" value={between} min={4} max={48} set={far} />],
          [
            'frame',
            <Row>
              <Toggle on={frame} set={box}>
                A frame around each pair
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

const blocks = [
  ['Logo', 58, 24],
  ['Trip to the coast', 168, 20],
  ['A photo of the beach', 210, 56],
  ['Three days, two nights', 178, 16],
  ['$240', 64, 22],
  ['Book now', 104, 30],
] as const
export function AlignSim({ set }: { set: Sims['align'] }) {
  const start = set.at ?? [12, 47, 30, 66, 21, 88]
  const [at, move] = useState(start),
    [on, pick] = useState(0),
    [snap, magnet] = useState(set.snap ?? false),
    [guides, show] = useState(set.guides ?? true)
  const lines = edges(at),
    way = Math.round(wander(at))
  const put = (x: number) => {
    const next = Math.max(0, Math.min(150, x))
    move(at.map((v, i) => (i === on ? next : v)))
  }
  const turn = (on: boolean) => {
    magnet(on)
    if (on) move(at.map((x) => Math.round(x / 24) * 24))
  }
  let y = 14
  return (
    <>
      <Goal now={{ edges: lines.length, way, snap: +snap }} />
      <Stage
        h={262}
        live
        label={`Six parts of a page. Their left sides make ${lines.length} different edges.`}
      >
        <rect x="6" y="4" width="388" height="254" rx="12" className="ux-paper" />
        {snap &&
          range(12).map((i) => (
            <rect key={i} x={24 + i * 24} y="5" width="12" height="252" className="ux-column" />
          ))}
        {guides && lines.map((x) => <path key={x} className="ux-edge" d={`M${24 + x} 6V256`} />)}
        {blocks.map(([name, w, h], i) => {
          const top = y
          y += h + 13
          return (
            <Hit key={name} label={'Pick ' + name} on={on === i} run={() => pick(i)}>
              <g transform={`translate(${24 + at[i]} ${top})`} className="ux-slide">
                <rect
                  width={w}
                  height={h}
                  rx="5"
                  className={'ux-block' + (on === i ? ' on' : '')}
                  fill={['#9fc3ff', '#e8ecf4', '#cfe0ff', '#e8ecf4', '#ffcf4a', '#7fe5b4'][i]}
                />
                <text className="ux-own" x="7" y={h / 2 + 4.5} children={name} />
              </g>
            </Hit>
          )
        })}
      </Stage>
      <Row>
        <Do main run={() => put(at[on] - (snap ? 24 : 6))} off={at[on] <= 0}>
          <ArrowLeft />
          Left
        </Do>
        <Do main run={() => put(at[on] + (snap ? 24 : 6))} off={at[on] >= 150}>
          Right
          <ArrowRight />
        </Do>
        <Do run={() => put(on ? at[on - 1] : at[on + 1])}>
          Line up with the {on ? 'one above' : 'one below'}
        </Do>
      </Row>
      <Say>
        <b>{lines.length === 1 ? 'One edge' : lines.length + ' different edges'}.</b>{' '}
        {lines.length > 3
          ? 'The page looks thrown together, although nobody could say why.'
          : lines.length > 1
            ? 'Better. Each edge that’s left should have a reason.'
            : 'The eye runs straight down.'}{' '}
        On the way down, it jumps {way} pixels sideways.
      </Say>
      <Options
        set={set}
        items={[
          [
            'snap',
            <Row>
              <Toggle on={snap} set={turn}>
                Snap to columns
              </Toggle>
            </Row>,
          ],
          [
            'guides',
            <Row>
              <Toggle on={guides} set={show}>
                Show the edges
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

const story =
  'The night bus was almost empty. A woman in a red coat slept against the window, and the driver hummed a song that nobody else knew. At the last stop, he switched off the lights, looked into the mirror and saw that the coat was still there, but nobody was in it anymore. He got up slowly, walked down the aisle and found a note on the seat.'
export function LegibleSim({ set }: { set: Sims['legible'] }) {
  const [size, grow] = useState(set.size ?? 13),
    [letters, widen] = useState(set.letters ?? 100),
    [height, open] = useState(set.height ?? 115),
    [gray, fade] = useState(set.gray ?? 40)
  const tone = Math.round(255 * (gray / 100)),
    ratio = contrast([gray / 100, gray / 100, gray / 100], [1, 1, 1])
  const trouble = [
    size < 16 ? 'The letters are small. Most browsers start with 16 pixels.' : '',
    letters > 75
      ? 'The lines are so long that the eye misses the start of the next one.'
      : letters < 45
        ? 'The lines are so short that every sentence falls apart.'
        : '',
    height < 140
      ? 'The lines are crammed together.'
      : height > 180
        ? 'The lines drift apart and stop looking like one text.'
        : '',
    ratio < 4.5 ? 'The gray is too light for many readers.' : '',
  ].filter(Boolean)
  return (
    <>
      <Goal now={{ size, letters, height, contrast: ratio, trouble: trouble.length }} />
      <div className="ux-page" tabIndex={0} role="group" aria-label="The text">
        <p
          style={
            {
              fontSize: size + 'px',
              width: letters * 0.49 + 'em',
              lineHeight: height / 100,
              color: `rgb(${tone} ${tone} ${tone})`,
            } as CSSProperties
          }
        >
          {story}
        </p>
      </div>
      <Slide label="Letter size" value={size} min={10} max={24} show={size + ' px'} set={grow} />
      <Slide label="Letters per line" value={letters} min={20} max={120} step={5} set={widen} />
      <Options
        set={{ height: 1, ...set }}
        items={[
          [
            'height',
            <Slide
              label="Line height"
              value={height}
              min={100}
              max={220}
              step={5}
              show={(height / 100).toFixed(2)}
              set={open}
            />,
          ],
          [
            'gray',
            <Slide label="How light the gray is" value={gray} max={80} show={gray + '%'} set={fade} />,
          ],
        ]}
      />
      <Say>
        {trouble.length ? (
          <>
            <b>{trouble.length === 1 ? 'One thing' : trouble.length + ' things'} in the way:</b>{' '}
            {trouble.join(' ')}
          </>
        ) : (
          <b>Nothing is in the way. You read the story and not the type.</b>
        )}
      </Say>
    </>
  )
}

const views: [Eyes, string][] = [
  ['usual', 'Usual'],
  ['noRed', 'No red cones'],
  ['noGreen', 'No green cones'],
  ['noBlue', 'No blue cones'],
  ['gray', 'No color'],
]
export function TintSim({ set }: { set: Sims['tint'] }) {
  const [text, write] = useState<Color>(set.text ?? [0, 0, 100]),
    [back, paint] = useState<Color>(set.back ?? [24, 95, 55]),
    [who, pick] = useState<'text' | 'back'>(set.edit ?? 'back'),
    [eyes, look] = useState<Eyes>(set.eyes ?? 'usual'),
    [sun, shine] = useState(set.sun ?? 0)
  const [t, b] = [rgb(text), rgb(back)],
    glare = sun / 250,
    ratio = contrast(t, b, glare)
  // Glare mixes white light into both colors.
  const lit = (c: [number, number, number]) => {
    const w = sun / 160
    return hex(seen(c, eyes).map((v) => v + (1 - v) * w) as [number, number, number])
  }
  const now = who === 'text' ? text : back,
    put = who === 'text' ? write : paint
  const slide = (i: number) => (n: number) => put(now.map((v, k) => (k === i ? n : v)) as Color)
  return (
    <>
      <Goal
        now={{
          ratio,
          hue: back[0],
          light: back[2],
          strength: back[1],
          sun,
          text: text[2],
        }}
      />
      <div className="ux-sign" style={{ background: lit(b), color: lit(t) }}>
        <strong>Platform 4</strong>
        <span>The train to Boston leaves in 6 minutes.</span>
        <small>Doors close one minute before.</small>
      </div>
      <div
        className="ux-meter"
        role="img"
        aria-label={`Contrast ${ratio.toFixed(1)} to 1`}
        style={{ '--at': Math.min(100, (100 * Math.log(ratio)) / Math.log(21)) + '%' } as CSSProperties}
      >
        <i />
        {[3, 4.5, 7].map((n) => (
          <span key={n} style={{ left: (100 * Math.log(n)) / Math.log(21) + '%' }} children={n + ':1'} />
        ))}
      </div>
      <Say>
        Contrast <b>{ratio.toFixed(1)} to 1</b>.{' '}
        {ratio >= 7
          ? 'Good even for small text and tired eyes.'
          : ratio >= 4.5
            ? 'Enough for normal text.'
            : ratio >= 3
              ? 'Enough for large text and symbols, too little for the small line.'
              : 'Too little, even for the big line.'}
        {sun > 0 && ' The sun takes some of it away.'}
      </Say>
      <Pick
        label="Change"
        options={[
          ['back', 'Background'],
          ['text', 'Text'],
        ]}
        value={who}
        set={pick}
      />
      <Slide label="Hue" value={now[0]} max={359} show={now[0] + '°'} set={slide(0)} />
      <Slide label="Lightness" value={now[2]} max={100} show={now[2] + '%'} set={slide(2)} />
      <Options
        set={set}
        items={[
          [
            'strength',
            <Slide label="Strength" value={now[1]} max={100} show={now[1] + '%'} set={slide(1)} />,
          ],
          ['sun', <Slide label="Sunlight" value={sun} max={60} show={sun + '%'} set={shine} />],
          ['eyes', <Pick label="Eyes" options={views} value={eyes} set={look} />],
        ]}
      />
    </>
  )
}

const states = [
  ['On time', '✓'],
  ['Late', '!'],
  ['Canceled', '✕'],
  ['No news', '?'],
]
const routes = [0, 0, 1, 0, 2, 3, 0, 1, 2]
export function PaletteSim({ set }: { set: Sims['palette'] }) {
  const [name, mix] = useState<Palette>(set.colors ?? 'traffic'),
    [eyes, look] = useState<Eyes>(set.eyes ?? 'noGreen'),
    [signs, mark] = useState(set.signs ?? false),
    [words, write] = useState(set.words ?? false)
  const pairs = alike(name, eyes),
    all = (['usual', 'noRed', 'noGreen', 'noBlue', 'gray'] as Eyes[]).map((e) => alike(name, e).length)
  const clear = signs || words ? 0 : pairs.length
  const color = (i: number) => hex(seen(parse(palettes[name][i]), eyes))
  return (
    <>
      <Goal
        now={{
          alike: clear,
          worst: signs || words ? 0 : Math.max(...all),
          most: signs || words ? 0 : Math.max(...all.slice(0, 4)),
          signs: +signs,
          words: +words,
        }}
      />
      <Stage h={214} label="Nine bus lines, each with a colored dot that shows its status.">
        {routes.map((s, i) => {
          const x = 8 + (i % 3) * 130,
            y = 8 + Math.floor(i / 3) * 52
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect width="124" height="44" rx="9" className="ux-cell" />
              <circle cx="24" cy="22" r="13.5" fill={color(s)} />
              {signs && (
                <text className="ux-own mark" x="24" y="27.5" textAnchor="middle">
                  {states[s][1]}
                </text>
              )}
              <text x="45" y={words ? 19 : 27}>
                Bus {[4, 7, 12, 15, 21, 33, 40, 52, 60][i]}
              </text>
              {words && (
                <text className="small" x="45" y="34">
                  {states[s][0]}
                </text>
              )}
            </g>
          )
        })}
        {states.map(([n], i) => (
          <g key={n} transform={`translate(${16 + i * 97} 190)`}>
            <circle r="8" cy="-4" fill={color(i)} />
            <text className="small" x="14" y="1" children={n} />
          </g>
        ))}
      </Stage>
      <Pick label="Eyes" options={views} value={eyes} set={look} />
      <Say>
        {clear
          ? `${clear} ${clear === 1 ? 'pair looks' : 'pairs look'} nearly the same: ${pairs.map(([a, b]) => states[a][0].toLowerCase() + ' and ' + states[b][0].toLowerCase()).join(', ')}.`
          : signs || words
            ? 'Every status can be told apart, whatever the colors look like.'
            : 'All four colors can be told apart with these eyes.'}
      </Say>
      <Options
        set={{ signs: 1, ...set }}
        items={[
          [
            'colors',
            <Pick
              label="Colors"
              options={[
                ['traffic', 'Traffic light'],
                ['blue', 'Blue to red'],
                ['steps', 'One blue, four steps'],
              ]}
              value={name}
              set={mix}
            />,
          ],
          [
            'signs',
            <Row>
              <Toggle on={signs} set={mark}>
                Add symbols
              </Toggle>
              <Toggle on={words} set={write}>
                Add words
              </Toggle>
            </Row>,
          ],
        ]}
      />
      <Stats
        items={[
          ['Pairs alike here', clear],
          ['Worst case', signs || words ? 0 : Math.max(...all)],
        ]}
      />
    </>
  )
}
