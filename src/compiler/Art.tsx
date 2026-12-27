import {
  Archive,
  ArrowDownUp,
  Baby,
  BookOpen,
  Boxes,
  Broom,
  Bug,
  Building2,
  Calculator,
  ChevronsRight,
  CircleDot,
  CircleHelp,
  CircleOff,
  Clock4,
  Coffee,
  Coins,
  Combine,
  Copy,
  CopyCheck,
  CornerDownRight,
  Cpu,
  CupSoda,
  Dices,
  Dog,
  DoorClosed,
  DoorOpen,
  Dumbbell,
  Equal,
  Eye,
  Flame,
  Footprints,
  Gauge,
  Ghost,
  GitFork,
  Grid2x2,
  Grid3x3,
  Hand,
  HeartHandshake,
  History,
  Hourglass,
  House,
  Languages,
  Layers,
  LayoutGrid,
  LifeBuoy,
  Lightbulb,
  Link2,
  ListOrdered,
  ListStart,
  LogOut,
  Luggage,
  Magnet,
  Map as MapIcon,
  MapPinned,
  Merge,
  Microchip,
  Minimize2,
  Mountain,
  MoveDown,
  Package,
  PackageCheck,
  Palette,
  PawPrint,
  Plug,
  Puzzle,
  Quote,
  Radar,
  Recycle,
  RefreshCw,
  Regex,
  Repeat2,
  Route,
  Rows4,
  Ruler,
  Scale3d,
  ScanText,
  Scissors,
  SearchX,
  Shell,
  ShieldCheck,
  Sigma,
  Signpost,
  SpellCheck,
  Spline,
  Split,
  Sprout,
  SquareFunction,
  Sun,
  Table2,
  Tags,
  Telescope,
  Timer,
  TrafficCone,
  Trash2,
  TreePine,
  Undo2,
  Unlink,
  Trophy,
  Users,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [Lightbulb, Languages, Workflow, Sun, Combine, Repeat2],
  [Scissors, Regex, Route, Split, Tags, Merge, Ruler],
  [Recycle, Sprout, GitFork, Magnet, Spline, Layers],
  [SquareFunction, Telescope, ListStart, Table2, CircleOff, Dumbbell],
  [Hourglass, CircleDot, MapPinned, Grid3x3, TrafficCone, LifeBuoy],
  [Shell, TreePine, Users, Archive, Clock4, Luggage, HeartHandshake],
  [Scale3d, Mountain, Eye, Equal, Package, Dog, SearchX],
  [ListOrdered, CornerDownRight, Boxes, DoorClosed, Copy, Sigma, Coffee],
  [History, Footprints, RefreshCw, Signpost, CircleHelp, Link2],
  [Calculator, Trash2, CopyCheck, DoorOpen, Coins, House, Broom],
  [BookOpen, LayoutGrid, Rows4, ChevronsRight, ArrowDownUp],
  [Puzzle, CupSoda, Palette, LogOut, MoveDown, Timer, Undo2],
  [Plug, Ghost, Unlink, Baby, Hand, PawPrint, Flame],
  [Dices, Minimize2, PackageCheck, Building2],
]
// The fourteen interviews, one per unit
const lead: LucideIcon[] = [
  Cpu,
  ScanText,
  Quote,
  Languages,
  Wrench,
  SpellCheck,
  ShieldCheck,
  MapIcon,
  Radar,
  Zap,
  Grid2x2,
  Microchip,
  Gauge,
  Bug,
]
const tones = ['#ffcf4a', '#9fc3ff', '#ffa593', '#7fe5b4', '#cbb5ff', '#8fe3ee']
export function CompilerIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? lead[unit] : icons[unit]?.[step]) ?? Trophy
  const beam = tones[(job ? unit + 1 : unit * 2 + step) % tones.length],
    roof = tones[(job ? unit + 3 : unit * 2 + step + 2) % tones.length]
  // The lantern room of a lighthouse, with light to both sides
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
      <path d="M34 34L5 22V64L34 54Z" fill={beam} />
      <path d="M74 34L103 22V64L74 54Z" fill={beam} />
      <path d="M54 3V8" />
      <path d="M32 21C36 12 45 8 54 8C63 8 72 12 76 21Z" fill={roof} />
      <rect x={33} y={21} width={42} height={42} rx={4} fill="#fff" />
      <path d="M26 63H82V71H26Z" fill={roof} />
      <path d="M34 71H74L77 81H31Z" fill="#fff" />
      <Icon x={41} y={29} width={26} height={26} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
