import {
  Accessibility,
  Anchor,
  Armchair,
  ArrowLeftRight,
  BatteryLow,
  BookOpen,
  BookSearch,
  Cat,
  ChefHat,
  Clapperboard,
  ClipboardPenLine,
  Coffee,
  CookingPot,
  CreditCard,
  Feather,
  Gauge,
  Ghost,
  Hand,
  HandHeart,
  Heart,
  History,
  Hourglass,
  KeyRound,
  LayoutGrid,
  LockKeyholeOpen,
  Luggage,
  Map as Chart,
  MapPinHouse,
  MessageSquareCode,
  Milk,
  MousePointerClick,
  NotebookPen,
  PackageOpen,
  Paintbrush,
  Palette,
  Rows3,
  Ruler,
  Sandwich,
  Smartphone,
  Snail,
  Snowflake,
  StretchHorizontal,
  Swords,
  TicketCheck,
  TreePine,
  Trophy,
  Undo2,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [TreePine, Swords, PackageOpen, StretchHorizontal, LayoutGrid, Clapperboard, Ruler],
  [Hand, MousePointerClick, Snowflake, Hourglass, Feather, TicketCheck, BatteryLow],
  [NotebookPen, Palette, ArrowLeftRight, MapPinHouse, Undo2, History, Ghost],
  [Smartphone, Utensils, BookOpen, Snail, Heart, Milk, ChefHat],
  [LockKeyholeOpen, Cat, MessageSquareCode, Chart, KeyRound, CreditCard],
  [CookingPot, Gauge, Luggage, Anchor, Rows3, Coffee, Accessibility],
]
const lead: LucideIcon[] = [Armchair, ClipboardPenLine, Paintbrush, BookSearch, HandHeart, Sandwich]
const tones = ['#ffc6a8', '#9fc3ff', '#c7e87e', '#cdb5ff', '#ffdc77', '#9fe3d6']
export function WebIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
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
