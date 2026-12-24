import {
  AlignLeft,
  Bus,
  ChartColumn,
  Compass,
  Contrast,
  Copy,
  CreditCard,
  Ear,
  Eye,
  FlaskConical,
  Flashlight,
  Grid2x2,
  Hand,
  Keyboard,
  Languages,
  Lightbulb,
  ListChecks,
  ListTree,
  MessageSquareText,
  MessageSquareWarning,
  MousePointerClick,
  Move3d,
  MoveHorizontal,
  Palette,
  PanelsTopLeft,
  Pencil,
  RectangleEllipsis,
  Ruler,
  Search,
  Shapes,
  Space,
  Split,
  Target,
  Timer,
  Trophy,
  Type,
  Undo2,
  UsersRound,
  Wand,
  ZoomIn,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [Eye, Grid2x2, AlignLeft, Space, Type, Palette, ChartColumn],
  [Lightbulb, MousePointerClick, Target, Split, Timer, Move3d, Undo2],
  [Compass, ListTree, Search, RectangleEllipsis, ListChecks, MessageSquareText, Shapes],
  [Contrast, Keyboard, Ear, ZoomIn, MoveHorizontal, Hand, Languages],
  [Flashlight, Pencil, UsersRound, Ruler, FlaskConical, Copy, Wand],
]
const lead: LucideIcon[] = [PanelsTopLeft, Lightbulb, CreditCard, Bus, MessageSquareWarning]
const tones = ['#ffc6a8', '#9fc3ff', '#ffdc77', '#89e7bc', '#cdb5ff', '#f7b6dc']
export function UxIcon({ unit, step = 0 }: { unit: number; step?: number }) {
  const Icon = icons[unit]?.[step] ?? lead[unit] ?? Trophy
  const [front, back] = [tones[(unit * 2 + step) % 6], tones[(unit * 2 + step + 2 + (step % 3)) % 6]]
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
      <rect x="32" y="20" width="60" height="52" rx="9" fill={back} />
      <rect x="18" y="11" width="62" height="54" rx="9" fill={front} />
      <path d="M18 24H80" strokeWidth={3} />
      <path d="M26 17.6h.1M33 17.6h.1" strokeWidth={4} />
      <Icon x={34} y={28} width={31} height={31} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
