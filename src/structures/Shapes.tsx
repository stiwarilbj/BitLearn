import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Backpack,
  Bike,
  Book,
  Camera,
  Cat,
  Coffee,
  CreditCard,
  Crown,
  Drum,
  Gem,
  Glasses,
  Guitar,
  Hand,
  KeyRound,
  Lamp,
  Mail,
  Music,
  Panda,
  Pen,
  Shirt,
  Smartphone,
  Ticket,
  Umbrella,
  Volleyball,
  Wallet,
  Watch,
} from 'lucide-react'
import {
  layout,
  told,
  type Box,
  type Layout,
  type Mosaic,
  type Scene,
  type Tag,
  type Tone,
  type Wire,
} from './scene.ts'
import './shapes.css'

const own = (path: string) =>
  function Icon(p: { x?: number; y?: number; width?: number; height?: number }) {
    return (
      <svg
        {...p}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    )
  }
const icons: Record<string, [icon: ReturnType<typeof own> | typeof Umbrella, color: string]> = {
  umbrella: [Umbrella, '#ffa593'],
  hat: [own('M3 18h18M7 18V6h10v12M7 13h10'), '#cbb5ff'],
  key: [KeyRound, '#ffcf4a'],
  glove: [Hand, '#7fe5b4'],
  scarf: [own('M6 6c0-3 12-3 12 0s-12 3-12 0v2c0 3 12 3 12 0V6M14 10l3 10h-5l-2-9'), '#f7b6dc'],
  phone: [Smartphone, '#9fc3ff'],
  teddy: [Panda, '#e6bd8a'],
  trombone: [Music, '#d3dc6b'],
  book: [Book, '#8fe3ee'],
  ring: [Gem, '#f7b6dc'],
  boot: [own('M7 3h7v9c0 2 6 2 6 6v2H7zM7 17h13'), '#e6bd8a'],
  cane: [own('M8 9V7a4 4 0 0 1 8 0v14'), '#d3dc6b'],
  drum: [Drum, '#ffa593'],
  kite: [own('M12 2l6 7-6 8-6-8zM12 2v15M6 9h12M12 17c0 3 3 2 3 5'), '#8fe3ee'],
  lamp: [Lamp, '#ffcf4a'],
  watch: [Watch, '#9fc3ff'],
  cup: [Coffee, '#7fe5b4'],
  bag: [Backpack, '#cbb5ff'],
  coat: [Shirt, '#9fc3ff'],
  ball: [Volleyball, '#ffcf4a'],
  wallet: [Wallet, '#e6bd8a'],
  camera: [Camera, '#cbb5ff'],
  guitar: [Guitar, '#ffa593'],
  ticket: [Ticket, '#8fe3ee'],
  glasses: [Glasses, '#d3dc6b'],
  bike: [Bike, '#7fe5b4'],
  crown: [Crown, '#ffcf4a'],
  shirt: [Shirt, '#f7b6dc'],
  card: [CreditCard, '#9fc3ff'],
  letter: [Mail, '#f7b6dc'],
  pen: [Pen, '#8fe3ee'],
  cat: [Cat, '#e6bd8a'],
}
const plain = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '')
const tones: Partial<Record<Tone, string>> = {
  hot: '#ffcf4a',
  new: '#7fe5b4',
  good: '#7fe5b4',
  bad: '#ffa593',
  soft: '#d9dce3',
  red: '#ef6a5f',
  black: '#33363f',
  off: '#e9ebef',
}
const paper = '#cfe0ff'
const fillOf = (b: Box) => (b.tone && tones[b.tone]) || (!b.flat && icons[plain(b.text)]?.[1]) || paper

