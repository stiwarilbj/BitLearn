import {
  AlarmClock,
  Archive,
  Bed,
  Binoculars,
  Brush,
  Bug,
  Building2,
  CalendarDays,
  DoorClosed,
  DoorOpen,
  Dices,
  Eye,
  Fingerprint,
  Footprints,
  Gauge,
  GitMerge,
  Key,
  KeyRound,
  Layers,
  ListChecks,
  ListOrdered,
  Lock,
  Map,
  MapPinned,
  Mountain,
  OctagonX,
  Package,
  PenLine,
  Percent,
  Repeat,
  Rocket,
  Route,
  Scale,
  Search,
  Shuffle,
  Signpost,
  Smartphone,
  Snowflake,
  Split,
  StickyNote,
  Table2,
  Tag,
  Tags,
  Ticket,
  ToggleRight,
  Undo2,
  Users,
  Weight,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [StickyNote, CalendarDays, GitMerge, Workflow, Percent, OctagonX, Search],
  [AlarmClock, DoorOpen, Split, Archive, Layers, Brush, Map],
  [Footprints, Ticket, Dices, Eye, Weight, ListOrdered, Lock],
  [Package, Fingerprint, Tag, Tags, Signpost, Key, Snowflake],
  [DoorClosed, Repeat, Route, Binoculars, ToggleRight, Table2, Undo2],
  [Gauge, Scale, MapPinned, Mountain, ListChecks, Bug, PenLine],
]
// The six interviews, one per unit
const lead: LucideIcon[] = [Bed, Building2, Shuffle, KeyRound, Smartphone, Users]
const tones = ['#9fc3ff', '#ffcf4a', '#ffa593', '#7fe5b4', '#cbb5ff', '#8fe3ee']
export function CicdIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? (lead[unit] ?? Rocket) : icons[unit]?.[step]) ?? Mountain
  const tone = tones[(unit + (job ? 2 : step)) % tones.length]
  // A cabin on its cable, with the symbol in the window
  return (
    <svg
      className="art lm-art"
      viewBox="0 0 108 84"
      aria-hidden
      stroke="#151520"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19L104 5" fill="none" />
      <path d="M54 12V24" fill="none" />
      <circle cx={54} cy={12} r={4.5} fill="#fff" />
      <path d="M34 25H74Q84 25 86 35L89 66Q90 77 79 77H29Q18 77 19 66L22 35Q24 25 34 25Z" fill={tone} />
      <rect x={34} y={32} width={40} height={33} rx={5} fill="#fff" />
      <Icon x={41.5} y={36} width={25} height={25} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
