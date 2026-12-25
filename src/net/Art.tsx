import {
  Archive,
  BellRing,
  Binary,
  BookUser,
  Braces,
  Bug,
  Bus,
  Cable,
  CalendarClock,
  ClipboardList,
  Coffee,
  Container,
  Cookie,
  CornerUpRight,
  DoorOpen,
  Fence,
  Gamepad2,
  Gauge,
  Hammer,
  Handshake,
  Hourglass,
  House,
  Infinity as Endless,
  Library,
  Link2,
  ListTree,
  LockKeyhole,
  Mails,
  MapPin,
  Megaphone,
  Milestone,
  Mountain,
  MousePointerClick,
  Newspaper,
  Octagon,
  Package,
  PackageCheck,
  Paintbrush,
  Presentation,
  Repeat2,
  Rows4,
  ScanSearch,
  ScrollText,
  ShoppingCart,
  Shrink,
  Signpost,
  SlidersHorizontal,
  Split,
  Stamp,
  Store,
  Tags,
  Timer,
  TrainFront,
  Trophy,
  Truck,
  Users,
  Wifi,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [MousePointerClick, Package, Gauge, Cable, Wifi, Mails, Handshake],
  [Binary, House, Timer, BookUser, Endless, Signpost, Megaphone],
  [Link2, ListTree, CalendarClock, Tags, Truck, Split, ScanSearch],
  [DoorOpen, Repeat2, PackageCheck, Container, Users, Gamepad2, Milestone],
  [ScrollText, Hammer, Octagon, SlidersHorizontal, CornerUpRight, ClipboardList, Braces],
  [Coffee, Paintbrush, Stamp, LockKeyhole, Cookie, Fence, Bug],
  [Hourglass, Archive, MapPin, Shrink, Rows4, BellRing, TrainFront],
]
const lead: LucideIcon[] = [Mountain, Presentation, Store, Bus, ShoppingCart, Library, Newspaper]
const tones = ['#9fc3ff', '#ffdc77', '#9fe3d6', '#ffc6a8', '#cdb5ff', '#c7e87e']
export function NetIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? lead[unit] : icons[unit]?.[step]) ?? Trophy
  const [front, back] = [tones[(unit + step) % 6], tones[(unit + step + 2 + (step % 3)) % 6]]
  return (
    <svg
      className="art lm-art"
      viewBox="0 0 108 84"
      aria-hidden
      stroke="#151520"
      strokeWidth={3.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="69" cy="47" r="29" fill={back} />
      <circle cx="46" cy="38" r="31" fill={front} />
      <path d="M22 30a25 25 0 0 1 12-13" stroke="#fff" strokeWidth={3} />
      <Icon x={30.5} y={23} width={31} height={31} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