// The place of everything, somewhere between the last picture and this one
type Spot = { x: number; y: number; w: number; h: number; in: number }
const calm = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
function useSlide(l: Layout) {
  const from = useRef<Map<string, Spot>>(null),
    now = useRef<Map<string, Spot>>(new Map())
  const [t, go] = useState(1)
  const at = (b: Box, t: number): Spot => {
    const old = from.current?.get(b.key)
    if (!old || t >= 1) return { x: b.x, y: b.y, w: b.w, h: b.h, in: old || t >= 1 ? 1 : 0.2 + 0.8 * t }
    const mix = (p: number, q: number) => p + (q - p) * t
    return { x: mix(old.x, b.x), y: mix(old.y, b.y), w: mix(old.w, b.w), h: mix(old.h, b.h), in: 1 }
  }
  useLayoutEffect(() => {
    from.current = new Map(now.current)
    if (!from.current.size || calm()) {
      go(1)
      return
    }
    let id = 0
    const start = performance.now()
    const tick = (time: number) => {
      const p = Math.min(1, Math.max(0, (time - start) / 320))
      go(p < 1 ? 1 - (1 - p) ** 3 : 1)
      if (p < 1) id = requestAnimationFrame(tick)
    }
    go(0)
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [l])
  const spots = new Map(l.boxes.map((b) => [b.key, at(b, t)]))
  useEffect(() => {
    now.current = spots
  })
  return spots
}

// Where a line from the middle of `a` toward `b` leaves the box
function edge(a: Spot, b: { x: number; y: number }, round: boolean, gap = 2) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    far = Math.hypot(dx, dy) || 1
  const reach = round
    ? a.w / 2
    : Math.min(
        Math.abs(dx) > 0.01 ? (a.w / 2) * (far / Math.abs(dx)) : 1e9,
        Math.abs(dy) > 0.01 ? (a.h / 2) * (far / Math.abs(dy)) : 1e9,
      )
  return { x: a.x + (dx / far) * (reach + gap), y: a.y + (dy / far) * (reach + gap) }
}
function Head({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <path className="head" d="M0 0L-8 -4.5V4.5Z" transform={`translate(${x} ${y}) rotate(${angle})`} />
  )
}
function Line({ w, a, b, round }: { w: Wire; a: Spot; b?: Spot; round: [boolean, boolean] }) {
  const tone = w.tone
  if (!b || w.bend === 'end') {
    const x = a.x + a.w / 2
    return (
      <g className="shape-wire" data-tone="soft">
        <path d={`M${x + 2} ${a.y}h9M${x + 11} ${a.y - 7}v14M${x + 15} ${a.y - 4}v8`} />
      </g>
    )
  }
  let d: string, tip: { x: number; y: number }, angle: number, mid: { x: number; y: number }
  if (w.bend === 'over' || w.bend === 'under') {
    const s = w.bend === 'over' ? -1 : 1
    const shift = w.bend === 'over' ? 6 : -6
    const from = { x: a.x + shift, y: a.y + (s * a.h) / 2 + s * 2 },
      to = { x: b.x - shift, y: b.y + (s * b.h) / 2 + s * 2 }
    const lift = 14 + Math.min(16, Math.abs(from.x - to.x) * 0.06)
    d = `M${from.x} ${from.y}C${from.x} ${from.y + s * lift} ${to.x} ${to.y + s * lift} ${to.x} ${to.y}`
    tip = to
    angle = -s * 90
    mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + s * lift }
  } else if (w.bend === 'next') {
    const y = (a.y + a.h / 2 + b.y - b.h / 2) / 2
    d = `M${a.x} ${a.y + a.h / 2 + 2}V${y - 4}Q${a.x} ${y} ${a.x - 6} ${y}H${b.x + 6}Q${b.x} ${y} ${b.x} ${y + 4}V${b.y - b.h / 2 - 2}`
    tip = { x: b.x, y: b.y - b.h / 2 - 2 }
    angle = 90
    mid = { x: (a.x + b.x) / 2, y }
  } else if (w.bend === 'last') {
    // Up to the line above, next to the way down if there is one
    const y = (b.y + b.h / 2 + a.y - a.h / 2) / 2 + 7,
      from = a.x + 9,
      to = b.x - 9,
      s = to > from ? 1 : -1
    d = `M${from} ${a.y - a.h / 2 - 2}V${y + 4}Q${from} ${y} ${from + s * 5} ${y}H${to - s * 5}Q${to} ${y} ${to} ${y - 4}V${b.y + b.h / 2 + 2}`
    tip = { x: to, y: b.y + b.h / 2 + 2 }
    angle = -90
    mid = { x: (from + to) / 2, y }
  } else if (w.bend === 'back') {
    const from = { x: a.x - a.w / 2 - 2, y: a.y + 9 }
    tip = { x: b.x + b.w / 2 + 2, y: b.y + 9 }
    d = `M${from.x} ${from.y}H${tip.x}`
    angle = 180
    mid = from
  } else {
    const lift = w.arrow && Math.abs(a.y - b.y) < 1 && a.h > 40 ? -6 : 0
    const start = w.low ? { x: a.x, y: a.y + a.h / 2 + w.low } : a
    const p = w.low ? start : edge(a, b, round[0])
    tip =
      w.low && !round[1] ? { x: b.x, y: b.y - b.h / 2 - 1 } : edge(b, start, round[1], w.arrow ? 3 : 1)
    d = `M${p.x} ${p.y + lift}L${tip.x} ${tip.y + lift}`
    tip = { x: tip.x, y: tip.y + lift }
    angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
    mid = { x: (p.x + tip.x) / 2, y: (p.y + lift + tip.y) / 2 }
  }
  return (
    <g className="shape-wire" data-tone={tone}>
      <path d={d} />
      {w.arrow && <Head {...tip} angle={angle} />}
      {w.text && (
        <>
          <rect
            x={mid.x - w.text.length * 4 - 4}
            y={mid.y - 9}
            width={w.text.length * 8 + 8}
            height={18}
            rx={6}
          />
          <text x={mid.x} y={mid.y + 4.5} children={w.text} />
        </>
      )}
    </g>
  )
}
function Pin({ t, a }: { t: Tag; a: Spot }) {
  const w = t.text.length * 7.3 + 14,
    line = t.line ?? 0
  const x = Math.min(400 - w / 2 - 1, Math.max(w / 2 + 1, a.x))
  const y = t.side === 'under' ? a.y + a.h / 2 + 15 + line * 21 : a.y - a.h / 2 - 14 - line * 21
  return (
    <g className="shape-tag">
      {(line < 1 || t.side === 'under') && (
        <path d={t.side === 'under' ? `M${a.x} ${y - 14}l-5 6h10z` : `M${a.x} ${y + 14}l-5 -6h10z`} />
      )}
      <rect x={x - w / 2} y={y - 9} width={w} height={18} rx={9} />
      <text x={x} y={y + 4.5} children={t.text} />
    </g>
  )
}
// While a short bar grows, it can be narrower than the space around its name.
const fits = (text: string, size: number, w: number) =>
  text.length * size * 0.56 > w - 3
    ? { textLength: Math.max(1, w - 6), lengthAdjust: 'spacingAndGlyphs' as const }
    : {}

