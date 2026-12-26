import { useId } from 'react'
import {
  Archive,
  ArrowUpDown,
  Clock,
  Folder,
  HardDrive,
  Ruler,
  Server,
  Sheet,
  Bot,
  CalendarClock,
  CircleDot,
  Disc3,
  FileText,
  Fingerprint,
  FlaskConical,
  Grid3x3,
  HardHat,
  ListChecks,
  MessageSquareQuote,
  Moon,
  Puzzle,
  Radar,
  Receipt,
  Route,
  SlidersHorizontal,
  Split,
  Star,
  Timer,
  TrendingUp,
  Truck,
  Users,
  Waypoints,
  Zap,
  ClipboardList,
  type LucideIcon,
  MonitorDot,
  LayoutGrid,
  BedDouble,
  Coffee,
  CupSoda,
  CircleCheckBig,
  Heart,
  Hourglass,
  Plane,
  Ticket,
  Pill,
  BellRing,
  BellOff,
  House,
  Copy,
  Ambulance,
  Backpack,
  BookOpenCheck,
  ChartColumn,
  ChartLine,
  CloudSun,
  DoorOpen,
  Eye,
  Gift,
  HandCoins,
  Handshake,
  Headphones,
  Headset,
  Images,
  Landmark,
  Layers,
  LogIn,
  NotebookPen,
  PhoneCall,
  RadioTower,
  ScanLine,
  ShoppingCart,
  Smartphone,
  Stethoscope,
  UserCheck,
  Video,
} from 'lucide-react'
import { icons } from './icons'
import { ink, paint, wrap } from './Art'
import type { Arrow, Node, Zone } from './model'

