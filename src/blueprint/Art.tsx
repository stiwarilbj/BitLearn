import {
  Activity,
  AlarmClock,
  Anvil,
  Archive,
  BedDouble,
  BellRing,
  Binary,
  BookOpen,
  Boxes,
  Brain,
  Brush,
  Bug,
  Calculator,
  Camera,
  Castle,
  CircleDot,
  Clock4,
  CloudSnow,
  Compass,
  Copy,
  Crown,
  Database,
  Dice3,
  Dices,
  Disc3,
  DoorClosed,
  Eye,
  Flag,
  FlaskConical,
  FlipHorizontal2,
  FolderTree,
  Funnel,
  Gauge,
  GitMerge,
  Globe,
  Grid3x3,
  Hammer,
  HardDrive,
  Hash,
  History,
  Hourglass,
  Inbox,
  KeyRound,
  Keyboard,
  Layers,
  Link,
  ListPlus,
  Lock,
  MapPin,
  Megaphone,
  MessageCircleOff,
  Moon,
  MountainSnow,
  Network,
  NotebookPen,
  Orbit,
  Package,
  PaintBucket,
  PenLine,
  PersonStanding,
  Plug,
  PowerOff,
  Puzzle,
  Recycle,
  Route,
  Ruler,
  Satellite,
  SatelliteDish,
  Scale,
  Scissors,
  ScrollText,
  Search,
  ShieldCheck,
  Shrink,
  Shuffle,
  Smartphone,
  Snail,
  Speech,
  Split,
  Stamp,
  Star,
  Store,
  Swords,
  Telescope,
  Timer,
  Trophy,
  Truck,
  Umbrella,
  Undo2,
  UserRound,
  Users,
  Vote,
  Warehouse,
  Watch,
  Waves,
  Weight,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [Telescope, ShieldCheck, Calculator, HardDrive, Ruler, MessageCircleOff, ScrollText],
  [Brain, Crown, Disc3, Puzzle, Boxes, Megaphone, Network],
  [KeyRound, PenLine, Layers, Funnel, Brush, CircleDot, Vote],
  [ListPlus, Archive, Route, Scale, Scissors, Users, Shrink],
  [Swords, FolderTree, Timer, BedDouble, BellRing, PersonStanding, Warehouse],
  [Grid3x3, Compass, MapPin, Binary, Wrench, Package, Lock],
  [Truck, Shuffle, Snail, Recycle, Weight, Workflow, Boxes],
  [Clock4, PaintBucket, DoorClosed, Camera, Smartphone, Gauge, GitMerge],
  [Castle, Crown, Watch, Orbit, History, Link, Hourglass],
  [FlipHorizontal2, Search, Star, Bug, Zap, Globe, Hammer],
  [Moon, BookOpen, AlarmClock, Undo2, UserRound, NotebookPen, Users],
  [CloudSnow, Inbox, SatelliteDish, Copy, Keyboard, Hash, Stamp],
  [Plug, Hash, Truck, Eye, Flag, Split, PowerOff],
  [FlaskConical, Dices, Anvil, Activity, Umbrella, Speech],
]
// The interviews, one per unit
const lead: LucideIcon[] = [
  Calculator,
  Boxes,
  Store,
  ScrollText,
  Crown,
  Archive,
  Workflow,
  Smartphone,
  Database,
  Search,
  AlarmClock,
  Satellite,
  Truck,
  Dice3,
]
const skies = ['#3d4f9f', '#5a4a9c', '#2f6d8c', '#7a4a86', '#3f7a6c', '#8a5a4a'],
  domes = ['#ffcf4a', '#9fc3ff', '#ffa593', '#7fe5b4', '#cbb5ff', '#8fe3ee']
export function BlueprintIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? lead[unit] : icons[unit]?.[step]) ?? Trophy
  const sky = skies[(unit + (job ? 3 : 0)) % skies.length],
    dome = domes[(unit * 2 + step + (job ? 1 : 0)) % domes.length]
  // A small observatory at night, with the symbol where the telescope looks out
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
      <rect x={3} y={3} width={102} height={78} rx={13} fill={sky} />
      <path
        d="M14 17v5M11.5 19.5h5M92 30v5M89.5 32.5h5M94 12v.1M17 41v.1M26 11v.1M81 14v.1"
        stroke="#fff"
        strokeWidth={2.2}
      />
      <path d="M4.500 66H103.5V69Q103.5 79.5 92 79.5H16Q4.500 79.5 4.5 69Z" fill="#7fc98f" />
      <path d="M27 70V44A27 27 0 0 1 81 44V70Z" fill={dome} />
      <path d="M23 50H85" />
      <circle cx={54} cy={41} r={19.5} fill="#fff" />
      <Icon x={41} y={28} width={26} height={26} color="#151520" strokeWidth={2.3} />
      <path d="M48 70V65.5Q48 62 54 62T60 65.5V70Z" fill="#fff" strokeWidth={2.6} />
    </svg>
  )
}