const suits = '♠♥♦♣'
// A playing card with its number in the middle, and the back of one that lies on its face
function Card({ b, w, h }: { b: Box; w: number; h: number }) {
  const back = b.text === '?',
    last = b.text.at(-1)!,
    suit = b.text.length > 1 && suits.includes(last) ? last : '',
    text = suit ? b.text.slice(0, -1) : b.text,
    faded = b.tone === 'soft' || b.tone === 'off' || b.tone === 'gone'
  const fill = back ? (faded ? '#a9b2c7' : '#4a63c9') : ((b.tone && tones[b.tone]) ?? '#fffdf8')
  const size = Math.min(19, (w - 4) / Math.max(1, text.length * 0.62))
  return (
    <>
      <rect
        className="shape-box"
        data-tone={b.tone}
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={6}
        fill={fill}
      />
      {back ? (
        <>
          <rect
            className="shape-back"
            x={-w / 2 + 4}
            y={-h / 2 + 4}
            width={w - 8}
            height={h - 8}
            rx={3}
          />
          <path className="shape-back" d={`M0 ${-h / 4}L${w / 4} 0L0 ${h / 4}L${-w / 4} 0Z`} />
          {b.tone === 'hot' && <circle r={5} fill="#ffcf4a" stroke="none" />}
        </>
      ) : (
        <text className="shape-text shape-number" data-tone={b.tone} y={suit ? 1 : 6.5} fontSize={size}>
          {text}
        </text>
      )}
      {suit && (
        <text
          className="shape-suit"
          data-tone={b.tone}
          data-red={'♥♦'.includes(suit) || undefined}
          y={h / 2 - 7}
        >
          {suit}
        </text>
      )}
      {b.sub && <text className="shape-sub" y={h / 2 + 14} children={b.sub} />}
    </>
  )
}
// The lines of a chart. The first colors are for lines, and the rest for rules and markers.
const bends = ['#3f7de8', '#e0702f', '#12a66a', '#a35be0', '#d9a514']
const inks: Record<number, string> = { [-1]: 'var(--line)', [-2]: 'var(--ink)' }
const ink = (n: number) => inks[n] ?? bends[n % bends.length]

