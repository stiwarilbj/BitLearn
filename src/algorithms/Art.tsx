import {
  AlarmClock,
  ArrowDownUp,
  ArrowLeftRight,
  ArrowUpNarrowWide,
  Ban,
  Binary,
  Bomb,
  BookOpen,
  Box,
  Boxes,
  Brain,
  Bubbles,
  CalendarClock,
  Castle,
  ChartSpline,
  ChessQueen,
  CircleDot,
  CloudFog,
  Coins,
  Combine,
  Compass,
  ConciergeBell,
  Copy,
  Crown,
  Dices,
  DoorClosed,
  DoorOpen,
  Drama,
  Equal,
  Eye,
  FastForward,
  FlipHorizontal2,
  FoldHorizontal,
  Footprints,
  Gauge,
  Gift,
  GitFork,
  Grid3x3,
  Hand,
  HandCoins,
  Hash,
  Hourglass,
  Infinity as Endless,
  Key,
  Lamp,
  Layers,
  Lightbulb,
  Link2,
  ListOrdered,
  ListTree,
  Lock,
  Luggage,
  Map,
  MapPin,
  Medal,
  Mic,
  Mountain,
  Network,
  NotebookPen,
  PackageOpen,
  PartyPopper,
  Piano,
  Puzzle,
  Repeat,
  Rotate3d,
  Route,
  Ruler,
  Scale,
  ScanLine,
  Scissors,
  ScrollText,
  Search,
  ShieldCheck,
  Shirt,
  Shuffle,
  Sigma,
  Signpost,
  Sparkles,
  SpellCheck,
  Spline,
  Split,
  SquareStack,
  Star,
  StepForward,
  Sunrise,
  Table2,
  Tag,
  Target,
  Timer,
  TimerReset,
  TowerControl,
  TrendingUp,
  Trophy,
  Undo2,
  Users,
  UtensilsCrossed,
  WandSparkles,
  Waves,
  Waypoints,
  X,
  type LucideIcon,
} from 'lucide-react'

// A playing card on a colored cloth, with what the lesson is about in the middle. Each unit has its own
// color.
const icons: LucideIcon[][] = [
  [WandSparkles, ScrollText, Crown, ShieldCheck, Hourglass, Bomb, Brain, Eye],
  [Timer, TrendingUp, Tag, Copy, Repeat, FoldHorizontal, Dices, AlarmClock],
  [Footprints, ArrowDownUp, StepForward, ListOrdered, Target, CloudFog, FastForward, Ban],
  [ArrowUpNarrowWide, Hand, Combine, ArrowLeftRight, Gauge, Bubbles, Medal, Rotate3d],
  [PackageOpen, Layers, Sunrise, TowerControl, FlipHorizontal2, NotebookPen, Shuffle, Undo2],
  [SquareStack, Split, Castle, Boxes, Sigma, X, Ruler, Star],
  [Scale, GitFork, CalendarClock, Shuffle, Dices, Equal, Medal, ShieldCheck],
  [Lock, Hash, Binary, BookOpen, Box, UtensilsCrossed, Sparkles],
  [FoldHorizontal, Users, Mic, Link2, ScanLine, Spline, MapPin, Drama],
  [DoorOpen, Waves, Footprints, Compass, TimerReset, Shirt, ListOrdered, Puzzle],
  [Route, Signpost, DoorClosed, Gift, Table2, Lightbulb, Endless, Piano],
  [Coins, PartyPopper, ArrowLeftRight, AlarmClock, Waypoints, Lamp, SpellCheck, HandCoins],
  [Key, ChessQueen, Scissors, Grid3x3, DoorClosed, Combine, Map, Users],
  [ChartSpline, Coins, Network, Luggage, SpellCheck, Mountain, ListTree, Trophy],
]
const colors = ['#e96a5f', '#ffcf4a', '#7fe5b4', '#9fc3ff', '#cbb5ff', '#f7b6dc', '#8fe3ee', '#ffa76b']
export function AlgorithmIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job ? ConciergeBell : (icons[unit]?.[step] ?? CircleDot)
  return (
    <svg
      viewBox="0 0 108 84"
      aria-hidden="true"
      className="art lm-art"
      stroke="#15171b"
      strokeWidth={3}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect x="26" y="12" width="42" height="60" rx="7" fill="#fff" transform="rotate(-14 47 42)" />
      <rect
        x="40"
        y="12"
        width="42"
        height="60"
        rx="7"
        fill={colors[(unit + 3) % colors.length]}
        transform="rotate(13 61 42)"
      />
      <rect x="32" y="9" width="44" height="64" rx="7" fill={colors[unit % colors.length]} />
      <rect x="37" y="14" width="34" height="54" rx="4" fill="#fff" strokeWidth={2} />
      <Icon x={42} y={29} width={24} height={24} fill="none" strokeWidth={2} />
      <path d="M42 21h2M64 61h2" strokeWidth={4} />
    </svg>
  )
}
