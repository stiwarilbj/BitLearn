import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import {
  Count,
  Goal,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Do,
  Toggle,
} from './kit'
import { Bars } from './Rig'
import { Field, Tags, Win } from './Frame'
import type { Sims } from './model'
import * as m from './render'

// ——— A tree grows
function grow(text: string): m.Knot[] {
  const list: Omit<m.Knot, 'added'>[] = []
  // The browser's own parser. Nothing in the text is shown as a page or run.
  const page = new DOMParser().parseFromString(text, 'text/html')
  const walk = (node: Node, depth: number) => {
    if (node.nodeType === 1)
      list.push({
        name: (node as Element).tagName.toLowerCase(),
        depth,
        kids: (node as Element).children.length,
      })
    if (node.nodeType === 3 && node.textContent!.trim())
      list.push({ name: '', text: node.textContent!.trim(), depth, kids: 0 })
    node.childNodes.forEach((k) => walk(k, depth + 1))
  }
  walk(page.documentElement, 0)
  return m.markAdded(list, text)
}
export function SproutSim({ set: _ }: { set: Sims['sprout'] }) {
  const [text, write] = useState<string>(m.samples[0][1]),
    tree = useMemo(() => grow(text), [text]),
    elements = tree.filter((k) => k.text === undefined),
    added = elements.filter((k) => k.added),
    ends = m.endings(text),
    // The longest list whose entries sit next to each other
    entries = Math.max(
      0,
      ...tree.map((k, i) => {
        if (k.name !== 'ul' && k.name !== 'ol') return 0
        const end = tree.findIndex((x, j) => j > i && x.depth <= k.depth)
        return tree
          .slice(i + 1, end < 0 ? undefined : end)
          .filter((x) => x.name === 'li' && x.depth === k.depth + 1).length
      }),
    )
  return (
    <>
      <Goal now={{ entries, endings: ends }} />
      <div className="sim-pick" role="group" aria-label="Start from">
        <span>Start from</span>
        <div>
          {m.samples.map(([name, s]) => (
            <button key={name} aria-pressed={s === text} onClick={() => write(s)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <Field label="Your text" value={text} set={(s) => write(s.slice(0, 600))} long={5} code />
      <ul className="wb-tree" aria-label="The tree your browser grew from it">
        {tree.slice(0, 40).map((k, i) => (
          <li key={i} className={k.added ? 'added' : ''} style={{ paddingLeft: k.depth * 21 }}>
            {k.text === undefined ? <b>{k.name}</b> : <em>“{k.text}”</em>}
            {k.added && <small>added</small>}
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Elements', elements.length],
          ['Added by the browser', added.length],
          ['Closing tags you wrote', ends],
        ]}
      />
      <Say>
        <b>
          {added.some((k) => k.name === 'tbody')
            ? 'You never wrote a tbody. Every table gets one anyway, and a rule for “table > tr” finds nothing.'
            : ends
              ? 'Your browser has read this text just now. Take a closing tag away and see if it minds.'
              : 'No closing tags at all, and there are no complaints. The next entry closes the one before it.'}
        </b>
      </Say>
    </>
  )
}

// ——— Who wins the argument?
const paintOf: Record<string, string> = {
  gray: '#c9ced8',
  blue: '#9fc3ff',
  orange: '#ffb27a',
  red: '#ff9c86',
  green: '#7fe5b4',
}
function buttonTree() {
  const page = document.createElement('main')
  page.className = 'page'
  page.innerHTML =
    '<section class="card" id="saturday"><p>Dinner</p><button class="join" id="join">Count me in</button></section>'
  return page.querySelector('button')!
}
export function ArgueSim({ set: _ }: { set: Sims['argue'] }) {
  const [mine, write] = useState('.join'),
    [last, order] = useState(true),
    [loud, shout] = useState(false),
    [id, meddle] = useState(false),
    button = useMemo(buttonTree, []),
    fits = (s: string) => {
      try {
        return !!s.trim() && button.matches(s)
      } catch {
        return false
      }
    },
    own: m.Rule = {
      name: mine.trim() || '…',
      hue: 'green',
      color: 'green',
      mine: true,
      loud,
      fits: fits(mine),
    },
    others: m.Rule[] = [
      { name: 'button', hue: 'gray', color: 'gray', fits: true },
      { name: '.card button', hue: 'blue', color: 'blue', fits: true },
      { name: '.page .card button', hue: 'orange', color: 'orange', fits: true },
      ...(id ? [{ name: '#join', hue: 'red', color: 'red', fits: true }] : []),
    ],
    ranked = m.rank(last ? [...others, own] : [own, ...others]),
    won = ranked[0],
    second = ranked[1],
    tie = won && second && !m.heavier(won.weight, second.weight) && !won.loud
  return (
    <>
      <Goal now={{ green: +(won?.hue === 'green'), ids: m.weigh(mine)[0], shout: +loud }} />
      <Win address="table.example/saturday">
        <p>
          <b>Dinner on Saturday</b>, 6 of 8 seats taken
        </p>
        <span
          className="wb-button"
          style={{ background: paintOf[won?.hue ?? 'gray'] }}
          role="img"
          aria-label={`The button is ${won?.hue}`}
        >
          Count me in
        </span>
      </Win>
      <Field label="Your rule wants green. Whom does it speak to?" value={mine} set={write} code />
      <Row>
        <Toggle on={last} set={order}>
          Mine comes last
        </Toggle>
        <Toggle on={loud} set={shout}>
          !important
        </Toggle>
        <Toggle on={id} set={meddle}>
          Somebody adds #join
        </Toggle>
      </Row>
      <ol className="wb-rules" aria-label="The rules, strongest first">
        {ranked.map((r, i) => (
          <li key={r.name + r.hue} className={i ? '' : 'won'}>
            <i style={{ background: paintOf[r.hue] }} />
            <span>
              <code>{r.name}</code>
              <small>
                {i ? 'wants' : 'gets'} {r.hue}
                {r.loud && ' and shouts'}
              </small>
            </span>
            <span className="wb-score" role="img" aria-label={r.weight.join(', ')}>
              {r.weight.map((n, k) => (
                <span key={k} className={n ? '' : 'zero'}>
                  {n}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <p className="sim-note">IDs, classes, tags: compared from left to right, like a version number</p>
      <Say>
        <b>
          {!own.fits
            ? 'Your rule doesn’t find the button, so it isn’t even in the race.'
            : loud
              ? 'Shouting wins. It also means that the next person has to shout, too.'
              : won.hue === 'green'
                ? tie
                  ? 'A tie, and the later one wins. Move it up, and you lose.'
                  : 'Green, and nobody had to shout.'
                : `${won.hue[0].toUpperCase() + won.hue.slice(1)} wins. Its first different number is bigger than yours.`}
        </b>
      </Say>
    </>
  )
}

// ——— Everything is a box
export function HalvesSim({ set: _ }: { set: Sims['halves'] }) {
  const [pad, fill] = useState(0),
    [line, draw] = useState(0),
    [gap, part] = useState(0),
    [whole, count] = useState(false),
    [share, split] = useState(false),
    now = m.halves({ pad, line, gap, whole, share }),
    boxes = [0, 1].map((i) => ({
      x: 40 + (now.fits ? i * (now.outer + gap) : 0),
      y: now.fits ? 26 : 26 + i * (82 + gap),
    })),
    h = now.fits ? 146 : 232 + gap
  return (
    <>
      <Goal now={{ row: +now.fits, pad, gap }} />
      <Slide label="Padding inside" value={pad} set={fill} max={32} step={2} show={pad + ' px'} />
      <Slide label="Border" value={line} set={draw} max={6} show={line + ' px'} />
      <Slide label="Gap between them" value={gap} set={part} max={32} step={2} show={gap + ' px'} />
      <Pick
        label="Width counts"
        options={[
          ['no', 'only the content'],
          ['yes', 'the whole box'],
        ]}
        value={whole ? 'yes' : 'no'}
        set={(v) => count(v === 'yes')}
      />
      <Pick
        label="Width of each"
        options={[
          ['half', '50%'],
          ['share', '50% minus half the gap'],
        ]}
        value={share ? 'share' : 'half'}
        set={(v) => split(v === 'share')}
      />
      <Stage
        h={h}
        label={
          now.fits ? 'Both cards fit into one row' : 'The second card has dropped into the next row'
        }
      >
        <rect
          x={40}
          y={14}
          width={320}
          height={h - 36}
          rx={4}
          fill="none"
          stroke="var(--dim)"
          strokeWidth={2}
          strokeDasharray="5 5"
        />
        {boxes.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y})`}>
            <rect width={now.outer} height={82} fill="#15171b" stroke="#15171b" strokeWidth={1.5} />
            <rect x={line} y={line} width={now.outer - 2 * line} height={82 - 2 * line} fill="#7fe5b4" />
            <rect
              x={line + pad}
              y={line + Math.min(pad, 26)}
              width={now.inner}
              height={82 - 2 * (line + Math.min(pad, 26))}
              fill="#9fc3ff"
            />
            <text className="rg-ink dark" x={now.outer / 2} y={46} textAnchor="middle">
              {i ? 'Who brings what' : 'Who’s coming'}
            </text>
          </g>
        ))}
        <text className="rg-ink soft" x={200} y={h - 1} textAnchor="middle">
          room: 320 pixels
        </text>
      </Stage>
      <Stats
        items={[
          ['One card, all in all', Math.round(now.outer) + ' px'],
          ['Both and the gap', Math.round(now.total) + ' px'],
          [
            'Left',
            now.total <= 320
              ? Math.round(320 - now.total) + ' px'
              : Math.round(now.total - 320) + ' px too many',
          ],
        ]}
      />
      <Say>
        <b>
          {now.fits
            ? pad + line + gap
              ? 'Both fit, with room to breathe.'
              : 'Two times 50% is 100%. Without any space, it works out. Now make it pretty.'
            : whole
              ? 'The padding isn’t the problem anymore. The gap is: 50% plus 50% plus a gap is more than everything.'
              : 'Half of the room, plus padding, plus border: more than half. The second card drops down.'}
        </b>
      </Say>
    </>
  )
}

// ——— Who gets the leftover space?
const hues = ['#ffcf4a', '#9fc3ff', '#7fe5b4']
export function LeftoverSim({ set: _ }: { set: Sims['leftover'] }) {
  const [width, resize] = useState(560),
    [items, edit] = useState(m.bar),
    now = m.flexed(items, width),
    [far, near] = [m.flexed(items, 560), m.flexed(items, 240)],
    tune = (k: number, part: Partial<m.Item>) =>
      edit(items.map((x, i) => (i === k ? { ...x, ...part } : x))),
    scale = 380 / 640
  let x = 10
  return (
    <>
      <Goal now={{ search: far.size[1], button: near.size[2], spill: near.spill }} />
      <Slide
        label="Width of the row"
        value={width}
        set={resize}
        min={200}
        max={640}
        step={10}
        show={width + ' px'}
      />
      <Stage
        h={104}
        label={`Logo ${Math.round(now.size[0])}, search ${Math.round(now.size[1])}, button ${Math.round(now.size[2])} pixels wide`}
      >
        <rect
          x={10}
          y={16}
          width={width * scale}
          height={56}
          rx={6}
          fill="none"
          stroke="var(--dim)"
          strokeWidth={2}
          strokeDasharray="5 4"
        />
        {items.map((it, i) => {
          const wide = now.size[i] * scale,
            own = Math.min(it.basis, now.size[i]) * scale,
            at = x
          x += wide + 10 * scale
          return (
            <g key={it.name} transform={`translate(${at} 22)`}>
              <rect width={wide} height={44} rx={6} fill={hues[i]} stroke="#15171b" strokeWidth={2} />
              {wide - own > 1 && (
                <rect
                  x={own}
                  y={1}
                  width={wide - own - 1}
                  height={42}
                  rx={5}
                  fill="#fff"
                  opacity={0.55}
                />
              )}
              <text
                className="rg-ink dark"
                x={wide / 2}
                y={27}
                textAnchor="middle"
                style={{ fontSize: wide < 34 ? 9.5 : 13 }}
              >
                {it.name}
              </text>
              <text className="rg-ink soft" x={wide / 2} y={66} textAnchor="middle">
                {Math.round(now.size[i])}
              </text>
            </g>
          )
        })}
        {now.empty > 4 && (
          <text
            className="rg-ink soft"
            x={10 + width * scale - (now.empty * scale) / 2}
            y={48}
            textAnchor="middle"
          >
            {now.empty * scale > 62 ? `${Math.round(now.empty)} left` : ''}
          </text>
        )}
      </Stage>
      <div className="wb-flex">
        {items.map((it, i) => (
          <div key={it.name}>
            <b>
              <i style={{ background: hues[i] }} /> {it.name} <small>wants {it.basis}</small>
            </b>
            <Count
              label={'grow: ' + it.name}
              value={it.grow}
              min={0}
              max={3}
              set={(n) => tune(i, { grow: n })}
            />
            <Count
              label={'shrink: ' + it.name}
              value={it.shrink}
              min={0}
              max={3}
              set={(n) => tune(i, { shrink: n })}
            />
          </div>
        ))}
      </div>
      <Stats
        items={[
          ['Search field at 560', Math.round(far.size[1]) + ' px'],
          ['Join button at 240', Math.round(near.size[2]) + ' px'],
        ]}
      />
      <Say>
        <b>
          {now.free > 0
            ? items.some((i) => i.grow)
              ? `${Math.round(now.free)} pixels are left over. They’re dealt out by the numbers for grow.`
              : `${Math.round(now.free)} pixels are left over, and nobody wants them.`
            : now.spill
              ? 'Nobody gives way anymore. The last one hangs over the edge.'
              : `${Math.round(-now.free)} pixels are missing. The numbers for shrink decide who gives way.`}
        </b>
      </Say>
    </>
  )
}

// ——— As many as fit
export function FitgridSim({ set: _ }: { set: Sims['fitgrid'] }) {
  const [least, size] = useState(240),
    [gap, part] = useState(12),
    [cards, have] = useState(3),
    [fill, keep] = useState(false),
    now = m.screens.map((s) => ({ ...s, ...m.columns(s.wide, { least, gap, cards, fill }) })),
    widths = [66, 118, 192],
    lefts = [4, 78, 204]
  return (
    <>
      <Goal now={{ phone: now[0].tracks, wall: now[2].size }} />
      <Slide
        label="A card needs at least"
        value={least}
        set={size}
        min={100}
        max={400}
        step={10}
        show={least + ' px'}
      />
      <Slide label="Gap" value={gap} set={part} max={40} step={4} show={gap + ' px'} />
      <Count label="Dishes on the list" value={cards} set={have} max={12} />
      <Pick
        label="Places that stay empty"
        options={[
          ['fit', 'auto-fit: close them'],
          ['fill', 'auto-fill: keep them'],
        ]}
        value={fill ? 'fill' : 'fit'}
        set={(v) => keep(v === 'fill')}
      />
      <Stage h={196} label={now.map((s) => `${s.name}: ${plural(s.tracks, 'column')}`).join(', ')}>
        {now.map((s, k) => {
          const f = widths[k] / s.wide,
            w = s.size * f,
            high = [30, 30, 30][k]
          return (
            <g key={s.name} transform={`translate(${lefts[k]} 22)`}>
              <rect width={widths[k]} height={132} rx={7} fill="#fff" stroke="#15171b" strokeWidth={2} />
              <svg width={widths[k]} height={132}>
                {range(Math.max(s.tracks, cards)).map((i) => {
                  const col = i % s.tracks,
                    row = Math.floor(i / s.tracks)
                  return (
                    <rect
                      key={i}
                      x={col * (w + gap * f) + 1.5}
                      y={6 + row * (high + 5)}
                      width={Math.max(2, w - 3)}
                      height={high}
                      rx={3}
                      fill={i < cards ? '#ffcf4a' : 'none'}
                      stroke={i < cards ? '#15171b' : '#9aa1ad'}
                      strokeWidth={1.3}
                      strokeDasharray={i < cards ? undefined : '3 3'}
                    />
                  )
                })}
              </svg>
              <text className="rg-ink" x={widths[k] / 2} y={-8} textAnchor="middle">
                {s.name}
              </text>
              <text className="rg-ink soft" x={widths[k] / 2} y={150} textAnchor="middle">
                {s.wide} px
              </text>
              <text className="rg-ink soft" x={widths[k] / 2} y={166} textAnchor="middle">
                {s.tracks} × {Math.round(s.size)}
              </text>
            </g>
          )
        })}
      </Stage>
      <pre className="rg-mono">{`grid-template-columns:\n  repeat(auto-${fill ? 'fill' : 'fit'}, minmax(${least}px, 1fr));`}</pre>
      <Say>
        <b>
          {now[0].tracks === 1
            ? 'One column on the phone. Two cards of this size, with a gap, don’t fit next to each other.'
            : now[2].size > 400
              ? 'Good on the phone. On the wall, three dishes are blown up to fill everything.'
              : now[2].size > 260
                ? 'The same single line for all three screens.'
                : 'Two on the phone, a neat row on the wall, and not a single rule about screen sizes.'}
        </b>
      </Say>
    </>
  )
}

// ——— Move it without moving house
export function StagesSim({ set: _ }: { set: Sims['stages'] }) {
  const [change, take] = useState<m.Change>('left'),
    [things, have] = useState(800),
    now = m.frame(change, things),
    [from, to] = [28, 330],
    at = (i: number) => (now.moves ? from + ((to - from) * i) / (now.pictures - 1) : 170)
  return (
    <>
      <Goal now={{ moved: +now.moves, fps: now.fps, things }} />
      <Pick
        label="What changes"
        options={m.changes.map((c) => [c.key, c.name] as const)}
        value={change}
        set={take}
      />
      <Slide
        label="Things on the page"
        value={things}
        set={have}
        min={100}
        max={4000}
        step={100}
        show={things.toLocaleString('en-US')}
      />
      <Stage h={96} label={`${now.pictures} pictures in 0.4 seconds`}>
        <path d="M14 74H386" stroke="var(--dim)" strokeWidth={2} />
        {range(now.pictures).map((i) => (
          <path
            key={i}
            d={`M0 48V2L${now.key === 'width' ? 14 + (70 * i) / (now.pictures - 1) : 40} 15L2 28`}
            transform={`translate(${at(i)} 24)`}
            fill={now.key === 'color' ? (i % 2 ? '#ffcf4a' : '#9fc3ff') : '#ff9c86'}
            stroke="#15171b"
            strokeWidth={2}
            strokeLinejoin="round"
            opacity={i === now.pictures - 1 ? 1 : now.pictures > 12 ? 0.35 : 0.55}
          />
        ))}
        <text className="rg-ink soft" x={200} y={14} textAnchor="middle">
          {plural(now.pictures, 'picture')} in 0.4 seconds
        </text>
        <text className="rg-ink soft" x={200} y={92} textAnchor="middle">
          {now.moves ? 'the flag flies to the right' : 'the flag stays where it is'}
        </text>
      </Stage>
      <Bars
        label="What the browser does for each picture"
        rows={m.stageNames.map((name, i) => ({
          name,
          part: now.cost[i] / 34,
          say: now.stages[i] ? now.cost[i].toFixed(1) + ' ms' : 'not needed',
          hue: now.cost[i] > 8 ? ('bad' as const) : ('cool' as const),
        }))}
      />
      <Stats
        items={[
          ['For one picture', now.ms.toFixed(1) + ' of 16.7 ms'],
          ['Pictures a second', now.fps],
        ]}
      />
      <Say>
        <b>
          {now.stages[1]
            ? 'Each picture asks everybody on the page where they stand now. With a full house, that takes too long.'
            : now.stages[2]
              ? 'Nobody has to move. The pixels still have to be painted again.'
              : 'The flag is on a sheet of its own. The browser only slides the sheet, however full the page is.'}
        </b>
      </Say>
      <p className="sim-note">Made-up times for an old phone, with proportions from real life</p>
    </>
  )
}

// ——— Ask first, then change
export function AskfirstSim({ set: _ }: { set: Sims['askfirst'] }) {
  const [steps, sort] = useState(m.naive),
    now = m.layouts(steps),
    names = ['soup', 'bread', 'salad', 'pie'],
    move = (i: number, by: number) => {
      const next = [...steps]
      ;[next[i], next[i + by]] = [next[i + by], next[i]]
      sort(next)
    }
  return (
    <>
      <Goal now={{ forced: now.forced, right: now.right }} />
      <ol className="rg-order wb-steps" aria-label="What the program does, from top to bottom">
        {now.list.map((s, i) => (
          <li key={s.kind + s.card} className={s.again ? 'again' : s.blind ? 'blind' : ''}>
            <span>
              {s.kind === 'ask' ? 'Ask' : 'Set'}:{' '}
              {s.kind === 'ask' ? 'how tall is the' : 'frame around the'} <b>{names[s.card]}</b>
              <small>
                {s.again
                  ? 'stops and lays out the whole page'
                  : s.blind
                    ? 'nobody has measured it yet'
                    : s.kind === 'ask'
                      ? 'known already, costs nothing'
                      : 'noted down for later'}
              </small>
            </span>
            <button
              aria-label={`Up: ${s.kind} ${names[s.card]}`}
              disabled={!i}
              onClick={() => move(i, -1)}
            >
              <ArrowUp />
            </button>
            <button
              aria-label={`Down: ${s.kind} ${names[s.card]}`}
              disabled={i === steps.length - 1}
              onClick={() => move(i, 1)}
            >
              <ArrowDown />
            </button>
          </li>
        ))}
      </ol>
      <Row>
        <Do run={() => sort([...steps].sort((a, b) => +(a.kind === 'set') - +(b.kind === 'set')))}>
          All questions first
        </Do>
        <Reset run={() => sort(m.naive)} off={steps === m.naive} />
      </Row>
      <Stats
        items={[
          ['Forced layouts', now.forced],
          ['Frames that fit', now.right + ' of 4'],
          ['Time for this page', now.ms + ' ms'],
          ['With 400 photos', (now.forced * 100 * 6 + 6).toLocaleString('en-US') + ' ms'],
        ]}
      />
      <Say>
        <b>
          {now.right < 4
            ? 'One frame was built before its photo was measured. It won’t fit.'
            : now.forced
              ? 'After each change, the next question can’t be answered from memory. So the page is laid out again.'
              : 'All questions first, then all changes. One layout for everything.'}
        </b>
      </Say>
    </>
  )
}

// ——— The invitation looks wrong
export function InvitationSim({ set: _ }: { set: Sims['invitation'] }) {
  const [open, look] = useState(0),
    [now, mend] = useState<Record<string, string>>({}),
    f = m.faults[open],
    chosen = f.fixes.find((x) => x[0] === now[f.key]),
    fixed = m.mended(now),
    wide = now.wide === 'less' ? 252 : now.wide === 'border' ? 260 : 304,
    names = ['Noor', 'Ben', 'Mina', 'Theo', 'Ada']
  return (
    <>
      <Goal now={{ fixed }} />
      <div className="wb-win narrow" role="group" aria-label="The invitation on a phone">
        <header aria-hidden>
          <span>table.example/saturday</span>
        </header>
        <div style={{ overflow: now.wide === 'hide' ? 'hidden' : 'visible' }}>
          <div className="wb-invite">
            <Flag how={now.jumpy} />
            <div className="paper" style={{ width: wide, boxSizing: 'border-box' }}>
              <h4>Dinner on Saturday</h4>
              <p style={{ whiteSpace: 'nowrap' }}>At eight, at the long table</p>
              <div
                className="guests"
                style={{
                  flexWrap: now.squeezed === 'wrap' ? 'wrap' : 'nowrap',
                  overflowX: now.squeezed === 'scroll' ? 'auto' : 'visible',
                  fontSize: now.squeezed === 'small' ? 7 : 15,
                }}
              >
                {names.map((n) => (
                  <span
                    key={n}
                    style={
                      now.squeezed && now.squeezed !== 'small'
                        ? { flex: 'none' }
                        : now.squeezed
                          ? undefined
                          : { width: 30, minWidth: 0, overflow: 'hidden', padding: '2px 3px' }
                    }
                  >
                    {n}
                  </span>
                ))}
              </div>
              <span
                className="wb-button"
                style={{
                  background: now.gray === 'class' || now.gray === 'shout' ? '#7fe5b4' : '#c9ced8',
                }}
              >
                Count me in
              </span>
            </div>
          </div>
        </div>
      </div>
      <Pick
        label="Look into"
        options={m.faults.map((x, i) => [i, x.name] as const)}
        value={open}
        set={look}
      />
      <p className="sim-note">
        {f.name} {f.say}. This is what the browser knows:
      </p>
      <pre className="rg-mono">{f.facts}</pre>
      <div className="rg-picks" role="group" aria-label={'Change: ' + f.name}>
        {f.fixes.map(([key, name, say]) => (
          <button
            key={key}
            aria-pressed={now[f.key] === key}
            onClick={() => mend({ ...now, [f.key]: now[f.key] === key ? '' : key })}
          >
            <i />
            <span>
              <b>{name}</b>
              {now[f.key] === key && <small>{say}</small>}
            </span>
          </button>
        ))}
      </div>
      <Tags
        label="The four complaints"
        items={m.faults.map((x) => [
          x.name,
          now[x.key] === m.cures[x.key] ? 'good' : now[x.key] ? 'warm' : 'bad',
        ])}
      />
      <Say>
        <b>
          {fixed === 4
            ? 'All four are gone, and each one at its cause. Nothing else got worse.'
            : chosen
              ? chosen[2]
              : 'Look at the facts first. They name the cause.'}
        </b>
      </Say>
    </>
  )
}
// The flag shows its positions one after the other, like the pictures of a film.
const Flag = ({ how }: { how?: string }) => {
  const n = how === 'transform' ? 13 : how === 'none' ? 0 : how === 'slow' ? 6 : 4
  return (
    <svg width={260} height={34} role="img" aria-label={n ? `The flag in ${n} positions` : 'No flag'}>
      {range(n).map((i) => (
        <path
          key={i}
          d="M0 30V4L22 11L2 18"
          transform={`translate(${8 + (214 * i) / Math.max(1, n - 1)} 0)`}
          fill="#ff9c86"
          stroke="#15171b"
          strokeWidth={2}
          strokeLinejoin="round"
          opacity={i === n - 1 ? 1 : 0.4}
        />
      ))}
    </svg>
  )
}