// One path for each color, so a picture with a thousand pixels stays light
const dye = (c: string) => {
  if (c === '#') return '#15171b'
  if (c === '.') return '#fffdf8'
  if (c >= '0' && c <= '9') return `hsl(216 78% ${95 - 7.2 * +c}%)`
  const k = 'abcdefgh'.indexOf(c)
  if (k >= 0)
    return ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff', '#e6bd8a', '#8fe3ee', '#f7b6dc'][k]
  return `hsl(0 0% ${98 - 5.9 * (c.charCodeAt(0) - 65)}%)`
}
function Pixels({ m }: { m: Mosaic }) {
  const by = new Map<string, string>()
  m.rows.forEach((r, y) => {
    for (let x = 0; x < r.length;) {
      let n = 1
      while (r[x + n] === r[x]) n++
      const at = `M${(m.x + x * m.size).toFixed(2)} ${(m.y + y * m.size).toFixed(2)}`
      const d = `${at}h${(n * m.size + 0.15).toFixed(2)}v${(m.size + 0.15).toFixed(2)}h${(-n * m.size - 0.15).toFixed(2)}z`
      by.set(r[x], (by.get(r[x]) ?? '') + d)
      x += n
    }
  })
  const wide = Math.max(...m.rows.map((r) => r.length)) * m.size
  return (
    <g>
      {[...by].map(([c, d]) => (
        <path key={c} d={d} fill={dye(c)} />
      ))}
      <rect
        className="shape-frame"
        x={m.x}
        y={m.y}
        width={wide}
        height={m.rows.length * m.size}
        rx={1}
      />
    </g>
  )
}

function Body({ b, s }: { b: Box; s: Spot }) {
  const { w, h } = s
  const size = b.size ?? 14
  if (b.look === 'slot' || b.look === 'area')
    return (
      <>
        <rect
          className={'shape-' + b.look}
          data-tone={b.tone}
          x={-w / 2}
          y={-h / 2}
          width={w}
          height={h}
          rx={b.look === 'slot' ? 7 : 3}
        />
        {b.text && <text className="shape-side" y={5} children={b.text} {...fits(b.text, size, w)} />}
      </>
    )
  if (b.look === 'paper')
    return <rect className="shape-paper" x={-w / 2} y={-h / 2} width={w} height={h} rx={6} />
  if (b.look === 'ink')
    return (
      <>
        <rect
          className="shape-ink"
          data-tone={b.tone}
          x={-w / 2 - 1}
          y={-h / 2}
          width={w + 2}
          height={h}
          rx={3}
        />
        <text
          className="shape-code"
          data-tone={b.tone}
          y={4.3}
          fontSize={size}
          textLength={w}
          lengthAdjust="spacingAndGlyphs"
        >
          {b.text}
        </text>
      </>
    )
  if (b.look === 'card') return <Card b={b} w={w} h={h} />
  const fill = fillOf(b)
  const Icon = b.icon ? icons[plain(b.text)]?.[0] : undefined
  const round = b.look === 'ball' || b.look === 'dot'
  return (
    <>
      {round ? (
        <circle className="shape-box" data-tone={b.tone} r={w / 2} fill={fill} />
      ) : (
        <rect
          className="shape-box"
          data-tone={b.tone}
          x={-w / 2}
          y={-h / 2}
          width={w}
          height={h}
          rx={b.look === 'small' || b.look === 'bar' ? 3 : 7}
          fill={fill}
        />
      )}
      {Icon && <Icon x={-11} y={-h / 2 + 5} width={22} height={22} />}
      {b.text && (
        <text
          className="shape-text"
          data-tone={b.tone}
          y={Icon ? h / 2 - 8 : size * 0.36 - (b.inner && b.sub ? 8 : 0)}
          fontSize={Icon ? 13 : size}
          children={b.text}
          {...fits(b.text, Icon ? 13 : size, w)}
        />
      )}
      {b.sub && !b.inner && <text className="shape-sub" y={h / 2 + 14} children={b.sub} />}
      {b.sub && b.inner && (
        <text className="shape-text" data-tone={b.tone} y={13} fontSize={11.5} children={b.sub} />
      )}
    </>
  )
}

