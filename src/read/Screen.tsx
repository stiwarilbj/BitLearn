import type { ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Bus,
  Camera,
  Check,
  ChevronRight,
  Circle,
  Copy,
  Download,
  Eye,
  Heart,
  House,
  Image,
  Info,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  Menu,
  Mic,
  Moon,
  Pause,
  Pencil,
  Play,
  Plus,
  Printer,
  Search,
  Settings,
  Share2,
  ShoppingCart,
  Square,
  Star,
  Sun,
  Trash2,
  TriangleAlert,
  Undo2,
  User,
  Wifi,
  X,
} from 'lucide-react'
import type { Art } from './model'
import './screen.css'

const signs = {
  back: ArrowLeft,
  next: ArrowRight,
  bell: Bell,
  save: Bookmark,
  bus: Bus,
  camera: Camera,
  check: Check,
  circle: Circle,
  copy: Copy,
  more: ChevronRight,
  download: Download,
  eye: Eye,
  heart: Heart,
  home: House,
  pic: Image,
  info: Info,
  lock: LockKeyhole,
  pin: MapPin,
  menu: Menu,
  mic: Mic,
  moon: Moon,
  pause: Pause,
  pen: Pencil,
  play: Play,
  plus: Plus,
  print: Printer,
  search: Search,
  gear: Settings,
  share: Share2,
  square: Square,
  cart: ShoppingCart,
  star: Star,
  sun: Sun,
  trash: Trash2,
  warn: TriangleAlert,
  undo: Undo2,
  user: User,
  wifi: Wifi,
  close: X,
}
// ":trash: Delete" puts a small symbol into the text.
const Words = ({ s }: { s: string }) => (
  <>
    {s.split(/(:[a-z]+:)/).map((x, i) => {
      const name = x[0] === ':' ? x.slice(1, -1) : ''
      if (!(name in signs)) return x
      const Sign = signs[name as keyof typeof signs]
      return <Sign key={i} />
    })}
  </>
)
// The star marks the chosen or most important one of several.
const Several = ({ cells, as = 'span' }: { cells: string[]; as?: string }) => (
  <>
    {cells.map((c, i) => (
      <span key={i} className={as + (c[0] === '*' ? ' on' : c[0] === '!' ? ' bad' : '')}>
        <Words s={c.replace(/^[*!]/, '')} />
      </span>
    ))}
  </>
)
function Part({ kind, cells }: { kind: string; cells: string[] }): ReactNode {
  const [a, b, c] = cells
  const on = a?.[0] === '*',
    text = <Words s={(a ?? '').replace(/^\*/, '')} />
  switch (kind) {
    case 'lines':
    case 'bone':
      return Array.from({ length: +a }, (_, i) => <i key={i} />)
    case 'pic':
      return (
        <>
          <Image />
          {a}
        </>
      )
    case 'field':
      return (
        <>
          {a && <b>{text}</b>}
          <span>{b ? <Words s={b} /> : ' '}</span>
          {c && (
            <em>
              <TriangleAlert /> {c}
            </em>
          )}
        </>
      )
    case 'check':
      return (
        <>
          <i>{on && <Check />}</i>
          <span>{text}</span>
        </>
      )
    case 'switch':
      return (
        <>
          <span>{text}</span>
          <i className={on ? 'on' : ''} />
        </>
      )
    case 'radio':
      return cells.map((x, i) => (
        <span key={i}>
          <i className={x[0] === '*' ? 'on' : ''} />
          <Words s={x.replace(/^\*/, '')} />
        </span>
      ))
    case 'bar':
      return (
        <>
          <i>
            <i style={{ width: a + '%' }} />
          </i>
          {b}
        </>
      )
    case 'spin':
      return (
        <>
          <LoaderCircle />
          {a}
        </>
      )
    case 'alert':
    case 'ok':
    case 'tip':
      return (
        <>
          {kind === 'alert' ? <TriangleAlert /> : kind === 'ok' ? <Check /> : <Info />}
          <span>{text}</span>
        </>
      )
    case 'tiles':
      return cells.map((x, i) => (
        <span key={i}>
          <i>
            <Image />
          </i>
          <Words s={x} />
        </span>
      ))
    case 'row':
    case 'toast':
    case 'pair':
    case 'tabs':
    case 'trail':
    case 'chips':
    case 'cells':
    case 'signs':
      return <Several cells={cells} />
    default:
      return text
  }
}
// A drawn screen. Nothing on it can be pressed, so it reads as one picture.
export function Screen({ a }: { a: Extract<Art, { art: 'mock' }> }) {
  const stack: ReactNode[][] = [[]]
  a.rows.forEach(([kind, ...cells], i) => {
    if (kind === 'end') {
      const inner = stack.pop()
      stack[stack.length - 1].push(
        <div key={i} className="sc-box">
          {inner}
        </div>,
      )
      return
    }
    const [name, ...mods] = kind.split('.')
    if (name === 'box') return stack.push([])
    const last = cells.at(-1)?.match(/ ?#(\d)$/)
    const clean = last ? [...cells.slice(0, -1), cells.at(-1)!.replace(/ ?#\d$/, '')] : cells
    stack[stack.length - 1].push(
      <div key={i} className={['sc-' + name, ...mods.map((m) => 'sc-is-' + m)].join(' ')}>
        <Part kind={name} cells={clean} />
        {last && <strong className="sc-n">{last[1]}</strong>}
      </div>,
    )
  })
  const said = a.rows
    .filter(([k]) => !/^(lines|bone|gap|rule|box|end)/.test(k))
    .map(([, ...cells]) => cells.join(', ').replace(/[*!]|:([a-z]+):| ?#\d/g, '$1'))
  return (
    <div
      className={'sc sc-on-' + a.frame + (a.blur ? ' sc-blur' : '') + (a.dark ? ' sc-dark' : '')}
      role="img"
      aria-label={[a.name, ...said].join('. ')}
    >
      {a.name && (
        <div className="sc-top" aria-hidden="true">
          {a.frame === 'page' && <i />}
          <span>
            <Words s={a.name} />
          </span>
        </div>
      )}
      <div className="sc-body" aria-hidden="true">
        {stack[0]}
      </div>
    </div>
  )
}