const [w, h, stepX, stepY, pad] = [142, 64, 206, 118, 14]
// Names that say nothing to the list of words in icons.ts
const own: Record<string, LucideIcon> = {
  '/srv/hr': Folder,
  'app.log': FileText,
  'Another server': Server,
  cron: Clock,
  df: HardDrive,
  du: Ruler,
  'Group hr': Users,
  logrotate: Archive,
  'salaries.csv': Sheet,
  Application: FileText,
  Board: Grid3x3,
  Buttons: CircleDot,
  Cars: ArrowUpDown,
  Clashes: Zap,
  'Common trips': Star,
  Control: SlidersHorizontal,
  Drivers: Truck,
  'Driving times': Timer,
  Engineers: HardHat,
  Facts: ListChecks,
  Forecasts: TrendingUp,
  Overnight: Moon,
  Paths: Route,
  'Possible moves': Split,
  Reasons: MessageSquareQuote,
  Registrations: ClipboardList,
  'Reserved squares': Grid3x3,
  Robots: Bot,
  Sales: Receipt,
  Sensors: Radar,
  Simulation: FlaskConical,
  Solver: Puzzle,
  Suspects: Fingerprint,
  Timetable: CalendarClock,
  Untangle: Waypoints,
  Wheels: Disc3,
  'Who does what': Users,
  Monitors: MonitorDot,
  Overview: LayoutGrid,
  'One patient': BedDouble,
  Waiting: Hourglass,
  Favorites: Heart,
  Brewing: Coffee,
  Ready: CircleCheckBig,
  'More drinks': CupSoda,
  'Boarding pass': Ticket,
  'Other flights': Plane,
  Reminder: BellRing,
  'The pills': Pill,
  Taken: CircleCheckBig,
  Family: House,
  Missed: BellOff,
  'Five readers': Users,
  'Two versions': Copy,
  'Three months': CalendarClock,
  Viewers: Eye,
  Carts: ShoppingCart,
  Members: Users,
  Resident: House,
  Student: Backpack,
  'Sign-in': LogIn,
  Grades: BookOpenCheck,
  Diary: NotebookPen,
  'Diary, out of reach': NotebookPen,
  'Own grades only': UserCheck,
  'Meeting point': Handshake,
  Videos: Video,
  Cards: Gift,
  Caller: PhoneCall,
  Dispatcher: Headset,
  Ambulance: Ambulance,
  Statistics: ChartColumn,
  'Paper cards': ClipboardList,
  'Four curves': ChartLine,
  Fuse: Zap,
  Collector: HandCoins,
  Antenna: RadioTower,
  Listeners: Headphones,
  Reports: FileText,
  'House B': House,
  'Chain’s own house': House,
  Doctor: Stethoscope,
  Pharmacy: Pill,
  'New forecast': CloudSun,
  'Pictures, close by': Images,
  'Slices, first half': Layers,
  'Slices, second half': Layers,
  'City hall counter': Landmark,
  'Phone’s own shelf': Smartphone,
  'Parent’s phone': Smartphone,
  'Edge server': Server,
  Watcher: Eye,
  'Code under the foil': ScanLine,
  'Front door': DoorOpen,
  'Recordings, in another city': Disc3,
}
// Parts of a system on a grid. The arrows carry numbers, and the list below explains them, so
// nothing has to be squeezed onto a line.
export function Wire({
  nodes,
  arrows,
  hot,
  zones,
  upTo = [nodes.length, arrows.length],
}: {
  nodes: Node[]
  arrows: Arrow[]
  hot: number[]
  zones: Zone[]
  // How many parts and arrows are there already. The others are only outlined.
  upTo?: [number, number]
}) {
  const id = useId()
  const top = zones.length ? 30 : 0
  const mid = (n: Node) => [pad + n.x * stepX + w / 2, top + pad + n.y * stepY + h / 2]
  const wide = pad * 2 + Math.max(...nodes.map((n) => n.x)) * stepX + w,
    last = Math.max(...nodes.map((n) => n.y)),
    // Somebody in the last row who calls themselves needs room for the loop below.
    loop = arrows.some((a) => a.from === a.to && nodes[a.from].y === last) ? 46 : 0,
    high = pad * 2 + top + last * stepY + h + loop
  const faces = icons(nodes.map((n) => [n.name, ''])).map((face, i) => own[nodes[i].name] ?? face)
  return (
    <div className="rd-wire">
      <div>
        <svg
          viewBox={`0 0 ${wide} ${high}`}
          style={{ minWidth: wide > 640 ? 540 : undefined, maxWidth: wide * 1.05 }}
          role="img"
          aria-label={'Parts: ' + nodes.map((n) => n.name).join(', ')}
        >
          <defs>
            {['var(--ink)', '#d8361b'].map((c, i) => (
              <marker
                key={c}
                id={id + i}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="11"
                markerHeight="11"
                markerUnits="userSpaceOnUse"
                orient="auto-start-reverse"
              >
                <path d="M0 0L10 5L0 10Z" fill={c} />
              </marker>
            ))}
          </defs>
          {zones.map((z) => (
            <g key={z.name}>
              <rect
                x={pad + z.x * stepX - 10}
                y={top + pad + z.y * stepY - 10}
                width={(z.x2 - z.x) * stepX + w + 20}
                height={(z.y2 - z.y) * stepY + h + 20}
                rx="16"
                className="zone"
              />
              <text x={pad + z.x * stepX} y={top + pad + z.y * stepY - 18} className="zone-name">
                {z.name}
              </text>
            </g>
          ))}
          {arrows.slice(0, upTo[1]).map((a, i) => {
            const [x1, y1] = mid(nodes[a.from]),
              [x2, y2] = mid(nodes[a.to]),
              d = Math.hypot(x2 - x1, y2 - y1),
              [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d]
            if (a.from === a.to) {
              const y = y1 + h / 2 + 5
              return (
                <g key={i}>
                  <path
                    d={`M${x1 + 30} ${y}C${x1 + 34} ${y + 42} ${x1 - 34} ${y + 42} ${x1 - 30} ${y}`}
                    className={a.shut ? 'way shut' : 'way'}
                    markerEnd={`url(#${id}${+a.shut})`}
                  />
                  <circle
                    className="spot"
                    cx={x1}
                    cy={y + 31}
                    r="12"
                    fill={a.shut ? '#d8361b' : '#15171b'}
                  />
                  <text x={x1} y={y + 36} textAnchor="middle" className="badge">
                    {i + 1}
                  </text>
                </g>
              )
            }
            // Two arrows between the same parts run side by side.
            const twin = arrows.some((b) => b.from === a.to && b.to === a.from) ? 13 : 0
            const [ox, oy] = [-uy * twin, ux * twin]
            const gap = Math.min(w / 2 / Math.abs(ux || 0.001), h / 2 / Math.abs(uy || 0.001)) + 5
            const from = [x1 + ox + ux * gap, y1 + oy + uy * gap],
              to = [x2 + ox - ux * gap, y2 + oy - uy * gap]
            const at = twin ? 0.42 : 0.47
            const [bx, by] = [from[0] + (to[0] - from[0]) * at, from[1] + (to[1] - from[1]) * at]
            const tip = `url(#${id}${+a.shut})`
            return (
              <g key={i}>
                <path
                  d={`M${from.join(' ')}L${to.join(' ')}`}
                  className={a.shut ? 'way shut' : 'way'}
                  markerEnd={tip}
                  markerStart={a.both ? tip : undefined}
                />
                <circle className="spot" cx={bx} cy={by} r="12" fill={a.shut ? '#d8361b' : '#15171b'} />
                <text x={bx} y={by + 5} textAnchor="middle" className="badge">
                  {i + 1}
                </text>
              </g>
            )
          })}
          {nodes.map((n, i) => {
            const [x, y] = mid(n),
              Face = faces[i],
              rows = wrap(n.name, 14)
            return (
              <g key={i} className={i < upTo[0] ? undefined : 'later'}>
                <rect
                  x={x - w / 2}
                  y={y - h / 2}
                  width={w}
                  height={h}
                  rx="12"
                  fill={hot.includes(i) ? paint(0) : '#fff'}
                  stroke={ink}
                  strokeWidth="2.5"
                />
                {typeof Face === 'string' ? (
                  <text x={x} y={y - 8} textAnchor="middle" className="name">
                    {Face}
                  </text>
                ) : (
                  <Face x={x - 11} y={y - 28} width={22} height={22} color={ink} />
                )}
                <text x={x} y={y + (rows.length > 1 ? 9 : 17)} textAnchor="middle" className="name">
                  {rows.map((r, k) => (
                    <tspan key={k} x={x} dy={k ? 16 : 0}>
                      {r}
                    </tspan>
                  ))}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <ol>
        {arrows.slice(0, upTo[1]).map((a, i) => (
          <li key={i} className={a.shut ? 'shut' : ''}>
            <b>{i + 1}</b>
            {a.text}
          </li>
        ))}
      </ol>
    </div>
  )
}