export function Shapes({
  scene,
  label,
  tap,
  name,
  children,
}: {
  scene: Scene
  label?: string
  tap?: (what: string, x: number, y: number) => void
  // What a tap on this box does, for readers who can't see it
  name?: (what: string, text: string) => string | undefined
  children?: ReactNode
}) {
  const text = JSON.stringify(scene)
  const l = useMemo(() => layout(JSON.parse(text)), [text])
  const spots = useSlide(l)
  const round = new Set(l.boxes.filter((b) => b.look === 'ball' || b.look === 'dot').map((b) => b.key))
  const inside = (b: Box) => <Body b={b} s={spots.get(b.key)!} />
  const draw = (b: Box) => {
    const s = spots.get(b.key)!
    const at =
      `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)})` + (s.in < 1 ? ` scale(${s.in.toFixed(2)})` : '')
    // Where a thing lies in a place, only the thing can be tapped.
    const full =
      b.look === 'slot' &&
      l.boxes.some(
        (o) =>
          o !== b &&
          o.tap === b.tap &&
          (o.look === 'box' || o.look === 'card') &&
          o.x === b.x &&
          o.y === b.y,
      )
    const say = tap && b.tap !== undefined && !full ? name?.(b.tap, b.text) : undefined
    if (!say)
      return (
        <g key={b.key} transform={at} data-tone={b.tone}>
          {inside(b)}
        </g>
      )
    return (
      <g
        key={b.key}
        className="sim-hit"
        role="button"
        tabIndex={0}
        aria-label={say}
        transform={at}
        onClick={(e) => {
          const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
          tap!(
            b.tap!,
            (((e.clientX - box.left) / box.width) * l.w - b.x + b.w / 2) / b.w,
            (((e.clientY - box.top) / box.height) * l.h - b.y + b.h / 2) / b.h,
          )
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return
          e.preventDefault()
          tap!(b.tap!, 0.5, 0.5)
        }}
      >
        {inside(b)}
      </g>
    )
  }
  const back = (b: Box) => b.look === 'slot' || b.look === 'area' || b.look === 'paper'
  const low = l.boxes.filter(back),
    high = l.boxes.filter((b) => !back(b))
  return (
    <svg
      className="shapes"
      viewBox={`0 0 ${l.w} ${l.h}`}
      role={tap ? 'group' : 'img'}
      aria-label={label ?? told(scene).join('. ')}
    >
      {low.map(draw)}
      {l.maps.map((m) => (
        <Pixels key={m.key} m={m} />
      ))}
      {l.bends.map((b) => (
        <path
          key={b.key}
          className={b.color < 0 ? 'shape-rule' : 'shape-bend'}
          data-soft={b.soft || undefined}
          stroke={ink(b.color)}
          d={b.points.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('')}
        />
      ))}
      {l.wires.map((w) => {
        const a = spots.get(w.from),
          b = w.to ? spots.get(w.to) : undefined
        return a && (!w.to || b) ? (
          <Line key={w.key} w={w} a={a} b={b} round={[round.has(w.from), round.has(w.to ?? '')]} />
        ) : null
      })}
      {l.words.map(
        (w) =>
          w.dot !== undefined && (
            <circle key={'dot' + w.key} cx={w.x - 7} cy={w.y - 4.5} r={4.5} fill={ink(w.dot)} />
          ),
      )}
      {l.words.map((w) => (
        <text
          key={w.key}
          className={w.strong ? 'shape-name' : 'shape-word'}
          x={w.x}
          y={w.y}
          textAnchor={w.anchor ?? 'middle'}
          children={w.text}
        />
      ))}
      {high.map(draw)}
      {l.tags.map((t) => {
        const a = spots.get(t.at)
        return a ? <Pin key={t.key} t={t} a={a} /> : null
      })}
      {children}
    </svg>
  )
}
