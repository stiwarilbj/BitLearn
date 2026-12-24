import {
  ArrowDownToLine,
  ArrowLeftRight,
  BadgeQuestionMark,
  Bird,
  Blocks,
  BookOpenText,
  Brain,
  Bug,
  Calculator,
  CalendarX2,
  ChessKnight,
  ChessQueen,
  CircleDot,
  CircleDollarSign,
  CirclePlus,
  CloudRain,
  Coins,
  Combine,
  Compass,
  Crosshair,
  Dices,
  Dna,
  Eraser,
  Eye,
  EyeOff,
  Flag,
  Footprints,
  Ghost,
  GitBranch,
  GitFork,
  Globe,
  Hammer,
  HandCoins,
  IceCreamCone,
  Layers,
  Lightbulb,
  Link,
  ListOrdered,
  Map as MapIcon,
  MapPinned,
  Megaphone,
  MemoryStick,
  Microscope,
  Mountain,
  MountainSnow,
  Network,
  PackageOpen,
  PackageX,
  Pickaxe,
  Puzzle,
  Radar,
  Repeat,
  Repeat2,
  Route,
  Ruler,
  Scale,
  ScanEye,
  ScanLine,
  Search,
  Shapes,
  Shuffle,
  Signpost,
  Slice,
  Snowflake,
  Sparkles,
  Spline,
  Stethoscope,
  SunMedium,
  Swords,
  Target,
  Telescope,
  Thermometer,
  TrafficCone,
  TrendingUp,
  Trophy,
  Umbrella,
  Users,
  Waves,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'

// One icon for each lesson, except the last one of a unit, which has a trophy.
const icons: LucideIcon[][] = [
  [Brain, Eye, Target, Globe, Zap, Scale, Dices],
  [MapIcon, CircleDot, ArrowDownToLine, Ruler, Coins, Repeat, ArrowLeftRight],
  [Compass, CirclePlus, Megaphone, Lightbulb, Users, TrendingUp, MemoryStick],
  [Flag, Mountain, Shuffle, Thermometer, Footprints, Dna, MountainSnow],
  [Swords, Slice, ListOrdered, Calculator, EyeOff, Dices, Repeat2],
  [Puzzle, Eraser, CalendarX2, ChessQueen, Link, Hammer, PackageX],
  [Shapes, Workflow, BadgeQuestionMark, Bug, BookOpenText, Network, Bird],
  [Blocks, Signpost, Sparkles, TrafficCone, GitFork, GitBranch, Wrench],
  [CloudRain, Stethoscope, Scale, Workflow, Umbrella, Dices, SunMedium],
  [Waves, IceCreamCone, Radar, Route, Crosshair, Ghost, MapPinned],
  [HandCoins, Search, Snowflake, CircleDollarSign, Pickaxe, Telescope, PackageOpen],
  [Microscope, Spline, Layers, ScanLine, ChessKnight, ScanEye, Combine],
]
const tones = ['#cdb5ff', '#ffdc77', '#89e7bc', '#99ceff', '#ffa999', '#f7b6dc']
export function AiIcon({ unit, step = 0 }: { unit: number; step?: number }) {
  const Icon = icons[unit]?.[step] ?? Trophy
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
      <g transform={step % 2 ? 'rotate(12 58 42)' : 'rotate(-11 50 42)'}>
        <rect x="24" y="12" width="60" height="60" rx="15" fill={back} />
      </g>
      <rect x="23" y="11" width="62" height="62" rx="17" fill={front} />
      <path d="M33 23q5-5 12-5" stroke="#fff" strokeWidth={4} fill="none" />
      <Icon x={35} y={23} width={38} height={38} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
